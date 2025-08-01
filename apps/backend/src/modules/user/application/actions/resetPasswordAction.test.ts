import { beforeEach, afterEach, describe, expect, it } from 'vitest';

import { Generator } from '../../../../../tests/generator.ts';
import { TokenService } from '../../../../common/auth/tokenService.ts';
import type { LoggerService } from '../../../../common/logger/loggerService.ts';
import { createConfig } from '../../../../core/config.ts';
import { Database } from '../../../../infrastructure/database/database.ts';
import { emails, users } from '../../../../infrastructure/database/schema.ts';
import type { EmailRepository } from '../../domain/repositories/emailRepository.ts';
import { EmailRepositoryImpl } from '../../infrastructure/repositories/emailRepositoryImpl.ts';
import { UserRepositoryImpl } from '../../infrastructure/repositories/userRepositoryImpl.ts';
import { PasswordService } from '../services/passwordService.ts';

import { ResetPasswordAction } from './resetPasswordAction.ts';

describe('ResetPasswordAction', () => {
  let database: Database;
  let userRepository: UserRepositoryImpl;
  let emailRepository: EmailRepository;
  let resetPasswordAction: ResetPasswordAction;
  let loggerService: LoggerService;
  let tokenService: TokenService;
  let passwordService: PasswordService;

  beforeEach(async () => {
    const config = createConfig();
    database = new Database({ url: config.database.url });
    userRepository = new UserRepositoryImpl(database);
    emailRepository = new EmailRepositoryImpl(database);
    tokenService = new TokenService(config);
    passwordService = new PasswordService(config);

    loggerService = {
      debug: () => {},
      info: () => {},
      warn: () => {},
      error: () => {},
    } as unknown as LoggerService;

    resetPasswordAction = new ResetPasswordAction(userRepository, emailRepository, loggerService, tokenService, config);

    await database.db.delete(emails);
    await database.db.delete(users);
  });

  afterEach(async () => {
    await database.db.delete(emails);
    await database.db.delete(users);
  });

  describe('Execute', () => {
    it('should send reset password email when user exists', async () => {
      // Given
      const userData = Generator.userData();
      const hashedPassword = await passwordService.hashPassword(userData.password);
      const user = await userRepository.create({ ...userData, password: hashedPassword });

      // When
      await resetPasswordAction.execute({ email: user.email });

      // Then
      const sentEmails = await database.db.select().from(emails);
      expect(sentEmails).toHaveLength(1);
      expect(sentEmails[0]?.recipient).toBe(user.email);
      expect(sentEmails[0]?.templateName).toBe('resetPassword');
    });

    it('should not throw any error when user does not exist', async () => {
      const nonExistentEmail = 'nonexistent@example.com';

      await expect(resetPasswordAction.execute({ email: nonExistentEmail })).resolves.not.toThrow();
    });
  });
});

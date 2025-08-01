import { beforeEach, afterEach, describe, expect, it } from 'vitest';

import { Generator } from '../../../../../tests/generator.ts';
import { TokenService } from '../../../../common/auth/tokenService.ts';
import { UnauthorizedAccessError } from '../../../../common/errors/unathorizedAccessError.ts';
import type { LoggerService } from '../../../../common/logger/loggerService.ts';
import { createConfig } from '../../../../core/config.ts';
import { Database } from '../../../../infrastructure/database/database.ts';
import { users } from '../../../../infrastructure/database/schema.ts';
import { UserRepositoryImpl } from '../../infrastructure/repositories/userRepositoryImpl.ts';
import { PasswordService } from '../services/passwordService.ts';

import { VerifyAccountAction } from './verifyAccountAction.ts';

describe('VerifyAccountAction', () => {
  let database: Database;
  let userRepository: UserRepositoryImpl;
  let verifyAccountAction: VerifyAccountAction;
  let loggerService: LoggerService;
  let tokenService: TokenService;
  let passwordService: PasswordService;

  beforeEach(async () => {
    const config = createConfig();
    database = new Database({ url: config.database.url });
    userRepository = new UserRepositoryImpl(database);
    tokenService = new TokenService(config);
    passwordService = new PasswordService(config);

    loggerService = {
      debug: () => {},
      info: () => {},
      warn: () => {},
      error: () => {},
    } as unknown as LoggerService;

    verifyAccountAction = new VerifyAccountAction(userRepository, loggerService, tokenService);

    await database.db.delete(users);
  });

  afterEach(async () => {
    await database.db.delete(users);
  });

  describe('Execute', () => {
    it('should verify account when valid token is provided', async () => {
      // Given
      const userData = Generator.userData();
      const hashedPassword = await passwordService.hashPassword(userData.password);
      const user = await userRepository.create({ ...userData, password: hashedPassword });

      expect(user.isVerified).toBe(false);

      const verificationToken = tokenService.generateVerificationToken({
        userId: user.id,
        email: user.email,
      });

      // When
      await verifyAccountAction.execute({ token: verificationToken });

      // Then
      const verifiedUser = await userRepository.findById(user.id);
      expect(verifiedUser).toBeDefined();

      if (!verifiedUser) {
        throw new Error('User should exist after verification');
      }

      expect(verifiedUser.isVerified).toBe(true);
    });

    it('should throw UnauthorizedAccessError when invalid token is provided', async () => {
      // Given
      const invalidToken = 'invalid-token';

      // When & Then
      await expect(verifyAccountAction.execute({ token: invalidToken })).rejects.toThrow(UnauthorizedAccessError);
    });
  });
});

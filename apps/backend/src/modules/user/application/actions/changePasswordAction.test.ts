import { beforeEach, afterEach, describe, expect, it } from 'vitest';

import { Generator } from '../../../../../tests/generator.ts';
import { TokenService } from '../../../../common/auth/tokenService.ts';
import { UnauthorizedAccessError } from '../../../../common/errors/unathorizedAccessError.ts';
import type { LoggerService } from '../../../../common/logger/loggerService.ts';
import { createConfig } from '../../../../core/config.ts';
import { Database } from '../../../../infrastructure/database/database.ts';
import { users } from '../../../../infrastructure/database/schema.ts';
import type { User } from '../../domain/types/user.ts';
import { UserRepositoryImpl } from '../../infrastructure/repositories/userRepositoryImpl.ts';
import { PasswordService } from '../services/passwordService.ts';

import { ChangePasswordAction } from './changePasswordAction.ts';

describe('ChangePasswordAction', () => {
  let database: Database;
  let userRepository: UserRepositoryImpl;
  let changePasswordAction: ChangePasswordAction;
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

    changePasswordAction = new ChangePasswordAction(userRepository, loggerService, tokenService, passwordService);

    await database.db.delete(users);
  });

  afterEach(async () => {
    await database.db.delete(users);
  });

  describe('Execute', () => {
    it('should change password when valid token is provided', async () => {
      const userData = Generator.userData();
      const hashedPassword = await passwordService.hashPassword(userData.password);
      const user = await userRepository.create({ ...userData, password: hashedPassword });

      const resetPasswordToken = tokenService.generateResetPasswordToken({
        userId: user.id,
        email: user.email,
      });

      const newPassword = 'NewPassword123!';

      await changePasswordAction.execute({ token: resetPasswordToken, newPassword });

      const updatedUser = (await userRepository.findById(user.id)) as User;
      expect(updatedUser).toBeDefined();

      const isNewPasswordValid = await passwordService.comparePasswords(newPassword, updatedUser.password);
      expect(isNewPasswordValid).toBe(true);

      const isOldPasswordValid = await passwordService.comparePasswords(userData.password, updatedUser.password);
      expect(isOldPasswordValid).toBe(false);
    });

    it('should throw UnauthorizedAccessError when invalid token is provided', async () => {
      const invalidToken = 'invalid-token';
      const newPassword = 'NewPassword123!';

      await expect(changePasswordAction.execute({ token: invalidToken, newPassword })).rejects.toThrow(
        UnauthorizedAccessError,
      );
    });
  });
});

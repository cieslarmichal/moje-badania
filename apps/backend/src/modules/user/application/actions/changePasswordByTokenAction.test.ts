import { beforeEach, afterEach, describe, expect, it } from 'vitest';

import { Generator } from '../../../../../tests/generator.ts';
import { TokenService } from '../../../../common/auth/tokenService.ts';
import { ResourceNotFoundError } from '../../../../common/errors/resourceNotFoundError.ts';
import { UnauthorizedAccessError } from '../../../../common/errors/unathorizedAccessError.ts';
import type { LoggerService } from '../../../../common/logger/loggerService.ts';
import { createConfig, type Config } from '../../../../core/config.ts';
import { Database } from '../../../../infrastructure/database/database.ts';
import { blacklistedTokens, users } from '../../../../infrastructure/database/schema.ts';
import type { BlacklistTokenRepository } from '../../domain/repositories/blacklistTokenRepository.ts';
import type { User } from '../../domain/types/user.ts';
import { BlacklistTokenRepositoryImpl } from '../../infrastructure/repositories/blacklistTokenRepositoryImpl.ts';
import { UserRepositoryImpl } from '../../infrastructure/repositories/userRepositoryImpl.ts';
import { PasswordService } from '../services/passwordService.ts';

import { ChangePasswordByTokenAction } from './changePasswordByTokenAction.ts';

describe('ChangePasswordByTokenAction', () => {
  let database: Database;
  let userRepository: UserRepositoryImpl;
  let changePasswordByTokenAction: ChangePasswordByTokenAction;
  let loggerService: LoggerService;
  let tokenService: TokenService;
  let passwordService: PasswordService;
  let blacklistTokenRepository: BlacklistTokenRepository;
  let config: Config;

  beforeEach(async () => {
    config = createConfig();
    database = new Database({ url: config.database.url });
    userRepository = new UserRepositoryImpl(database);
    tokenService = new TokenService(config);
    passwordService = new PasswordService(config);
    blacklistTokenRepository = new BlacklistTokenRepositoryImpl(database);

    loggerService = {
      debug: () => {},
      info: () => {},
      warn: () => {},
      error: () => {},
    } as unknown as LoggerService;

    changePasswordByTokenAction = new ChangePasswordByTokenAction(
      userRepository,
      loggerService,
      tokenService,
      passwordService,
      blacklistTokenRepository,
      config,
    );

    await database.db.delete(users);
    await database.db.delete(blacklistedTokens);
  });

  afterEach(async () => {
    await database.db.delete(users);
    await database.db.delete(blacklistedTokens);
  });

  it('should change password when valid token is provided', async () => {
    const userData = Generator.userData();
    const hashedPassword = await passwordService.hashPassword(userData.password);
    const user = await userRepository.create({ ...userData, password: hashedPassword });

    const resetPasswordToken = tokenService.generateResetPasswordToken({
      userId: user.id,
      email: user.email,
    });

    const newPassword = 'NewPassword123!';

    await changePasswordByTokenAction.execute({ token: resetPasswordToken, newPassword });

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

    await expect(changePasswordByTokenAction.execute({ token: invalidToken, newPassword })).rejects.toThrow(
      UnauthorizedAccessError,
    );
  });

  it('should throw ResourceNotFoundError when user does not exist', async () => {
    const resetPasswordToken = tokenService.generateResetPasswordToken({
      userId: Generator.uuid(),
      email: Generator.email(),
    });

    const newPassword = 'NewPassword123!';

    await expect(changePasswordByTokenAction.execute({ token: resetPasswordToken, newPassword })).rejects.toThrow(
      ResourceNotFoundError,
    );
  });
});

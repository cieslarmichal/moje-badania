import { beforeEach, afterEach, describe, expect, it } from 'vitest';

import { Generator } from '../../../../../tests/generator.ts';
import { CryptoService } from '../../../../common/crypto/cryptoService.ts';
import { UnauthorizedAccessError } from '../../../../common/errors/unathorizedAccessError.ts';
import type { LoggerService } from '../../../../common/logger/loggerService.ts';
import { createConfig, type Config } from '../../../../core/config.ts';
import { Database } from '../../../../infrastructure/database/database.ts';
import { blacklistedRefreshTokens, users } from '../../../../infrastructure/database/schema.ts';
import type { CreateUserData } from '../../domain/repositories/userRepository.ts';
import { RefreshTokenRepositoryImpl } from '../../infrastructure/repositories/refreshTokenRepositoryImpl.ts';
import { UserRepositoryImpl } from '../../infrastructure/repositories/userRepositoryImpl.ts';

import { CreateUserAction } from './createUserAction.ts';
import { LoginUserAction } from './loginUserAction.ts';
import { RefreshTokenAction } from './refreshTokenAction.ts';

describe('RefreshTokenAction', () => {
  let database: Database;
  let userRepository: UserRepositoryImpl;
  let refreshTokenRepository: RefreshTokenRepositoryImpl;
  let createUserAction: CreateUserAction;
  let loginUserAction: LoginUserAction;
  let refreshTokenAction: RefreshTokenAction;
  let loggerService: LoggerService;
  let config: Config;

  beforeEach(async () => {
    config = createConfig();
    database = new Database({ url: config.database.url });
    userRepository = new UserRepositoryImpl(database);
    refreshTokenRepository = new RefreshTokenRepositoryImpl(database);

    loggerService = {
      debug: () => {},
      info: () => {},
      warn: () => {},
      error: () => {},
    } as unknown as LoggerService;

    createUserAction = new CreateUserAction(userRepository, loggerService);
    loginUserAction = new LoginUserAction(userRepository, config, loggerService);
    refreshTokenAction = new RefreshTokenAction(userRepository, refreshTokenRepository, config, loggerService);

    await database.db.delete(blacklistedRefreshTokens);
    await database.db.delete(users);
  });

  afterEach(async () => {
    await database.db.delete(blacklistedRefreshTokens);
    await database.db.delete(users);
    await database.close();
  });

  describe('execute', () => {
    it('refreshes token successfully with valid refresh token', async () => {
      const userData: CreateUserData = {
        email: Generator.email(),
        password: Generator.password(),
        firstName: Generator.firstName(),
        lastName: Generator.lastName(),
        birthDate: Generator.birthDate(),
      };

      await createUserAction.execute(userData);
      const loginResult = await loginUserAction.execute({
        email: userData.email,
        password: userData.password,
      });

      const oldTokenHash = CryptoService.hashToken(loginResult.refreshToken);
      const wasBlacklistedBefore = await refreshTokenRepository.isTokenBlacklisted(oldTokenHash);
      expect(wasBlacklistedBefore).toBe(false);

      // Wait 1 second to ensure different token generation time
      await new Promise((resolve) => setTimeout(resolve, 1000));

      const result = await refreshTokenAction.execute({ refreshToken: loginResult.refreshToken });

      expect(result.accessToken).toBeDefined();
      expect(result.refreshToken).toBeDefined();
      expect(result.refreshToken).not.toBe(loginResult.refreshToken);

      const isBlacklistedAfter = await refreshTokenRepository.isTokenBlacklisted(oldTokenHash);
      expect(isBlacklistedAfter).toBe(true);
    });

    it('throws UnauthorizedAccessError when refresh token is not provided', async () => {
      await expect(
        refreshTokenAction.execute({
          refreshToken: undefined,
        }),
      ).rejects.toThrow(UnauthorizedAccessError);
    });

    it('throws UnauthorizedAccessError when refresh token is invalid', async () => {
      await expect(
        refreshTokenAction.execute({
          refreshToken: 'invalid-token',
        }),
      ).rejects.toThrow(UnauthorizedAccessError);
    });

    it('throws UnauthorizedAccessError when user is deleted', async () => {
      const userData: CreateUserData = {
        email: Generator.email(),
        password: Generator.password(),
        firstName: Generator.firstName(),
        lastName: Generator.lastName(),
        birthDate: Generator.birthDate(),
      };

      const user = await createUserAction.execute(userData);
      const loginResult = await loginUserAction.execute({
        email: userData.email,
        password: userData.password,
      });

      await userRepository.markAsDeleted(user.id);

      await expect(
        refreshTokenAction.execute({
          refreshToken: loginResult.refreshToken,
        }),
      ).rejects.toThrow(UnauthorizedAccessError);
    });
  });
});

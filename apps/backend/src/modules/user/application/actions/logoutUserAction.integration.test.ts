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
import { LogoutUserAction } from './logoutUserAction.ts';

describe('LogoutUserAction', () => {
  let database: Database;
  let userRepository: UserRepositoryImpl;
  let refreshTokenRepository: RefreshTokenRepositoryImpl;
  let createUserAction: CreateUserAction;
  let loginUserAction: LoginUserAction;
  let logoutUserAction: LogoutUserAction;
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
    logoutUserAction = new LogoutUserAction(refreshTokenRepository, config, loggerService);

    await database.db.delete(blacklistedRefreshTokens);
    await database.db.delete(users);
  });
  afterEach(async () => {
    await database.db.delete(blacklistedRefreshTokens);
    await database.db.delete(users);
    await database.close();
  });

  describe('execute', () => {
    it('blacklists refresh token successfully', async () => {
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

      await logoutUserAction.execute({
        refreshToken: loginResult.refreshToken,
      });

      const tokenHash = CryptoService.hashToken(loginResult.refreshToken);
      const isBlacklisted = await refreshTokenRepository.isTokenBlacklisted(tokenHash);

      expect(isBlacklisted).toBe(true);
    });

    it('throws UnauthorizedAccessError when refresh token is not provided', async () => {
      await expect(
        logoutUserAction.execute({
          refreshToken: undefined,
        }),
      ).rejects.toThrow(UnauthorizedAccessError);
    });

    it('throws error when refresh token is invalid', async () => {
      await expect(
        logoutUserAction.execute({
          refreshToken: 'invalid-token',
        }),
      ).rejects.toThrow();
    });
  });
});

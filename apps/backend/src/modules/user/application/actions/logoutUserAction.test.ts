import { beforeEach, afterEach, describe, expect, it } from 'vitest';

import { Generator } from '../../../../../tests/generator.ts';
import { TokenService } from '../../../../common/auth/tokenService.ts';
import { CryptoService } from '../../../../common/crypto/cryptoService.ts';
import { UnauthorizedAccessError } from '../../../../common/errors/unathorizedAccessError.ts';
import type { LoggerService } from '../../../../common/logger/loggerService.ts';
import { createConfig, type Config } from '../../../../core/config.ts';
import { Database } from '../../../../infrastructure/database/database.ts';
import { blacklistedRefreshTokens, users } from '../../../../infrastructure/database/schema.ts';
import { RefreshTokenRepositoryImpl } from '../../infrastructure/repositories/refreshTokenRepositoryImpl.ts';
import { UserRepositoryImpl } from '../../infrastructure/repositories/userRepositoryImpl.ts';
import { PasswordService } from '../services/passwordService.ts';

import { LoginUserAction } from './loginUserAction.ts';
import { LogoutUserAction } from './logoutUserAction.ts';

describe('LogoutUserAction', () => {
  let database: Database;
  let userRepository: UserRepositoryImpl;
  let refreshTokenRepository: RefreshTokenRepositoryImpl;
  let loginUserAction: LoginUserAction;
  let logoutUserAction: LogoutUserAction;
  let loggerService: LoggerService;
  let tokenService: TokenService;
  let passwordService: PasswordService;
  let config: Config;

  beforeEach(async () => {
    config = createConfig();
    database = new Database({ url: config.database.url });
    userRepository = new UserRepositoryImpl(database);
    refreshTokenRepository = new RefreshTokenRepositoryImpl(database);
    tokenService = new TokenService(config);
    passwordService = new PasswordService(config);

    loggerService = {
      debug: () => {},
      info: () => {},
      warn: () => {},
      error: () => {},
    } as unknown as LoggerService;

    loginUserAction = new LoginUserAction(userRepository, loggerService, tokenService, passwordService);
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
      const password = Generator.password();

      const userData = Generator.userData({
        password: await passwordService.hashPassword(password),
      });

      await userRepository.create(userData);

      const loginResult = await loginUserAction.execute({
        email: userData.email,
        password,
      });

      await logoutUserAction.execute({ refreshToken: loginResult.refreshToken });

      const tokenHash = CryptoService.hashData(loginResult.refreshToken);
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

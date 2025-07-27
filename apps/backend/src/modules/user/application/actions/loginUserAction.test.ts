import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { beforeEach, afterEach, describe, expect, it } from 'vitest';

import { Generator } from '../../../../../tests/generator.ts';
import { UnauthorizedAccessError } from '../../../../common/errors/unathorizedAccessError.ts';
import type { LoggerService } from '../../../../common/logger/loggerService.ts';
import { createConfig, type Config } from '../../../../core/config.ts';
import { Database } from '../../../../infrastructure/database/database.ts';
import { users } from '../../../../infrastructure/database/schema.ts';
import type { CreateUserData } from '../../domain/repositories/userRepository.ts';
import { UserRepositoryImpl } from '../../infrastructure/repositories/userRepositoryImpl.ts';

import { LoginUserAction } from './loginUserAction.ts';

describe('LoginUserAction', () => {
  let database: Database;
  let userRepository: UserRepositoryImpl;
  let loginUserAction: LoginUserAction;
  let loggerService: LoggerService;
  let config: Config;

  beforeEach(async () => {
    config = createConfig();
    database = new Database({ url: config.database.url });
    userRepository = new UserRepositoryImpl(database);

    loggerService = {
      debug: () => {},
      info: () => {},
      warn: () => {},
      error: () => {},
    } as unknown as LoggerService;

    loginUserAction = new LoginUserAction(userRepository, config, loggerService);

    await database.db.delete(users);
  });
  afterEach(async () => {
    await database.db.delete(users);
    await database.close();
  });

  describe('execute', () => {
    it('logs in user successfully with valid credentials', async () => {
      const password = Generator.password();

      const userData: CreateUserData = {
        email: Generator.email(),
        password: await bcrypt.hash(password, config.hashSaltRounds),
        firstName: Generator.firstName(),
        lastName: Generator.lastName(),
        birthDate: Generator.birthDate(),
      };

      const user = await userRepository.create(userData);

      const result = await loginUserAction.execute({
        email: userData.email,
        password,
      });

      expect(result.accessToken).toBeDefined();
      expect(result.refreshToken).toBeDefined();

      const decodedAccess = jwt.verify(result.accessToken, config.token.access.secret) as {
        userId: string;
        email: string;
      };
      expect(decodedAccess.userId).toBe(user.id);
      expect(decodedAccess.email).toBe(user.email);

      const decodedRefresh = jwt.verify(result.refreshToken, config.token.refresh.secret) as {
        userId: string;
        email: string;
      };
      expect(decodedRefresh.userId).toBe(user.id);
      expect(decodedRefresh.email).toBe(user.email);
    });

    it('throws UnauthorizedAccessError when user does not exist', async () => {
      await expect(
        loginUserAction.execute({
          email: 'nonexistent@example.com',
          password: 'anypassword',
        }),
      ).rejects.toThrow(UnauthorizedAccessError);
    });

    it('throws UnauthorizedAccessError when password is incorrect', async () => {
      const userData: CreateUserData = {
        email: Generator.email(),
        password: await bcrypt.hash(Generator.password(), config.hashSaltRounds),
        firstName: Generator.firstName(),
        lastName: Generator.lastName(),
        birthDate: Generator.birthDate(),
      };

      await userRepository.create(userData);

      await expect(
        loginUserAction.execute({
          email: userData.email,
          password: 'wrongpassword',
        }),
      ).rejects.toThrow(UnauthorizedAccessError);
    });

    it('throws UnauthorizedAccessError when user is deleted', async () => {
      const password = Generator.password();

      const userData: CreateUserData = {
        email: Generator.email(),
        password: await bcrypt.hash(Generator.password(), config.hashSaltRounds),
        firstName: Generator.firstName(),
        lastName: Generator.lastName(),
        birthDate: Generator.birthDate(),
      };

      const user = await userRepository.create(userData);
      await userRepository.markAsDeleted(user.id);

      await expect(
        loginUserAction.execute({
          email: userData.email,
          password,
        }),
      ).rejects.toThrow(UnauthorizedAccessError);
    });
  });
});

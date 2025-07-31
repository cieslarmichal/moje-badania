import { beforeEach, afterEach, describe, expect, it } from 'vitest';

import { Generator } from '../../../../../tests/generator.ts';
import { TokenService } from '../../../../common/auth/tokenService.ts';
import { ResourceAlreadyExistsError } from '../../../../common/errors/resourceAlreadyExistsError.ts';
import type { LoggerService } from '../../../../common/logger/loggerService.ts';
import { createConfig } from '../../../../core/config.ts';
import { Database } from '../../../../infrastructure/database/database.ts';
import { emails, users } from '../../../../infrastructure/database/schema.ts';
import type { EmailRepository } from '../../domain/repositories/emailRepository.ts';
import { EmailRepositoryImpl } from '../../infrastructure/repositories/emailRepositoryImpl.ts';
import { UserRepositoryImpl } from '../../infrastructure/repositories/userRepositoryImpl.ts';
import { PasswordService } from '../services/passwordService.ts';

import { CreateUserAction } from './createUserAction.ts';

describe('CreateUserAction', () => {
  let database: Database;
  let userRepository: UserRepositoryImpl;
  let createUserAction: CreateUserAction;
  let loggerService: LoggerService;
  let emailRepository: EmailRepository;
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

    createUserAction = new CreateUserAction(
      userRepository,
      emailRepository,
      loggerService,
      tokenService,
      passwordService,
      config,
    );

    await database.db.delete(emails);
    await database.db.delete(users);
  });
  afterEach(async () => {
    await database.db.delete(emails);
    await database.db.delete(users);
    await database.close();
  });

  describe('execute', () => {
    it('creates a new user successfully', async () => {
      const userData = Generator.userData();

      const result = await createUserAction.execute(userData);

      expect(result).toBeDefined();
      expect(result.id).toBeDefined();
      expect(result.email).toBe(userData.email);
      expect(result.firstName).toBe(userData.firstName);
      expect(result.lastName).toBe(userData.lastName);
      expect(result.birthDate).toEqual(userData.birthDate);
      expect(result.gender).toBe(userData.gender);
      expect(result.isVerified).toBe(false);
      expect(result.isDeleted).toBe(false);
      expect(result.createdAt).toBeDefined();

      expect(result.password).not.toBe(userData.password);
      const isPasswordValid = await passwordService.comparePasswords(userData.password, result.password);
      expect(isPasswordValid).toBe(true);
    });

    it('throws ResourceAlreadyExistsError when user with email already exists', async () => {
      const userData = Generator.userData();
      const newUserData = Generator.userData({ email: userData.email });

      await createUserAction.execute(userData);

      await expect(createUserAction.execute(newUserData)).rejects.toThrow(ResourceAlreadyExistsError);
    });
  });
});

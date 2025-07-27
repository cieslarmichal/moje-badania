import bcrypt from 'bcrypt';
import { beforeEach, afterEach, describe, expect, it } from 'vitest';

import { Generator } from '../../../../../tests/generator.ts';
import { ResourceAlreadyExistsError } from '../../../../common/errors/resourceAlreadyExistsError.ts';
import type { LoggerService } from '../../../../common/logger/loggerService.ts';
import { createConfig } from '../../../../core/config.ts';
import { Database } from '../../../../infrastructure/database/database.ts';
import { emails, users } from '../../../../infrastructure/database/schema.ts';
import type { EmailRepository } from '../../domain/repositories/emailRepository.ts';
import type { CreateUserData } from '../../domain/repositories/userRepository.ts';
import { EmailRepositoryImpl } from '../../infrastructure/repositories/emailRepositoryImpl.ts';
import { UserRepositoryImpl } from '../../infrastructure/repositories/userRepositoryImpl.ts';

import { CreateUserAction } from './createUserAction.ts';

describe('CreateUserAction', () => {
  let database: Database;
  let userRepository: UserRepositoryImpl;
  let createUserAction: CreateUserAction;
  let loggerService: LoggerService;
  let emailRepository: EmailRepository;

  beforeEach(async () => {
    const config = createConfig();
    database = new Database({ url: config.database.url });
    userRepository = new UserRepositoryImpl(database);
    emailRepository = new EmailRepositoryImpl(database);

    loggerService = {
      debug: () => {},
      info: () => {},
      warn: () => {},
      error: () => {},
    } as unknown as LoggerService;

    createUserAction = new CreateUserAction(userRepository, emailRepository, config, loggerService);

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
      const userData: CreateUserData = {
        email: Generator.email(),
        password: Generator.password(),
        firstName: Generator.firstName(),
        lastName: Generator.lastName(),
        birthDate: Generator.birthDate(),
      };

      const result = await createUserAction.execute(userData);

      expect(result).toBeDefined();
      expect(result.id).toBeDefined();
      expect(result.email).toBe(userData.email);
      expect(result.firstName).toBe(userData.firstName);
      expect(result.lastName).toBe(userData.lastName);
      expect(result.birthDate).toEqual(userData.birthDate);
      expect(result.isVerified).toBe(false);
      expect(result.isDeleted).toBe(false);
      expect(result.createdAt).toBeDefined();

      expect(result.password).not.toBe(userData.password);
      const isPasswordValid = await bcrypt.compare(userData.password, result.password);
      expect(isPasswordValid).toBe(true);
    });

    it('throws ResourceAlreadyExistsError when user with email already exists', async () => {
      const email = Generator.email();
      const existingUserData: CreateUserData = {
        email,
        password: Generator.password(),
        firstName: Generator.firstName(),
        lastName: Generator.lastName(),
        birthDate: Generator.birthDate(),
      };

      const newUserData: CreateUserData = {
        email,
        password: Generator.password(),
        firstName: Generator.firstName(),
        lastName: Generator.lastName(),
        birthDate: Generator.birthDate(),
      };

      await createUserAction.execute(existingUserData);

      await expect(createUserAction.execute(newUserData)).rejects.toThrow(ResourceAlreadyExistsError);
    });
  });
});

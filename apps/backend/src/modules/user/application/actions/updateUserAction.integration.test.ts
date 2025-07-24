import { beforeEach, afterEach, describe, expect, it } from 'vitest';

import { Generator } from '../../../../../tests/generator.ts';
import { ResourceNotFoundError } from '../../../../common/errors/resourceNotFoundError.ts';
import type { LoggerService } from '../../../../common/logger/loggerService.ts';
import { createConfig } from '../../../../core/config.ts';
import { Database } from '../../../../infrastructure/database/database.ts';
import { users } from '../../../../infrastructure/database/schema.ts';
import type { CreateUserData, UpdateUserData } from '../../domain/repositories/userRepository.ts';
import { UserRepositoryImpl } from '../../infrastructure/repositories/userRepositoryImpl.ts';

import { CreateUserAction } from './createUserAction.ts';
import { UpdateUserAction } from './updateUserAction.ts';

describe('UpdateUserAction', () => {
  let database: Database;
  let userRepository: UserRepositoryImpl;
  let createUserAction: CreateUserAction;
  let updateUserAction: UpdateUserAction;
  let loggerService: LoggerService;

  beforeEach(async () => {
    const config = createConfig();
    database = new Database({ url: config.database.url });
    userRepository = new UserRepositoryImpl(database);

    loggerService = {
      debug: () => {},
      info: () => {},
      warn: () => {},
      error: () => {},
    } as unknown as LoggerService;

    createUserAction = new CreateUserAction(userRepository, loggerService);
    updateUserAction = new UpdateUserAction(userRepository, loggerService);

    await database.db.delete(users);
  });
  afterEach(async () => {
    await database.db.delete(users);
    await database.close();
  });

  describe('execute', () => {
    it('updates user successfully', async () => {
      const userData: CreateUserData = {
        email: Generator.email(),
        password: Generator.password(),
        firstName: Generator.firstName(),
        lastName: Generator.lastName(),
        birthDate: Generator.birthDate(),
      };

      const user = await createUserAction.execute(userData);

      const updateData: UpdateUserData = {
        firstName: 'NewFirstName',
        lastName: 'NewLastName',
      };

      const result = await updateUserAction.execute(user.id, updateData);

      expect(result.id).toBe(user.id);
      expect(result.firstName).toBe('NewFirstName');
      expect(result.lastName).toBe('NewLastName');
      expect(result.email).toBe(userData.email);
    });

    it('throws ResourceNotFoundError when user does not exist', async () => {
      const nonExistentId = Generator.uuid();
      const updateData: UpdateUserData = {
        firstName: 'Test',
      };

      await expect(updateUserAction.execute(nonExistentId, updateData)).rejects.toThrow(ResourceNotFoundError);
    });
  });
});

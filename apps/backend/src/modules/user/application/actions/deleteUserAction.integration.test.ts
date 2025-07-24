import { beforeEach, afterEach, describe, expect, it } from 'vitest';

import { Generator } from '../../../../../tests/generator.ts';
import { ResourceNotFoundError } from '../../../../common/errors/resourceNotFoundError.ts';
import type { LoggerService } from '../../../../common/logger/loggerService.ts';
import { createConfig } from '../../../../core/config.ts';
import { Database } from '../../../../infrastructure/database/database.ts';
import { users } from '../../../../infrastructure/database/schema.ts';
import type { CreateUserData } from '../../domain/repositories/userRepository.ts';
import { UserRepositoryImpl } from '../../infrastructure/repositories/userRepositoryImpl.ts';

import { CreateUserAction } from './createUserAction.ts';
import { DeleteUserAction } from './deleteUserAction.ts';

describe('DeleteUserAction', () => {
  let database: Database;
  let userRepository: UserRepositoryImpl;
  let createUserAction: CreateUserAction;
  let deleteUserAction: DeleteUserAction;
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
    deleteUserAction = new DeleteUserAction(userRepository, loggerService);

    await database.db.delete(users);
  });
  afterEach(async () => {
    await database.db.delete(users);
    await database.close();
  });

  describe('execute', () => {
    it('marks user as deleted successfully', async () => {
      const userData: CreateUserData = {
        email: Generator.email(),
        password: Generator.password(),
        firstName: Generator.firstName(),
        lastName: Generator.lastName(),
        birthDate: Generator.birthDate(),
      };

      const user = await createUserAction.execute(userData);

      await deleteUserAction.execute(user.id);

      const deletedUser = await userRepository.findById(user.id);
      expect(deletedUser?.isDeleted).toBe(true);
    });

    it('throws ResourceNotFoundError when user does not exist', async () => {
      const nonExistentId = Generator.uuid();

      await expect(deleteUserAction.execute(nonExistentId)).rejects.toThrow(ResourceNotFoundError);
    });
  });
});

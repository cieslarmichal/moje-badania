import { beforeEach, afterEach, describe, expect, it } from 'vitest';

import { Generator } from '../../../../../tests/generator.ts';
import { ResourceNotFoundError } from '../../../../common/errors/resourceNotFoundError.ts';
import type { LoggerService } from '../../../../common/logger/loggerService.ts';
import { createConfig } from '../../../../core/config.ts';
import { Database } from '../../../../infrastructure/database/database.ts';
import { users } from '../../../../infrastructure/database/schema.ts';
import type { UpdateUserData } from '../../domain/repositories/userRepository.ts';
import { UserRepositoryImpl } from '../../infrastructure/repositories/userRepositoryImpl.ts';

import { UpdateUserAction } from './updateUserAction.ts';

describe('UpdateUserAction', () => {
  let database: Database;
  let userRepository: UserRepositoryImpl;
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

    updateUserAction = new UpdateUserAction(userRepository, loggerService);

    await database.db.delete(users);
  });
  afterEach(async () => {
    await database.db.delete(users);
    await database.close();
  });

  describe('execute', () => {
    it('updates user successfully', async () => {
      const userData = Generator.userData();

      const user = await userRepository.create(userData);

      const updateData: UpdateUserData = {
        sex: Generator.sex(),
        birthDate: Generator.birthDate(),
      };

      const result = await updateUserAction.execute({ id: user.id, ...updateData });

      expect(result.id).toBe(user.id);
      expect(result.sex).toBe(updateData.sex);
      expect(result.email).toBe(userData.email);
      expect(result.birthDate).toEqual(updateData.birthDate);
    });

    it('throws ResourceNotFoundError when user does not exist', async () => {
      const nonExistentId = Generator.uuid();

      const updateData: UpdateUserData = {
        sex: Generator.sex(),
      };

      await expect(updateUserAction.execute({ id: nonExistentId, ...updateData })).rejects.toThrow(
        ResourceNotFoundError,
      );
    });
  });
});

import { beforeEach, afterEach, describe, expect, it } from 'vitest';

import { Generator } from '../../../../../tests/generator.ts';
import { ResourceNotFoundError } from '../../../../common/errors/resourceNotFoundError.ts';
import type { LoggerService } from '../../../../common/logger/loggerService.ts';
import { S3ClientFactory } from '../../../../common/s3/s3ClientFactory.ts';
import { S3Service } from '../../../../common/s3/s3Service.ts';
import { S3TestUtils } from '../../../../common/s3/tests/s3TestUtils.ts';
import { createConfig } from '../../../../core/config.ts';
import { Database } from '../../../../infrastructure/database/database.ts';
import { users } from '../../../../infrastructure/database/schema.ts';
import type { CreateUserData } from '../../domain/repositories/userRepository.ts';
import { UserRepositoryImpl } from '../../infrastructure/repositories/userRepositoryImpl.ts';

import { DeleteUserAction } from './deleteUserAction.ts';

describe('DeleteUserAction', () => {
  const config = createConfig();

  let database: Database;
  let userRepository: UserRepositoryImpl;
  let deleteUserAction: DeleteUserAction;
  let loggerService: LoggerService;
  let s3Service: S3Service;
  let s3TestUtils: S3TestUtils;

  beforeEach(async () => {
    database = new Database({ url: config.database.url });
    userRepository = new UserRepositoryImpl(database);
    const s3Client = S3ClientFactory.create(config.aws);
    s3Service = new S3Service(s3Client, config.aws.bucketName);
    s3TestUtils = new S3TestUtils(s3Client);

    loggerService = {
      debug: () => {},
      info: () => {},
      warn: () => {},
      error: () => {},
    } as unknown as LoggerService;

    deleteUserAction = new DeleteUserAction(userRepository, loggerService, s3Service);

    await database.db.delete(users);
    await s3TestUtils.createBucket(config.aws.bucketName);
  });
  afterEach(async () => {
    await database.db.delete(users);
    await database.close();
    await s3TestUtils.deleteBucket(config.aws.bucketName);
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

      const user = await userRepository.create(userData);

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

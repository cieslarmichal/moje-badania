import path from 'node:path';
import { beforeEach, afterEach, describe, expect, it } from 'vitest';

import { Generator } from '../../../../tests/generator.ts';
import { ResourceNotFoundError } from '../../../common/errors/resourceNotFoundError.ts';
import type { LoggerService } from '../../../common/logger/loggerService.ts';
import { S3ClientFactory } from '../../../common/s3/s3ClientFactory.ts';
import { S3Service } from '../../../common/s3/s3Service.ts';
import { S3TestUtils } from '../../../common/s3/tests/s3TestUtils.ts';
import { createConfig } from '../../../core/config.ts';
import { Database } from '../../../infrastructure/database/database.ts';
import { users } from '../../../infrastructure/database/schema.ts';
import type { CreateUserData } from '../../user/domain/repositories/userRepository.ts';
import { UserRepositoryImpl } from '../../user/infrastructure/repositories/userRepositoryImpl.ts';

import { DownloadMedicalFileAction } from './downloadMedicalFileAction.ts';

describe('DownloadMedicalFileAction', () => {
  let s3Service: S3Service;
  let s3TestUtils: S3TestUtils;
  let database: Database;
  let userRepository: UserRepositoryImpl;
  let action: DownloadMedicalFileAction;
  let loggerService: LoggerService;

  const config = createConfig();

  const sampleFilePath = path.join(path.resolve(__dirname, '../../../../../../resources'), 'sample_image.jpg');

  beforeEach(async () => {
    database = new Database({ url: config.database.url });
    userRepository = new UserRepositoryImpl(database);

    loggerService = {
      debug: () => {},
      info: () => {},
      warn: () => {},
      error: () => {},
    } as unknown as LoggerService;

    const s3Client = S3ClientFactory.create(config.aws);

    s3Service = new S3Service(s3Client, config.aws.bucketName);
    s3TestUtils = new S3TestUtils(s3Client);

    action = new DownloadMedicalFileAction(userRepository, loggerService, s3Service);

    await database.db.delete(users);
    await s3TestUtils.createBucket(config.aws.bucketName);
  });

  afterEach(async () => {
    await database.db.delete(users);
    await database.close();
    await s3TestUtils.deleteBucket(config.aws.bucketName);
  });

  describe('execute', () => {
    it('generates download URL for existing file successfully', async () => {
      const userData: CreateUserData = {
        email: Generator.email(),
        password: Generator.password(),
        firstName: Generator.firstName(),
        lastName: Generator.lastName(),
        birthDate: Generator.birthDate(),
      };

      const user = await userRepository.create(userData);

      const fileId = Generator.uuid();
      const objectKey = `users/${user.id}/${fileId}`;

      await s3TestUtils.uploadObject(config.aws.bucketName, objectKey, sampleFilePath, 'image/jpeg');

      const result = await action.execute({ userId: user.id, fileId });

      expect(result).toBeDefined();
      expect(result.downloadUrl).toBeDefined();
      expect(typeof result.downloadUrl).toBe('string');
      expect(result.downloadUrl).toContain(`users/${user.id}/${fileId}`);
    });

    it('throws ResourceNotFoundError when user does not exist', async () => {
      const nonExistentUserId = Generator.uuid();
      const fileId = Generator.uuid();

      await expect(action.execute({ fileId, userId: nonExistentUserId })).rejects.toThrow(ResourceNotFoundError);
    });

    it('throws error when file does not exist in S3', async () => {
      const userData: CreateUserData = {
        email: Generator.email(),
        password: Generator.password(),
        firstName: Generator.firstName(),
        lastName: Generator.lastName(),
        birthDate: Generator.birthDate(),
      };

      const user = await userRepository.create(userData);
      const nonExistentFileId = Generator.uuid();

      await expect(action.execute({ fileId: nonExistentFileId, userId: user.id })).rejects.toThrow();
    });

    it('throws error when user tries to access other user file', async () => {
      const userData1: CreateUserData = {
        email: Generator.email(),
        password: Generator.password(),
        firstName: Generator.firstName(),
        lastName: Generator.lastName(),
        birthDate: Generator.birthDate(),
      };

      const userData2: CreateUserData = {
        email: Generator.email(),
        password: Generator.password(),
        firstName: Generator.firstName(),
        lastName: Generator.lastName(),
        birthDate: Generator.birthDate(),
      };

      const user1 = await userRepository.create(userData1);
      const user2 = await userRepository.create(userData2);

      const fileId = Generator.uuid();
      const objectKey = `users/${user1.id}/${fileId}`;

      await s3TestUtils.uploadObject(config.aws.bucketName, objectKey, sampleFilePath, 'image/jpeg');

      await expect(action.execute({ userId: user2.id, fileId })).rejects.toThrow();
    });
  });
});

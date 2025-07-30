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

import { UploadMedicalFileAction, type UploadMedicalFileActionPayload } from './uploadMedicalFileAction.ts';

describe('UploadMedicalFileAction', () => {
  let s3Service: S3Service;
  let s3TestUtils: S3TestUtils;
  let database: Database;
  let userRepository: UserRepositoryImpl;
  let action: UploadMedicalFileAction;
  let loggerService: LoggerService;

  const config = createConfig();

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

    action = new UploadMedicalFileAction(userRepository, loggerService, s3Service);

    await database.db.delete(users);
    await s3TestUtils.createBucket(config.aws.bucketName);
  });

  afterEach(async () => {
    await database.db.delete(users);
    await database.close();
    await s3TestUtils.deleteBucket(config.aws.bucketName);
  });

  describe('execute', () => {
    it('uploads medical file successfully', async () => {
      const userData: CreateUserData = {
        email: Generator.email(),
        password: Generator.password(),
        firstName: Generator.firstName(),
        lastName: Generator.lastName(),
        birthDate: Generator.birthDate(),
      };

      const user = await userRepository.create(userData);

      const payload: UploadMedicalFileActionPayload = {
        userId: user.id,
        filePath: '/home/michal/repos/moje-badania/resources/sample_image.jpg',
        contentType: 'image/jpeg',
      };

      const result = await action.execute(payload);

      expect(result).toBeDefined();
      expect(result.fileId).toBeDefined();
      expect(typeof result.fileId).toBe('string');
      expect(result.fileId).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i); // UUID format

      const fileExists = await s3Service.blobExists(user.id, result.fileId);
      expect(fileExists).toBe(true);
    });

    it('throws ResourceNotFoundError when user does not exist', async () => {
      const nonExistentUserId = Generator.uuid();

      const payload: UploadMedicalFileActionPayload = {
        userId: nonExistentUserId,
        filePath: '/home/michal/repos/moje-badania/resources/sample_image.jpg',
        contentType: 'image/jpeg',
      };

      await expect(action.execute(payload)).rejects.toThrow(ResourceNotFoundError);
    });
  });
});

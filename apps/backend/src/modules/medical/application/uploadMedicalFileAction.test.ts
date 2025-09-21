import { createReadStream } from 'node:fs';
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
import { users, medicalFiles } from '../../../infrastructure/database/schema.ts';
import { UserRepositoryImpl } from '../../user/infrastructure/repositories/userRepositoryImpl.ts';
import { MedicalFileRepositoryImpl } from '../infrastructure/repositories/medicalFileRepositoryImpl.ts';

import { UploadMedicalFileAction } from './uploadMedicalFileAction.ts';

describe('UploadMedicalFileAction', () => {
  let s3Service: S3Service;
  let s3TestUtils: S3TestUtils;
  let database: Database;
  let userRepository: UserRepositoryImpl;
  let medicalFileRepository: MedicalFileRepositoryImpl;
  let action: UploadMedicalFileAction;
  let loggerService: LoggerService;

  const config = createConfig();

  const sampleFilePath = path.join(path.resolve(__dirname, '../../../../../../resources'), 'sample_image.jpg');

  beforeEach(async () => {
    database = new Database({ url: config.database.url });
    userRepository = new UserRepositoryImpl(database);
    medicalFileRepository = new MedicalFileRepositoryImpl(database);

    loggerService = {
      debug: () => {},
      info: () => {},
      warn: () => {},
      error: () => {},
    } as unknown as LoggerService;

    const s3Client = S3ClientFactory.create(config.aws);

    s3Service = new S3Service(s3Client, config.aws.bucketName);
    s3TestUtils = new S3TestUtils(s3Client);

    action = new UploadMedicalFileAction(userRepository, medicalFileRepository, loggerService, s3Service);

    await database.db.delete(medicalFiles);
    await database.db.delete(users);
    await s3TestUtils.deleteBucket(config.aws.bucketName);
    await s3TestUtils.createBucket(config.aws.bucketName);
  });

  afterEach(async () => {
    await database.db.delete(medicalFiles);
    await database.db.delete(users);
    await database.close();
    await s3TestUtils.deleteBucket(config.aws.bucketName);
  });

  describe('execute', () => {
    it('uploads medical file successfully', async () => {
      const userData = Generator.userData();

      const user = await userRepository.create(userData);

      const result = await action.execute({
        userId: user.id,
        fileData: createReadStream(sampleFilePath),
        fileName: 'sample_image.jpg',
        fileSize: 38200,
        contentType: 'image/jpeg',
      });

      const fileExists = await s3Service.fileExists(user.id, result.fileId);
      expect(fileExists).toBe(true);

      const savedFile = await medicalFileRepository.findById(result.fileId);
      expect(savedFile).toBeDefined();
      expect(savedFile?.id).toBe(result.fileId);
      expect(savedFile?.userId).toBe(user.id);
      expect(savedFile?.name).toBe('sample_image.jpg');
      expect(savedFile?.size).toBe(38200);
    });

    it('throws ResourceNotFoundError when user does not exist', async () => {
      const nonExistentUserId = Generator.uuid();

      await expect(
        action.execute({
          userId: nonExistentUserId,
          fileData: createReadStream(sampleFilePath),
          fileName: 'sample_image.jpg',
          fileSize: 38200,
          contentType: 'image/jpeg',
        }),
      ).rejects.toThrow(ResourceNotFoundError);
    });
  });
});

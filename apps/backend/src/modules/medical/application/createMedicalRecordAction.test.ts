import { beforeEach, afterEach, describe, expect, it } from 'vitest';

import { Generator } from '../../../../tests/generator.ts';
import { OperationNotValidError } from '../../../common/errors/operationNotValidError.ts';
import type { LoggerService } from '../../../common/logger/loggerService.ts';
import { S3ClientFactory } from '../../../common/s3/s3ClientFactory.ts';
import { S3Service } from '../../../common/s3/s3Service.ts';
import { S3TestUtils } from '../../../common/s3/tests/s3TestUtils.ts';
import { createConfig } from '../../../core/config.ts';
import { Database } from '../../../infrastructure/database/database.ts';
import { users, medicalRecords, bloodResults } from '../../../infrastructure/database/schema.ts';
import { UserRepositoryImpl } from '../../user/infrastructure/repositories/userRepositoryImpl.ts';
import { BloodResultRepositoryImpl } from '../infrastructure/repositories/bloodResultRepositoryImpl.ts';
import { MedicalRecordRepositoryImpl } from '../infrastructure/repositories/medicalRecordRepositoryImpl.ts';

import { CreateMedicalRecordAction } from './createMedicalRecordAction.ts';

describe('CreateMedicalRecordAction', () => {
  let s3Service: S3Service;
  let s3TestUtils: S3TestUtils;
  let database: Database;
  let userRepository: UserRepositoryImpl;
  let medicalRecordRepository: MedicalRecordRepositoryImpl;
  let bloodResultRepository: BloodResultRepositoryImpl;
  let action: CreateMedicalRecordAction;
  let loggerService: LoggerService;

  const config = createConfig();

  beforeEach(async () => {
    database = new Database({ url: config.database.url });
    userRepository = new UserRepositoryImpl(database);
    medicalRecordRepository = new MedicalRecordRepositoryImpl(database);
    bloodResultRepository = new BloodResultRepositoryImpl(database);

    loggerService = {
      debug: () => {},
      info: () => {},
      warn: () => {},
      error: () => {},
    } as unknown as LoggerService;

    const s3Client = S3ClientFactory.create(config.aws);

    s3Service = new S3Service(s3Client, config.aws.bucketName);
    s3TestUtils = new S3TestUtils(s3Client);

    action = new CreateMedicalRecordAction(
      userRepository,
      medicalRecordRepository,
      bloodResultRepository,
      s3Service,
      loggerService,
    );

    await database.db.delete(bloodResults);
    await database.db.delete(medicalRecords);
    await database.db.delete(users);
    await s3TestUtils.createBucket(config.aws.bucketName);
  });
  afterEach(async () => {
    await database.db.delete(bloodResults);
    await database.db.delete(medicalRecords);
    await database.db.delete(users);
    await database.close();
    await s3TestUtils.deleteBucket(config.aws.bucketName);
  });

  describe('execute', () => {
    it('creates a new medical record successfully', async () => {
      const userData = Generator.userData();

      const user = await userRepository.create(userData);

      const fileId = Generator.uuid();
      const fileName = 'test-file.pdf';
      const objectKey = `users/${user.id}/${fileId}`;

      await s3TestUtils.uploadObject(
        config.aws.bucketName,
        objectKey,
        '/home/michal/repos/moje-badania/resources/sample_image.jpg',
        'image/jpeg',
      );

      const medicalRecordData = Generator.medicalRecordData({
        userId: user.id,
        fileId,
        fileName,
      });

      const result = await action.execute(medicalRecordData);

      expect(result).toBeDefined();
      expect(result.id).toBeDefined();
      expect(result.userId).toBe(medicalRecordData.userId);
      expect(result.fileId).toBe(medicalRecordData.fileId);
      expect(result.fileName).toBe(medicalRecordData.fileName);
      expect(result.type).toBe(medicalRecordData.type);
      expect(result.notes).toBe(medicalRecordData.notes);
      expect(result.examinedAt).toEqual(medicalRecordData.examinedAt);
      expect(result.createdAt).toBeDefined();
    });

    it('throws OperationNotValidError when user does not exist', async () => {
      const nonExistentUserId = Generator.uuid();
      const fileId = Generator.uuid();

      const medicalRecordData = Generator.medicalRecordData({
        userId: nonExistentUserId,
        fileId,
      });

      await expect(action.execute(medicalRecordData)).rejects.toThrow(OperationNotValidError);
    });

    it('throws OperationNotValidError when file does not exist in S3', async () => {
      const userData = Generator.userData();

      const user = await userRepository.create(userData);
      const nonExistentFileId = Generator.uuid();

      const medicalRecordData = Generator.medicalRecordData({
        userId: user.id,
        fileId: nonExistentFileId,
      });

      await expect(action.execute(medicalRecordData)).rejects.toThrow(OperationNotValidError);
    });

    it('throws OperationNotValidError when medical record already exists for the file', async () => {
      const userData = Generator.userData();

      const user = await userRepository.create(userData);

      const fileId = Generator.uuid();
      const fileName = 'test-file.pdf';
      const objectKey = `users/${user.id}/${fileId}`;

      await s3TestUtils.uploadObject(
        config.aws.bucketName,
        objectKey,
        '/home/michal/repos/moje-badania/resources/sample_image.jpg',
        'image/jpeg',
      );

      const medicalRecordData = Generator.medicalRecordData({
        userId: user.id,
        fileId,
        fileName,
      });

      await action.execute(medicalRecordData);

      await expect(action.execute(medicalRecordData)).rejects.toThrow(OperationNotValidError);
    });
  });
});

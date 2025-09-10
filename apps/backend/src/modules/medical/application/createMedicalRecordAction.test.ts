import path from 'node:path';
import { beforeEach, afterEach, describe, expect, it } from 'vitest';

import { Generator } from '../../../../tests/generator.ts';
import { OperationNotValidError } from '../../../common/errors/operationNotValidError.ts';
import type { LoggerService } from '../../../common/logger/loggerService.ts';
import { S3ClientFactory } from '../../../common/s3/s3ClientFactory.ts';
import { S3Service } from '../../../common/s3/s3Service.ts';
import { S3TestUtils } from '../../../common/s3/tests/s3TestUtils.ts';
import { createConfig } from '../../../core/config.ts';
import { Database } from '../../../infrastructure/database/database.ts';
import {
  users,
  medicalRecords,
  labResults,
  medicalRecordCategories,
  medicalFiles,
} from '../../../infrastructure/database/schema.ts';
import { UserRepositoryImpl } from '../../user/infrastructure/repositories/userRepositoryImpl.ts';
import { LabResultRepositoryImpl } from '../infrastructure/repositories/labResultRepositoryImpl.ts';
import { MedicalFileRepositoryImpl } from '../infrastructure/repositories/medicalFileRepositoryImpl.ts';
import { MedicalRecordCategoryRepositoryImpl } from '../infrastructure/repositories/medicalRecordCategoryRepositoryImpl.ts';
import { MedicalRecordRepositoryImpl } from '../infrastructure/repositories/medicalRecordRepositoryImpl.ts';

import { CreateMedicalRecordAction } from './createMedicalRecordAction.ts';

describe('CreateMedicalRecordAction', () => {
  let s3Service: S3Service;
  let s3TestUtils: S3TestUtils;
  let database: Database;
  let userRepository: UserRepositoryImpl;
  let medicalFileRepository: MedicalFileRepositoryImpl;
  let medicalRecordRepository: MedicalRecordRepositoryImpl;
  let medicalRecordCategoryRepository: MedicalRecordCategoryRepositoryImpl;
  let labResultRepository: LabResultRepositoryImpl;
  let action: CreateMedicalRecordAction;
  let loggerService: LoggerService;

  const config = createConfig();

  const sampleFilePath = path.join(path.resolve(__dirname, '../../../../../../resources'), 'sample_image.jpg');

  beforeEach(async () => {
    database = new Database({ url: config.database.url });
    userRepository = new UserRepositoryImpl(database);
    medicalFileRepository = new MedicalFileRepositoryImpl(database);
    medicalRecordRepository = new MedicalRecordRepositoryImpl(database);
    medicalRecordCategoryRepository = new MedicalRecordCategoryRepositoryImpl(database);
    labResultRepository = new LabResultRepositoryImpl(database);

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
      medicalRecordCategoryRepository,
      medicalFileRepository,
      labResultRepository,
      s3Service,
      loggerService,
    );

    await database.db.delete(labResults);
    await database.db.delete(medicalRecords);
    await database.db.delete(medicalFiles);
    await database.db.delete(medicalRecordCategories);
    await database.db.delete(users);
    await s3TestUtils.deleteBucket(config.aws.bucketName);
    await s3TestUtils.createBucket(config.aws.bucketName);
  });
  afterEach(async () => {
    await database.db.delete(labResults);
    await database.db.delete(medicalRecords);
    await database.db.delete(medicalFiles);
    await database.db.delete(medicalRecordCategories);
    await database.db.delete(users);
    await database.close();
    await s3TestUtils.deleteBucket(config.aws.bucketName);
  });

  describe('execute', () => {
    it('creates a new medical record successfully', async () => {
      const userData = Generator.userData();

      const user = await userRepository.create(userData);

      const medicalFileData = Generator.medicalFileData({ userId: user.id });
      const medicalFile = await medicalFileRepository.create(medicalFileData);

      const objectKey = `users/${user.id}/${medicalFile.id}`;
      await s3TestUtils.uploadObject(config.aws.bucketName, objectKey, sampleFilePath, 'image/jpeg');

      const categoryData = Generator.medicalRecordCategoryData();
      const category = await medicalRecordCategoryRepository.create(categoryData);

      const medicalRecordData = Generator.medicalRecordData({
        userId: user.id,
        fileId: medicalFile.id,
        categoryId: category.id,
      });

      const result = await action.execute(medicalRecordData);

      expect(result).toBeDefined();
      expect(result.id).toBeDefined();
      expect(result.userId).toBe(medicalRecordData.userId);
      expect(result.fileId).toBe(medicalRecordData.fileId);
      expect(result.name).toBe(medicalRecordData.name);
      expect(result.categoryId).toBe(medicalRecordData.categoryId);
      expect(result.notes).toBe(medicalRecordData.notes);
      expect(result.examinedAt).toEqual(medicalRecordData.examinedAt);
      expect(result.examinedBy).toEqual(medicalRecordData.examinedBy);
      expect(result.createdAt).toBeDefined();
    });

    it('throws OperationNotValidError when user does not exist', async () => {
      const nonExistentUserId = Generator.uuid();
      const fileId = Generator.uuid();

      const categoryData = Generator.medicalRecordCategoryData();
      const category = await medicalRecordCategoryRepository.create(categoryData);

      const medicalRecordData = Generator.medicalRecordData({
        userId: nonExistentUserId,
        fileId,
        categoryId: category.id,
      });

      await expect(action.execute(medicalRecordData)).rejects.toThrow(OperationNotValidError);
    });

    it('throws OperationNotValidError when medical file does not exist in database', async () => {
      const userData = Generator.userData();

      const categoryData = Generator.medicalRecordCategoryData();
      const category = await medicalRecordCategoryRepository.create(categoryData);

      const user = await userRepository.create(userData);
      const nonExistentFileId = Generator.uuid();

      const medicalRecordData = Generator.medicalRecordData({
        userId: user.id,
        fileId: nonExistentFileId,
        categoryId: category.id,
      });

      await expect(action.execute(medicalRecordData)).rejects.toThrow(OperationNotValidError);
    });

    it('throws OperationNotValidError when medical record already exists for the file', async () => {
      const userData = Generator.userData();
      const user = await userRepository.create(userData);

      const categoryData = Generator.medicalRecordCategoryData();
      const category = await medicalRecordCategoryRepository.create(categoryData);

      const medicalFileData = Generator.medicalFileData({ userId: user.id });
      const medicalFile = await medicalFileRepository.create(medicalFileData);

      const objectKey = `users/${user.id}/${medicalFile.id}`;
      await s3TestUtils.uploadObject(config.aws.bucketName, objectKey, sampleFilePath, 'image/jpeg');

      const medicalRecordData = Generator.medicalRecordData({
        userId: user.id,
        fileId: medicalFile.id,
        categoryId: category.id,
      });

      await action.execute(medicalRecordData);

      await expect(action.execute(medicalRecordData)).rejects.toThrow(OperationNotValidError);
    });
  });
});

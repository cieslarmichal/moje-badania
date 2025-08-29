import path from 'node:path';
import { beforeEach, afterEach, describe, expect, it } from 'vitest';

import { Generator } from '../../../../tests/generator.ts';
import { OperationNotValidError } from '../../../common/errors/operationNotValidError.ts';
import { ResourceNotFoundError } from '../../../common/errors/resourceNotFoundError.ts';
import type { LoggerService } from '../../../common/logger/loggerService.ts';
import { S3ClientFactory } from '../../../common/s3/s3ClientFactory.ts';
import { S3Service } from '../../../common/s3/s3Service.ts';
import { S3TestUtils } from '../../../common/s3/tests/s3TestUtils.ts';
import { createConfig } from '../../../core/config.ts';
import { Database } from '../../../infrastructure/database/database.ts';
import {
  users,
  medicalRecords,
  medicalRecordCategories,
  medicalFiles,
} from '../../../infrastructure/database/schema.ts';
import { UserRepositoryImpl } from '../../user/infrastructure/repositories/userRepositoryImpl.ts';
import { MedicalFileRepositoryImpl } from '../infrastructure/repositories/medicalFileRepositoryImpl.ts';
import { MedicalRecordCategoryRepositoryImpl } from '../infrastructure/repositories/medicalRecordCategoryRepositoryImpl.ts';
import { MedicalRecordRepositoryImpl } from '../infrastructure/repositories/medicalRecordRepositoryImpl.ts';

import { DeleteMedicalRecordAction } from './deleteMedicalRecordAction.ts';

describe('DeleteMedicalRecordAction', () => {
  let s3Service: S3Service;
  let s3TestUtils: S3TestUtils;
  let database: Database;
  let userRepository: UserRepositoryImpl;
  let medicalFileRepository: MedicalFileRepositoryImpl;
  let medicalRecordRepository: MedicalRecordRepositoryImpl;
  let medicalRecordCategoryRepository: MedicalRecordCategoryRepositoryImpl;
  let action: DeleteMedicalRecordAction;
  let loggerService: LoggerService;

  const config = createConfig();

  const sampleFilePath = path.join(path.resolve(__dirname, '../../../../../../resources'), 'sample_image.jpg');

  beforeEach(async () => {
    database = new Database({ url: config.database.url });
    userRepository = new UserRepositoryImpl(database);
    medicalFileRepository = new MedicalFileRepositoryImpl(database);
    medicalRecordRepository = new MedicalRecordRepositoryImpl(database);
    medicalRecordCategoryRepository = new MedicalRecordCategoryRepositoryImpl(database);

    loggerService = {
      debug: () => {},
      info: () => {},
      warn: () => {},
      error: () => {},
    } as unknown as LoggerService;

    const s3Client = S3ClientFactory.create(config.aws);

    s3Service = new S3Service(s3Client, config.aws.bucketName);
    s3TestUtils = new S3TestUtils(s3Client);

    action = new DeleteMedicalRecordAction(
      userRepository,
      medicalRecordRepository,
      medicalFileRepository,
      s3Service,
      loggerService,
    );

    await database.db.delete(medicalRecords);
    await database.db.delete(medicalFiles);
    await database.db.delete(medicalRecordCategories);
    await database.db.delete(users);
    await s3TestUtils.deleteBucket(config.aws.bucketName);
    await s3TestUtils.createBucket(config.aws.bucketName);
  });

  afterEach(async () => {
    await database.db.delete(medicalRecords);
    await database.db.delete(medicalFiles);
    await database.db.delete(medicalRecordCategories);
    await database.db.delete(users);
    await database.close();
    await s3TestUtils.deleteBucket(config.aws.bucketName);
  });

  describe('execute', () => {
    it('deletes medical record and associated file successfully', async () => {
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

      const medicalRecord = await medicalRecordRepository.create(medicalRecordData);

      expect(await medicalRecordRepository.findById(medicalRecord.id)).not.toBeNull();
      expect(await medicalFileRepository.findById(medicalFile.id)).not.toBeNull();
      expect(await s3Service.fileExists(user.id, medicalFile.id)).toBe(true);

      await action.execute({
        userId: user.id,
        medicalRecordId: medicalRecord.id,
      });

      expect(await medicalRecordRepository.findById(medicalRecord.id)).toBeNull();
      expect(await medicalFileRepository.findById(medicalFile.id)).toBeNull();
      expect(await s3Service.fileExists(user.id, medicalFile.id)).toBe(false);
    });

    it('throws ResourceNotFoundError when user does not exist', async () => {
      const nonExistentUserId = Generator.uuid();
      const medicalRecordId = Generator.uuid();

      await expect(
        action.execute({
          userId: nonExistentUserId,
          medicalRecordId,
        }),
      ).rejects.toThrow(ResourceNotFoundError);
    });

    it('throws ResourceNotFoundError when medical record does not exist', async () => {
      const userData = Generator.userData();
      const user = await userRepository.create(userData);
      const nonExistentRecordId = Generator.uuid();

      await expect(
        action.execute({
          userId: user.id,
          medicalRecordId: nonExistentRecordId,
        }),
      ).rejects.toThrow(ResourceNotFoundError);
    });

    it('throws OperationNotValidError when medical record belongs to different user', async () => {
      const userData1 = Generator.userData();
      const userData2 = Generator.userData();

      const user1 = await userRepository.create(userData1);
      const user2 = await userRepository.create(userData2);

      const categoryData = Generator.medicalRecordCategoryData();
      const category = await medicalRecordCategoryRepository.create(categoryData);

      const medicalFileData = Generator.medicalFileData({ userId: user1.id });
      const medicalFile = await medicalFileRepository.create(medicalFileData);

      const objectKey = `users/${user1.id}/${medicalFile.id}`;
      await s3TestUtils.uploadObject(config.aws.bucketName, objectKey, sampleFilePath, 'image/jpeg');

      const medicalRecordData = Generator.medicalRecordData({
        userId: user1.id,
        fileId: medicalFile.id,
        categoryId: category.id,
      });

      const medicalRecord = await medicalRecordRepository.create(medicalRecordData);

      await expect(
        action.execute({
          userId: user2.id,
          medicalRecordId: medicalRecord.id,
        }),
      ).rejects.toThrow(OperationNotValidError);

      expect(await medicalRecordRepository.findById(medicalRecord.id)).not.toBeNull();
      expect(await medicalFileRepository.findById(medicalFile.id)).not.toBeNull();
      expect(await s3Service.fileExists(user1.id, medicalFile.id)).toBe(true);
    });

    it('continues deletion even if S3 file deletion fails', async () => {
      const userData = Generator.userData();
      const user = await userRepository.create(userData);

      const categoryData = Generator.medicalRecordCategoryData();
      const category = await medicalRecordCategoryRepository.create(categoryData);

      const medicalFileData = Generator.medicalFileData({ userId: user.id });
      const medicalFile = await medicalFileRepository.create(medicalFileData);

      const medicalRecordData = Generator.medicalRecordData({
        userId: user.id,
        fileId: medicalFile.id,
        categoryId: category.id,
      });

      const medicalRecord = await medicalRecordRepository.create(medicalRecordData);

      await action.execute({
        userId: user.id,
        medicalRecordId: medicalRecord.id,
      });

      expect(await medicalRecordRepository.findById(medicalRecord.id)).toBeNull();
      expect(await medicalFileRepository.findById(medicalFile.id)).toBeNull();
    });
  });
});

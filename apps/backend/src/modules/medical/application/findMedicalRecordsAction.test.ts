import { beforeEach, afterEach, describe, expect, it } from 'vitest';

import { Generator } from '../../../../tests/generator.ts';
import { OperationNotValidError } from '../../../common/errors/operationNotValidError.ts';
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

import { FindMedicalRecordsAction, type FindMedicalRecordsActionPayload } from './findMedicalRecordsAction.ts';

describe('FindMedicalRecordsAction', () => {
  let database: Database;
  let userRepository: UserRepositoryImpl;
  let medicalRecordRepository: MedicalRecordRepositoryImpl;
  let medicalFileRepository: MedicalFileRepositoryImpl;
  let medicalRecordCategoryRepository: MedicalRecordCategoryRepositoryImpl;
  let action: FindMedicalRecordsAction;

  const config = createConfig();

  beforeEach(async () => {
    database = new Database({ url: config.database.url });
    userRepository = new UserRepositoryImpl(database);
    medicalRecordRepository = new MedicalRecordRepositoryImpl(database);
    medicalFileRepository = new MedicalFileRepositoryImpl(database);
    medicalRecordCategoryRepository = new MedicalRecordCategoryRepositoryImpl(database);

    action = new FindMedicalRecordsAction(userRepository, medicalRecordRepository);

    await database.db.delete(medicalRecords);
    await database.db.delete(medicalFiles);
    await database.db.delete(medicalRecordCategories);
    await database.db.delete(users);
  });

  afterEach(async () => {
    await database.db.delete(medicalRecords);
    await database.db.delete(medicalFiles);
    await database.db.delete(medicalRecordCategories);
    await database.db.delete(users);
    await database.close();
  });

  describe('execute', () => {
    it('returns medical records for existing user', async () => {
      const user1 = await userRepository.create(Generator.userData());
      const user2 = await userRepository.create(Generator.userData());

      const categoryData = Generator.medicalRecordCategoryData();
      const category = await medicalRecordCategoryRepository.create(categoryData);

      const medicalFileData1 = Generator.medicalFileData({ userId: user1.id });
      const medicalFile1 = await medicalFileRepository.create(medicalFileData1);

      const medicalFileData2 = Generator.medicalFileData({ userId: user1.id });
      const medicalFile2 = await medicalFileRepository.create(medicalFileData2);

      const medicalFileData3 = Generator.medicalFileData({ userId: user2.id });
      const medicalFile3 = await medicalFileRepository.create(medicalFileData3);

      const medicalRecordData1 = Generator.medicalRecordData({
        userId: user1.id,
        fileId: medicalFile1.id,
        categoryId: category.id,
      });

      const medicalRecordData2 = Generator.medicalRecordData({
        userId: user1.id,
        fileId: medicalFile2.id,
        categoryId: category.id,
      });

      const medicalRecordData3 = Generator.medicalRecordData({
        userId: user2.id,
        fileId: medicalFile3.id,
        categoryId: category.id,
      });

      await medicalRecordRepository.create(medicalRecordData1);
      await medicalRecordRepository.create(medicalRecordData2);
      await medicalRecordRepository.create(medicalRecordData3);

      const payload: FindMedicalRecordsActionPayload = {
        userId: user2.id,
        page: 1,
        pageSize: 10,
      };

      const { data, total } = await action.execute(payload);

      expect(data).toHaveLength(1);
      expect(total).toBe(1);
      expect(data[0]?.userId).toBe(user2.id);
      expect(data[0]?.fileId).toBe(medicalFile3.id);
      expect(data[0]?.file?.name).toBe(medicalFile3.name);
    });

    it('throws OperationNotValidError when user does not exist', async () => {
      const nonExistentUserId = Generator.uuid();

      const payload: FindMedicalRecordsActionPayload = {
        userId: nonExistentUserId,
        page: 1,
        pageSize: 10,
      };

      await expect(action.execute(payload)).rejects.toThrow(OperationNotValidError);
    });
  });
});

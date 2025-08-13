import { beforeEach, afterEach, describe, expect, it } from 'vitest';

import { Generator } from '../../../../tests/generator.ts';
import { OperationNotValidError } from '../../../common/errors/operationNotValidError.ts';
import { createConfig } from '../../../core/config.ts';
import { Database } from '../../../infrastructure/database/database.ts';
import { users, medicalRecords, medicalRecordCategories } from '../../../infrastructure/database/schema.ts';
import { UserRepositoryImpl } from '../../user/infrastructure/repositories/userRepositoryImpl.ts';
import { MedicalRecordCategoryRepositoryImpl } from '../infrastructure/repositories/medicalRecordCategoryRepositoryImpl.ts';
import { MedicalRecordRepositoryImpl } from '../infrastructure/repositories/medicalRecordRepositoryImpl.ts';

import { FindMedicalRecordsAction, type FindMedicalRecordsActionPayload } from './findMedicalRecordsAction.ts';

describe('FindMedicalRecordsAction', () => {
  let database: Database;
  let userRepository: UserRepositoryImpl;
  let medicalRecordRepository: MedicalRecordRepositoryImpl;
  let medicalRecordCategoryRepository: MedicalRecordCategoryRepositoryImpl;
  let action: FindMedicalRecordsAction;

  const config = createConfig();

  beforeEach(async () => {
    database = new Database({ url: config.database.url });
    userRepository = new UserRepositoryImpl(database);
    medicalRecordRepository = new MedicalRecordRepositoryImpl(database);
    medicalRecordCategoryRepository = new MedicalRecordCategoryRepositoryImpl(database);

    action = new FindMedicalRecordsAction(userRepository, medicalRecordRepository);

    await database.db.delete(medicalRecords);
    await database.db.delete(medicalRecordCategories);
    await database.db.delete(users);
  });

  afterEach(async () => {
    await database.db.delete(medicalRecords);
    await database.db.delete(medicalRecordCategories);
    await database.db.delete(users);
    await database.close();
  });

  describe('execute', () => {
    it('returns medical records for existing user', async () => {
      const userData = Generator.userData();
      const user = await userRepository.create(userData);

      const categoryData = Generator.medicalRecordCategoryData();
      const category = await medicalRecordCategoryRepository.create(categoryData);

      const fileId1 = Generator.uuid();
      const fileId2 = Generator.uuid();
      const fileId3 = Generator.uuid();

      const medicalRecordData1 = Generator.medicalRecordData({
        userId: user.id,
        fileId: fileId1,
        categoryId: category.id,
      });

      const medicalRecordData2 = Generator.medicalRecordData({
        userId: user.id,
        fileId: fileId2,
        categoryId: category.id,
      });

      const medicalRecordData3 = Generator.medicalRecordData({
        userId: user.id,
        fileId: fileId3,
        categoryId: category.id,
      });

      await medicalRecordRepository.create(medicalRecordData1);
      await medicalRecordRepository.create(medicalRecordData2);
      await medicalRecordRepository.create(medicalRecordData3);

      const payload: FindMedicalRecordsActionPayload = {
        userId: user.id,
        page: 1,
        pageSize: 10,
      };

      const { data, total } = await action.execute(payload);

      expect(data).toHaveLength(3);
      expect(total).toBe(3);
      expect(data.every((record) => record.userId === user.id)).toBe(true);
      expect(data.map((record) => record.fileId)).toContain(fileId1);
      expect(data.map((record) => record.fileId)).toContain(fileId2);
      expect(data.map((record) => record.fileId)).toContain(fileId3);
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

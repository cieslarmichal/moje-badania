import { beforeEach, afterEach, describe, expect, it } from 'vitest';

import { Generator } from '../../../../tests/generator.ts';
import { createConfig } from '../../../core/config.ts';
import { Database } from '../../../infrastructure/database/database.ts';
import {
  users,
  medicalRecords,
  medicalRecordCategories,
  medicalFiles,
  labParameters,
  labResults,
} from '../../../infrastructure/database/schema.ts';
import { UserRepositoryImpl } from '../../user/infrastructure/repositories/userRepositoryImpl.ts';
import { LabParameterRepositoryImpl } from '../infrastructure/repositories/labParameterRepositoryImpl.ts';
import { LabResultRepositoryImpl } from '../infrastructure/repositories/labResultRepositoryImpl.ts';
import { MedicalFileRepositoryImpl } from '../infrastructure/repositories/medicalFileRepositoryImpl.ts';
import { MedicalRecordCategoryRepositoryImpl } from '../infrastructure/repositories/medicalRecordCategoryRepositoryImpl.ts';
import { MedicalRecordRepositoryImpl } from '../infrastructure/repositories/medicalRecordRepositoryImpl.ts';

import { FindLabResultsAction, type FindLabResultsActionPayload } from './findLabResultsAction.ts';

describe('FindLabResultsAction', () => {
  let database: Database;
  let userRepository: UserRepositoryImpl;
  let medicalRecordRepository: MedicalRecordRepositoryImpl;
  let medicalFileRepository: MedicalFileRepositoryImpl;
  let medicalRecordCategoryRepository: MedicalRecordCategoryRepositoryImpl;
  let labParameterRepository: LabParameterRepositoryImpl;
  let labResultRepository: LabResultRepositoryImpl;
  let action: FindLabResultsAction;

  const config = createConfig();

  beforeEach(async () => {
    database = new Database({ url: config.database.url });
    userRepository = new UserRepositoryImpl(database);
    medicalRecordRepository = new MedicalRecordRepositoryImpl(database);
    medicalFileRepository = new MedicalFileRepositoryImpl(database);
    medicalRecordCategoryRepository = new MedicalRecordCategoryRepositoryImpl(database);
    labParameterRepository = new LabParameterRepositoryImpl(database);
    labResultRepository = new LabResultRepositoryImpl(database);

    action = new FindLabResultsAction(labResultRepository);

    await database.db.delete(labResults);
    await database.db.delete(labParameters);
    await database.db.delete(medicalRecords);
    await database.db.delete(medicalFiles);
    await database.db.delete(medicalRecordCategories);
    await database.db.delete(users);
  });

  afterEach(async () => {
    await database.db.delete(labResults);
    await database.db.delete(labParameters);
    await database.db.delete(medicalRecords);
    await database.db.delete(medicalFiles);
    await database.db.delete(medicalRecordCategories);
    await database.db.delete(users);
    await database.close();
  });

  it('returns lab results for specific user and parameter', async () => {
    const user = await userRepository.create(Generator.userData());
    const category = await medicalRecordCategoryRepository.create(Generator.medicalRecordCategoryData());
    const labParameter = await labParameterRepository.create(Generator.labParameterData({ name: 'Glukoza' }));

    const medicalFile = await medicalFileRepository.create(Generator.medicalFileData({ userId: user.id }));
    const medicalRecord = await medicalRecordRepository.create(
      Generator.medicalRecordData({
        userId: user.id,
        fileId: medicalFile.id,
        categoryId: category.id,
      }),
    );

    const labResult1 = await labResultRepository.create(
      Generator.labResultData({
        medicalRecordId: medicalRecord.id,
        parameterId: labParameter.id,
        value: 95.5,
        examinedAt: new Date('2024-01-15'),
      }),
    );

    const labResult2 = await labResultRepository.create(
      Generator.labResultData({
        medicalRecordId: medicalRecord.id,
        parameterId: labParameter.id,
        value: 102.3,
        examinedAt: new Date('2024-02-15'),
      }),
    );

    const payload: FindLabResultsActionPayload = {
      userId: user.id,
      parameterId: labParameter.id,
    };

    const results = await action.execute(payload);

    expect(results).toHaveLength(2);
    expect(results).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          id: labResult1.id,
          value: 95.5,
        }),
        expect.objectContaining({
          id: labResult2.id,
          value: 102.3,
        }),
      ]),
    );
  });

  it('returns empty array when no lab results exist for user and parameter', async () => {
    const user = await userRepository.create(Generator.userData());
    const labParameter = await labParameterRepository.create(Generator.labParameterData({ name: 'Glukoza' }));

    const payload: FindLabResultsActionPayload = {
      userId: user.id,
      parameterId: labParameter.id,
    };

    const results = await action.execute(payload);

    expect(results).toHaveLength(0);
  });

  it('filters lab results by date range when examinedAfter is provided', async () => {
    const user = await userRepository.create(Generator.userData());
    const category = await medicalRecordCategoryRepository.create(Generator.medicalRecordCategoryData());
    const labParameter = await labParameterRepository.create(Generator.labParameterData({ name: 'Glukoza' }));

    const medicalFile = await medicalFileRepository.create(Generator.medicalFileData({ userId: user.id }));
    const medicalRecord = await medicalRecordRepository.create(
      Generator.medicalRecordData({
        userId: user.id,
        fileId: medicalFile.id,
        categoryId: category.id,
      }),
    );

    await labResultRepository.create(
      Generator.labResultData({
        medicalRecordId: medicalRecord.id,
        parameterId: labParameter.id,
        value: 90.0,
        examinedAt: new Date('2024-01-01'),
      }),
    );

    const recentResult = await labResultRepository.create(
      Generator.labResultData({
        medicalRecordId: medicalRecord.id,
        parameterId: labParameter.id,
        value: 95.0,
        examinedAt: new Date('2024-02-01'),
      }),
    );

    const payload: FindLabResultsActionPayload = {
      userId: user.id,
      parameterId: labParameter.id,
      examinedAfter: new Date('2024-01-15'),
    };

    const results = await action.execute(payload);

    expect(results).toHaveLength(1);
    expect(results[0]?.id).toBe(recentResult.id);
    expect(results[0]?.value).toBe(95.0);
  });

  it('filters lab results by date range when examinedBefore is provided', async () => {
    const user = await userRepository.create(Generator.userData());
    const category = await medicalRecordCategoryRepository.create(Generator.medicalRecordCategoryData());
    const labParameter = await labParameterRepository.create(Generator.labParameterData({ name: 'Glukoza' }));

    const medicalFile = await medicalFileRepository.create(Generator.medicalFileData({ userId: user.id }));
    const medicalRecord = await medicalRecordRepository.create(
      Generator.medicalRecordData({
        userId: user.id,
        fileId: medicalFile.id,
        categoryId: category.id,
      }),
    );

    const earlyResult = await labResultRepository.create(
      Generator.labResultData({
        medicalRecordId: medicalRecord.id,
        parameterId: labParameter.id,
        value: 90.0,
        examinedAt: new Date('2024-01-01'),
      }),
    );

    await labResultRepository.create(
      Generator.labResultData({
        medicalRecordId: medicalRecord.id,
        parameterId: labParameter.id,
        value: 95.0,
        examinedAt: new Date('2024-02-01'),
      }),
    );

    const payload: FindLabResultsActionPayload = {
      userId: user.id,
      parameterId: labParameter.id,
      examinedBefore: new Date('2024-01-15'),
    };

    const results = await action.execute(payload);

    expect(results).toHaveLength(1);
    expect(results[0]?.id).toBe(earlyResult.id);
    expect(results[0]?.value).toBe(90.0);
  });

  it('filters lab results by date range when both examinedAfter and examinedBefore are provided', async () => {
    const user = await userRepository.create(Generator.userData());
    const category = await medicalRecordCategoryRepository.create(Generator.medicalRecordCategoryData());
    const labParameter = await labParameterRepository.create(Generator.labParameterData({ name: 'Glukoza' }));

    const medicalFile = await medicalFileRepository.create(Generator.medicalFileData({ userId: user.id }));
    const medicalRecord = await medicalRecordRepository.create(
      Generator.medicalRecordData({
        userId: user.id,
        fileId: medicalFile.id,
        categoryId: category.id,
      }),
    );

    await labResultRepository.create(
      Generator.labResultData({
        medicalRecordId: medicalRecord.id,
        parameterId: labParameter.id,
        value: 85.0,
        examinedAt: new Date('2024-01-01'),
      }),
    );

    const middleResult = await labResultRepository.create(
      Generator.labResultData({
        medicalRecordId: medicalRecord.id,
        parameterId: labParameter.id,
        value: 90.0,
        examinedAt: new Date('2024-01-15'),
      }),
    );

    await labResultRepository.create(
      Generator.labResultData({
        medicalRecordId: medicalRecord.id,
        parameterId: labParameter.id,
        value: 95.0,
        examinedAt: new Date('2024-02-01'),
      }),
    );

    const payload: FindLabResultsActionPayload = {
      userId: user.id,
      parameterId: labParameter.id,
      examinedAfter: new Date('2024-01-10'),
      examinedBefore: new Date('2024-01-20'),
    };

    const results = await action.execute(payload);

    expect(results).toHaveLength(1);
    expect(results[0]?.id).toBe(middleResult.id);
    expect(results[0]?.value).toBe(90.0);
  });

  it('returns only lab results for the specified user', async () => {
    const user1 = await userRepository.create(Generator.userData());
    const user2 = await userRepository.create(Generator.userData());
    const category = await medicalRecordCategoryRepository.create(Generator.medicalRecordCategoryData());
    const labParameter = await labParameterRepository.create(Generator.labParameterData({ name: 'Glukoza' }));

    const medicalFile1 = await medicalFileRepository.create(Generator.medicalFileData({ userId: user1.id }));
    const medicalRecord1 = await medicalRecordRepository.create(
      Generator.medicalRecordData({
        userId: user1.id,
        fileId: medicalFile1.id,
        categoryId: category.id,
      }),
    );

    const medicalFile2 = await medicalFileRepository.create(Generator.medicalFileData({ userId: user2.id }));
    const medicalRecord2 = await medicalRecordRepository.create(
      Generator.medicalRecordData({
        userId: user2.id,
        fileId: medicalFile2.id,
        categoryId: category.id,
      }),
    );

    const user1Result = await labResultRepository.create(
      Generator.labResultData({
        medicalRecordId: medicalRecord1.id,
        parameterId: labParameter.id,
        value: 90.0,
      }),
    );

    await labResultRepository.create(
      Generator.labResultData({
        medicalRecordId: medicalRecord2.id,
        parameterId: labParameter.id,
        value: 95.0,
      }),
    );

    const payload: FindLabResultsActionPayload = {
      userId: user1.id,
      parameterId: labParameter.id,
    };

    const results = await action.execute(payload);

    expect(results).toHaveLength(1);
    expect(results[0]?.id).toBe(user1Result.id);
    expect(results[0]?.value).toBe(90.0);
  });
});

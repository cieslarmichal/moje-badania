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

import { FindLabParametersAction, type FindLabParametersActionPayload } from './findLabParametersAction.ts';

describe('FindLabParametersAction', () => {
  let database: Database;
  let userRepository: UserRepositoryImpl;
  let medicalRecordRepository: MedicalRecordRepositoryImpl;
  let medicalFileRepository: MedicalFileRepositoryImpl;
  let medicalRecordCategoryRepository: MedicalRecordCategoryRepositoryImpl;
  let labParameterRepository: LabParameterRepositoryImpl;
  let labResultRepository: LabResultRepositoryImpl;
  let action: FindLabParametersAction;

  const config = createConfig();

  beforeEach(async () => {
    database = new Database({ url: config.database.url });
    userRepository = new UserRepositoryImpl(database);
    medicalRecordRepository = new MedicalRecordRepositoryImpl(database);
    medicalFileRepository = new MedicalFileRepositoryImpl(database);
    medicalRecordCategoryRepository = new MedicalRecordCategoryRepositoryImpl(database);
    labParameterRepository = new LabParameterRepositoryImpl(database);
    labResultRepository = new LabResultRepositoryImpl(database);

    action = new FindLabParametersAction(labParameterRepository);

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

  it('returns all lab parameters when no userId is provided', async () => {
    await labParameterRepository.create(Generator.labParameterData({ name: 'Glukoza' }));
    await labParameterRepository.create(Generator.labParameterData({ name: 'Hemoglobina' }));
    await labParameterRepository.create(Generator.labParameterData({ name: 'Cholesterol' }));

    const payload: FindLabParametersActionPayload = {
      page: 1,
      pageSize: 10,
    };

    const { data, total } = await action.execute(payload);

    expect(data).toHaveLength(3);
    expect(total).toBe(3);
    expect(data.map((param) => param.name)).toEqual(expect.arrayContaining(['Cholesterol', 'Glukoza', 'Hemoglobina']));
  });

  it('returns only lab parameters that user has in their lab results when userId is provided', async () => {
    const user1 = await userRepository.create(Generator.userData());
    const user2 = await userRepository.create(Generator.userData());

    const categoryData = Generator.medicalRecordCategoryData();
    const category = await medicalRecordCategoryRepository.create(categoryData);

    const labParameter1 = await labParameterRepository.create(Generator.labParameterData({ name: 'Glukoza' }));
    const labParameter2 = await labParameterRepository.create(Generator.labParameterData({ name: 'Hemoglobina' }));
    const labParameter3 = await labParameterRepository.create(Generator.labParameterData({ name: 'Cholesterol' }));

    const medicalFile1 = await medicalFileRepository.create(Generator.medicalFileData({ userId: user1.id }));
    const medicalFile2 = await medicalFileRepository.create(Generator.medicalFileData({ userId: user2.id }));

    const medicalRecord1 = await medicalRecordRepository.create(
      Generator.medicalRecordData({
        userId: user1.id,
        fileId: medicalFile1.id,
        categoryId: category.id,
      }),
    );

    const medicalRecord2 = await medicalRecordRepository.create(
      Generator.medicalRecordData({
        userId: user2.id,
        fileId: medicalFile2.id,
        categoryId: category.id,
      }),
    );

    await labResultRepository.create(
      Generator.labResultData({
        medicalRecordId: medicalRecord1.id,
        parameterId: labParameter1.id,
      }),
    );

    await labResultRepository.create(
      Generator.labResultData({
        medicalRecordId: medicalRecord1.id,
        parameterId: labParameter2.id,
      }),
    );

    await labResultRepository.create(
      Generator.labResultData({
        medicalRecordId: medicalRecord2.id,
        parameterId: labParameter3.id,
      }),
    );

    const payload1: FindLabParametersActionPayload = {
      userId: user1.id,
      page: 1,
      pageSize: 10,
    };

    const { data: data1, total: total1 } = await action.execute(payload1);

    expect(data1).toHaveLength(2);
    expect(total1).toBe(2);
    expect(data1.map((param) => param.name)).toEqual(expect.arrayContaining(['Glukoza', 'Hemoglobina']));

    const payload2: FindLabParametersActionPayload = {
      userId: user2.id,
      page: 1,
      pageSize: 10,
    };

    const { data: data2, total: total2 } = await action.execute(payload2);

    expect(data2).toHaveLength(1);
    expect(total2).toBe(1);
    expect(data2[0]?.name).toBe('Cholesterol');
  });

  it('returns empty result when user has no lab results', async () => {
    const user = await userRepository.create(Generator.userData());

    await labParameterRepository.create(Generator.labParameterData({ name: 'Glukoza' }));
    await labParameterRepository.create(Generator.labParameterData({ name: 'Hemoglobina' }));

    const payload: FindLabParametersActionPayload = {
      userId: user.id,
      page: 1,
      pageSize: 10,
    };

    const { data, total } = await action.execute(payload);

    expect(data).toHaveLength(0);
    expect(total).toBe(0);
  });

  it('filters lab parameters by name when name filter is provided', async () => {
    await labParameterRepository.create(Generator.labParameterData({ name: 'Glukoza' }));
    await labParameterRepository.create(Generator.labParameterData({ name: 'Hemoglobina' }));
    await labParameterRepository.create(Generator.labParameterData({ name: 'Cholesterol' }));

    const payload: FindLabParametersActionPayload = {
      name: 'glu',
      page: 1,
      pageSize: 10,
    };

    const { data, total } = await action.execute(payload);

    expect(data).toHaveLength(1);
    expect(total).toBe(1);
    expect(data[0]?.name).toBe('Glukoza');
  });

  it('filters by both userId and name when both filters are provided', async () => {
    const user = await userRepository.create(Generator.userData());

    const categoryData = Generator.medicalRecordCategoryData();
    const category = await medicalRecordCategoryRepository.create(categoryData);

    const labParameter1 = await labParameterRepository.create(Generator.labParameterData({ name: 'Glukoza' }));
    const labParameter2 = await labParameterRepository.create(
      Generator.labParameterData({ name: 'Hemoglobina glikowana' }),
    );
    const labParameter3 = await labParameterRepository.create(Generator.labParameterData({ name: 'Cholesterol' }));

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
        parameterId: labParameter1.id,
      }),
    );

    await labResultRepository.create(
      Generator.labResultData({
        medicalRecordId: medicalRecord.id,
        parameterId: labParameter2.id,
      }),
    );

    await labResultRepository.create(
      Generator.labResultData({
        medicalRecordId: medicalRecord.id,
        parameterId: labParameter3.id,
      }),
    );

    const payload: FindLabParametersActionPayload = {
      userId: user.id,
      name: 'glik',
      page: 1,
      pageSize: 10,
    };

    const { data, total } = await action.execute(payload);

    expect(data).toHaveLength(1);
    expect(total).toBe(1);
    expect(data[0]?.name).toBe('Hemoglobina glikowana');
  });

  it('respects pagination parameters', async () => {
    for (let i = 1; i <= 5; i++) {
      await labParameterRepository.create(Generator.labParameterData({ name: `Parametr ${i.toString()}` }));
    }

    const payload: FindLabParametersActionPayload = {
      page: 2,
      pageSize: 2,
    };

    const { data, total } = await action.execute(payload);

    expect(data).toHaveLength(2);
    expect(total).toBe(5);
  });
});

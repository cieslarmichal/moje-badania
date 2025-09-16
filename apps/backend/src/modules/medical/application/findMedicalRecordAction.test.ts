import { beforeEach, afterEach, describe, expect, it } from 'vitest';

import { Generator } from '../../../../tests/generator.ts';
import { ResourceNotFoundError } from '../../../common/errors/resourceNotFoundError.ts';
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

import { FindMedicalRecordAction, type FindMedicalRecordActionPayload } from './findMedicalRecordAction.ts';

describe('FindMedicalRecordAction', () => {
  let database: Database;
  let userRepository: UserRepositoryImpl;
  let medicalRecordRepository: MedicalRecordRepositoryImpl;
  let medicalFileRepository: MedicalFileRepositoryImpl;
  let medicalRecordCategoryRepository: MedicalRecordCategoryRepositoryImpl;
  let action: FindMedicalRecordAction;

  const config = createConfig();

  beforeEach(async () => {
    database = new Database({ url: config.database.url });
    userRepository = new UserRepositoryImpl(database);
    medicalRecordRepository = new MedicalRecordRepositoryImpl(database);
    medicalFileRepository = new MedicalFileRepositoryImpl(database);
    medicalRecordCategoryRepository = new MedicalRecordCategoryRepositoryImpl(database);

    action = new FindMedicalRecordAction(medicalRecordRepository);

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

  it('returns medical record when it exists and belongs to the user', async () => {
    const user = await userRepository.create(Generator.userData());
    const category = await medicalRecordCategoryRepository.create(Generator.medicalRecordCategoryData());
    const medicalFile = await medicalFileRepository.create(Generator.medicalFileData({ userId: user.id }));

    const medicalRecordData = Generator.medicalRecordData({
      userId: user.id,
      fileId: medicalFile.id,
      categoryId: category.id,
      name: 'Wyniki badań krwi',
    });

    const medicalRecord = await medicalRecordRepository.create(medicalRecordData);

    const payload: FindMedicalRecordActionPayload = {
      medicalRecordId: medicalRecord.id,
      userId: user.id,
    };

    const result = await action.execute(payload);

    expect(result).toEqual(
      expect.objectContaining({
        id: medicalRecord.id,
        userId: user.id,
        name: 'Wyniki badań krwi',
        fileId: medicalFile.id,
        categoryId: category.id,
      }),
    );
  });

  it('throws ResourceNotFoundError when medical record does not exist', async () => {
    const user = await userRepository.create(Generator.userData());
    const nonExistentMedicalRecordId = Generator.uuid();

    const payload: FindMedicalRecordActionPayload = {
      medicalRecordId: nonExistentMedicalRecordId,
      userId: user.id,
    };

    await expect(action.execute(payload)).rejects.toThrow(ResourceNotFoundError);
  });

  it('throws ResourceNotFoundError when medical record belongs to different user', async () => {
    const user1 = await userRepository.create(Generator.userData());
    const user2 = await userRepository.create(Generator.userData());
    const category = await medicalRecordCategoryRepository.create(Generator.medicalRecordCategoryData());

    const medicalFile = await medicalFileRepository.create(Generator.medicalFileData({ userId: user1.id }));
    const medicalRecord = await medicalRecordRepository.create(
      Generator.medicalRecordData({
        userId: user1.id,
        fileId: medicalFile.id,
        categoryId: category.id,
      }),
    );

    const payload: FindMedicalRecordActionPayload = {
      medicalRecordId: medicalRecord.id,
      userId: user2.id,
    };

    await expect(action.execute(payload)).rejects.toThrow(ResourceNotFoundError);
  });

  it('returns medical record with all related data populated', async () => {
    const user = await userRepository.create(Generator.userData());
    const category = await medicalRecordCategoryRepository.create(
      Generator.medicalRecordCategoryData({ name: 'Badania laboratoryjne' }),
    );
    const medicalFile = await medicalFileRepository.create(
      Generator.medicalFileData({ userId: user.id, name: 'wyniki.pdf' }),
    );

    const medicalRecord = await medicalRecordRepository.create(
      Generator.medicalRecordData({
        userId: user.id,
        fileId: medicalFile.id,
        categoryId: category.id,
        name: 'Morfologia krwi',
        notes: 'Badania kontrolne',
        examinedBy: 'Dr. Jan Kowalski',
      }),
    );

    const payload: FindMedicalRecordActionPayload = {
      medicalRecordId: medicalRecord.id,
      userId: user.id,
    };

    const result = await action.execute(payload);

    expect(result).toEqual(
      expect.objectContaining({
        id: medicalRecord.id,
        userId: user.id,
        name: 'Morfologia krwi',
        notes: 'Badania kontrolne',
        examinedBy: 'Dr. Jan Kowalski',
        file: expect.objectContaining({
          id: medicalFile.id,
          name: 'wyniki.pdf',
        }),
        category: expect.objectContaining({
          id: category.id,
          name: 'Badania laboratoryjne',
        }),
      }),
    );
  });

  it('handles medical records with minimal data', async () => {
    const user = await userRepository.create(Generator.userData());
    const category = await medicalRecordCategoryRepository.create(Generator.medicalRecordCategoryData());
    const medicalFile = await medicalFileRepository.create(Generator.medicalFileData({ userId: user.id }));

    const medicalRecord = await medicalRecordRepository.create(
      Generator.medicalRecordData({
        userId: user.id,
        fileId: medicalFile.id,
        categoryId: category.id,
        notes: undefined,
      }),
    );

    const payload: FindMedicalRecordActionPayload = {
      medicalRecordId: medicalRecord.id,
      userId: user.id,
    };

    const result = await action.execute(payload);

    expect(result).toEqual(
      expect.objectContaining({
        id: medicalRecord.id,
        userId: user.id,
        notes: undefined,
      }),
    );
  });
});

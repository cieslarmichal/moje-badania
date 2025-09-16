import { beforeEach, afterEach, describe, expect, it } from 'vitest';

import { Generator } from '../../../../tests/generator.ts';
import { createConfig } from '../../../core/config.ts';
import { Database } from '../../../infrastructure/database/database.ts';
import { medicalRecordCategories } from '../../../infrastructure/database/schema.ts';
import { MedicalRecordCategoryRepositoryImpl } from '../infrastructure/repositories/medicalRecordCategoryRepositoryImpl.ts';

import {
  FindMedicalRecordCategoriesAction,
  type FindMedicalRecordCategoriesActionPayload,
} from './findMedicalRecordCategoriesAction.ts';

describe('FindMedicalRecordCategoriesAction', () => {
  let database: Database;
  let medicalRecordCategoryRepository: MedicalRecordCategoryRepositoryImpl;
  let action: FindMedicalRecordCategoriesAction;

  const config = createConfig();

  beforeEach(async () => {
    database = new Database({ url: config.database.url });
    medicalRecordCategoryRepository = new MedicalRecordCategoryRepositoryImpl(database);

    action = new FindMedicalRecordCategoriesAction(medicalRecordCategoryRepository);

    await database.db.delete(medicalRecordCategories);
  });

  afterEach(async () => {
    await database.db.delete(medicalRecordCategories);
    await database.close();
  });

  it('returns all medical record categories with pagination', async () => {
    await medicalRecordCategoryRepository.create(
      Generator.medicalRecordCategoryData({ name: 'Badania laboratoryjne' }),
    );
    await medicalRecordCategoryRepository.create(Generator.medicalRecordCategoryData({ name: 'Badania obrazowe' }));
    await medicalRecordCategoryRepository.create(Generator.medicalRecordCategoryData({ name: 'Konsultacje' }));

    const payload: FindMedicalRecordCategoriesActionPayload = {
      page: 1,
      pageSize: 10,
    };

    const { data, total } = await action.execute(payload);

    expect(data).toHaveLength(3);
    expect(total).toBe(3);
    expect(data.map((category) => category.name)).toEqual(
      expect.arrayContaining(['Badania laboratoryjne', 'Badania obrazowe', 'Konsultacje']),
    );
  });

  it('returns empty result when no categories exist', async () => {
    const payload: FindMedicalRecordCategoriesActionPayload = {
      page: 1,
      pageSize: 10,
    };

    const { data, total } = await action.execute(payload);

    expect(data).toHaveLength(0);
    expect(total).toBe(0);
  });

  it('respects pagination parameters', async () => {
    for (let i = 1; i <= 5; i++) {
      await medicalRecordCategoryRepository.create(
        Generator.medicalRecordCategoryData({ name: `Kategoria ${i.toString()}` }),
      );
    }

    const payload: FindMedicalRecordCategoriesActionPayload = {
      page: 2,
      pageSize: 2,
    };

    const { data, total } = await action.execute(payload);

    expect(data).toHaveLength(2);
    expect(total).toBe(5);
  });

  it('returns categories with all required fields', async () => {
    const category = await medicalRecordCategoryRepository.create(
      Generator.medicalRecordCategoryData({
        name: 'Badania endokrynologiczne',
      }),
    );

    const payload: FindMedicalRecordCategoriesActionPayload = {
      page: 1,
      pageSize: 10,
    };

    const { data } = await action.execute(payload);

    expect(data).toHaveLength(1);
    expect(data[0]).toEqual(
      expect.objectContaining({
        id: category.id,
        name: category.name,
        slug: category.slug,
        priority: category.priority,
      }),
    );
  });

  it('returns categories sorted by priority', async () => {
    await medicalRecordCategoryRepository.create(Generator.medicalRecordCategoryData({ name: 'Zetka', priority: 2 }));
    await medicalRecordCategoryRepository.create(Generator.medicalRecordCategoryData({ name: 'Alfa', priority: 1 }));
    await medicalRecordCategoryRepository.create(Generator.medicalRecordCategoryData({ name: 'Beta', priority: 3 }));

    const payload: FindMedicalRecordCategoriesActionPayload = {
      page: 1,
      pageSize: 10,
    };

    const { data } = await action.execute(payload);

    expect(data).toHaveLength(3);
    expect(data.map((category) => category.name)).toEqual(['Alfa', 'Zetka', 'Beta']);
  });
});

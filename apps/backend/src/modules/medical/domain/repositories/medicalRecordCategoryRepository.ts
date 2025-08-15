import type { MedicalRecordCategory } from '../types/medicalRecordCategory.ts';

export interface CreateMedicalRecordCategoryData {
  readonly name: string;
  readonly slug: string;
  readonly priority: number;
}

export interface FindManyMedicalRecordCategoriesParams {
  readonly name?: string | undefined;
  readonly page: number;
  readonly pageSize: number;
}

export interface CountMedicalRecordCategoriesParams {
  readonly name?: string | undefined;
}

export interface MedicalRecordCategoryRepository {
  create(data: CreateMedicalRecordCategoryData): Promise<MedicalRecordCategory>;
  findById(id: string): Promise<MedicalRecordCategory | null>;
  findMany(params: FindManyMedicalRecordCategoriesParams): Promise<MedicalRecordCategory[]>;
  count(params: CountMedicalRecordCategoriesParams): Promise<number>;
}

import type { MedicalRecordCategoryRepository } from '../domain/repositories/medicalRecordCategoryRepository.ts';
import type { MedicalRecordCategory } from '../domain/types/medicalRecordCategory.ts';

export interface FindMedicalRecordCategoriesActionPayload {
  readonly name?: string | undefined;
  readonly page: number;
  readonly pageSize: number;
}

export interface FindMedicalRecordCategoriesActionResult {
  readonly data: MedicalRecordCategory[];
  readonly total: number;
}

export class FindMedicalRecordCategoriesAction {
  private readonly medicalRecordCategoryRepository: MedicalRecordCategoryRepository;

  public constructor(medicalRecordCategoryRepository: MedicalRecordCategoryRepository) {
    this.medicalRecordCategoryRepository = medicalRecordCategoryRepository;
  }

  public async execute(
    payload: FindMedicalRecordCategoriesActionPayload,
  ): Promise<FindMedicalRecordCategoriesActionResult> {
    const { name, page, pageSize } = payload;

    const [data, total] = await Promise.all([
      this.medicalRecordCategoryRepository.findMany({ name, page, pageSize }),
      this.medicalRecordCategoryRepository.count({ name }),
    ]);

    return { data, total };
  }
}

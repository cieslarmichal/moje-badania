import { count, ilike, eq, asc } from 'drizzle-orm';

import { UuidService } from '../../../../common/uuid/uuidService.ts';
import type { Database } from '../../../../infrastructure/database/database.ts';
import { medicalRecordCategories } from '../../../../infrastructure/database/schema.ts';
import type {
  CountMedicalRecordCategoriesParams,
  CreateMedicalRecordCategoryData,
  FindManyMedicalRecordCategoriesParams,
  MedicalRecordCategoryRepository,
} from '../../domain/repositories/medicalRecordCategoryRepository.ts';
import type { MedicalRecordCategory } from '../../domain/types/medicalRecordCategory.ts';

export class MedicalRecordCategoryRepositoryImpl implements MedicalRecordCategoryRepository {
  private readonly database: Database;

  public constructor(database: Database) {
    this.database = database;
  }

  public async create(data: CreateMedicalRecordCategoryData): Promise<MedicalRecordCategory> {
    const [record] = await this.database.db
      .insert(medicalRecordCategories)
      .values({
        id: UuidService.generateUuid(),
        name: data.name,
        slug: data.slug,
        priority: data.priority,
      })
      .returning();

    if (!record) {
      throw new Error('Failed to create medical record category');
    }

    return this.mapToMedicalRecordCategory(record);
  }

  public async findById(id: string): Promise<MedicalRecordCategory | null> {
    const [record] = await this.database.db
      .select()
      .from(medicalRecordCategories)
      .where(eq(medicalRecordCategories.id, id));

    if (!record) {
      return null;
    }

    return this.mapToMedicalRecordCategory(record);
  }

  public async findMany(params: FindManyMedicalRecordCategoriesParams): Promise<MedicalRecordCategory[]> {
    const { name, page, pageSize } = params;

    const offset = (page - 1) * pageSize;

    const query = this.database.db
      .select()
      .from(medicalRecordCategories)
      .orderBy(asc(medicalRecordCategories.priority))
      .limit(pageSize)
      .offset(offset);

    if (name) {
      query.where(ilike(medicalRecordCategories.name, `%${name}%`));
    }

    const records = await query;

    return records.map((record) => this.mapToMedicalRecordCategory(record));
  }

  public async count(params: CountMedicalRecordCategoriesParams): Promise<number> {
    const { name } = params;

    const query = this.database.db.select({ count: count() }).from(medicalRecordCategories);

    if (name) {
      query.where(ilike(medicalRecordCategories.name, `%${name}%`));
    }

    const result = await query;

    return result[0]?.count ?? 0;
  }

  private mapToMedicalRecordCategory(dbRecord: typeof medicalRecordCategories.$inferSelect): MedicalRecordCategory {
    return {
      id: dbRecord.id,
      name: dbRecord.name,
      slug: dbRecord.slug,
      priority: dbRecord.priority,
    };
  }
}

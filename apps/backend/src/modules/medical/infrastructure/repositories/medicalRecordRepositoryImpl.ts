import { count, eq, ilike, desc } from 'drizzle-orm';

import { UuidService } from '../../../../common/uuid/uuidService.ts';
import type { Database } from '../../../../infrastructure/database/database.ts';
import { medicalRecords, medicalRecordCategories, medicalFiles } from '../../../../infrastructure/database/schema.ts';
import type {
  CountMedicalRecordsParams,
  CreateMedicalRecordData,
  FindManyMedicalRecordsParams,
  MedicalRecordRepository,
  UpdateMedicalRecordData,
} from '../../domain/repositories/medicalRecordRepository.ts';
import type { MedicalRecord } from '../../domain/types/medicalRecord.ts';

export class MedicalRecordRepositoryImpl implements MedicalRecordRepository {
  private readonly database: Database;

  public constructor(database: Database) {
    this.database = database;
  }

  public async create(data: CreateMedicalRecordData): Promise<MedicalRecord> {
    const [record] = await this.database.db
      .insert(medicalRecords)
      .values({
        id: UuidService.generateUuid(),
        userId: data.userId,
        fileId: data.fileId,
        name: data.name,
        categoryId: data.categoryId,
        notes: data.notes,
        examinedAt: data.examinedAt,
        examinedBy: data.examinedBy,
      })
      .returning();

    if (!record) {
      throw new Error('Failed to create medical record');
    }

    return this.mapToMedicalRecord(record);
  }

  public async update(id: string, data: UpdateMedicalRecordData): Promise<MedicalRecord> {
    const [record] = await this.database.db
      .update(medicalRecords)
      .set(data)
      .where(eq(medicalRecords.id, id))
      .returning();

    if (!record) {
      throw new Error('Failed to update medical record');
    }

    return this.mapToMedicalRecord(record);
  }

  public async findMany(params: FindManyMedicalRecordsParams): Promise<MedicalRecord[]> {
    const query = this.database.db
      .select({
        medicalRecord: medicalRecords,
        category: medicalRecordCategories,
        file: medicalFiles,
      })
      .from(medicalRecords)
      .leftJoin(medicalRecordCategories, eq(medicalRecords.categoryId, medicalRecordCategories.id))
      .leftJoin(medicalFiles, eq(medicalRecords.fileId, medicalFiles.id));

    query.where(eq(medicalRecords.userId, params.userId));

    if (params.categoryId) {
      query.where(eq(medicalRecords.categoryId, params.categoryId));
    }

    if (params.name) {
      query.where(ilike(medicalRecords.name, `%${params.name}%`));
    }

    if (params.sortField) {
      if (params.sortOrder === 'asc') {
        query.orderBy(medicalRecords[params.sortField]);
      } else {
        query.orderBy(desc(medicalRecords[params.sortField]));
      }
    } else {
      query.orderBy(desc(medicalRecords.examinedAt));
    }

    const result = await query.offset((params.page - 1) * params.pageSize).limit(params.pageSize);

    return result.map((row) => this.mapToMedicalRecordWithCategoryAndFile(row.medicalRecord, row.category, row.file));
  }

  public async findById(id: string): Promise<MedicalRecord | null> {
    const [result] = await this.database.db
      .select({
        medicalRecord: medicalRecords,
        category: medicalRecordCategories,
        file: medicalFiles,
      })
      .from(medicalRecords)
      .leftJoin(medicalRecordCategories, eq(medicalRecords.categoryId, medicalRecordCategories.id))
      .leftJoin(medicalFiles, eq(medicalRecords.fileId, medicalFiles.id))
      .where(eq(medicalRecords.id, id));

    if (!result) {
      return null;
    }

    return this.mapToMedicalRecordWithCategoryAndFile(result.medicalRecord, result.category, result.file);
  }

  public async findByFileId(fileId: string): Promise<MedicalRecord | null> {
    const [record] = await this.database.db.select().from(medicalRecords).where(eq(medicalRecords.fileId, fileId));

    if (!record) {
      return null;
    }

    return this.mapToMedicalRecord(record);
  }

  public async delete(id: string): Promise<void> {
    await this.database.db.delete(medicalRecords).where(eq(medicalRecords.id, id));
  }

  public async deleteByUserId(userId: string): Promise<void> {
    await this.database.db.delete(medicalRecords).where(eq(medicalRecords.userId, userId));
  }

  public async count(params: CountMedicalRecordsParams): Promise<number> {
    const query = this.database.db.select({ count: count() }).from(medicalRecords);

    query.where(eq(medicalRecords.userId, params.userId));

    if (params.categoryId) {
      query.where(eq(medicalRecords.categoryId, params.categoryId));
    }

    if (params.name) {
      query.where(ilike(medicalRecords.name, `%${params.name}%`));
    }

    const result = await query;

    return result[0]?.count ?? 0;
  }

  private mapToMedicalRecord(dbRecord: typeof medicalRecords.$inferSelect): MedicalRecord {
    let medicalRecord: MedicalRecord = {
      id: dbRecord.id,
      userId: dbRecord.userId,
      fileId: dbRecord.fileId,
      name: dbRecord.name,
      categoryId: dbRecord.categoryId,
      examinedAt: dbRecord.examinedAt,
      createdAt: dbRecord.createdAt,
    };

    if (dbRecord.notes) {
      medicalRecord = { ...medicalRecord, notes: dbRecord.notes };
    }

    if (dbRecord.examinedBy) {
      medicalRecord = { ...medicalRecord, examinedBy: dbRecord.examinedBy };
    }

    return medicalRecord;
  }

  private mapToMedicalRecordWithCategoryAndFile(
    dbRecord: typeof medicalRecords.$inferSelect,
    categoryRecord: typeof medicalRecordCategories.$inferSelect | null,
    fileRecord: typeof medicalFiles.$inferSelect | null,
  ): MedicalRecord {
    let medicalRecord: MedicalRecord = {
      id: dbRecord.id,
      userId: dbRecord.userId,
      fileId: dbRecord.fileId,
      name: dbRecord.name,
      categoryId: dbRecord.categoryId,
      examinedAt: dbRecord.examinedAt,
      createdAt: dbRecord.createdAt,
    };

    if (dbRecord.notes) {
      medicalRecord = { ...medicalRecord, notes: dbRecord.notes };
    }

    if (dbRecord.examinedBy) {
      medicalRecord = { ...medicalRecord, examinedBy: dbRecord.examinedBy };
    }

    if (categoryRecord) {
      medicalRecord = {
        ...medicalRecord,
        category: {
          id: categoryRecord.id,
          name: categoryRecord.name,
          slug: categoryRecord.slug,
          priority: categoryRecord.priority,
        },
      };
    }

    if (fileRecord) {
      medicalRecord = {
        ...medicalRecord,
        file: {
          id: fileRecord.id,
          userId: fileRecord.userId,
          name: fileRecord.name,
          size: fileRecord.size,
          createdAt: fileRecord.createdAt,
        },
      };
    }

    return medicalRecord;
  }
}

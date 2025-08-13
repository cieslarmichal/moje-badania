import { and, count, eq } from 'drizzle-orm';

import { UuidService } from '../../../../common/uuid/uuidService.ts';
import type { Database } from '../../../../infrastructure/database/database.ts';
import { labResults, medicalRecords } from '../../../../infrastructure/database/schema.ts';
import type {
  LabResultRepository,
  CreateLabResultData,
  FindManyLabResultsParams,
  UpdateLabResultData,
  CountLabResultsParams,
} from '../../domain/repositories/labResultRepository.ts';
import type { LabResult } from '../../domain/types/labResult.ts';

export class LabResultRepositoryImpl implements LabResultRepository {
  private readonly database: Database;

  public constructor(database: Database) {
    this.database = database;
  }

  public async create(data: CreateLabResultData): Promise<LabResult> {
    const [record] = await this.database.db
      .insert(labResults)
      .values({
        id: UuidService.generateUuid(),
        medicalRecordId: data.medicalRecordId,
        parameterId: data.parameterId,
        value: data.value,
        normalMin: data.normalMin,
        normalMax: data.normalMax,
      })
      .returning();

    if (!record) {
      throw new Error('Failed to create lab result');
    }

    return this.mapToLabResult(record);
  }

  public async createMany(data: CreateLabResultData[]): Promise<LabResult[]> {
    if (data.length === 0) {
      return [];
    }

    const records = await this.database.db
      .insert(labResults)
      .values(
        data.map((labResult) => ({
          id: UuidService.generateUuid(),
          medicalRecordId: labResult.medicalRecordId,
          parameterId: labResult.parameterId,
          value: labResult.value,
          normalMin: labResult.normalMin,
          normalMax: labResult.normalMax,
        })),
      )
      .returning();

    if (records.length !== data.length) {
      throw new Error('Failed to create all lab results');
    }

    return records.map((record) => this.mapToLabResult(record));
  }

  public async update(id: string, data: UpdateLabResultData): Promise<LabResult> {
    const [record] = await this.database.db.update(labResults).set(data).where(eq(labResults.id, id)).returning();

    if (!record) {
      throw new Error('Failed to update lab result');
    }

    return this.mapToLabResult(record);
  }

  public async findMany(params: FindManyLabResultsParams): Promise<LabResult[]> {
    const conditions = [eq(medicalRecords.userId, params.userId)];

    if (params.parameterId) {
      conditions.push(eq(labResults.parameterId, params.parameterId));
    }

    const result = await this.database.db
      .select({ labResult: labResults })
      .from(labResults)
      .innerJoin(medicalRecords, eq(labResults.medicalRecordId, medicalRecords.id))
      .where(and(...conditions))
      .orderBy(labResults.id)
      .offset((params.page - 1) * params.pageSize)
      .limit(params.pageSize);

    return result.map((row) => this.mapToLabResult(row.labResult));
  }

  public async findById(id: string): Promise<LabResult | null> {
    const [record] = await this.database.db.select().from(labResults).where(eq(labResults.id, id));

    if (!record) {
      return null;
    }

    return this.mapToLabResult(record);
  }

  public async delete(id: string): Promise<void> {
    await this.database.db.delete(labResults).where(eq(labResults.id, id));
  }

  public async count(params: CountLabResultsParams): Promise<number> {
    const conditions = [eq(medicalRecords.userId, params.userId)];

    if (params.parameterId) {
      conditions.push(eq(labResults.parameterId, params.parameterId));
    }

    const result = await this.database.db
      .select({ count: count() })
      .from(labResults)
      .innerJoin(medicalRecords, eq(labResults.medicalRecordId, medicalRecords.id))
      .where(and(...conditions));

    return result[0]?.count ?? 0;
  }

  private mapToLabResult(dbRecord: typeof labResults.$inferSelect): LabResult {
    let labResult: LabResult = {
      id: dbRecord.id,
      medicalRecordId: dbRecord.medicalRecordId,
      parameterId: dbRecord.parameterId,
      value: dbRecord.value,
    };

    if (dbRecord.normalMin !== null) {
      labResult = { ...labResult, normalMin: dbRecord.normalMin };
    }

    if (dbRecord.normalMax !== null) {
      labResult = { ...labResult, normalMax: dbRecord.normalMax };
    }

    return labResult;
  }
}

import { and, eq } from 'drizzle-orm';

import { UuidService } from '../../../../common/uuid/uuidService.ts';
import type { Database } from '../../../../infrastructure/database/database.ts';
import { bloodResults } from '../../../../infrastructure/database/schema.ts';
import type {
  BloodResultRepository,
  CreateBloodResultData,
  FindManyBloodResultsParams,
  UpdateBloodResultData,
} from '../../domain/repositories/bloodResultRepository.ts';
import type { BloodResult } from '../../domain/types/bloodResult.ts';

export class BloodResultRepositoryImpl implements BloodResultRepository {
  private readonly database: Database;

  public constructor(database: Database) {
    this.database = database;
  }

  public async create(data: CreateBloodResultData): Promise<BloodResult> {
    const [record] = await this.database.db
      .insert(bloodResults)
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
      throw new Error('Failed to create blood result');
    }

    return this.mapToBloodResult(record);
  }

  public async createMany(data: CreateBloodResultData[]): Promise<BloodResult[]> {
    if (data.length === 0) {
      return [];
    }

    const records = await this.database.db
      .insert(bloodResults)
      .values(
        data.map((bloodResult) => ({
          id: UuidService.generateUuid(),
          medicalRecordId: bloodResult.medicalRecordId,
          parameterId: bloodResult.parameterId,
          value: bloodResult.value,
          normalMin: bloodResult.normalMin,
          normalMax: bloodResult.normalMax,
        })),
      )
      .returning();

    if (records.length !== data.length) {
      throw new Error('Failed to create all blood results');
    }

    return records.map((record) => this.mapToBloodResult(record));
  }

  public async update(id: string, data: UpdateBloodResultData): Promise<BloodResult> {
    const [record] = await this.database.db.update(bloodResults).set(data).where(eq(bloodResults.id, id)).returning();

    if (!record) {
      throw new Error('Failed to update blood result');
    }

    return this.mapToBloodResult(record);
  }

  public async findMany(params: FindManyBloodResultsParams): Promise<BloodResult[]> {
    const query = this.database.db.select().from(bloodResults);

    const conditions = [];

    if (params.parameterId) {
      conditions.push(eq(bloodResults.parameterId, params.parameterId));
    }

    if (params.medicalRecordId) {
      conditions.push(eq(bloodResults.medicalRecordId, params.medicalRecordId));
    }

    if (conditions.length > 0) {
      query.where(and(...conditions));
    }

    const result = await query
      .orderBy(bloodResults.id)
      .offset((params.page - 1) * params.pageSize)
      .limit(params.pageSize);

    return result.map((record) => this.mapToBloodResult(record));
  }

  public async findById(id: string): Promise<BloodResult | null> {
    const [record] = await this.database.db.select().from(bloodResults).where(eq(bloodResults.id, id));

    if (!record) {
      return null;
    }

    return this.mapToBloodResult(record);
  }

  public async delete(id: string): Promise<void> {
    await this.database.db.delete(bloodResults).where(eq(bloodResults.id, id));
  }

  private mapToBloodResult(dbRecord: typeof bloodResults.$inferSelect): BloodResult {
    return {
      id: dbRecord.id,
      medicalRecordId: dbRecord.medicalRecordId,
      parameterId: dbRecord.parameterId,
      value: dbRecord.value,
      normalMin: dbRecord.normalMin,
      normalMax: dbRecord.normalMax,
    };
  }
}

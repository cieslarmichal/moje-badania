import { and, count, eq, ilike, inArray } from 'drizzle-orm';

import { UuidService } from '../../../../common/uuid/uuidService.ts';
import type { Database } from '../../../../infrastructure/database/database.ts';
import { labParameters, labResults, medicalRecords } from '../../../../infrastructure/database/schema.ts';
import type {
  LabParameterRepository,
  CreateLabParameterData,
  FindManyLabParametersParams,
  CountLabParametersParams,
} from '../../domain/repositories/labParameterRepository.ts';
import type { LabParameter } from '../../domain/types/labParameter.ts';

export class LabParameterRepositoryImpl implements LabParameterRepository {
  private readonly database: Database;

  public constructor(database: Database) {
    this.database = database;
  }

  public async create(data: CreateLabParameterData): Promise<LabParameter> {
    const [record] = await this.database.db
      .insert(labParameters)
      .values({
        id: UuidService.generateUuid(),
        name: data.name,
        unit: data.unit,
      })
      .returning();

    if (!record) {
      throw new Error('Failed to create lab parameter');
    }

    return this.mapToLabParameter(record);
  }

  public async findMany(params: FindManyLabParametersParams): Promise<LabParameter[]> {
    const { userId, name, page, pageSize } = params;

    const conditions = [];

    if (userId) {
      const userLabParameterIds = this.database.db
        .selectDistinct({ parameterId: labResults.parameterId })
        .from(labResults)
        .innerJoin(medicalRecords, eq(labResults.medicalRecordId, medicalRecords.id))
        .where(eq(medicalRecords.userId, userId));

      conditions.push(inArray(labParameters.id, userLabParameterIds));
    }

    if (name) {
      conditions.push(ilike(labParameters.name, `%${name}%`));
    }

    const query = this.database.db.select().from(labParameters);

    if (conditions.length > 0) {
      query.where(conditions.length === 1 ? conditions[0] : and(...conditions));
    }

    const result = await query
      .orderBy(labParameters.name)
      .offset((page - 1) * pageSize)
      .limit(pageSize);

    return result.map((record) => this.mapToLabParameter(record));
  }

  public async findById(id: string): Promise<LabParameter | null> {
    const [record] = await this.database.db.select().from(labParameters).where(eq(labParameters.id, id));

    if (!record) {
      return null;
    }

    return this.mapToLabParameter(record);
  }

  public async count(params: CountLabParametersParams): Promise<number> {
    const { userId, name } = params;

    const conditions = [];

    if (userId) {
      const userLabParameterIds = this.database.db
        .selectDistinct({ parameterId: labResults.parameterId })
        .from(labResults)
        .innerJoin(medicalRecords, eq(labResults.medicalRecordId, medicalRecords.id))
        .where(eq(medicalRecords.userId, userId));

      conditions.push(inArray(labParameters.id, userLabParameterIds));
    }

    if (name) {
      conditions.push(ilike(labParameters.name, `%${name}%`));
    }

    const query = this.database.db.select({ count: count() }).from(labParameters);

    if (conditions.length > 0) {
      query.where(conditions.length === 1 ? conditions[0] : and(...conditions));
    }

    const result = await query;

    return result[0]?.count ?? 0;
  }

  private mapToLabParameter(dbRecord: typeof labParameters.$inferSelect): LabParameter {
    return {
      id: dbRecord.id,
      name: dbRecord.name,
      unit: dbRecord.unit,
    };
  }
}

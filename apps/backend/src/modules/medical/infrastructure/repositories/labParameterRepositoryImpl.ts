import { count, eq, ilike } from 'drizzle-orm';

import { UuidService } from '../../../../common/uuid/uuidService.ts';
import type { Database } from '../../../../infrastructure/database/database.ts';
import { labParameters } from '../../../../infrastructure/database/schema.ts';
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
    const query = this.database.db.select().from(labParameters);

    if (params.name) {
      query.where(ilike(labParameters.name, `%${params.name}%`));
    }

    const result = await query
      .orderBy(labParameters.name)
      .offset((params.page - 1) * params.pageSize)
      .limit(params.pageSize);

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
    const query = this.database.db.select({ count: count() }).from(labParameters);

    if (params.name) {
      query.where(ilike(labParameters.name, `%${params.name}%`));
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

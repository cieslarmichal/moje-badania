import { eq, ilike } from 'drizzle-orm';

import { UuidService } from '../../../../common/uuid/uuidService.ts';
import type { Database } from '../../../../infrastructure/database/database.ts';
import { bloodParameters } from '../../../../infrastructure/database/schema.ts';
import type {
  BloodParameterRepository,
  CreateBloodParameterData,
  FindManyBloodParametersParams,
} from '../../domain/repositories/bloodParameterRepository.ts';
import type { BloodParameter } from '../../domain/types/bloodParameter.ts';

export class BloodParameterRepositoryImpl implements BloodParameterRepository {
  private readonly database: Database;

  public constructor(database: Database) {
    this.database = database;
  }

  public async create(data: CreateBloodParameterData): Promise<BloodParameter> {
    const [record] = await this.database.db
      .insert(bloodParameters)
      .values({
        id: UuidService.generateUuid(),
        name: data.name,
        unit: data.unit,
      })
      .returning();

    if (!record) {
      throw new Error('Failed to create blood parameter');
    }

    return this.mapToBloodParameter(record);
  }

  public async findMany(params: FindManyBloodParametersParams): Promise<BloodParameter[]> {
    const query = this.database.db.select().from(bloodParameters);

    if (params.name) {
      query.where(ilike(bloodParameters.name, `%${params.name}%`));
    }

    const result = await query
      .orderBy(bloodParameters.name)
      .offset((params.page - 1) * params.pageSize)
      .limit(params.pageSize);

    return result.map((record) => this.mapToBloodParameter(record));
  }

  public async findById(id: string): Promise<BloodParameter | null> {
    const [record] = await this.database.db.select().from(bloodParameters).where(eq(bloodParameters.id, id));

    if (!record) {
      return null;
    }

    return this.mapToBloodParameter(record);
  }

  private mapToBloodParameter(dbRecord: typeof bloodParameters.$inferSelect): BloodParameter {
    return {
      id: dbRecord.id,
      name: dbRecord.name,
      unit: dbRecord.unit,
    };
  }
}

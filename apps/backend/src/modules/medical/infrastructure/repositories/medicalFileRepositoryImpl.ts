import { eq } from 'drizzle-orm';

import { UuidService } from '../../../../common/uuid/uuidService.ts';
import type { Database } from '../../../../infrastructure/database/database.ts';
import { medicalFiles } from '../../../../infrastructure/database/schema.ts';
import type { CreateMedicalFileData, MedicalFileRepository } from '../../domain/repositories/medicalFileRepository.ts';
import type { MedicalFile } from '../../domain/types/medicalFile.ts';

export class MedicalFileRepositoryImpl implements MedicalFileRepository {
  private readonly database: Database;

  public constructor(database: Database) {
    this.database = database;
  }

  public async create(data: CreateMedicalFileData): Promise<MedicalFile> {
    const [record] = await this.database.db
      .insert(medicalFiles)
      .values({
        id: UuidService.generateUuid(),
        userId: data.userId,
        name: data.name,
        size: data.size,
      })
      .returning();

    if (!record) {
      throw new Error('Failed to create medical file');
    }

    return this.mapToMedicalFile(record);
  }

  public async findById(id: string): Promise<MedicalFile | null> {
    const [record] = await this.database.db.select().from(medicalFiles).where(eq(medicalFiles.id, id));

    if (!record) {
      return null;
    }

    return this.mapToMedicalFile(record);
  }

  public async delete(id: string): Promise<void> {
    await this.database.db.delete(medicalFiles).where(eq(medicalFiles.id, id));
  }

  public async deleteByUserId(userId: string): Promise<void> {
    await this.database.db.delete(medicalFiles).where(eq(medicalFiles.userId, userId));
  }

  private mapToMedicalFile(dbRecord: typeof medicalFiles.$inferSelect): MedicalFile {
    return {
      id: dbRecord.id,
      userId: dbRecord.userId,
      name: dbRecord.name,
      size: dbRecord.size,
      createdAt: dbRecord.createdAt,
    };
  }
}

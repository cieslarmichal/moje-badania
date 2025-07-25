import { eq } from 'drizzle-orm';

import { UuidService } from '../../../../common/uuid/uuidService.ts';
import type { Database } from '../../../../infrastructure/database/database.ts';
import { medicalDocuments } from '../../../../infrastructure/database/schema.ts';
import type {
  CreateMedicalDocumentData,
  FindManyMedicalDocumentsParams,
  MedicalDocumentRepository,
  UpdateMedicalDocumentData,
} from '../../domain/repositories/medicalDocumentRepository.ts';
import type { MedicalDocument } from '../../domain/types/medicalDocument.ts';

export class MedicalDocumentRepositoryImpl implements MedicalDocumentRepository {
  private readonly database: Database;

  public constructor(database: Database) {
    this.database = database;
  }

  public async create(data: CreateMedicalDocumentData): Promise<MedicalDocument> {
    const [document] = await this.database.db
      .insert(medicalDocuments)
      .values({
        id: UuidService.generateUuid(),
        userId: data.userId,
        documentId: data.documentId,
        fileName: data.fileName,
        type: data.type,
        notes: data.notes,
        examinedAt: data.examinedAt,
      })
      .returning();

    if (!document) {
      throw new Error('Failed to create medical document');
    }

    return this.mapToMedicalDocument(document);
  }

  public async update(id: string, data: UpdateMedicalDocumentData): Promise<MedicalDocument> {
    const [document] = await this.database.db
      .update(medicalDocuments)
      .set(data)
      .where(eq(medicalDocuments.id, id))
      .returning();

    if (!document) {
      throw new Error('Failed to update medical document');
    }

    return this.mapToMedicalDocument(document);
  }

  public async findMany(params: FindManyMedicalDocumentsParams): Promise<MedicalDocument[]> {
    const query = this.database.db.select().from(medicalDocuments);

    if (params.userId) {
      query.where(eq(medicalDocuments.userId, params.userId));
    }

    if (params.type) {
      query.where(eq(medicalDocuments.type, params.type));
    }

    const result = await query;

    return result.map((document) => this.mapToMedicalDocument(document));
  }

  public async findById(id: string): Promise<MedicalDocument | null> {
    const [document] = await this.database.db.select().from(medicalDocuments).where(eq(medicalDocuments.id, id));

    if (!document) {
      return null;
    }

    return this.mapToMedicalDocument(document);
  }

  public async delete(id: string): Promise<void> {
    await this.database.db.delete(medicalDocuments).where(eq(medicalDocuments.id, id));
  }

  public async deleteByUserId(userId: string): Promise<void> {
    await this.database.db.delete(medicalDocuments).where(eq(medicalDocuments.userId, userId));
  }

  private mapToMedicalDocument(dbDocument: typeof medicalDocuments.$inferSelect): MedicalDocument {
    return {
      id: dbDocument.id,
      userId: dbDocument.userId,
      documentId: dbDocument.documentId,
      fileName: dbDocument.fileName,
      type: dbDocument.type,
      notes: dbDocument.notes,
      examinedAt: dbDocument.examinedAt,
      createdAt: dbDocument.createdAt,
    };
  }
}

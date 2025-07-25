import type { MedicalDocument } from '../types/medicalDocument.ts';

export interface CreateMedicalDocumentData {
  readonly userId: string;
  readonly documentId: string;
  readonly fileName: string;
  readonly type: string;
  readonly notes: string;
  readonly examinedAt: Date;
}

export interface UpdateMedicalDocumentData {
  readonly notes?: string;
  readonly examinedAt?: Date;
}

export interface FindManyMedicalDocumentsParams {
  readonly userId: string;
  readonly type?: string;
}

export interface MedicalDocumentRepository {
  create(data: CreateMedicalDocumentData): Promise<MedicalDocument>;
  update(id: string, data: UpdateMedicalDocumentData): Promise<MedicalDocument>;
  findMany(params: FindManyMedicalDocumentsParams): Promise<MedicalDocument[]>;
  findById(id: string): Promise<MedicalDocument | null>;
  delete(id: string): Promise<void>;
  deleteByUserId(userId: string): Promise<void>;
}

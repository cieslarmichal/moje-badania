import type { MedicalRecord, MedicalRecordType } from '../types/medicalRecord.ts';

export interface CreateMedicalRecordData {
  readonly userId: string;
  readonly fileId: string;
  readonly fileName: string;
  readonly type: MedicalRecordType;
  readonly notes: string;
  readonly examinedAt: Date;
  readonly examinedBy: string;
}

export interface UpdateMedicalRecordData {
  readonly notes?: string;
  readonly examinedAt?: Date;
  readonly examinedBy?: string;
}

export interface FindManyMedicalRecordsParams {
  readonly userId: string;
  readonly page: number;
  readonly pageSize: number;
  readonly type?: string;
}

export interface MedicalRecordRepository {
  create(data: CreateMedicalRecordData): Promise<MedicalRecord>;
  update(id: string, data: UpdateMedicalRecordData): Promise<MedicalRecord>;
  findMany(params: FindManyMedicalRecordsParams): Promise<MedicalRecord[]>;
  findById(id: string): Promise<MedicalRecord | null>;
  findByFileId(fileId: string): Promise<MedicalRecord | null>;
  delete(id: string): Promise<void>;
  deleteByUserId(userId: string): Promise<void>;
}

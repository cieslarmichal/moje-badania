import type { MedicalRecord } from '../types/medicalRecord.ts';

export interface CreateMedicalRecordData {
  readonly userId: string;
  readonly fileId: string;
  readonly fileName: string;
  readonly categoryId: string;
  readonly notes?: string | undefined;
  readonly examinedBy?: string | undefined;
  readonly examinedAt: Date;
}

export interface UpdateMedicalRecordData {
  readonly notes?: string | undefined;
  readonly examinedAt?: Date | undefined;
  readonly examinedBy?: string | undefined;
}

export interface FindManyMedicalRecordsParams {
  readonly userId: string;
  readonly categoryId?: string | undefined;
  readonly fileName?: string | undefined;
  readonly page: number;
  readonly pageSize: number;
}

export interface CountMedicalRecordsParams {
  readonly userId: string;
  readonly categoryId?: string | undefined;
  readonly fileName?: string | undefined;
}

export interface MedicalRecordRepository {
  create(data: CreateMedicalRecordData): Promise<MedicalRecord>;
  update(id: string, data: UpdateMedicalRecordData): Promise<MedicalRecord>;
  findMany(params: FindManyMedicalRecordsParams): Promise<MedicalRecord[]>;
  findById(id: string): Promise<MedicalRecord | null>;
  findByFileId(fileId: string): Promise<MedicalRecord | null>;
  delete(id: string): Promise<void>;
  deleteByUserId(userId: string): Promise<void>;
  count(params: CountMedicalRecordsParams): Promise<number>;
}

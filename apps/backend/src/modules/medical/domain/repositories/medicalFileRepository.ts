import type { MedicalFile } from '../types/medicalFile.ts';

export interface CreateMedicalFileData {
  readonly userId: string;
  readonly name: string;
  readonly size: number;
}

export interface MedicalFileRepository {
  create(data: CreateMedicalFileData): Promise<MedicalFile>;
  findById(id: string): Promise<MedicalFile | null>;
  delete(id: string): Promise<void>;
  deleteByUserId(userId: string): Promise<void>;
}

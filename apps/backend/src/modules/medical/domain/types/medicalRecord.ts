import type { MedicalFile } from './medicalFile.ts';
import type { MedicalRecordCategory } from './medicalRecordCategory.ts';

export interface MedicalRecord {
  readonly id: string;
  readonly userId: string;
  readonly fileId: string;
  readonly name: string;
  readonly categoryId: string;
  readonly category?: MedicalRecordCategory;
  readonly file?: MedicalFile;
  readonly notes?: string | undefined;
  readonly examinedBy?: string | undefined;
  readonly examinedAt: Date;
  readonly createdAt: Date;
}

import type { MedicalRecordCategory } from './medicalRecordCategory.ts';

export interface MedicalRecord {
  readonly id: string;
  readonly userId: string;
  readonly fileId: string;
  readonly fileName: string;
  readonly categoryId: string;
  readonly category?: MedicalRecordCategory;
  readonly notes?: string | undefined;
  readonly examinedBy?: string | undefined;
  readonly examinedAt: Date;
  readonly createdAt: Date;
}

export interface MedicalRecord {
  readonly id: string;
  readonly userId: string;
  readonly fileId: string;
  readonly fileName: string;
  readonly categoryId: string;
  readonly notes?: string | undefined;
  readonly examinedBy?: string | undefined;
  readonly examinedAt: Date;
  readonly createdAt: Date;
}

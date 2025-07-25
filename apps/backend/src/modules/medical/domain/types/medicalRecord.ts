export interface MedicalRecord {
  readonly id: string;
  readonly userId: string;
  readonly fileId: string;
  readonly fileName: string;
  readonly type: string;
  readonly notes: string;
  readonly examinedAt: Date;
  readonly createdAt: Date;
}

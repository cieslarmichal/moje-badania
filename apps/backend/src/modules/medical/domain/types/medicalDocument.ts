export interface MedicalDocument {
  readonly id: string;
  readonly userId: string;
  readonly documentId: string;
  readonly fileName: string;
  readonly type: string;
  readonly notes: string;
  readonly examinedAt: Date;
  readonly createdAt: Date;
}

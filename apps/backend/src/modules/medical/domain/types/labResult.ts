export interface LabResult {
  readonly id: string;
  readonly medicalRecordId: string;
  readonly parameterId: string;
  readonly value: number;
  readonly normalMin?: number | undefined;
  readonly normalMax?: number | undefined;
  readonly examinedAt: Date;
}

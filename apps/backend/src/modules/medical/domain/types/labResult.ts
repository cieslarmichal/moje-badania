export interface LabResult {
  readonly id: string;
  readonly medicalRecordId: string;
  readonly parameterId: string;
  readonly value: string;
  readonly normalMin?: number | undefined;
  readonly normalMax?: number | undefined;
}

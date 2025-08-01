export interface BloodResult {
  readonly id: string;
  readonly medicalRecordId: string;
  readonly parameterId: string;
  readonly value: string;
  readonly normalMin: string;
  readonly normalMax: string;
  readonly flag: string;
}

export interface MedicalFile {
  readonly id: string;
  readonly userId: string;
  readonly name: string;
  readonly size: number;
  readonly createdAt: Date;
}

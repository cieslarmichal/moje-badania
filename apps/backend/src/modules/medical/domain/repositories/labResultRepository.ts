import type { LabResult } from '../types/labResult.ts';

export interface CreateLabResultData {
  readonly medicalRecordId: string;
  readonly parameterId: string;
  readonly value: number;
  readonly normalMin?: number | undefined;
  readonly normalMax?: number | undefined;
  readonly examinedAt: Date;
}

export interface UpdateLabResultData {
  readonly value?: number | undefined;
  readonly normalMin?: number | undefined;
  readonly normalMax?: number | undefined;
}

export interface FindManyLabResultsParams {
  readonly userId: string;
  readonly parameterId: string;
  readonly examinedAfter?: Date | undefined;
  readonly examinedBefore?: Date | undefined;
}

export interface LabResultRepository {
  create(data: CreateLabResultData): Promise<LabResult>;
  createMany(data: CreateLabResultData[]): Promise<LabResult[]>;
  update(id: string, data: UpdateLabResultData): Promise<LabResult>;
  findMany(params: FindManyLabResultsParams): Promise<LabResult[]>;
  findById(id: string): Promise<LabResult | null>;
  delete(id: string): Promise<void>;
}

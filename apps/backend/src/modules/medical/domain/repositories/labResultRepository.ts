import type { LabResult } from '../types/labResult.ts';

export interface CreateLabResultData {
  readonly medicalRecordId: string;
  readonly parameterId: string;
  readonly value: string;
  readonly normalMin: string | null;
  readonly normalMax: string | null;
}

export interface UpdateLabResultData {
  readonly value?: string;
  readonly normalMin?: string | null;
  readonly normalMax?: string | null;
}

export interface FindManyLabResultsParams {
  readonly page: number;
  readonly pageSize: number;
  readonly parameterId?: string;
  readonly medicalRecordId?: string;
}

export interface LabResultRepository {
  create(data: CreateLabResultData): Promise<LabResult>;
  createMany(data: CreateLabResultData[]): Promise<LabResult[]>;
  update(id: string, data: UpdateLabResultData): Promise<LabResult>;
  findMany(params: FindManyLabResultsParams): Promise<LabResult[]>;
  findById(id: string): Promise<LabResult | null>;
  delete(id: string): Promise<void>;
}

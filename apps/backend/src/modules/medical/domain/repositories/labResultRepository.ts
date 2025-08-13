import type { LabResult } from '../types/labResult.ts';

export interface CreateLabResultData {
  readonly medicalRecordId: string;
  readonly parameterId: string;
  readonly value: string;
  readonly normalMin?: number | undefined;
  readonly normalMax?: number | undefined;
}

export interface UpdateLabResultData {
  readonly value?: string;
  readonly normalMin?: number | undefined;
  readonly normalMax?: number | undefined;
}

export interface FindManyLabResultsParams {
  readonly page: number;
  readonly pageSize: number;
  readonly parameterId?: string | undefined;
  readonly userId?: string | undefined;
}

export interface CountLabResultsParams {
  readonly parameterId?: string;
  readonly userId?: string;
}

export interface LabResultRepository {
  create(data: CreateLabResultData): Promise<LabResult>;
  createMany(data: CreateLabResultData[]): Promise<LabResult[]>;
  update(id: string, data: UpdateLabResultData): Promise<LabResult>;
  findMany(params: FindManyLabResultsParams): Promise<LabResult[]>;
  findById(id: string): Promise<LabResult | null>;
  delete(id: string): Promise<void>;
  count(params: CountLabResultsParams): Promise<number>;
}

import type { BloodResult } from '../types/bloodResult.ts';

export interface CreateBloodResultData {
  readonly medicalRecordId: string;
  readonly parameterId: string;
  readonly value: string;
  readonly normalMin: string;
  readonly normalMax: string;
}

export interface UpdateBloodResultData {
  readonly value?: string;
  readonly normalMin?: string;
  readonly normalMax?: string;
}

export interface FindManyBloodResultsParams {
  readonly page: number;
  readonly pageSize: number;
  readonly parameterId?: string;
  readonly medicalRecordId?: string;
}

export interface BloodResultRepository {
  create(data: CreateBloodResultData): Promise<BloodResult>;
  createMany(data: CreateBloodResultData[]): Promise<BloodResult[]>;
  update(id: string, data: UpdateBloodResultData): Promise<BloodResult>;
  findMany(params: FindManyBloodResultsParams): Promise<BloodResult[]>;
  findById(id: string): Promise<BloodResult | null>;
  delete(id: string): Promise<void>;
}

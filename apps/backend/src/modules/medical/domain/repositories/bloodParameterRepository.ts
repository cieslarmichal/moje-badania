import type { BloodParameter } from '../types/bloodParameter.ts';

export interface CreateBloodParameterData {
  readonly name: string;
  readonly unit: string;
}

export interface FindManyBloodParametersParams {
  readonly page: number;
  readonly pageSize: number;
  readonly name?: string;
}

export interface BloodParameterRepository {
  create(data: CreateBloodParameterData): Promise<BloodParameter>;
  findMany(params: FindManyBloodParametersParams): Promise<BloodParameter[]>;
  findById(id: string): Promise<BloodParameter | null>;
}

import type { LabParameter } from '../types/labParameter.ts';

export interface CreateLabParameterData {
  readonly name: string;
  readonly unit: string;
}

export interface FindManyLabParametersParams {
  readonly page: number;
  readonly pageSize: number;
  readonly name?: string;
}

export interface LabParameterRepository {
  create(data: CreateLabParameterData): Promise<LabParameter>;
  findMany(params: FindManyLabParametersParams): Promise<LabParameter[]>;
  findById(id: string): Promise<LabParameter | null>;
}

import type { LabParameter } from '../types/labParameter.ts';

export interface CreateLabParameterData {
  readonly name: string;
  readonly unit: string;
}

export interface FindManyLabParametersParams {
  readonly name?: string | undefined;
  readonly userId?: string | undefined;
  readonly page: number;
  readonly pageSize: number;
}

export interface CountLabParametersParams {
  readonly name?: string | undefined;
  readonly userId?: string | undefined;
}

export interface LabParameterRepository {
  create(data: CreateLabParameterData): Promise<LabParameter>;
  findMany(params: FindManyLabParametersParams): Promise<LabParameter[]>;
  findById(id: string): Promise<LabParameter | null>;
  count(params: CountLabParametersParams): Promise<number>;
}

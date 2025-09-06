import type { LabParameterRepository } from '../domain/repositories/labParameterRepository.ts';
import type { LabParameter } from '../domain/types/labParameter.ts';

export interface FindLabParametersActionPayload {
  readonly name?: string | undefined;
  readonly page: number;
  readonly pageSize: number;
}

export interface FindLabParametersActionResult {
  readonly data: LabParameter[];
  readonly total: number;
}

export class FindLabParametersAction {
  private readonly labParameterRepository: LabParameterRepository;

  public constructor(labParameterRepository: LabParameterRepository) {
    this.labParameterRepository = labParameterRepository;
  }

  public async execute(payload: FindLabParametersActionPayload): Promise<FindLabParametersActionResult> {
    const { name, page, pageSize } = payload;

    const [data, total] = await Promise.all([
      this.labParameterRepository.findMany({ name, page, pageSize }),
      this.labParameterRepository.count({ name }),
    ]);

    return { data, total };
  }
}

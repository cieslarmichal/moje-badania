import type { LabResultRepository } from '../domain/repositories/labResultRepository.ts';
import type { LabResult } from '../domain/types/labResult.ts';

export interface FindLabResultsActionPayload {
  readonly userId: string;
  readonly parameterId: string;
  readonly examinedAfter?: Date | undefined;
  readonly examinedBefore?: Date | undefined;
}

export class FindLabResultsAction {
  private readonly labResultRepository: LabResultRepository;

  public constructor(labResultRepository: LabResultRepository) {
    this.labResultRepository = labResultRepository;
  }

  public async execute(payload: FindLabResultsActionPayload): Promise<LabResult[]> {
    const { parameterId, userId, examinedAfter, examinedBefore } = payload;

    return this.labResultRepository.findMany({ parameterId, userId, examinedAfter, examinedBefore });
  }
}

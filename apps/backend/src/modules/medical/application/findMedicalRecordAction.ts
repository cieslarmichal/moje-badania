import { ResourceNotFoundError } from '../../../common/errors/resourceNotFoundError.ts';
import type { MedicalRecordRepository } from '../domain/repositories/medicalRecordRepository.ts';
import type { MedicalRecord } from '../domain/types/medicalRecord.ts';

export interface FindMedicalRecordActionPayload {
  readonly medicalRecordId: string;
  readonly userId: string;
}

export class FindMedicalRecordAction {
  private readonly medicalRecordRepository: MedicalRecordRepository;

  public constructor(medicalRecordRepository: MedicalRecordRepository) {
    this.medicalRecordRepository = medicalRecordRepository;
  }

  public async execute(payload: FindMedicalRecordActionPayload): Promise<MedicalRecord> {
    const { medicalRecordId, userId } = payload;

    const medicalRecord = await this.medicalRecordRepository.findById(medicalRecordId);

    if (!medicalRecord) {
      throw new ResourceNotFoundError({
        resource: 'MedicalRecord',
        id: medicalRecordId,
        userId,
      });
    }

    if (medicalRecord.userId !== userId) {
      throw new ResourceNotFoundError({
        resource: 'MedicalRecord',
        id: medicalRecordId,
        userId,
      });
    }

    return medicalRecord;
  }
}

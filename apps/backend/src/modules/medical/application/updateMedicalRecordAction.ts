import { ResourceNotFoundError } from '../../../common/errors/resourceNotFoundError.ts';
import type { LoggerService } from '../../../common/logger/loggerService.ts';
import type { UserRepository } from '../../user/domain/repositories/userRepository.ts';
import type { MedicalRecordRepository, UpdateMedicalRecordData } from '../domain/repositories/medicalRecordRepository.ts';
import type { MedicalRecord } from '../domain/types/medicalRecord.ts';

export interface UpdateMedicalRecordActionPayload {
  readonly userId: string;
  readonly medicalRecordId: string;
  readonly data: UpdateMedicalRecordData;
}

export interface UpdateMedicalRecordActionResult {
  readonly medicalRecord: MedicalRecord;
}

export class UpdateMedicalRecordAction {
  private readonly userRepository: UserRepository;
  private readonly medicalRecordRepository: MedicalRecordRepository;
  private readonly loggerService: LoggerService;

  public constructor(
    userRepository: UserRepository,
    medicalRecordRepository: MedicalRecordRepository,
    loggerService: LoggerService,
  ) {
    this.userRepository = userRepository;
    this.medicalRecordRepository = medicalRecordRepository;
    this.loggerService = loggerService;
  }

  public async execute({
    userId,
    medicalRecordId,
    data,
  }: UpdateMedicalRecordActionPayload): Promise<UpdateMedicalRecordActionResult> {
    this.loggerService.debug({
      message: 'Updating medical record...',
      userId,
      medicalRecordId,
      data,
    });

    const user = await this.userRepository.findById(userId);

    if (!user) {
      throw new ResourceNotFoundError({
        resource: 'User',
        reason: 'User not found',
      });
    }

    // Verify that the medical record exists and belongs to this user
    const existingRecord = await this.medicalRecordRepository.findById(medicalRecordId);

    if (!existingRecord) {
      throw new ResourceNotFoundError({
        resource: 'MedicalRecord',
        reason: 'Medical record not found',
      });
    }

    if (existingRecord.userId !== userId) {
      throw new ResourceNotFoundError({
        resource: 'MedicalRecord',
        reason: 'Access denied: medical record does not belong to user',
      });
    }

    const medicalRecord = await this.medicalRecordRepository.update(medicalRecordId, data);

    this.loggerService.debug({
      message: 'Medical record updated successfully.',
      medicalRecordId,
      userId,
    });

    return { medicalRecord };
  }
}
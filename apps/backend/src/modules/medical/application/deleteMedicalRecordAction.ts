import { OperationNotValidError } from '../../../common/errors/operationNotValidError.ts';
import { ResourceNotFoundError } from '../../../common/errors/resourceNotFoundError.ts';
import type { LoggerService } from '../../../common/logger/loggerService.ts';
import type { S3Service } from '../../../common/s3/s3Service.ts';
import type { UserRepository } from '../../user/domain/repositories/userRepository.ts';
import type { MedicalFileRepository } from '../domain/repositories/medicalFileRepository.ts';
import type { MedicalRecordRepository } from '../domain/repositories/medicalRecordRepository.ts';

export interface DeleteMedicalRecordActionPayload {
  readonly userId: string;
  readonly medicalRecordId: string;
}

export class DeleteMedicalRecordAction {
  private readonly userRepository: UserRepository;
  private readonly medicalRecordRepository: MedicalRecordRepository;
  private readonly medicalFileRepository: MedicalFileRepository;
  private readonly s3Service: S3Service;
  private readonly loggerService: LoggerService;

  public constructor(
    userRepository: UserRepository,
    medicalRecordRepository: MedicalRecordRepository,
    medicalFileRepository: MedicalFileRepository,
    s3Service: S3Service,
    loggerService: LoggerService,
  ) {
    this.userRepository = userRepository;
    this.medicalRecordRepository = medicalRecordRepository;
    this.medicalFileRepository = medicalFileRepository;
    this.s3Service = s3Service;
    this.loggerService = loggerService;
  }

  public async execute(payload: DeleteMedicalRecordActionPayload): Promise<void> {
    const { userId, medicalRecordId } = payload;

    this.loggerService.debug({
      message: 'Deleting medical record...',
      userId,
      medicalRecordId,
    });

    const existingUser = await this.userRepository.findById(userId);

    if (!existingUser) {
      throw new ResourceNotFoundError({
        resource: 'User',
        reason: 'User not found.',
        userId,
      });
    }

    const existingRecord = await this.medicalRecordRepository.findById(medicalRecordId);

    if (!existingRecord) {
      throw new ResourceNotFoundError({
        resource: 'MedicalRecord',
        reason: 'Medical record not found.',
        medicalRecordId,
      });
    }

    if (existingRecord.userId !== userId) {
      throw new OperationNotValidError({
        reason: 'Medical record does not belong to the user.',
        medicalRecordId,
        userId,
      });
    }

    // Delete the medical record from database
    await this.medicalRecordRepository.delete(medicalRecordId);

    // Delete the associated file from database and S3
    await this.medicalFileRepository.delete(existingRecord.fileId);

    try {
      // Delete from S3 (don't fail if file doesn't exist in S3)
      await this.s3Service.deleteFile(userId, existingRecord.fileId);
    } catch (error) {
      this.loggerService.warn({
        message: 'Failed to delete file from S3, but continuing...',
        userId,
        fileId: existingRecord.fileId,
        error: error instanceof Error ? error.message : 'Unknown error',
      });
    }

    this.loggerService.info({
      message: 'Medical record deleted successfully.',
      medicalRecordId,
      fileId: existingRecord.fileId,
      userId,
    });
  }
}

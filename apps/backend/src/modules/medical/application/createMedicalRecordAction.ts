import { OperationNotValidError } from '../../../common/errors/operationNotValidError.ts';
import type { LoggerService } from '../../../common/logger/loggerService.ts';
import type { S3Service } from '../../../common/s3/s3Service.ts';
import type { UserRepository } from '../../user/domain/repositories/userRepository.ts';
import type { BloodResultRepository, CreateBloodResultData } from '../domain/repositories/bloodResultRepository.ts';
import type { MedicalRecordRepository } from '../domain/repositories/medicalRecordRepository.ts';
import type { MedicalRecord, MedicalRecordType } from '../domain/types/medicalRecord.ts';

export interface CreateMedicalRecordActionPayload {
  readonly userId: string;
  readonly fileId: string;
  readonly fileName: string;
  readonly type: MedicalRecordType;
  readonly notes: string;
  readonly examinedBy: string;
  readonly examinedAt: Date;
  readonly bloodResults?: Array<Omit<CreateBloodResultData, 'medicalRecordId'>> | undefined;
}

export class CreateMedicalRecordAction {
  private readonly userRepository: UserRepository;
  private readonly medicalRecordRepository: MedicalRecordRepository;
  private readonly bloodResultRepository: BloodResultRepository;
  private readonly s3Service: S3Service;
  private readonly loggerService: LoggerService;

  public constructor(
    userRepository: UserRepository,
    medicalRecordRepository: MedicalRecordRepository,
    bloodResultRepository: BloodResultRepository,
    s3Service: S3Service,
    loggerService: LoggerService,
  ) {
    this.userRepository = userRepository;
    this.medicalRecordRepository = medicalRecordRepository;
    this.bloodResultRepository = bloodResultRepository;
    this.s3Service = s3Service;
    this.loggerService = loggerService;
  }

  public async execute(payload: CreateMedicalRecordActionPayload): Promise<MedicalRecord> {
    const { userId, fileId, fileName, type, notes, examinedAt, examinedBy, bloodResults } = payload;

    if (type !== 'bloodTests' && bloodResults) {
      throw new OperationNotValidError({
        reason: 'Blood results can only be provided for blood test records.',
        userId,
        fileId,
        type,
      });
    }

    this.loggerService.debug({
      message: 'Creating medical record...',
      userId,
      fileId,
      fileName,
      type,
      notes,
      examinedAt,
      examinedBy,
      bloodResultsCount: bloodResults?.length || 0,
    });

    const existingUser = await this.userRepository.findById(userId);

    if (!existingUser) {
      throw new OperationNotValidError({
        reason: 'User does not exist.',
        userId,
      });
    }

    const existingFile = await this.s3Service.blobExists(userId, fileId);

    if (!existingFile) {
      throw new OperationNotValidError({
        reason: 'File does not exist in S3.',
        fileId,
        userId,
      });
    }

    const existingRecord = await this.medicalRecordRepository.findByFileId(fileId);

    if (existingRecord) {
      throw new OperationNotValidError({
        reason: 'Medical record already exists for this file.',
        fileId,
        userId,
      });
    }

    const medicalRecord = await this.medicalRecordRepository.create({
      userId,
      fileId,
      fileName,
      type,
      notes,
      examinedAt,
      examinedBy,
    });

    // Create blood results if provided
    if (bloodResults && bloodResults.length > 0) {
      const bloodResultsData = bloodResults.map((bloodResult) => ({
        ...bloodResult,
        medicalRecordId: medicalRecord.id,
      }));

      await this.bloodResultRepository.createMany(bloodResultsData);

      this.loggerService.debug({
        message: 'Blood results created successfully.',
        medicalRecordId: medicalRecord.id,
        bloodResultsCount: bloodResults.length,
      });
    }

    this.loggerService.info({
      message: 'Medical record created successfully.',
      medicalRecordId: medicalRecord.id,
      userId,
      type,
      fileId,
      bloodResultsCount: bloodResults?.length || 0,
    });

    return medicalRecord;
  }
}

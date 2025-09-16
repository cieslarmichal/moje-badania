import { OperationNotValidError } from '../../../common/errors/operationNotValidError.ts';
import type { LoggerService } from '../../../common/logger/loggerService.ts';
import type { S3Service } from '../../../common/s3/s3Service.ts';
import type { UserRepository } from '../../user/domain/repositories/userRepository.ts';
import type { LabResultRepository } from '../domain/repositories/labResultRepository.ts';
import type { MedicalFileRepository } from '../domain/repositories/medicalFileRepository.ts';
import type { MedicalRecordCategoryRepository } from '../domain/repositories/medicalRecordCategoryRepository.ts';
import type { MedicalRecordRepository } from '../domain/repositories/medicalRecordRepository.ts';
import { type MedicalRecord } from '../domain/types/medicalRecord.ts';

export interface LabResultData {
  readonly parameterId: string;
  readonly value: number;
  readonly normalMin?: number | undefined;
  readonly normalMax?: number | undefined;
}

export interface CreateMedicalRecordActionPayload {
  readonly userId: string;
  readonly fileId: string;
  readonly name: string;
  readonly categoryId: string;
  readonly notes?: string | undefined;
  readonly examinedBy: string;
  readonly examinedAt: Date;
  readonly labResults?: Array<LabResultData> | undefined;
}

export class CreateMedicalRecordAction {
  private readonly userRepository: UserRepository;
  private readonly medicalRecordRepository: MedicalRecordRepository;
  private readonly medicalRecordCategoryRepository: MedicalRecordCategoryRepository;
  private readonly medicalFileRepository: MedicalFileRepository;
  private readonly labResultRepository: LabResultRepository;
  private readonly s3Service: S3Service;
  private readonly loggerService: LoggerService;

  public constructor(
    userRepository: UserRepository,
    medicalRecordRepository: MedicalRecordRepository,
    medicalRecordCategoryRepository: MedicalRecordCategoryRepository,
    medicalFileRepository: MedicalFileRepository,
    labResultRepository: LabResultRepository,
    s3Service: S3Service,
    loggerService: LoggerService,
  ) {
    this.userRepository = userRepository;
    this.medicalRecordRepository = medicalRecordRepository;
    this.medicalRecordCategoryRepository = medicalRecordCategoryRepository;
    this.medicalFileRepository = medicalFileRepository;
    this.labResultRepository = labResultRepository;
    this.s3Service = s3Service;
    this.loggerService = loggerService;
  }

  public async execute(payload: CreateMedicalRecordActionPayload): Promise<MedicalRecord> {
    const { userId, fileId, name, categoryId, notes, examinedAt, examinedBy, labResults } = payload;

    this.loggerService.debug({
      message: 'Creating medical record...',
      userId,
      fileId,
      name,
      categoryId,
      labResultsCount: labResults?.length || 0,
    });

    const existingUser = await this.userRepository.findById(userId);

    if (!existingUser) {
      throw new OperationNotValidError({
        reason: 'User does not exist.',
        userId,
      });
    }

    const existingFile = await this.medicalFileRepository.findById(fileId);

    if (!existingFile) {
      throw new OperationNotValidError({
        reason: 'Medical file metadata not found.',
        fileId,
        userId,
      });
    }

    if (existingFile.userId !== userId) {
      throw new OperationNotValidError({
        reason: 'Medical file does not belong to the user.',
        fileId,
        userId,
      });
    }

    const s3FileExists = await this.s3Service.fileExists(userId, fileId);

    if (!s3FileExists) {
      throw new OperationNotValidError({
        reason: 'File does not exist in S3.',
        fileId,
        userId,
      });
    }

    const category = await this.medicalRecordCategoryRepository.findById(categoryId);

    if (!category) {
      throw new OperationNotValidError({
        reason: 'Medical record category does not exist.',
        categoryId,
      });
    }

    if (category.slug !== 'badania-laboratoryjne' && labResults) {
      throw new OperationNotValidError({
        reason: 'Lab results can only be provided for lab tests records.',
        userId,
        categoryId,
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
      name,
      categoryId,
      notes,
      examinedAt,
      examinedBy,
    });

    if (labResults && labResults.length > 0) {
      const labResultsData = labResults.map((labResult) => ({
        ...labResult,
        medicalRecordId: medicalRecord.id,
        examinedAt: medicalRecord.examinedAt,
      }));

      await this.labResultRepository.createMany(labResultsData);

      this.loggerService.debug({
        message: 'Blood results created successfully.',
        medicalRecordId: medicalRecord.id,
        labResultsCount: labResults.length,
      });
    }

    this.loggerService.info({
      message: 'Medical record created successfully.',
      medicalRecordId: medicalRecord.id,
      userId,
      categoryId,
      fileId,
      labResultsCount: labResults?.length || 0,
    });

    return medicalRecord;
  }
}

import { createReadStream, statSync } from 'node:fs';

import { ResourceNotFoundError } from '../../../common/errors/resourceNotFoundError.ts';
import type { LoggerService } from '../../../common/logger/loggerService.ts';
import type { S3Service } from '../../../common/s3/s3Service.ts';
import type { UserRepository } from '../../user/domain/repositories/userRepository.ts';
import type { MedicalFileRepository } from '../domain/repositories/medicalFileRepository.ts';

export interface UploadMedicalFileActionPayload {
  readonly userId: string;
  readonly filePath: string;
  readonly contentType: string;
}

export interface UploadMedicalFileActionResult {
  readonly fileId: string;
}

export class UploadMedicalFileAction {
  private readonly userRepository: UserRepository;
  private readonly medicalFileRepository: MedicalFileRepository;
  private readonly loggerService: LoggerService;
  private readonly s3Service: S3Service;

  public constructor(
    userRepository: UserRepository,
    medicalFileRepository: MedicalFileRepository,
    loggerService: LoggerService,
    s3Service: S3Service,
  ) {
    this.userRepository = userRepository;
    this.medicalFileRepository = medicalFileRepository;
    this.loggerService = loggerService;
    this.s3Service = s3Service;
  }

  public async execute({
    userId,
    filePath,
    contentType,
  }: UploadMedicalFileActionPayload): Promise<UploadMedicalFileActionResult> {
    this.loggerService.debug({
      message: 'Uploading medical file...',
      userId,
      filePath,
      contentType,
    });

    const user = await this.userRepository.findById(userId);

    if (!user) {
      throw new ResourceNotFoundError({
        resource: 'User',
        reason: 'User not found',
        userId,
      });
    }

    const fileName = filePath.split('/').pop() as string;
    const fileStats = statSync(filePath);
    const fileSize = fileStats.size;

    const medicalFile = await this.medicalFileRepository.create({
      userId,
      name: fileName,
      size: fileSize,
    });

    await this.s3Service.uploadFile({
      fileId: medicalFile.id,
      userId,
      data: createReadStream(filePath),
      contentType,
      attachmentName: fileName,
    });

    this.loggerService.debug({
      message: 'Medical file uploaded successfully.',
      fileId: medicalFile.id,
      fileName,
      fileSize,
      contentType,
      userId,
    });

    return { fileId: medicalFile.id };
  }
}

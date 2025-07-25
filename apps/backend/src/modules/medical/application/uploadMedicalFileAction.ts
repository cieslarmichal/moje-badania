import { createReadStream } from 'node:fs';

import { ResourceNotFoundError } from '../../../common/errors/resourceNotFoundError.ts';
import type { LoggerService } from '../../../common/logger/loggerService.ts';
import type { S3Service } from '../../../common/s3/s3Service.ts';
import { UuidService } from '../../../common/uuid/uuidService.ts';
import type { UserRepository } from '../../user/domain/repositories/userRepository.ts';

export interface UploadMedicalFileActionPayload {
  readonly userId: string;
  readonly filePath: string;
  readonly contentType: string;
  readonly fileName: string;
}

export interface UploadMedicalFileActionResult {
  readonly fileId: string;
}

export class UploadMedicalFileAction {
  private readonly userRepository: UserRepository;
  private readonly loggerService: LoggerService;
  private readonly s3Service: S3Service;

  public constructor(userRepository: UserRepository, loggerService: LoggerService, s3Service: S3Service) {
    this.userRepository = userRepository;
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

    const fileId = UuidService.generateUuid();

    await this.s3Service.uploadBlob({
      blobId: fileId,
      userId,
      data: createReadStream(filePath),
      contentType,
      attachmentName: filePath.split('/').pop() as string,
    });

    this.loggerService.debug({
      message: 'Medical file uploaded successfully.',
      fileId,
      contentType,
      userId,
    });

    return { fileId };
  }
}

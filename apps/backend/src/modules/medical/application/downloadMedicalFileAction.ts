import { ResourceNotFoundError } from '../../../common/errors/resourceNotFoundError.ts';
import type { LoggerService } from '../../../common/logger/loggerService.ts';
import type { S3Service } from '../../../common/s3/s3Service.ts';
import type { UserRepository } from '../../user/domain/repositories/userRepository.ts';
import type { MedicalFileRepository } from '../domain/repositories/medicalFileRepository.ts';

export interface DownloadMedicalFileActionPayload {
  readonly userId: string;
  readonly fileId: string;
}

export interface DownloadMedicalFileActionResult {
  readonly downloadUrl: string;
}

export class DownloadMedicalFileAction {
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

  public async execute({ userId, fileId }: DownloadMedicalFileActionPayload): Promise<DownloadMedicalFileActionResult> {
    this.loggerService.debug({
      message: 'Generating download URL for medical file...',
      userId,
      fileId,
    });

    const user = await this.userRepository.findById(userId);

    if (!user) {
      throw new ResourceNotFoundError({
        resource: 'User',
        reason: 'User not found',
      });
    }

    // Verify that the file belongs to this user
    const medicalFile = await this.medicalFileRepository.findById(fileId);

    if (!medicalFile) {
      throw new ResourceNotFoundError({
        resource: 'MedicalFile',
        reason: 'Medical file not found',
      });
    }

    if (medicalFile.userId !== userId) {
      throw new ResourceNotFoundError({
        resource: 'MedicalFile',
        reason: 'Access denied: file does not belong to user',
      });
    }

    const downloadUrl = await this.s3Service.getFileSignedUrl(userId, fileId);

    this.loggerService.debug({
      message: 'Download URL generated successfully.',
      downloadUrl,
      userId,
      fileId,
    });

    return { downloadUrl };
  }
}

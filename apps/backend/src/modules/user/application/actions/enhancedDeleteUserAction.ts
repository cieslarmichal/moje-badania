import { S3ClientFactory } from '../../../common/s3/s3ClientFactory.ts';
import { UserFileService } from '../../../common/s3/userFileService.ts';
import type { Config } from '../../../core/config.ts';

/**
 * Enhanced DeleteUserAction that also handles user file cleanup
 */
export class EnhancedDeleteUserAction {
  private readonly userRepository: UserRepository;
  private readonly loggerService: LoggerService;
  private readonly userFileService: UserFileService;

  public constructor(userRepository: UserRepository, loggerService: LoggerService, config: Config) {
    this.userRepository = userRepository;
    this.loggerService = loggerService;

    // Initialize S3 file service for user file cleanup
    const s3Client = S3ClientFactory.create({
      accessKeyId: config.aws.accessKeyId,
      secretAccessKey: config.aws.secretAccessKey,
      region: config.aws.region,
      endpoint: config.aws.endpoint,
    });

    this.userFileService = new UserFileService(s3Client, 'user-files-bucket');
  }

  public async execute(id: string): Promise<void> {
    this.loggerService.debug({
      message: 'Starting user deletion with file cleanup',
      userId: id,
    });

    const user = await this.userRepository.findById(id);
    if (!user) {
      throw new ResourceNotFoundError({
        resource: 'User',
        reason: 'User not found',
        userId: id,
      });
    }

    try {
      // First, get storage stats for logging
      const storageStats = await this.userFileService.getUserStorageStats(id);

      this.loggerService.info({
        message: 'User storage stats before deletion',
        userId: id,
        fileCount: storageStats.fileCount,
        totalSize: storageStats.totalSize,
      });

      // Delete all user files from S3 (GDPR compliance)
      await this.userFileService.deleteAllUserFiles(id);

      this.loggerService.info({
        message: 'User files deleted successfully',
        userId: id,
        deletedFileCount: storageStats.fileCount,
        freedSpace: storageStats.totalSize,
      });

      // Mark user as deleted in database
      await this.userRepository.markAsDeleted(id);

      this.loggerService.info({
        message: 'User deleted successfully with file cleanup',
        userId: id,
        email: user.email,
        deletedFiles: storageStats.fileCount,
      });
    } catch (error) {
      this.loggerService.error({
        message: 'Error during user deletion with file cleanup',
        userId: id,
        error: error instanceof Error ? error.message : 'Unknown error',
      });

      // If file deletion fails, we might want to still mark the user as deleted
      // but log the error for manual cleanup later
      if (error instanceof Error && error.message.includes('S3')) {
        this.loggerService.warn({
          message: 'User marked as deleted but file cleanup failed - manual intervention required',
          userId: id,
          error: error.message,
        });

        await this.userRepository.markAsDeleted(id);
      } else {
        throw error;
      }
    }
  }
}

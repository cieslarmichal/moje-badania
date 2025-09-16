import { ResourceNotFoundError } from '../../../../common/errors/resourceNotFoundError.ts';
import type { LoggerService } from '../../../../common/logger/loggerService.ts';
import type { S3Service } from '../../../../common/s3/s3Service.ts';
import type { UserRepository } from '../../domain/repositories/userRepository.ts';

export class DeleteUserAction {
  private readonly userRepository: UserRepository;
  private readonly loggerService: LoggerService;
  private readonly s3Service: S3Service;

  public constructor(userRepository: UserRepository, loggerService: LoggerService, s3Service: S3Service) {
    this.userRepository = userRepository;
    this.loggerService = loggerService;
    this.s3Service = s3Service;
  }

  public async execute(id: string): Promise<void> {
    this.loggerService.debug({
      message: 'Deleting user...',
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

    // TODO: check if user should be really deleted (RODO)
    await this.userRepository.markAsDeleted(id);

    try {
      await this.s3Service.deleteAllUserFiles(id);
    } catch (error) {
      this.loggerService.error({
        message: 'Error deleting user files',
        userId: id,
        error,
      });
    }

    this.loggerService.info({
      message: 'User deleted successfully.',
      userId: id,
      email: user.email,
    });
  }
}

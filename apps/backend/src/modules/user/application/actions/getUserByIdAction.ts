import { ResourceNotFoundError } from '../../../../common/errors/resourceNotFoundError.ts';
import type { LoggerService } from '../../../../common/logger/loggerService.ts';
import type { UserRepository } from '../../domain/repositories/userRepository.ts';
import type { User } from '../../domain/types/user.ts';

export class GetUserByIdAction {
  private readonly userRepository: UserRepository;
  private readonly loggerService: LoggerService;

  public constructor(userRepository: UserRepository, loggerService: LoggerService) {
    this.userRepository = userRepository;
    this.loggerService = loggerService;
  }

  public async execute(id: string): Promise<User> {
    this.loggerService.debug({
      message: 'Starting get user by id',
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

    if (user.isDeleted) {
      throw new ResourceNotFoundError({
        resource: 'User',
        reason: 'User has been deleted',
        userId: id,
      });
    }

    this.loggerService.info({
      message: 'User retrieved successfully',
      userId: user.id,
      email: user.email,
    });

    return user;
  }
}

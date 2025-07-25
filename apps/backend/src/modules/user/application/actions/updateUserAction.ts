import { ResourceNotFoundError } from '../../../../common/errors/resourceNotFoundError.ts';
import type { LoggerService } from '../../../../common/logger/loggerService.ts';
import type { UpdateUserData, UserRepository } from '../../domain/repositories/userRepository.ts';
import type { User } from '../../domain/types/user.ts';

export class UpdateUserAction {
  private readonly userRepository: UserRepository;
  private readonly loggerService: LoggerService;

  public constructor(userRepository: UserRepository, loggerService: LoggerService) {
    this.userRepository = userRepository;
    this.loggerService = loggerService;
  }

  public async execute(id: string, userData: UpdateUserData): Promise<User> {
    this.loggerService.debug({
      message: 'Starting user update',
      userId: id,
      updateData: userData,
    });

    const existingUser = await this.userRepository.findById(id);

    if (!existingUser) {
      throw new ResourceNotFoundError({
        resource: 'User',
        reason: 'User not found',
        userId: id,
      });
    }

    const user = await this.userRepository.update(id, userData);

    this.loggerService.info({
      message: 'User updated successfully',
      userId: user.id,
      email: user.email,
      updatedFields: Object.keys(userData),
    });

    return user;
  }
}

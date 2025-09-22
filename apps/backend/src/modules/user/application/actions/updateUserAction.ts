import { ResourceNotFoundError } from '../../../../common/errors/resourceNotFoundError.ts';
import type { LoggerService } from '../../../../common/logger/loggerService.ts';
import type { UserRepository } from '../../domain/repositories/userRepository.ts';
import type { Sex, User } from '../../domain/types/user.ts';

export interface UpdateUserActionPayload {
  readonly id: string;
  readonly birthYear?: number;
  readonly sex?: Sex;
}

export class UpdateUserAction {
  private readonly userRepository: UserRepository;
  private readonly loggerService: LoggerService;

  public constructor(userRepository: UserRepository, loggerService: LoggerService) {
    this.userRepository = userRepository;
    this.loggerService = loggerService;
  }

  public async execute(payload: UpdateUserActionPayload): Promise<User> {
    const { id, ...updateData } = payload;

    this.loggerService.debug({
      message: 'Updating user...',
      userId: id,
      updateData,
    });

    const existingUser = await this.userRepository.findById(id);

    if (!existingUser) {
      throw new ResourceNotFoundError({
        resource: 'User',
        reason: 'User not found',
        userId: id,
      });
    }

    const user = await this.userRepository.update(id, updateData);

    this.loggerService.info({
      message: 'User updated successfully.',
      userId: user.id,
      email: user.email,
      updatedFields: Object.keys(updateData),
    });

    return user;
  }
}

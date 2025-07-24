import { ResourceNotFoundError } from '../../../../common/errors/resourceNotFoundError.ts';
import type { UserRepository } from '../../domain/repositories/userRepository.ts';
import type { UpdateUserData, User } from '../../domain/types/user.ts';

export class UpdateUserAction {
  private readonly userRepository: UserRepository;

  public constructor(userRepository: UserRepository) {
    this.userRepository = userRepository;
  }

  public async execute(id: string, userData: UpdateUserData): Promise<User> {
    const user = await this.userRepository.update(id, userData);

    if (!user) {
      throw new ResourceNotFoundError({
        resource: 'User',
        reason: 'User not found',
        userId: id,
      });
    }

    return user;
  }
}

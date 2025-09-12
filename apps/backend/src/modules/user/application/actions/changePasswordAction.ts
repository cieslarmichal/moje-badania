import { ResourceNotFoundError } from '../../../../common/errors/resourceNotFoundError.ts';
import { UnauthorizedAccessError } from '../../../../common/errors/unathorizedAccessError.ts';
import type { LoggerService } from '../../../../common/logger/loggerService.ts';
import type { UserRepository } from '../../domain/repositories/userRepository.ts';
import type { PasswordService } from '../services/passwordService.ts';

interface ChangePasswordData {
  readonly userId: string;
  readonly currentPassword: string;
  readonly newPassword: string;
}

export class ChangePasswordAction {
  private readonly userRepository: UserRepository;
  private readonly loggerService: LoggerService;
  private readonly passwordService: PasswordService;

  public constructor(userRepository: UserRepository, loggerService: LoggerService, passwordService: PasswordService) {
    this.userRepository = userRepository;
    this.loggerService = loggerService;
    this.passwordService = passwordService;
  }

  public async execute(changePasswordData: ChangePasswordData): Promise<void> {
    const { userId, currentPassword, newPassword } = changePasswordData;

    this.loggerService.debug({
      message: 'Starting password change with current password verification...',
      userId,
    });

    const user = await this.userRepository.findById(userId);

    if (!user) {
      throw new ResourceNotFoundError({
        resource: 'User',
        reason: 'User not found',
        userId,
      });
    }

    if (user.isDeleted) {
      throw new ResourceNotFoundError({
        resource: 'User',
        reason: 'User has been deleted',
        userId: user.id,
      });
    }

    // Verify current password
    const isCurrentPasswordValid = await this.passwordService.comparePasswords(currentPassword, user.password);

    if (!isCurrentPasswordValid) {
      throw new UnauthorizedAccessError({
        reason: 'Current password is incorrect',
      });
    }

    // Validate new password
    this.passwordService.validatePassword(newPassword);

    // Hash new password
    const hashedPassword = await this.passwordService.hashPassword(newPassword);

    // Update user password
    await this.userRepository.update(user.id, { password: hashedPassword });

    this.loggerService.info({
      message: 'Password changed successfully with current password verification.',
      userId: user.id,
      email: user.email,
    });
  }
}

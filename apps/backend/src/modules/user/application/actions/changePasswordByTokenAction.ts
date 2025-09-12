import type { TokenService } from '../../../../common/auth/tokenService.ts';
import { ResourceNotFoundError } from '../../../../common/errors/resourceNotFoundError.ts';
import { UnauthorizedAccessError } from '../../../../common/errors/unathorizedAccessError.ts';
import type { LoggerService } from '../../../../common/logger/loggerService.ts';
import type { UserRepository } from '../../domain/repositories/userRepository.ts';
import type { PasswordService } from '../services/passwordService.ts';

interface ChangePasswordByTokenData {
  readonly token: string;
  readonly newPassword: string;
}

export class ChangePasswordByTokenAction {
  private readonly userRepository: UserRepository;
  private readonly loggerService: LoggerService;
  private readonly tokenService: TokenService;
  private readonly passwordService: PasswordService;

  public constructor(
    userRepository: UserRepository,
    loggerService: LoggerService,
    tokenService: TokenService,
    passwordService: PasswordService,
  ) {
    this.userRepository = userRepository;
    this.loggerService = loggerService;
    this.tokenService = tokenService;
    this.passwordService = passwordService;
  }

  public async execute(changePasswordData: ChangePasswordByTokenData): Promise<void> {
    const { token, newPassword } = changePasswordData;

    this.loggerService.debug({
      message: 'Starting password change...',
      token,
    });

    let tokenPayload;
    try {
      tokenPayload = this.tokenService.verifyResetPasswordToken(token);
    } catch (error) {
      throw new UnauthorizedAccessError({
        reason: 'Invalid or expired reset password token',
      });
    }

    const user = await this.userRepository.findById(tokenPayload.userId);

    if (!user) {
      throw new ResourceNotFoundError({
        resource: 'User',
        reason: 'User not found',
        userId: tokenPayload.userId,
      });
    }

    if (user.isDeleted) {
      throw new ResourceNotFoundError({
        resource: 'User',
        reason: 'User has been deleted',
        userId: user.id,
      });
    }

    this.passwordService.validatePassword(newPassword);

    const hashedPassword = await this.passwordService.hashPassword(newPassword);

    await this.userRepository.update(user.id, { password: hashedPassword });

    this.loggerService.info({
      message: 'Password changed successfully.',
      userId: user.id,
      email: user.email,
    });
  }
}

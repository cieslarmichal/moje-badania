import type { TokenService } from '../../../../common/auth/tokenService.ts';
import { ResourceNotFoundError } from '../../../../common/errors/resourceNotFoundError.ts';
import { UnauthorizedAccessError } from '../../../../common/errors/unathorizedAccessError.ts';
import type { LoggerService } from '../../../../common/logger/loggerService.ts';
import type { UserRepository } from '../../domain/repositories/userRepository.ts';

interface VerifyAccountData {
  readonly token: string;
}

export class VerifyAccountAction {
  private readonly userRepository: UserRepository;
  private readonly loggerService: LoggerService;
  private readonly tokenService: TokenService;

  public constructor(userRepository: UserRepository, loggerService: LoggerService, tokenService: TokenService) {
    this.userRepository = userRepository;
    this.loggerService = loggerService;
    this.tokenService = tokenService;
  }

  public async execute(verifyAccountData: VerifyAccountData): Promise<void> {
    const { token } = verifyAccountData;

    this.loggerService.debug({
      message: 'Starting account verification...',
      token,
    });

    let tokenPayload;
    try {
      tokenPayload = this.tokenService.verifyVerificationToken(token);
    } catch (error) {
      throw new UnauthorizedAccessError({
        reason: 'Invalid or expired verification token',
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

    if (user.isVerified) {
      this.loggerService.info({
        message: 'User account is already verified.',
        userId: user.id,
        email: user.email,
      });
      return;
    }

    await this.userRepository.update(user.id, { isVerified: true });

    this.loggerService.info({
      message: 'User account verified successfully.',
      userId: user.id,
      email: user.email,
    });
  }
}

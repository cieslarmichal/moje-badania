import type { TokenService } from '../../../../common/auth/tokenService.ts';
import { CryptoService } from '../../../../common/crypto/cryptoService.ts';
import { ResourceNotFoundError } from '../../../../common/errors/resourceNotFoundError.ts';
import { UnauthorizedAccessError } from '../../../../common/errors/unathorizedAccessError.ts';
import type { LoggerService } from '../../../../common/logger/loggerService.ts';
import type { Config } from '../../../../core/config.ts';
import type { BlacklistTokenRepository } from '../../domain/repositories/blacklistTokenRepository.ts';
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
  private readonly blacklistTokenRepository: BlacklistTokenRepository;
  private readonly config: Config;

  public constructor(
    userRepository: UserRepository,
    loggerService: LoggerService,
    tokenService: TokenService,
    passwordService: PasswordService,
    blacklistTokenRepository: BlacklistTokenRepository,
    config: Config,
  ) {
    this.userRepository = userRepository;
    this.loggerService = loggerService;
    this.tokenService = tokenService;
    this.passwordService = passwordService;
    this.blacklistTokenRepository = blacklistTokenRepository;
    this.config = config;
  }

  public async execute(changePasswordData: ChangePasswordByTokenData): Promise<void> {
    const { token, newPassword } = changePasswordData;

    const tokenHash = CryptoService.hashData(token);

    const isBlacklisted = await this.blacklistTokenRepository.isTokenBlacklisted(tokenHash);

    if (isBlacklisted) {
      throw new UnauthorizedAccessError({
        reason: 'Reset password token has been used',
      });
    }

    const tokenPayload = this.tokenService.verifyResetPasswordToken(token);

    this.loggerService.debug({
      message: 'Starting password change with token...',
      userId: tokenPayload.userId,
      email: tokenPayload.email,
    });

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

    const expiresAt = new Date(
      tokenPayload.exp ? tokenPayload.exp * 1000 : Date.now() + this.config.token.refresh.expiresIn * 1000,
    );

    await this.blacklistTokenRepository.createBlacklistToken({
      userId: user.id,
      tokenHash,
      expiresAt,
    });

    this.loggerService.info({
      message: 'Password changed successfully.',
      userId: user.id,
      email: user.email,
    });
  }
}

import type { TokenService } from '../../../../common/auth/tokenService.ts';
import { CryptoService } from '../../../../common/crypto/cryptoService.ts';
import { UnauthorizedAccessError } from '../../../../common/errors/unathorizedAccessError.ts';
import type { LoggerService } from '../../../../common/logger/loggerService.ts';
import type { Config } from '../../../../core/config.ts';
import type { RefreshTokenRepository } from '../../domain/repositories/refreshTokenRepository.ts';
import type { UserRepository } from '../../domain/repositories/userRepository.ts';

interface RefreshTokenData {
  readonly refreshToken: string;
}

interface RefreshTokenResult {
  readonly accessToken: string;
  readonly refreshToken: string;
}

export class RefreshTokenAction {
  private readonly userRepository: UserRepository;
  private readonly refreshTokenRepository: RefreshTokenRepository;
  private readonly config: Config;
  private readonly loggerService: LoggerService;
  private readonly tokenService: TokenService;

  public constructor(
    userRepository: UserRepository,
    refreshTokenRepository: RefreshTokenRepository,
    config: Config,
    loggerService: LoggerService,
    tokenService: TokenService,
  ) {
    this.userRepository = userRepository;
    this.refreshTokenRepository = refreshTokenRepository;
    this.config = config;
    this.loggerService = loggerService;
    this.tokenService = tokenService;
  }

  public async execute(data: RefreshTokenData): Promise<RefreshTokenResult> {
    const tokenPayload = this.tokenService.verifyRefreshToken(data.refreshToken);

    const refreshTokenHash = CryptoService.hashData(data.refreshToken);

    const isBlacklisted = await this.refreshTokenRepository.isTokenBlacklisted(refreshTokenHash);

    if (isBlacklisted) {
      throw new UnauthorizedAccessError({
        reason: 'Refresh token has been revoked',
      });
    }

    const user = await this.userRepository.findById(tokenPayload.userId);

    if (!user || user.isDeleted) {
      throw new UnauthorizedAccessError({
        reason: 'User not found or deleted',
        userId: tokenPayload.userId,
      });
    }

    const expiresAt = new Date(
      tokenPayload.exp ? tokenPayload.exp * 1000 : Date.now() + this.config.token.refresh.expiresIn * 1000,
    );

    await this.refreshTokenRepository.blacklistToken({
      userId: user.id,
      tokenHash: refreshTokenHash,
      expiresAt,
    });

    const newPayload = { userId: user.id, email: user.email };
    const accessToken = this.tokenService.generateAccessToken(newPayload);
    const refreshToken = this.tokenService.generateRefreshToken(newPayload);

    this.loggerService.info({
      message: 'Tokens refreshed successfully.',
      userId: user.id,
      email: user.email,
    });

    return {
      accessToken,
      refreshToken,
    };
  }
}

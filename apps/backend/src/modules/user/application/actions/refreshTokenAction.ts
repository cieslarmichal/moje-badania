import jwt, { type JwtPayload } from 'jsonwebtoken';

import type { TokenPayload } from '../../../../common/auth/tokenPayload.ts';
import { CryptoService } from '../../../../common/crypto/cryptoService.ts';
import { UnauthorizedAccessError } from '../../../../common/errors/unathorizedAccessError.ts';
import type { LoggerService } from '../../../../common/logger/loggerService.ts';
import type { Config } from '../../../../core/config.ts';
import type { RefreshTokenRepository } from '../../domain/repositories/refreshTokenRepository.ts';
import type { UserRepository } from '../../domain/repositories/userRepository.ts';

interface RefreshTokenData {
  readonly refreshToken: string | undefined;
}

interface RefreshTokenResult {
  readonly accessToken: string;
  readonly refreshToken: string;
}

export class RefreshTokenAction {
  private readonly config: Config;
  private readonly userRepository: UserRepository;
  private readonly refreshTokenRepository: RefreshTokenRepository;
  private readonly loggerService: LoggerService;

  public constructor(
    userRepository: UserRepository,
    refreshTokenRepository: RefreshTokenRepository,
    config: Config,
    loggerService: LoggerService,
  ) {
    this.userRepository = userRepository;
    this.refreshTokenRepository = refreshTokenRepository;
    this.config = config;
    this.loggerService = loggerService;
  }

  public async execute(data: RefreshTokenData): Promise<RefreshTokenResult> {
    this.loggerService.debug({
      message: 'Refreshing tokens...',
      hasRefreshToken: !!data.refreshToken,
    });

    if (!data.refreshToken) {
      throw new UnauthorizedAccessError({
        reason: 'Refresh token not provided',
      });
    }

    try {
      const jwtPayload = jwt.verify(data.refreshToken, this.config.token.refresh.secret) as JwtPayload & TokenPayload;

      const refreshTokenHash = CryptoService.hashToken(data.refreshToken);

      const isBlacklisted = await this.refreshTokenRepository.isTokenBlacklisted(refreshTokenHash);

      if (isBlacklisted) {
        throw new UnauthorizedAccessError({
          reason: 'Refresh token has been revoked',
        });
      }

      const user = await this.userRepository.findById(jwtPayload.userId);

      if (!user || user.isDeleted) {
        throw new UnauthorizedAccessError({
          reason: 'User not found or deleted',
          userId: jwtPayload.userId,
        });
      }

      const expiresAt = new Date(
        jwtPayload.exp ? jwtPayload.exp * 1000 : Date.now() + this.config.token.refresh.expiresIn * 1000,
      );

      await this.refreshTokenRepository.blacklistToken({
        userId: user.id,
        tokenHash: refreshTokenHash,
        expiresAt,
      });

      const newPayload = { userId: user.id, email: user.email };
      const accessToken = jwt.sign(newPayload, this.config.token.access.secret, {
        expiresIn: this.config.token.access.expiresIn,
      });

      const refreshToken = jwt.sign(newPayload, this.config.token.refresh.secret, {
        expiresIn: this.config.token.refresh.expiresIn,
      });

      this.loggerService.info({
        message: 'Tokens refreshed successfully.',
        userId: user.id,
        email: user.email,
      });

      return {
        accessToken,
        refreshToken,
      };
    } catch (error) {
      if (error instanceof UnauthorizedAccessError) {
        throw error;
      }
      throw new UnauthorizedAccessError({
        reason: 'Invalid or expired refresh token',
      });
    }
  }
}

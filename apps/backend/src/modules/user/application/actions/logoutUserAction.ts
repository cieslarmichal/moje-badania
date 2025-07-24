import jwt, { type JwtPayload } from 'jsonwebtoken';

import type { TokenPayload } from '../../../../common/auth/tokenPayload.ts';
import { CryptoService } from '../../../../common/crypto/cryptoService.ts';
import { UnauthorizedAccessError } from '../../../../common/errors/unathorizedAccessError.ts';
import type { Config } from '../../../../core/config.ts';
import type { RefreshTokenRepository } from '../../domain/repositories/refreshTokenRepository.ts';

interface LogoutData {
  readonly refreshToken: string | undefined;
}

export class LogoutUserAction {
  private readonly refreshTokenRepository: RefreshTokenRepository;
  private readonly config: Config;

  public constructor(refreshTokenRepository: RefreshTokenRepository, config: Config) {
    this.refreshTokenRepository = refreshTokenRepository;
    this.config = config;
  }

  public async execute(data: LogoutData): Promise<void> {
    if (!data.refreshToken) {
      throw new UnauthorizedAccessError({
        reason: 'Refresh token not provided',
      });
    }

    const jwtPayload = jwt.verify(data.refreshToken, this.config.token.refresh.secret) as JwtPayload & TokenPayload;

    const refreshTokenHash = CryptoService.hashToken(data.refreshToken);
    const expiresAt = new Date(
      jwtPayload.exp ? jwtPayload.exp * 1000 : Date.now() + this.config.token.refresh.expiresIn * 1000,
    );

    await this.refreshTokenRepository.blacklistToken({
      userId: jwtPayload.userId,
      tokenHash: refreshTokenHash,
      expiresAt,
    });
  }
}

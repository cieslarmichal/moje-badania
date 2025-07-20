import jwt from 'jsonwebtoken';

import type { TokenPayload } from '../../../../common/auth/tokenPayload.ts';
import { UnauthorizedAccessError } from '../../../../common/errors/unathorizedAccessError.ts';
import type { Config } from '../../../../core/config.ts';
import type { UserRepository } from '../../domain/repositories/userRepository.ts';

interface RefreshTokenData {
  readonly refreshToken: string;
}

interface RefreshTokenResult {
  readonly accessToken: string;
  readonly refreshToken: string;
}

export class RefreshTokenAction {
  private readonly config: Config;
  private readonly userRepository: UserRepository;

  public constructor(userRepository: UserRepository, config: Config) {
    this.userRepository = userRepository;
    this.config = config;
  }

  public async execute(data: RefreshTokenData): Promise<RefreshTokenResult> {
    try {
      const payload = jwt.verify(data.refreshToken, this.config.token.secret) as TokenPayload;

      const user = await this.userRepository.findById(payload.userId);

      if (!user || user.isDeleted) {
        throw new UnauthorizedAccessError({
          reason: 'User not found or deleted',
          userId: payload.userId,
        });
      }

      const newPayload = { userId: user.id, email: user.email };
      const accessToken = jwt.sign(newPayload, this.config.token.secret, {
        expiresIn: this.config.token.access.expiresIn,
      });
      const refreshToken = jwt.sign(newPayload, this.config.token.secret, {
        expiresIn: this.config.token.refresh.expiresIn,
      });

      return {
        accessToken,
        refreshToken,
      };
    } catch (error) {
      throw new UnauthorizedAccessError({
        reason: 'Invalid or expired refresh token',
        refreshToken: data.refreshToken,
      });
    }
  }
}

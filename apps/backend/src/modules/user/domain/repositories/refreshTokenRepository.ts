import type { CreateBlacklistedTokenData } from '../types/refreshToken.ts';

export interface RefreshTokenRepository {
  blacklistToken(tokenData: CreateBlacklistedTokenData): Promise<void>;
  isTokenBlacklisted(tokenHash: string): Promise<boolean>;
  deleteExpiredBlacklistedTokens(): Promise<void>;
}

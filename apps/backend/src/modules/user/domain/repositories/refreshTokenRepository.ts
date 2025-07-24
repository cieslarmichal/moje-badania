export interface CreateBlacklistedTokenData {
  readonly userId: string;
  readonly tokenHash: string;
  readonly expiresAt: Date;
}

export interface RefreshTokenRepository {
  blacklistToken(tokenData: CreateBlacklistedTokenData): Promise<void>;
  isTokenBlacklisted(tokenHash: string): Promise<boolean>;
  deleteExpiredBlacklistedTokens(): Promise<void>;
}

export interface BlacklistedRefreshToken {
  readonly id: string;
  readonly userId: string;
  readonly tokenHash: string;
  readonly blacklistedAt: Date;
  readonly expiresAt: Date;
}

export interface CreateBlacklistedTokenData {
  readonly userId: string;
  readonly tokenHash: string;
  readonly expiresAt: Date;
}

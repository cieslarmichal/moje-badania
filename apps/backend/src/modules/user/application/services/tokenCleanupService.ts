import type { RefreshTokenRepository } from '../../domain/repositories/refreshTokenRepository.ts';

export class TokenCleanupService {
  private readonly refreshTokenRepository: RefreshTokenRepository;
  private readonly intervalMs: number;
  private intervalId?: NodeJS.Timeout | undefined;

  public constructor(refreshTokenRepository: RefreshTokenRepository, intervalMs: number = 24 * 60 * 60 * 1000) {
    // Default: 24 hours
    this.refreshTokenRepository = refreshTokenRepository;
    this.intervalMs = intervalMs;
  }

  public start(): void {
    if (this.intervalId) {
      return; // Already running
    }

    // Run cleanup immediately
    this.cleanup().catch(console.error);

    // Schedule periodic cleanup
    this.intervalId = setInterval(() => {
      this.cleanup().catch(console.error);
    }, this.intervalMs);
  }

  public stop(): void {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = undefined;
    }
  }

  private async cleanup(): Promise<void> {
    try {
      await this.refreshTokenRepository.deleteExpiredBlacklistedTokens();
      console.log('[TokenCleanupService] Expired blacklisted tokens cleaned up');
    } catch (error) {
      console.error('[TokenCleanupService] Error during cleanup:', error);
    }
  }
}

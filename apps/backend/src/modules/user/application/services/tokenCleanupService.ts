import type { LoggerService } from '../../../../common/logger/loggerService.ts';
import type { RefreshTokenRepository } from '../../domain/repositories/refreshTokenRepository.ts';

export class TokenCleanupService {
  private readonly refreshTokenRepository: RefreshTokenRepository;
  private readonly loggerService: LoggerService;
  private readonly intervalMs: number;
  // Default: 24 hours
  private intervalId?: NodeJS.Timeout | undefined;

  public constructor(
    refreshTokenRepository: RefreshTokenRepository,
    loggerService: LoggerService,
    intervalMs: number = 24 * 60 * 60 * 1000,
  ) {
    this.refreshTokenRepository = refreshTokenRepository;
    this.loggerService = loggerService;
    this.intervalMs = intervalMs;
  }

  public start(): void {
    if (this.intervalId) {
      return;
    }

    this.loggerService.info({
      message: 'Starting token cleanup service',
      intervalMs: this.intervalMs,
    });

    this.cleanup().catch(console.error);

    this.intervalId = setInterval(() => {
      this.cleanup().catch(console.error);
    }, this.intervalMs);
  }

  public stop(): void {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = undefined;
      this.loggerService.info({ message: 'Token cleanup service stopped' });
    }
  }

  private async cleanup(): Promise<void> {
    try {
      await this.refreshTokenRepository.deleteExpiredBlacklistedTokens();
      this.loggerService.debug({ message: 'Expired blacklisted tokens cleaned up' });
    } catch (error) {
      this.loggerService.error({ message: 'Error during cleanup blacklisted tokens', error });
    }
  }
}

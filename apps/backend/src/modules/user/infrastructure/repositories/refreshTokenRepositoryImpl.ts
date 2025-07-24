import { eq, lt } from 'drizzle-orm';

import { UuidService } from '../../../../common/uuid/uuidService.ts';
import type { Database } from '../../../../infrastructure/database/database.ts';
import { blacklistedRefreshTokens } from '../../../../infrastructure/database/schema.ts';
import type { RefreshTokenRepository } from '../../domain/repositories/refreshTokenRepository.ts';
import type { CreateBlacklistedTokenData } from '../../domain/types/refreshToken.ts';

export class RefreshTokenRepositoryImpl implements RefreshTokenRepository {
  private readonly database: Database;
  private readonly uuidService: UuidService;

  public constructor(database: Database) {
    this.database = database;
    this.uuidService = new UuidService();
  }

  public async blacklistToken(tokenData: CreateBlacklistedTokenData): Promise<void> {
    const exists = await this.isTokenBlacklisted(tokenData.tokenHash);
    if (!exists) {
      await this.database.db.insert(blacklistedRefreshTokens).values({
        id: this.uuidService.generateUuid(),
        userId: tokenData.userId,
        tokenHash: tokenData.tokenHash,
        expiresAt: tokenData.expiresAt,
      });
    }
  }

  public async isTokenBlacklisted(tokenHash: string): Promise<boolean> {
    const [token] = await this.database.db
      .select()
      .from(blacklistedRefreshTokens)
      .where(eq(blacklistedRefreshTokens.tokenHash, tokenHash))
      .limit(1);

    return !!token;
  }

  public async deleteExpiredBlacklistedTokens(): Promise<void> {
    await this.database.db.delete(blacklistedRefreshTokens).where(lt(blacklistedRefreshTokens.expiresAt, new Date()));
  }
}

import { EmailServiceImpl } from '../common/emailService/emailServiceImpl.ts';
import { HttpServiceImpl } from '../common/httpService/httpServiceImpl.ts';
import { LoggerServiceFactory } from '../common/logger/loggerServiceFactory.ts';
import { Database } from '../infrastructure/database/database.ts';
import { EmailProcessingService } from '../modules/user/application/services/emailProcessingService.ts';
import { TokenCleanupService } from '../modules/user/application/services/tokenCleanupService.ts';
import { EmailRepositoryImpl } from '../modules/user/infrastructure/repositories/emailRepositoryImpl.ts';
import { RefreshTokenRepositoryImpl } from '../modules/user/infrastructure/repositories/refreshTokenRepositoryImpl.ts';

import { createConfig } from './config.ts';
import { HttpServer } from './httpServer.ts';

export class Application {
  private static server: HttpServer | undefined;
  private static database: Database | undefined;
  private static tokenCleanupService: TokenCleanupService | undefined;
  private static emailProcessingService: EmailProcessingService | undefined;

  public static async start(): Promise<void> {
    const config = createConfig();

    const loggerService = LoggerServiceFactory.create({ logLevel: config.logLevel });

    this.database = new Database({ url: config.database.url });

    await this.database.testConnection();

    this.server = new HttpServer(config, loggerService, this.database);

    const refreshTokenRepository = new RefreshTokenRepositoryImpl(this.database);
    const emailRepository = new EmailRepositoryImpl(this.database);
    const httpService = new HttpServiceImpl();
    const emailService = new EmailServiceImpl(httpService, config);

    this.tokenCleanupService = new TokenCleanupService(refreshTokenRepository, loggerService);
    this.emailProcessingService = new EmailProcessingService(
      emailRepository,
      emailService,
      loggerService,
      10000, // 10 seconds
      2, // max retries
    );

    this.tokenCleanupService.start();
    this.emailProcessingService.start();

    await this.server.start();
  }

  public static async stop(): Promise<void> {
    this.tokenCleanupService?.stop();
    this.emailProcessingService?.stop();
    await this.server?.stop();
    await this.database?.close();
  }
}

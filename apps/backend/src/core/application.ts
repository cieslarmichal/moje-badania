import { LoggerServiceFactory } from '../common/logger/loggerServiceFactory.ts';

import { createConfig } from './config.ts';
import { HttpServer } from './httpServer.ts';

export class Application {
  private static server: HttpServer | undefined;

  public static async start(): Promise<void> {
    const config = createConfig();

    const loggerService = LoggerServiceFactory.create({logLevel: config.logLevel});

    // await this.setupDatabase(Application.container);

    this.server = new HttpServer(config, loggerService);

    await this.server.start();
  }

  public static async stop(): Promise<void> {
    await this.server?.stop();

    // await dbClient?.destroy();
  }
}

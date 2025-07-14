/* eslint-disable @typescript-eslint/no-explicit-any */
import { fastifyCors } from '@fastify/cors';
import { fastifyHelmet } from '@fastify/helmet';
import { fastifyMultipart } from '@fastify/multipart';
import { type TypeBoxTypeProvider } from '@fastify/type-provider-typebox';
import crypto from 'crypto';
import { fastify, type FastifyInstance } from 'fastify';
import type { FastifySchemaValidationError } from 'fastify/types/schema.js';

import { ForbiddenAccessError } from '../common/errors/forbiddenAccessError.ts';
import { InputNotValidError } from '../common/errors/inputNotValidError.ts';
import { OperationNotValidError } from '../common/errors/operationNotValidError.ts';
import { ResourceAlreadyExistsError } from '../common/errors/resourceAlreadyExistsError.ts';
import { ResourceNotFoundError } from '../common/errors/resourceNotFoundError.ts';
import { serializeError } from '../common/errors/serializeError.ts';
import { UnauthorizedAccessError } from '../common/errors/unathorizedAccessError.ts';
import { httpStatusCodes } from '../common/http/httpStatusCode.ts';
import { type LoggerService } from '../common/logger/loggerService.ts';
import { userRoutes } from '../modules/user/routes/userRoutes.ts';

import { type Config } from './config.ts';

export class HttpServer {
  public readonly fastifyServer: FastifyInstance;
  private readonly loggerService: LoggerService;
  private readonly config: Config;
  private isShuttingDown = false;

  public constructor(config: Config, loggerService: LoggerService) {
    this.config = config;
    this.loggerService = loggerService;

    this.fastifyServer = fastify({
      bodyLimit: 10 * 1024 * 1024,
      logger: false,
      genReqId: () => crypto.randomUUID(),
      requestIdLogLabel: 'reqId',
    }).withTypeProvider<TypeBoxTypeProvider>();
  }

  public async start(): Promise<void> {
    const { host, port } = this.config.server;

    this.setupErrorHandler();

    await this.fastifyServer.register(fastifyMultipart, {
      limits: {
        fileSize: 1024 * 1024 * 1024 * 4,
      },
    });

    await this.fastifyServer.register(fastifyHelmet);

    await this.fastifyServer.register(fastifyCors, {
      origin: '*',
      methods: '*',
      allowedHeaders: '*',
    });

    this.fastifyServer.addHook('onRequest', (request, _reply, done) => {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
      (request as any).startTime = process.hrtime();

      if (!request.url.includes('/health')) {
        this.loggerService.info({
          message: 'incoming request',
          reqId: request.id,
          req: {
            method: request.method,
            url: request.url,
            userAgent: request.headers['user-agent'],
          },
        });
      }
      done();
    });

    this.fastifyServer.addHook('onSend', (request, reply, _payload, done) => {
      if (!request.url.includes('/health')) {
        // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-argument
        const [s, ns] = process.hrtime((request as any).startTime);
        const responseTime = (s * 1e3 + ns / 1e6).toFixed(2);

        this.loggerService.info({
          message: 'request completed',
          reqId: request.id,
          method: request.method,
          url: request.url,
          statusCode: reply.statusCode,
          responseTime: `${responseTime}ms`,
        });
      }
      done();
    });

    this.fastifyServer.setSerializerCompiler(() => {
      return (data): string => JSON.stringify(data);
    });

    this.addRequestPreprocessing();

    await this.registerRoutes();

    await this.fastifyServer.listen({ port, host });

    this.loggerService.info({
      message: 'HTTP Server started.',
      port,
      host,
    });
  }

  public async stop(): Promise<void> {
    if (this.isShuttingDown) {
      this.loggerService.warn({
        message: 'HTTP Server is already shutting down, ignoring stop request...',
      });
      return;
    }

    this.isShuttingDown = true;

    this.loggerService.info({
      message: 'Stopping HTTP Server...',
    });

    await this.fastifyServer.close();

    this.loggerService.info({
      message: 'HTTP Server stopped.',
    });
  }

  private setupErrorHandler(): void {
    this.fastifyServer.setSchemaErrorFormatter((errors, dataVar) => {
      const { instancePath, message } = errors[0] as FastifySchemaValidationError;

      return new InputNotValidError({
        reason: `${dataVar}${instancePath} ${message || 'error'}`,
        value: undefined,
      });
    });

    this.fastifyServer.setErrorHandler((error, request, reply) => {
      const serializedError = serializeError(error);

      this.loggerService.error({
        message: 'HTTP request error',
        reqId: request.id,
        error: serializedError,
        endpoint: `${request.method} ${request.url}`,
        userAgent: request.headers['user-agent'],
      });

      const responseError = {
        ...serializedError,
        stack: undefined,
        cause: undefined,
        context: {
          ...(serializedError['context'] ? (serializedError['context'] as Record<string, unknown>) : {}),
          originalError: undefined,
        },
      };

      if (error instanceof InputNotValidError) {
        return reply.status(httpStatusCodes.badRequest).send(responseError);
      }

      if (error instanceof ResourceNotFoundError) {
        return reply.status(httpStatusCodes.notFound).send(responseError);
      }

      if (error instanceof OperationNotValidError) {
        return reply.status(httpStatusCodes.badRequest).send(responseError);
      }

      if (error instanceof ResourceAlreadyExistsError) {
        return reply.status(httpStatusCodes.conflict).send(responseError);
      }

      if (error instanceof UnauthorizedAccessError) {
        return reply.status(httpStatusCodes.unauthorized).send(responseError);
      }

      if (error instanceof ForbiddenAccessError) {
        return reply.status(httpStatusCodes.forbidden).send(responseError);
      }

      return reply.status(httpStatusCodes.internalServerError).send({
        name: 'InternalServerError',
        message: 'Internal server error',
      });
    });
  }

  private addRequestPreprocessing(): void {
    this.fastifyServer.addHook('preValidation', (request, _reply, next) => {
      const body = request.body as Record<string, unknown>;

      this.trimStringProperties(body);

      next();
    });
  }

  private trimStringProperties(obj: Record<string, any>): void {
    for (const key in obj) {
      if (typeof obj[key] === 'string') {
        obj[key] = obj[key].trim();
      } else if (typeof obj[key] === 'object' && obj[key] !== null) {
        if (typeof obj[key] === 'object' && obj[key] !== null && !Array.isArray(obj[key])) {
          this.trimStringProperties(obj[key] as Record<string, any>);
        }
      }
    }
  }

  private async registerRoutes(): Promise<void> {
    await this.fastifyServer.register(userRoutes);

    this.fastifyServer.get(
      '/health',
      {
        schema: {
          response: {
            200: {
              type: 'object',
              properties: {
                status: { type: 'string' },
              },
            },
          },
        },
      },
      async (_request, reply) => {
        reply.send({
          status: 'ok',
        });
      },
    );
  }
}

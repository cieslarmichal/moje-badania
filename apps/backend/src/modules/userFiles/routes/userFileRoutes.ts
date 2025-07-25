import type { TypeBoxTypeProvider } from '@fastify/type-provider-typebox';
import { Type } from '@sinclair/typebox';
import type { FastifyInstance } from 'fastify';

import { createAuthenticationMiddleware, type AuthenticatedRequest } from '../../../common/auth/authMiddleware.ts';
import { LoggerServiceFactory } from '../../../common/logger/loggerServiceFactory.ts';
import { S3ClientFactory } from '../../../common/s3/s3ClientFactory.ts';
import { UserFileService } from '../../../common/s3/userFileService.ts';
import type { Config } from '../../../core/config.ts';
import type { Database } from '../../../infrastructure/database/database.ts';

export async function userFileRoutes(
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  fastify: FastifyInstance<any, any, any, any, TypeBoxTypeProvider>,
  deps: { database: Database; config: Config },
): Promise<void> {
  const loggerService = LoggerServiceFactory.create({ logLevel: deps.config.logLevel });
  const authenticationMiddleware = createAuthenticationMiddleware(deps.config);

  // Initialize S3 client and user file service
  const s3Client = S3ClientFactory.create({
    accessKeyId: deps.config.aws.accessKeyId,
    secretAccessKey: deps.config.aws.secretAccessKey,
    region: deps.config.aws.region,
    endpoint: deps.config.aws.endpoint,
  });

  const userFileService = new UserFileService(s3Client, 'user-files-bucket'); // Configure bucket name

  // Upload file endpoint
  fastify.post('/files/upload', {
    schema: {
      consumes: ['multipart/form-data'],
      response: {
        201: Type.Object({
          success: Type.Boolean(),
          fileKey: Type.String(),
          location: Type.String(),
        }),
      },
    },
    preHandler: [authenticationMiddleware],
    handler: async (request, reply) => {
      try {
        const data = await request.file();

        if (!data) {
          return reply.status(400).send({ error: 'No file provided' });
        }

        const userId = request.user!.userId;
        const fileName = data.filename || 'unnamed-file';
        const contentType = data.mimetype || 'application/octet-stream';

        loggerService.info({
          message: 'User uploading file',
          userId,
          fileName,
          contentType,
        });

        const result = await userFileService.uploadFile(userId, {
          blobName: fileName,
          data: data.file,
          contentType,
          attachmentName: fileName,
        });

        loggerService.info({
          message: 'File uploaded successfully',
          userId,
          fileName,
          location: result.location,
        });

        return reply.status(201).send({
          success: true,
          fileKey: result.key,
          location: result.location,
        });
      } catch (error) {
        loggerService.error({
          message: 'Error uploading file',
          userId: request.user?.userId,
          error: error instanceof Error ? error.message : 'Unknown error',
        });

        return reply.status(500).send({ error: 'Failed to upload file' });
      }
    },
  });

  // Get file URL endpoint
  fastify.get('/files/:fileName/url', {
    schema: {
      params: Type.Object({
        fileName: Type.String({ minLength: 1 }),
      }),
      response: {
        200: Type.Object({
          url: Type.String(),
          expiresIn: Type.Number(),
        }),
      },
    },
    preHandler: [authenticationMiddleware],
    handler: async (request, reply) => {
      try {
        const { fileName } = request.params;
        const userId = request.user!.userId;

        const exists = await userFileService.fileExists(userId, { blobName: fileName });

        if (!exists) {
          return reply.status(404).send({ error: 'File not found' });
        }

        const url = await userFileService.getFileUrl(userId, { blobName: fileName });

        return reply.send({
          url,
          expiresIn: 86400, // 24 hours
        });
      } catch (error) {
        loggerService.error({
          message: 'Error getting file URL',
          userId: request.user?.userId,
          fileName: request.params.fileName,
          error: error instanceof Error ? error.message : 'Unknown error',
        });

        return reply.status(500).send({ error: 'Failed to get file URL' });
      }
    },
  });

  // List user files endpoint
  fastify.get('/files', {
    schema: {
      querystring: Type.Object({
        prefix: Type.Optional(Type.String()),
      }),
      response: {
        200: Type.Object({
          files: Type.Array(
            Type.Object({
              name: Type.String(),
              userKey: Type.String(),
              fullKey: Type.String(),
              contentType: Type.String(),
              size: Type.Optional(Type.Number()),
              lastModified: Type.Optional(Type.String({ format: 'date-time' })),
            }),
          ),
          stats: Type.Object({
            fileCount: Type.Number(),
            totalSize: Type.Number(),
            lastModified: Type.Optional(Type.String({ format: 'date-time' })),
          }),
        }),
      },
    },
    preHandler: [authenticationMiddleware],
    handler: async (request, reply) => {
      try {
        const { prefix } = request.query;
        const userId = request.user!.userId;

        const [filesResult, stats] = await Promise.all([
          userFileService.getUserFiles(userId, { prefix }),
          userFileService.getUserStorageStats(userId),
        ]);

        const files = filesResult.blobs.map((file) => ({
          name: file.name,
          userKey: file.userKey,
          fullKey: file.fullKey,
          contentType: file.contentType,
          size: file.size,
          lastModified: file.lastModified?.toISOString(),
        }));

        return reply.send({
          files,
          stats: {
            fileCount: stats.fileCount,
            totalSize: stats.totalSize,
            lastModified: stats.lastModified?.toISOString(),
          },
        });
      } catch (error) {
        loggerService.error({
          message: 'Error listing user files',
          userId: request.user?.userId,
          error: error instanceof Error ? error.message : 'Unknown error',
        });

        return reply.status(500).send({ error: 'Failed to list files' });
      }
    },
  });

  // Delete file endpoint
  fastify.delete('/files/:fileName', {
    schema: {
      params: Type.Object({
        fileName: Type.String({ minLength: 1 }),
      }),
      response: {
        204: Type.Null(),
      },
    },
    preHandler: [authenticationMiddleware],
    handler: async (request, reply) => {
      try {
        const { fileName } = request.params;
        const userId = request.user!.userId;

        await userFileService.deleteFile(userId, { blobName: fileName });

        loggerService.info({
          message: 'File deleted successfully',
          userId,
          fileName,
        });

        return reply.status(204).send();
      } catch (error) {
        loggerService.error({
          message: 'Error deleting file',
          userId: request.user?.userId,
          fileName: request.params.fileName,
          error: error instanceof Error ? error.message : 'Unknown error',
        });

        if (error instanceof Error && error.message.includes('does not exist')) {
          return reply.status(404).send({ error: 'File not found' });
        }

        return reply.status(500).send({ error: 'Failed to delete file' });
      }
    },
  });

  // Get storage stats endpoint
  fastify.get('/files/stats', {
    schema: {
      response: {
        200: Type.Object({
          fileCount: Type.Number(),
          totalSize: Type.Number(),
          lastModified: Type.Optional(Type.String({ format: 'date-time' })),
        }),
      },
    },
    preHandler: [authenticationMiddleware],
    handler: async (request, reply) => {
      try {
        const userId = request.user!.userId;
        const stats = await userFileService.getUserStorageStats(userId);

        return reply.send({
          fileCount: stats.fileCount,
          totalSize: stats.totalSize,
          lastModified: stats.lastModified?.toISOString(),
        });
      } catch (error) {
        loggerService.error({
          message: 'Error getting storage stats',
          userId: request.user?.userId,
          error: error instanceof Error ? error.message : 'Unknown error',
        });

        return reply.status(500).send({ error: 'Failed to get storage stats' });
      }
    },
  });

  // Delete all user files endpoint (for GDPR compliance)
  fastify.delete('/files', {
    schema: {
      response: {
        204: Type.Null(),
      },
    },
    preHandler: [authenticationMiddleware],
    handler: async (request, reply) => {
      try {
        const userId = request.user!.userId;

        await userFileService.deleteAllUserFiles(userId);

        loggerService.info({
          message: 'All user files deleted successfully',
          userId,
        });

        return reply.status(204).send();
      } catch (error) {
        loggerService.error({
          message: 'Error deleting all user files',
          userId: request.user?.userId,
          error: error instanceof Error ? error.message : 'Unknown error',
        });

        return reply.status(500).send({ error: 'Failed to delete all files' });
      }
    },
  });
}

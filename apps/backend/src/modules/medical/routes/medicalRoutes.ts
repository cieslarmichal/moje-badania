import type { TypeBoxTypeProvider } from '@fastify/type-provider-typebox';
import { Type } from '@sinclair/typebox';
import type { FastifyInstance } from 'fastify';
import { createWriteStream } from 'node:fs';
import { pipeline } from 'node:stream/promises';

import { createAuthenticationMiddleware } from '../../../common/auth/authMiddleware.ts';
import { OperationNotValidError } from '../../../common/errors/operationNotValidError.ts';
import type { LoggerService } from '../../../common/logger/loggerService.ts';
import { S3ClientFactory } from '../../../common/s3/s3ClientFactory.ts';
import { S3Service } from '../../../common/s3/s3Service.ts';
import type { Config } from '../../../core/config.ts';
import type { Database } from '../../../infrastructure/database/database.ts';
import { UserRepositoryImpl } from '../../user/infrastructure/repositories/userRepositoryImpl.ts';
import { UploadMedicalFileAction } from '../application/uploadMedicalFileAction.ts';

type AttachedFile = {
  name: string;
  filePath: string;
  contentType: string;
};

export async function medicalRecordRoutes(
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  fastify: FastifyInstance<any, any, any, any, TypeBoxTypeProvider>,
  deps: { database: Database; config: Config; loggerService: LoggerService },
): Promise<void> {
  const authenticationMiddleware = createAuthenticationMiddleware(deps.config);

  const s3Service = new S3Service(S3ClientFactory.create(deps.config.aws), deps.config.aws.bucketName);
  const userRepository = new UserRepositoryImpl(deps.database);
  const uploadMedicalFileAction = new UploadMedicalFileAction(userRepository, deps.loggerService, s3Service);

  fastify.post('/medical-files', {
    schema: {
      consumes: ['multipart/form-data'],
      response: {
        201: Type.Object({
          fileId: Type.String(),
        }),
      },
    },
    preHandler: [authenticationMiddleware],
    handler: async (request, reply) => {
      let attachedFiles: AttachedFile[] = [];

      if (request.isMultipart()) {
        attachedFiles = [];

        const files = request.files();

        for await (const file of files) {
          const { filename, file: data } = file;

          const filePath = `/tmp/${filename}`;

          const writer = createWriteStream(filePath);

          await pipeline(data, writer);

          attachedFiles.push({
            name: filename,
            filePath,
            contentType: file.mimetype,
          });
        }
      }

      if (attachedFiles.length !== 1 || !attachedFiles[0]) {
        throw new OperationNotValidError({
          reason: 'Invalid number of files attached',
          message: 'You must attach exactly one file to upload a medical record.',
        });
      }

      const userId = (request as typeof request & { user: { userId: string } }).user.userId;
      const fileName = attachedFiles[0].name;
      const contentType = attachedFiles[0].contentType;
      const filePath = attachedFiles[0].filePath;

      const { fileId } = await uploadMedicalFileAction.execute({
        userId,
        filePath,
        contentType,
        fileName,
      });

      return reply.status(201).send({ fileId });
    },
  });
}

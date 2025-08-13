import type { Static, TypeBoxTypeProvider } from '@fastify/type-provider-typebox';
import { Type } from '@sinclair/typebox';
import type { FastifyInstance } from 'fastify';
import { createWriteStream } from 'node:fs';
import { pipeline } from 'node:stream/promises';

import { createAuthenticationMiddleware } from '../../../common/auth/authMiddleware.ts';
import type { TokenService } from '../../../common/auth/tokenService.ts';
import { OperationNotValidError } from '../../../common/errors/operationNotValidError.ts';
import type { LoggerService } from '../../../common/logger/loggerService.ts';
import { type S3Service } from '../../../common/s3/s3Service.ts';
import type { Database } from '../../../infrastructure/database/database.ts';
import { UserRepositoryImpl } from '../../user/infrastructure/repositories/userRepositoryImpl.ts';
import { CreateMedicalRecordAction } from '../application/createMedicalRecordAction.ts';
import { DownloadMedicalFileAction } from '../application/downloadMedicalFileAction.ts';
import { FindMedicalRecordsAction } from '../application/findMedicalRecordsAction.ts';
import { UploadMedicalFileAction } from '../application/uploadMedicalFileAction.ts';
import { medicalRecordTypes, type MedicalRecord, type MedicalRecordType } from '../domain/types/medicalRecord.ts';
import { LabResultRepositoryImpl } from '../infrastructure/repositories/labResultRepositoryImpl.ts';
import { MedicalRecordRepositoryImpl } from '../infrastructure/repositories/medicalRecordRepositoryImpl.ts';

const medicalRecordSchema = Type.Object({
  id: Type.String({ format: 'uuid' }),
  userId: Type.String({ format: 'uuid' }),
  fileId: Type.String({ format: 'uuid' }),
  fileName: Type.String(),
  type: Type.Union([...Object.values(medicalRecordTypes).map((type) => Type.Literal(type as MedicalRecordType))]),
  notes: Type.String(),
  examinedBy: Type.String(),
  examinedAt: Type.String({ format: 'date-time' }),
  createdAt: Type.String({ format: 'date-time' }),
});

const labResultSchema = Type.Object({
  parameterId: Type.String({ minLength: 1 }),
  value: Type.String({ minLength: 1 }),
  normalMin: Type.Optional(Type.Number()),
  normalMax: Type.Optional(Type.Number()),
});

type AttachedFile = {
  readonly filePath: string;
  readonly contentType: string;
};

export async function medicalRoutes(
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  fastify: FastifyInstance<any, any, any, any, TypeBoxTypeProvider>,
  {
    tokenService,
    loggerService,
    database,
    s3Service,
  }: { database: Database; tokenService: TokenService; loggerService: LoggerService; s3Service: S3Service },
): Promise<void> {
  const mapMedicalRecordToResponse = (record: MedicalRecord): Static<typeof medicalRecordSchema> => ({
    id: record.id,
    userId: record.userId,
    fileId: record.fileId,
    fileName: record.fileName,
    type: record.type,
    notes: record.notes,
    examinedBy: record.examinedBy,
    examinedAt: record.examinedAt.toISOString(),
    createdAt: record.createdAt.toISOString(),
  });

  const authenticationMiddleware = createAuthenticationMiddleware(tokenService);

  const userRepository = new UserRepositoryImpl(database);
  const medicalRecordRepository = new MedicalRecordRepositoryImpl(database);
  const labResultRepository = new LabResultRepositoryImpl(database);
  const uploadMedicalFileAction = new UploadMedicalFileAction(userRepository, loggerService, s3Service);
  const downloadMedicalFileAction = new DownloadMedicalFileAction(userRepository, loggerService, s3Service);
  const createMedicalRecordAction = new CreateMedicalRecordAction(
    userRepository,
    medicalRecordRepository,
    labResultRepository,
    s3Service,
    loggerService,
  );
  const findMedicalRecordsAction = new FindMedicalRecordsAction(userRepository, medicalRecordRepository);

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
      const contentType = attachedFiles[0].contentType;
      const filePath = attachedFiles[0].filePath;

      const { fileId } = await uploadMedicalFileAction.execute({
        userId,
        filePath,
        contentType,
      });

      return reply.status(201).send({ fileId });
    },
  });

  fastify.get('/medical-files/:fileId/download', {
    schema: {
      params: Type.Object({
        fileId: Type.String({ format: 'uuid' }),
      }),
      response: {
        200: Type.Object({
          downloadUrl: Type.String(),
        }),
      },
    },
    preHandler: [authenticationMiddleware],
    handler: async (request) => {
      const { fileId } = request.params;
      const userId = (request as typeof request & { user: { userId: string } }).user.userId;

      const result = await downloadMedicalFileAction.execute({ userId, fileId });

      return { downloadUrl: result.downloadUrl };
    },
  });

  fastify.post('/medical-records', {
    schema: {
      body: Type.Object({
        fileId: Type.String({ format: 'uuid' }),
        fileName: Type.String({ minLength: 1 }),
        type: Type.Union([...Object.values(medicalRecordTypes).map((type) => Type.Literal(type as MedicalRecordType))]),
        notes: Type.String(),
        examinedBy: Type.String(),
        examinedAt: Type.String({ format: 'date-time' }),
        labResults: Type.Optional(Type.Array(labResultSchema)),
      }),
      response: {
        201: medicalRecordSchema,
      },
    },
    preHandler: [authenticationMiddleware],
    handler: async (request, reply) => {
      const { fileId, fileName, type, notes, examinedAt, examinedBy, labResults } = request.body;

      const userId = (request as typeof request & { user: { userId: string } }).user.userId;

      // Convert number fields to strings for storage
      const convertedLabResults = labResults?.map((result) => ({
        ...result,
        normalMin: result.normalMin?.toString() ?? null,
        normalMax: result.normalMax?.toString() ?? null,
      }));

      const medicalRecord = await createMedicalRecordAction.execute({
        userId,
        fileId,
        fileName,
        type,
        notes,
        examinedBy,
        examinedAt: new Date(examinedAt),
        labResults: convertedLabResults,
      });

      return reply.status(201).send(mapMedicalRecordToResponse(medicalRecord));
    },
  });

  fastify.get('/medical-records', {
    schema: {
      querystring: Type.Object({
        page: Type.Optional(Type.Number({ minimum: 1 })),
        pageSize: Type.Optional(Type.Number({ minimum: 1 })),
      }),
      response: {
        200: Type.Array(medicalRecordSchema),
      },
    },
    preHandler: [authenticationMiddleware],
    handler: async (request) => {
      const userId = (request as typeof request & { user: { userId: string } }).user.userId;

      const { page = 1, pageSize = 10 } = request.query;

      const records = await findMedicalRecordsAction.execute({
        userId,
        page,
        pageSize,
      });

      return records.map(mapMedicalRecordToResponse);
    },
  });
}

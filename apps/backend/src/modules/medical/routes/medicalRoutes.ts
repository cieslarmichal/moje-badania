import type { Static, TypeBoxTypeProvider } from '@fastify/type-provider-typebox';
import { Type } from '@sinclair/typebox';
import type { FastifyInstance } from 'fastify';
import { createWriteStream } from 'node:fs';
import { pipeline } from 'node:stream/promises';

import { createAuthenticationMiddleware, createAuthorizationMiddleware } from '../../../common/auth/authMiddleware.ts';
import type { TokenService } from '../../../common/auth/tokenService.ts';
import { OperationNotValidError } from '../../../common/errors/operationNotValidError.ts';
import type { LoggerService } from '../../../common/logger/loggerService.ts';
import { type S3Service } from '../../../common/s3/s3Service.ts';
import type { Database } from '../../../infrastructure/database/database.ts';
import { UserRepositoryImpl } from '../../user/infrastructure/repositories/userRepositoryImpl.ts';
import { CreateMedicalRecordAction } from '../application/createMedicalRecordAction.ts';
import { DeleteMedicalRecordAction } from '../application/deleteMedicalRecordAction.ts';
import { DownloadMedicalFileAction } from '../application/downloadMedicalFileAction.ts';
import { FindLabParametersAction } from '../application/findLabParametersAction.ts';
import { FindLabResultsAction } from '../application/findLabResultsAction.ts';
import { FindMedicalRecordAction } from '../application/findMedicalRecordAction.ts';
import { FindMedicalRecordCategoriesAction } from '../application/findMedicalRecordCategoriesAction.ts';
import { FindMedicalRecordsAction } from '../application/findMedicalRecordsAction.ts';
import { UploadMedicalFileAction } from '../application/uploadMedicalFileAction.ts';
import type { LabResult } from '../domain/types/labResult.ts';
import { type MedicalRecord } from '../domain/types/medicalRecord.ts';
import { LabParameterRepositoryImpl } from '../infrastructure/repositories/labParameterRepositoryImpl.ts';
import { LabResultRepositoryImpl } from '../infrastructure/repositories/labResultRepositoryImpl.ts';
import { MedicalFileRepositoryImpl } from '../infrastructure/repositories/medicalFileRepositoryImpl.ts';
import { MedicalRecordCategoryRepositoryImpl } from '../infrastructure/repositories/medicalRecordCategoryRepositoryImpl.ts';
import { MedicalRecordRepositoryImpl } from '../infrastructure/repositories/medicalRecordRepositoryImpl.ts';

const medicalRecordCategorySchema = Type.Object({
  id: Type.String({ format: 'uuid' }),
  name: Type.String({ minLength: 1 }),
  slug: Type.String({ minLength: 1 }),
  priority: Type.Number({ minimum: 0 }),
});

const labParameterSchema = Type.Object({
  id: Type.String({ format: 'uuid' }),
  name: Type.String({ minLength: 1 }),
  unit: Type.String({ minLength: 1 }),
});

const medicalFileSchema = Type.Object({
  id: Type.String({ format: 'uuid' }),
  userId: Type.String({ format: 'uuid' }),
  name: Type.String({ minLength: 1 }),
  size: Type.Number({ minimum: 0 }),
  createdAt: Type.String({ format: 'date-time' }),
});

const medicalRecordSchema = Type.Object({
  id: Type.String({ format: 'uuid' }),
  userId: Type.String({ format: 'uuid' }),
  fileId: Type.String({ format: 'uuid' }),
  name: Type.String({ minLength: 1 }),
  categoryId: Type.String({ format: 'uuid' }),
  category: Type.Optional(medicalRecordCategorySchema),
  file: Type.Optional(medicalFileSchema),
  notes: Type.Optional(Type.String({ minLength: 1 })),
  examinedBy: Type.String({ minLength: 1 }),
  examinedAt: Type.String({ format: 'date-time' }),
  createdAt: Type.String({ format: 'date-time' }),
});

const labResultInputSchema = Type.Object({
  parameterId: Type.String({ minLength: 1 }),
  value: Type.Number({ minimum: 0 }),
  normalMin: Type.Optional(Type.Number({ minimum: 0 })),
  normalMax: Type.Optional(Type.Number({ minimum: 0 })),
});

const labResultSchema = Type.Intersect([
  labResultInputSchema,
  Type.Object({
    examinedAt: Type.String({ minLength: 1 }),
  }),
]);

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
  const authenticationMiddleware = createAuthenticationMiddleware(tokenService);
  const authorizationMiddleware = createAuthorizationMiddleware();

  const userRepository = new UserRepositoryImpl(database);
  const medicalFileRepository = new MedicalFileRepositoryImpl(database);
  const medicalRecordRepository = new MedicalRecordRepositoryImpl(database);
  const medicalRecordCategoryRepository = new MedicalRecordCategoryRepositoryImpl(database);
  const labParameterRepository = new LabParameterRepositoryImpl(database);
  const labResultRepository = new LabResultRepositoryImpl(database);
  const uploadMedicalFileAction = new UploadMedicalFileAction(
    userRepository,
    medicalFileRepository,
    loggerService,
    s3Service,
  );
  const downloadMedicalFileAction = new DownloadMedicalFileAction(userRepository, loggerService, s3Service);
  const createMedicalRecordAction = new CreateMedicalRecordAction(
    userRepository,
    medicalRecordRepository,
    medicalRecordCategoryRepository,
    medicalFileRepository,
    labResultRepository,
    s3Service,
    loggerService,
  );
  const deleteMedicalRecordAction = new DeleteMedicalRecordAction(
    userRepository,
    medicalRecordRepository,
    medicalFileRepository,
    s3Service,
    loggerService,
  );
  const findMedicalRecordsAction = new FindMedicalRecordsAction(userRepository, medicalRecordRepository);
  const findMedicalRecordAction = new FindMedicalRecordAction(medicalRecordRepository);
  const findMedicalRecordCategoriesAction = new FindMedicalRecordCategoriesAction(medicalRecordCategoryRepository);
  const findLabParametersAction = new FindLabParametersAction(labParameterRepository);
  const findLabResultsAction = new FindLabResultsAction(labResultRepository);

  // TODO: consider automatic name generation strategies
  // e.g., based on record name and date, with option to customize
  // Idea: switch when uploading - to use original name or auto-generated one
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
        name: Type.String({ minLength: 1 }),
        categoryId: Type.String({ format: 'uuid' }),
        notes: Type.Optional(Type.String({ minLength: 1 })),
        examinedBy: Type.String({ minLength: 1 }),
        examinedAt: Type.String({ format: 'date-time' }),
        labResults: Type.Optional(Type.Array(labResultInputSchema)),
      }),
      response: {
        201: medicalRecordSchema,
      },
    },
    preHandler: [authenticationMiddleware],
    handler: async (request, reply) => {
      const { fileId, name, categoryId, notes, examinedAt, examinedBy, labResults } = request.body;

      const userId = (request as typeof request & { user: { userId: string } }).user.userId;

      const medicalRecord = await createMedicalRecordAction.execute({
        userId,
        fileId,
        name,
        categoryId,
        notes,
        examinedBy,
        examinedAt: new Date(examinedAt),
        labResults,
      });

      return reply.status(201).send(mapMedicalRecordToResponse(medicalRecord));
    },
  });

  fastify.get('/medical-records', {
    schema: {
      querystring: Type.Object({
        page: Type.Optional(Type.Number({ minimum: 1 })),
        pageSize: Type.Optional(Type.Number({ minimum: 1 })),
        categoryId: Type.Optional(Type.String({ format: 'uuid' })),
        name: Type.Optional(Type.String({ minLength: 1 })),
        sortField: Type.Optional(Type.Union([Type.Literal('examinedAt')])),
        sortOrder: Type.Optional(Type.Union([Type.Literal('asc'), Type.Literal('desc')])),
      }),
      response: {
        200: Type.Object({
          data: Type.Array(medicalRecordSchema),
          total: Type.Number(),
        }),
      },
    },
    preHandler: [authenticationMiddleware],
    handler: async (request) => {
      const userId = (request as typeof request & { user: { userId: string } }).user.userId;

      const { name, categoryId, page = 1, pageSize = 10, sortField, sortOrder } = request.query;

      const { data, total } = await findMedicalRecordsAction.execute({
        userId,
        name,
        categoryId,
        page,
        pageSize,
        sortField,
        sortOrder,
      });

      return {
        data: data.map(mapMedicalRecordToResponse),
        total,
      };
    },
  });

  fastify.get('/medical-records/:medicalRecordId', {
    schema: {
      params: Type.Object({
        medicalRecordId: Type.String({ format: 'uuid' }),
      }),
      response: {
        200: medicalRecordSchema,
      },
    },
    preHandler: [authenticationMiddleware],
    handler: async (request) => {
      const userId = (request as typeof request & { user: { userId: string } }).user.userId;
      const { medicalRecordId } = request.params;

      const medicalRecord = await findMedicalRecordAction.execute({ medicalRecordId, userId });

      return mapMedicalRecordToResponse(medicalRecord);
    },
  });

  fastify.get('/lab-results', {
    schema: {
      querystring: Type.Object({
        parameterId: Type.String({ format: 'uuid' }),
        examinedAfter: Type.Optional(Type.String({ format: 'date-time' })),
        examinedBefore: Type.Optional(Type.String({ format: 'date-time' })),
      }),
      response: {
        200: Type.Object({
          data: Type.Array(labResultSchema),
          total: Type.Number(),
        }),
      },
    },
    preHandler: [authenticationMiddleware],
    handler: async (request) => {
      const userId = (request as typeof request & { user: { userId: string } }).user.userId;

      const { parameterId, examinedAfter, examinedBefore } = request.query;

      const data = await findLabResultsAction.execute({
        userId,
        parameterId,
        examinedAfter: examinedAfter ? new Date(examinedAfter) : undefined,
        examinedBefore: examinedBefore ? new Date(examinedBefore) : undefined,
      });

      return {
        data: data.map(mapLabResultToResponse),
        total: data.length,
      };
    },
  });

  fastify.get('/medical-record-categories', {
    schema: {
      querystring: Type.Object({
        name: Type.Optional(Type.String({ minLength: 1 })),
        page: Type.Optional(Type.Number({ minimum: 1 })),
        pageSize: Type.Optional(Type.Number({ minimum: 1 })),
      }),
      response: {
        200: Type.Object({
          data: Type.Array(medicalRecordCategorySchema),
          total: Type.Number(),
        }),
      },
    },
    preHandler: [authenticationMiddleware],
    handler: async (request, reply) => {
      const { page = 1, pageSize = 10, name } = request.query;

      const { data, total } = await findMedicalRecordCategoriesAction.execute({
        page,
        pageSize,
        name,
      });

      // Set cache headers - cache for 6 hours
      reply.header('Cache-Control', 'public, max-age=21600, s-maxage=21600');

      return {
        data,
        total,
      };
    },
  });

  fastify.get('/lab-parameters', {
    schema: {
      querystring: Type.Object({
        name: Type.Optional(Type.String({ minLength: 1 })),
        userId: Type.Optional(Type.String({ minLength: 1 })),
        page: Type.Optional(Type.Number({ minimum: 1 })),
        pageSize: Type.Optional(Type.Number({ minimum: 1 })),
      }),
      response: {
        200: Type.Object({
          data: Type.Array(labParameterSchema),
          total: Type.Number(),
        }),
      },
    },
    preHandler: [authenticationMiddleware, authorizationMiddleware],
    handler: async (request, reply) => {
      const { name, userId, page = 1, pageSize = 100 } = request.query;

      const { data, total } = await findLabParametersAction.execute({
        page,
        pageSize,
        name: name || undefined,
        userId: userId || undefined,
      });

      // Set cache headers - cache for 6 hours
      reply.header('Cache-Control', 'public, max-age=21600, s-maxage=21600');

      return {
        data,
        total,
      };
    },
  });

  fastify.delete('/medical-records/:medicalRecordId', {
    schema: {
      params: Type.Object({
        medicalRecordId: Type.String({ format: 'uuid' }),
      }),
      response: {
        204: Type.Null(),
      },
    },
    preHandler: [authenticationMiddleware],
    handler: async (request, reply) => {
      const userId = (request as typeof request & { user: { userId: string } }).user.userId;
      const { medicalRecordId } = request.params;

      await deleteMedicalRecordAction.execute({
        userId,
        medicalRecordId,
      });

      reply.code(204);
    },
  });
}

const mapMedicalRecordToResponse = (record: MedicalRecord): Static<typeof medicalRecordSchema> => {
  const dto: Static<typeof medicalRecordSchema> = {
    id: record.id,
    userId: record.userId,
    fileId: record.fileId,
    name: record.name,
    categoryId: record.categoryId,
    examinedBy: record.examinedBy,
    examinedAt: record.examinedAt.toISOString(),
    createdAt: record.createdAt.toISOString(),
  };

  if (record.notes) {
    dto.notes = record.notes;
  }

  if (record.category) {
    dto.category = record.category;
  }

  if (record.file) {
    dto.file = {
      id: record.file.id,
      userId: record.file.userId,
      name: record.file.name,
      size: record.file.size,
      createdAt: record.file.createdAt.toISOString(),
    };
  }

  return dto;
};

const mapLabResultToResponse = (labResult: LabResult): Static<typeof labResultSchema> => {
  const dto: Static<typeof labResultSchema> = {
    parameterId: labResult.parameterId,
    value: labResult.value,
    examinedAt: labResult.examinedAt.toISOString(),
  };

  if (labResult.normalMin !== undefined) {
    dto.normalMin = labResult.normalMin;
  }

  if (labResult.normalMax !== undefined) {
    dto.normalMax = labResult.normalMax;
  }

  return dto;
};

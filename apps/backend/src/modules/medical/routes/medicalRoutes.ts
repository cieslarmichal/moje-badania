import type { Static, TypeBoxTypeProvider } from '@fastify/type-provider-typebox';
import { Type } from '@sinclair/typebox';
import type { FastifyInstance } from 'fastify';
import { Readable } from 'node:stream';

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
import { PreviewMedicalFileAction } from '../application/previewMedicalFileAction.ts';
import { UpdateMedicalRecordAction } from '../application/updateMedicalRecordAction.ts';
import { UploadMedicalFileAction } from '../application/uploadMedicalFileAction.ts';
import type { LabResult } from '../domain/types/labResult.ts';
import { type MedicalRecord } from '../domain/types/medicalRecord.ts';
import { LabParameterRepositoryImpl } from '../infrastructure/repositories/labParameterRepositoryImpl.ts';
import { LabResultRepositoryImpl } from '../infrastructure/repositories/labResultRepositoryImpl.ts';
import { MedicalFileRepositoryImpl } from '../infrastructure/repositories/medicalFileRepositoryImpl.ts';
import { MedicalRecordCategoryRepositoryImpl } from '../infrastructure/repositories/medicalRecordCategoryRepositoryImpl.ts';
import { MedicalRecordRepositoryImpl } from '../infrastructure/repositories/medicalRecordRepositoryImpl.ts';

const safeNotesPattern = '^[^<>"\'&]*$';
const safeExaminedByPattern = '^[a-zA-Z0-9\\s\\.,\\-ąćęłńóśźżĄĆĘŁŃÓŚŹŻ]*$';
const safeNamePattern = '^[^<>"\'&]*$';

const medicalRecordCategorySchema = Type.Object({
  id: Type.String({ format: 'uuid' }),
  name: Type.String({ minLength: 1, maxLength: 64 }),
  slug: Type.String({ minLength: 1, maxLength: 64 }),
  priority: Type.Number({ minimum: 0 }),
});

const labParameterSchema = Type.Object({
  id: Type.String({ format: 'uuid' }),
  name: Type.String({ minLength: 1, maxLength: 64 }),
  unit: Type.String({ minLength: 1, maxLength: 64 }),
});

const medicalFileSchema = Type.Object({
  id: Type.String({ format: 'uuid' }),
  userId: Type.String({ format: 'uuid' }),
  name: Type.String({ minLength: 1, maxLength: 255 }),
  size: Type.Number({ minimum: 1 }),
  createdAt: Type.String({ format: 'date-time' }),
});

const medicalRecordSchema = Type.Object({
  id: Type.String({ format: 'uuid' }),
  userId: Type.String({ format: 'uuid' }),
  fileId: Type.String({ format: 'uuid' }),
  name: Type.String({ minLength: 1, maxLength: 64, pattern: safeNamePattern }),
  categoryId: Type.String({ format: 'uuid' }),
  category: Type.Optional(medicalRecordCategorySchema),
  file: Type.Optional(medicalFileSchema),
  notes: Type.Optional(Type.String({ maxLength: 255, pattern: safeNotesPattern })),
  examinedBy: Type.String({ minLength: 1, maxLength: 64, pattern: safeExaminedByPattern }),
  examinedAt: Type.String({ format: 'date-time' }),
  createdAt: Type.String({ format: 'date-time' }),
});

const labResultInputSchema = Type.Object({
  parameterId: Type.String({ format: 'uuid' }),
  value: Type.Number({ minimum: 0 }),
  normalMin: Type.Optional(Type.Number({ minimum: 0 })),
  normalMax: Type.Optional(Type.Number({ minimum: 0 })),
});

const labResultSchema = Type.Intersect([
  labResultInputSchema,
  Type.Object({
    examinedAt: Type.String({ format: 'date-time' }),
  }),
]);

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
  const downloadMedicalFileAction = new DownloadMedicalFileAction(
    userRepository,
    medicalFileRepository,
    loggerService,
    s3Service,
  );
  const previewMedicalFileAction = new PreviewMedicalFileAction(
    userRepository,
    medicalFileRepository,
    loggerService,
    s3Service,
  );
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
  const updateMedicalRecordAction = new UpdateMedicalRecordAction(
    userRepository,
    medicalRecordRepository,
    loggerService,
  );
  const findMedicalRecordCategoriesAction = new FindMedicalRecordCategoriesAction(medicalRecordCategoryRepository);
  const findLabParametersAction = new FindLabParametersAction(labParameterRepository);
  const findLabResultsAction = new FindLabResultsAction(labResultRepository);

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
      if (!request.isMultipart()) {
        throw new OperationNotValidError({
          reason: 'Request must be multipart/form-data',
          message: 'You must upload a file using multipart form data.',
        });
      }

      const files = request.files();
      let fileCount = 0;
      let uploadedFileId: string | undefined;

      for await (const file of files) {
        fileCount++;

        if (fileCount > 1) {
          throw new OperationNotValidError({
            reason: 'Too many files attached',
            message: 'You must attach exactly one file to upload a medical record.',
          });
        }

        const { filename, file: data, mimetype } = file;

        if (!filename) {
          throw new OperationNotValidError({
            reason: 'Filename is required',
            message: 'Uploaded file must have a filename.',
          });
        }

        // Get file size by reading the entire stream into a buffer
        const chunks: Uint8Array[] = [];
        for await (const chunk of data) {
          chunks.push(chunk as Uint8Array);
        }
        const buffer = Buffer.concat(chunks);
        const fileSize = buffer.length;

        const userId = (request as typeof request & { user: { userId: string } }).user.userId;

        const { fileId } = await uploadMedicalFileAction.execute({
          userId,
          fileData: Readable.from(buffer),
          fileName: filename,
          fileSize,
          contentType: mimetype,
        });

        uploadedFileId = fileId;
      }

      if (!uploadedFileId) {
        throw new OperationNotValidError({
          reason: 'No file attached',
          message: 'You must attach exactly one file to upload a medical record.',
        });
      }

      return reply.status(201).send({ fileId: uploadedFileId });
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

  fastify.get('/medical-files/:fileId/preview', {
    schema: {
      params: Type.Object({
        fileId: Type.String({ format: 'uuid' }),
      }),
      response: {
        200: Type.Object({
          previewUrl: Type.String(),
        }),
      },
    },
    preHandler: [authenticationMiddleware],
    handler: async (request) => {
      const { fileId } = request.params;
      const userId = (request as typeof request & { user: { userId: string } }).user.userId;

      const result = await previewMedicalFileAction.execute({ userId, fileId });

      return { previewUrl: result.previewUrl };
    },
  });

  fastify.post('/medical-records', {
    schema: {
      body: Type.Object({
        fileId: Type.String({ format: 'uuid' }),
        name: Type.String({ minLength: 1, maxLength: 64, pattern: safeNamePattern }),
        categoryId: Type.String({ format: 'uuid' }),
        notes: Type.Optional(Type.String({ maxLength: 255, pattern: safeNotesPattern })),
        examinedBy: Type.String({ minLength: 1, maxLength: 64, pattern: safeExaminedByPattern }),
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

  fastify.patch('/medical-records/:medicalRecordId', {
    schema: {
      params: Type.Object({
        medicalRecordId: Type.String({ format: 'uuid' }),
      }),
      body: Type.Object({
        name: Type.Optional(Type.String({ minLength: 1, maxLength: 64, pattern: safeNamePattern })),
        categoryId: Type.Optional(Type.String({ format: 'uuid' })),
        notes: Type.Optional(Type.String({ maxLength: 255, pattern: safeNotesPattern })),
        examinedBy: Type.Optional(Type.String({ minLength: 1, maxLength: 64, pattern: safeExaminedByPattern })),
        examinedAt: Type.Optional(Type.String({ format: 'date-time' })),
      }),
      response: {
        200: medicalRecordSchema,
      },
    },
    preHandler: [authenticationMiddleware],
    handler: async (request) => {
      const userId = (request as typeof request & { user: { userId: string } }).user.userId;
      const { medicalRecordId } = request.params;
      const updateData = request.body;

      const data = {
        ...updateData,
        examinedAt: updateData.examinedAt ? new Date(updateData.examinedAt) : undefined,
      };

      const { medicalRecord } = await updateMedicalRecordAction.execute({
        userId,
        medicalRecordId,
        data,
      });

      return mapMedicalRecordToResponse(medicalRecord);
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
      const { page = 1, pageSize = 10 } = request.query;

      const { data, total } = await findMedicalRecordCategoriesAction.execute({
        page,
        pageSize,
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

      if (!userId) {
        reply.header('Cache-Control', 'public, max-age=21600, s-maxage=21600');
      }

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

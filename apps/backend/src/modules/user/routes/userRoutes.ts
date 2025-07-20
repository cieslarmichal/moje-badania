import { Type } from '@sinclair/typebox';
import type { FastifyInstance } from 'fastify';

import {
  createAuthenticationMiddleware,
  createAuthorizationMiddleware,
  type AuthenticatedRequest,
} from '../../../common/auth/authMiddleware.ts';
import type { Config } from '../../../core/config.ts';
import type { Database } from '../../../infrastructure/database/database.ts';
import { CreateUserAction } from '../application/actions/createUserAction.ts';
import { DeleteUserAction } from '../application/actions/deleteUserAction.ts';
import { GetUserByIdAction } from '../application/actions/getUserByIdAction.ts';
import { LoginUserAction } from '../application/actions/loginUserAction.ts';
import { RefreshTokenAction } from '../application/actions/refreshTokenAction.ts';
import { UpdateUserAction } from '../application/actions/updateUserAction.ts';
import { UserRepositoryImpl } from '../infrastructure/repositories/userRepositoryImpl.ts';

const userResponseSchema = Type.Object({
  id: Type.String(),
  email: Type.String(),
  firstName: Type.String(),
  lastName: Type.String(),
  birthDate: Type.String({ format: 'date-time' }),
  isVerified: Type.Boolean(),
  isDeleted: Type.Boolean(),
  createdAt: Type.String({ format: 'date-time' }),
});

const createUserSchema = Type.Object({
  email: Type.String({ format: 'email' }),
  password: Type.String({ minLength: 8, maxLength: 64 }),
  firstName: Type.String({ minLength: 1 }),
  lastName: Type.String({ minLength: 1 }),
  birthDate: Type.String({ format: 'date-time' }),
});

const updateUserSchema = Type.Object({
  firstName: Type.Optional(Type.String({ minLength: 1 })),
  lastName: Type.Optional(Type.String({ minLength: 1 })),
  birthDate: Type.Optional(Type.String({ format: 'date-time' })),
  isVerified: Type.Optional(Type.Boolean()),
});

const loginSchema = Type.Object({
  email: Type.String({ format: 'email' }),
  password: Type.String({ minLength: 1 }),
});

const loginResponseSchema = Type.Object({
  accessToken: Type.String(),
  refreshToken: Type.String(),
  user: Type.Object({
    id: Type.String(),
    email: Type.String(),
    firstName: Type.String(),
    lastName: Type.String(),
    isVerified: Type.Boolean(),
  }),
});

const refreshTokenSchema = Type.Object({
  refreshToken: Type.String(),
});

const refreshTokenResponseSchema = Type.Object({
  accessToken: Type.String(),
  refreshToken: Type.String(),
});

export async function userRoutes(
  fastify: FastifyInstance,
  deps: { database: Database; config: Config },
): Promise<void> {
  const userRepository = new UserRepositoryImpl(deps.database);
  const createUserAction = new CreateUserAction(userRepository);
  const getUserByIdAction = new GetUserByIdAction(userRepository);
  const updateUserAction = new UpdateUserAction(userRepository);
  const deleteUserAction = new DeleteUserAction(userRepository);
  const loginUserAction = new LoginUserAction(userRepository, deps.config);
  const refreshTokenAction = new RefreshTokenAction(userRepository, deps.config);

  const authenticationMiddleware = createAuthenticationMiddleware(deps.config);
  const authorizationMiddleware = createAuthorizationMiddleware();

  fastify.post('/users', {
    schema: {
      body: createUserSchema,
      response: {
        201: userResponseSchema,
      },
    },
    handler: async (request, reply) => {
      const body = request.body as {
        email: string;
        password: string;
        firstName: string;
        lastName: string;
        birthDate: string;
      };

      const userData = {
        ...body,
        birthDate: new Date(body.birthDate),
      };

      const user = await createUserAction.execute(userData);

      return reply.status(201).send({
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        birthDate: user.birthDate.toISOString(),
        isVerified: user.isVerified,
        isDeleted: user.isDeleted,
        createdAt: user.createdAt.toISOString(),
      });
    },
  });

  fastify.get('/users/:id', {
    schema: {
      params: Type.Object({
        id: Type.String(),
      }),
      response: {
        200: userResponseSchema,
      },
    },
    preHandler: [authenticationMiddleware, authorizationMiddleware],
    handler: async (request, reply) => {
      const { id } = request.params as { id: string };

      const user = await getUserByIdAction.execute(id);

      return reply.send({
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        birthDate: user.birthDate.toISOString(),
        isVerified: user.isVerified,
        isDeleted: user.isDeleted,
        createdAt: user.createdAt.toISOString(),
      });
    },
  });

  fastify.patch('/users/:id', {
    schema: {
      params: Type.Object({
        id: Type.String(),
      }),
      body: updateUserSchema,
      response: {
        200: userResponseSchema,
      },
    },
    preHandler: [authenticationMiddleware, authorizationMiddleware],
    handler: async (request: AuthenticatedRequest, reply) => {
      const { id } = request.params as { id: string };
      const body = request.body as {
        firstName?: string;
        lastName?: string;
        birthDate?: string;
        isVerified?: boolean;
      };

      const userData: {
        firstName?: string;
        lastName?: string;
        birthDate?: Date;
        isVerified?: boolean;
      } = {};

      if (body.firstName !== undefined) userData.firstName = body.firstName;
      if (body.lastName !== undefined) userData.lastName = body.lastName;
      if (body.birthDate !== undefined) userData.birthDate = new Date(body.birthDate);
      if (body.isVerified !== undefined) userData.isVerified = body.isVerified;

      const user = await updateUserAction.execute(id, userData);

      return reply.send({
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        birthDate: user.birthDate.toISOString(),
        isVerified: user.isVerified,
        isDeleted: user.isDeleted,
        createdAt: user.createdAt.toISOString(),
      });
    },
  });

  fastify.post('/users/login', {
    schema: {
      body: loginSchema,
      response: {
        200: loginResponseSchema,
      },
    },
    handler: async (request, reply) => {
      const loginData = request.body as {
        email: string;
        password: string;
      };

      const result = await loginUserAction.execute(loginData);

      return reply.send(result);
    },
  });

  fastify.post('/users/refresh-token', {
    schema: {
      body: refreshTokenSchema,
      response: {
        200: refreshTokenResponseSchema,
      },
    },
    handler: async (request, reply) => {
      const refreshData = request.body as {
        refreshToken: string;
      };

      const result = await refreshTokenAction.execute(refreshData);

      return reply.send(result);
    },
  });

  fastify.delete('/users/:id', {
    schema: {
      params: Type.Object({
        id: Type.String(),
      }),
      response: {
        204: Type.Null(),
      },
    },
    preHandler: [authenticationMiddleware, authorizationMiddleware],
    handler: async (request: AuthenticatedRequest, reply) => {
      const { id } = request.params as { id: string };

      await deleteUserAction.execute(id);

      return reply.status(204).send();
    },
  });
}

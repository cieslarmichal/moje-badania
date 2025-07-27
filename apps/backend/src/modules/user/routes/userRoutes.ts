import type { TypeBoxTypeProvider } from '@fastify/type-provider-typebox';
import { Type, type Static } from '@sinclair/typebox';
import type { FastifyInstance } from 'fastify';

import { createAuthenticationMiddleware, createAuthorizationMiddleware } from '../../../common/auth/authMiddleware.ts';
import type { LoggerService } from '../../../common/logger/loggerService.ts';
import type { S3Service } from '../../../common/s3/s3Service.ts';
import type { Config } from '../../../core/config.ts';
import type { Database } from '../../../infrastructure/database/database.ts';
import { CreateUserAction } from '../application/actions/createUserAction.ts';
import { DeleteUserAction } from '../application/actions/deleteUserAction.ts';
import { GetUserByIdAction } from '../application/actions/getUserByIdAction.ts';
import { LoginUserAction } from '../application/actions/loginUserAction.ts';
import { LogoutUserAction } from '../application/actions/logoutUserAction.ts';
import { RefreshTokenAction } from '../application/actions/refreshTokenAction.ts';
import { UpdateUserAction } from '../application/actions/updateUserAction.ts';
import type { User } from '../domain/types/user.ts';
import { EmailRepositoryImpl } from '../infrastructure/repositories/emailRepositoryImpl.ts';
import { RefreshTokenRepositoryImpl } from '../infrastructure/repositories/refreshTokenRepositoryImpl.ts';
import { UserRepositoryImpl } from '../infrastructure/repositories/userRepositoryImpl.ts';

const userSchema = Type.Object({
  id: Type.String(),
  email: Type.String(),
  firstName: Type.String(),
  lastName: Type.String(),
  birthDate: Type.String({ format: 'date-time' }),
  isVerified: Type.Boolean(),
  isDeleted: Type.Boolean(),
  createdAt: Type.String({ format: 'date-time' }),
});

export async function userRoutes(
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  fastify: FastifyInstance<any, any, any, any, TypeBoxTypeProvider>,
  {
    config,
    loggerService,
    database,
    s3Service,
  }: { database: Database; config: Config; loggerService: LoggerService; s3Service: S3Service },
): Promise<void> {
  const mapUserToResponse = (user: User): Static<typeof userSchema> => ({
    id: user.id,
    email: user.email,
    firstName: user.firstName,
    lastName: user.lastName,
    birthDate: user.birthDate.toISOString(),
    isVerified: user.isVerified,
    isDeleted: user.isDeleted,
    createdAt: user.createdAt.toISOString(),
  });

  const refreshTokenCookie = {
    name: 'refresh-token',
    config: {
      httpOnly: true,
      secure: process.env['NODE_ENV'] === 'production',
      sameSite: 'strict' as const,
      path: '/',
      maxAge: config.token.refresh.expiresIn,
    },
  };

  const userRepository = new UserRepositoryImpl(database);
  const emailRepository = new EmailRepositoryImpl(database);
  const refreshTokenRepository = new RefreshTokenRepositoryImpl(database);

  const createUserAction = new CreateUserAction(userRepository, emailRepository, config, loggerService);
  const getUserByIdAction = new GetUserByIdAction(userRepository, loggerService);
  const updateUserAction = new UpdateUserAction(userRepository, loggerService);
  const deleteUserAction = new DeleteUserAction(userRepository, loggerService, s3Service);
  const loginUserAction = new LoginUserAction(userRepository, config, loggerService);
  const refreshTokenAction = new RefreshTokenAction(userRepository, refreshTokenRepository, config, loggerService);
  const logoutUserAction = new LogoutUserAction(refreshTokenRepository, config, loggerService);

  const authenticationMiddleware = createAuthenticationMiddleware(config);
  const authorizationMiddleware = createAuthorizationMiddleware();

  fastify.post('/users', {
    schema: {
      body: Type.Object({
        email: Type.String({ format: 'email' }),
        password: Type.String({ minLength: 8, maxLength: 64 }),
        firstName: Type.String({ minLength: 1 }),
        lastName: Type.String({ minLength: 1 }),
        birthDate: Type.String({ format: 'date-time' }),
      }),
      response: {
        201: userSchema,
      },
    },
    handler: async (request, reply) => {
      const userData = {
        ...request.body,
        birthDate: new Date(request.body.birthDate),
      };

      const user = await createUserAction.execute(userData);

      return reply.status(201).send(mapUserToResponse(user));
    },
  });

  fastify.get('/users/:id', {
    schema: {
      params: Type.Object({
        id: Type.String(),
      }),
      response: {
        200: userSchema,
      },
    },
    preHandler: [authenticationMiddleware, authorizationMiddleware],
    handler: async (request, reply) => {
      const { id } = request.params;

      const user = await getUserByIdAction.execute(id);

      return reply.send(mapUserToResponse(user));
    },
  });

  fastify.get('/users/me', {
    schema: {
      response: {
        200: userSchema,
      },
    },
    preHandler: [authenticationMiddleware],
    handler: async (request, reply) => {
      const userId = (request as typeof request & { user: { userId: string } }).user.userId;

      const user = await getUserByIdAction.execute(userId);

      return reply.send(mapUserToResponse(user));
    },
  });

  fastify.patch('/users/:id', {
    schema: {
      params: Type.Object({
        id: Type.String(),
      }),
      body: Type.Object({
        firstName: Type.Optional(Type.String({ minLength: 1 })),
        lastName: Type.Optional(Type.String({ minLength: 1 })),
        birthDate: Type.Optional(Type.String({ format: 'date-time' })),
      }),
      response: {
        200: userSchema,
      },
    },
    preHandler: [authenticationMiddleware, authorizationMiddleware],
    handler: async (request, reply) => {
      const { id } = request.params;
      const { firstName, lastName, birthDate } = request.body;

      const userData: { firstName?: string; lastName?: string; birthDate?: Date } = {};

      if (firstName !== undefined) userData.firstName = firstName;
      if (lastName !== undefined) userData.lastName = lastName;
      if (birthDate !== undefined) userData.birthDate = new Date(birthDate);

      const user = await updateUserAction.execute(id, userData);

      return reply.send(mapUserToResponse(user));
    },
  });

  fastify.post('/users/login', {
    schema: {
      body: Type.Object({
        email: Type.String({ format: 'email' }),
        password: Type.String({ minLength: 1 }),
      }),
      response: {
        200: Type.Object({ accessToken: Type.String() }),
      },
    },
    handler: async (request, reply) => {
      const { email, password } = request.body;

      const result = await loginUserAction.execute({ email, password });

      reply.setCookie(refreshTokenCookie.name, result.refreshToken, refreshTokenCookie.config);

      return reply.send({ accessToken: result.accessToken });
    },
  });

  fastify.post('/users/refresh-token', {
    schema: {
      response: {
        200: Type.Object({ accessToken: Type.String() }),
      },
    },
    handler: async (request, reply) => {
      const refreshToken = request.cookies[refreshTokenCookie.name];

      if (!refreshToken) {
        return reply.status(401).send();
      }

      const result = await refreshTokenAction.execute({ refreshToken });

      reply.setCookie(refreshTokenCookie.name, result.refreshToken, refreshTokenCookie.config);

      return reply.send({ accessToken: result.accessToken });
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
    handler: async (request, reply) => {
      const { id } = request.params;

      await deleteUserAction.execute(id);

      return reply.status(204).send();
    },
  });

  fastify.post('/users/logout', {
    schema: {
      response: {
        204: Type.Null(),
      },
    },
    handler: async (request, reply) => {
      const refreshToken = request.cookies[refreshTokenCookie.name];

      await logoutUserAction.execute({ refreshToken });

      reply.clearCookie(refreshTokenCookie.name, { path: refreshTokenCookie.config.path });

      return reply.status(204).send();
    },
  });
}

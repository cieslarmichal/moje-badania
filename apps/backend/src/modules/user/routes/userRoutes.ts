import type { TypeBoxTypeProvider } from '@fastify/type-provider-typebox';
import { Type, type Static } from '@sinclair/typebox';
import type { FastifyInstance } from 'fastify';

import { createAuthenticationMiddleware, createAuthorizationMiddleware } from '../../../common/auth/authMiddleware.ts';
import type { TokenService } from '../../../common/auth/tokenService.ts';
import type { LoggerService } from '../../../common/logger/loggerService.ts';
import type { S3Service } from '../../../common/s3/s3Service.ts';
import type { Config } from '../../../core/config.ts';
import type { Database } from '../../../infrastructure/database/database.ts';
import { ChangePasswordAction } from '../application/actions/changePasswordAction.ts';
import { ChangePasswordByTokenAction } from '../application/actions/changePasswordByTokenAction.ts';
import { CreateUserAction } from '../application/actions/createUserAction.ts';
import { DeleteUserAction } from '../application/actions/deleteUserAction.ts';
import { FindUserAction } from '../application/actions/findUserAction.ts';
import { LoginUserAction } from '../application/actions/loginUserAction.ts';
import { LogoutUserAction } from '../application/actions/logoutUserAction.ts';
import { RefreshTokenAction } from '../application/actions/refreshTokenAction.ts';
import { ResendVerificationEmailAction } from '../application/actions/resendVerificationEmailAction.ts';
import { ResetPasswordAction } from '../application/actions/resetPasswordAction.ts';
import { UpdateUserAction } from '../application/actions/updateUserAction.ts';
import { VerifyAccountAction } from '../application/actions/verifyAccountAction.ts';
import { PasswordService } from '../application/services/passwordService.ts';
import type { Sex, User } from '../domain/types/user.ts';
import { BlacklistTokenRepositoryImpl } from '../infrastructure/repositories/blacklistTokenRepositoryImpl.ts';
import { EmailRepositoryImpl } from '../infrastructure/repositories/emailRepositoryImpl.ts';
import { UserRepositoryImpl } from '../infrastructure/repositories/userRepositoryImpl.ts';

const maxYear = new Date().getFullYear();

const userSchema = Type.Object({
  id: Type.String({ format: 'uuid' }),
  email: Type.String({ minLength: 1, maxLength: 255, format: 'email' }),
  birthYear: Type.Number({ minimum: 1900, maximum: maxYear }),
  sex: Type.Union([Type.Literal('male'), Type.Literal('female')]),
  isVerified: Type.Boolean(),
  isDeleted: Type.Boolean(),
  createdAt: Type.String({ format: 'date-time' }),
});

export async function userRoutes(
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  fastify: FastifyInstance<any, any, any, any, TypeBoxTypeProvider>,
  {
    config,
    tokenService,
    loggerService,
    database,
    s3Service,
  }: {
    database: Database;
    config: Config;
    loggerService: LoggerService;
    s3Service: S3Service;
    tokenService: TokenService;
  },
): Promise<void> {
  const mapUserToResponse = (user: User): Static<typeof userSchema> => {
    const userResponse: Static<typeof userSchema> = {
      id: user.id,
      email: user.email,
      birthYear: user.birthYear,
      sex: user.sex,
      isVerified: user.isVerified,
      isDeleted: user.isDeleted,
      createdAt: user.createdAt.toISOString(),
    };

    return userResponse;
  };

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
  const blacklistTokenRepository = new BlacklistTokenRepositoryImpl(database);
  const passwordService = new PasswordService(config);

  const createUserAction = new CreateUserAction(
    userRepository,
    emailRepository,
    loggerService,
    tokenService,
    passwordService,
    config,
  );
  const resendVerificationEmailAction = new ResendVerificationEmailAction(
    userRepository,
    emailRepository,
    loggerService,
    tokenService,
    config,
  );
  const findUserAction = new FindUserAction(userRepository);
  const updateUserAction = new UpdateUserAction(userRepository, loggerService);
  const deleteUserAction = new DeleteUserAction(userRepository, loggerService, s3Service);
  const loginUserAction = new LoginUserAction(userRepository, loggerService, tokenService, passwordService);
  const refreshTokenAction = new RefreshTokenAction(
    userRepository,
    blacklistTokenRepository,
    config,
    loggerService,
    tokenService,
  );
  const logoutUserAction = new LogoutUserAction(blacklistTokenRepository, config, tokenService);
  const resetPasswordAction = new ResetPasswordAction(
    userRepository,
    emailRepository,
    loggerService,
    tokenService,
    config,
  );
  const changePasswordAction = new ChangePasswordAction(userRepository, loggerService, passwordService);
  const changePasswordByTokenAction = new ChangePasswordByTokenAction(
    userRepository,
    loggerService,
    tokenService,
    passwordService,
    blacklistTokenRepository,
    config,
  );
  const verifyAccountAction = new VerifyAccountAction(userRepository, loggerService, tokenService);

  const authenticationMiddleware = createAuthenticationMiddleware(tokenService);
  const authorizationMiddleware = createAuthorizationMiddleware();

  fastify.post('/users/register', {
    schema: {
      body: Type.Object({
        email: Type.String({ minLength: 1, maxLength: 255, format: 'email' }),
        password: Type.String({ minLength: 8, maxLength: 64 }),
        birthYear: Type.Number({ minimum: 1900, maximum: maxYear }),
        sex: Type.Union([Type.Literal('male'), Type.Literal('female')]),
      }),
      response: {
        201: userSchema,
      },
    },
    handler: async (request, reply) => {
      const user = await createUserAction.execute({
        email: request.body.email,
        password: request.body.password,
        birthYear: request.body.birthYear,
        sex: request.body.sex,
      });

      return reply.status(201).send(mapUserToResponse(user));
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

      const user = await findUserAction.execute(userId);

      return reply.send(mapUserToResponse(user));
    },
  });

  fastify.patch('/users/:id', {
    schema: {
      params: Type.Object({
        id: Type.String({ format: 'uuid' }),
      }),
      body: Type.Object({
        birthYear: Type.Optional(Type.Number({ minimum: 1900, maximum: maxYear })),
        sex: Type.Optional(Type.Union([Type.Literal('male'), Type.Literal('female')])),
      }),
      response: {
        200: userSchema,
      },
    },
    preHandler: [authenticationMiddleware, authorizationMiddleware],
    handler: async (request, reply) => {
      const { id } = request.params;
      const { birthYear, sex } = request.body;

      const userData: { birthYear?: number; sex?: Sex } = {};

      if (birthYear !== undefined) {
        userData.birthYear = birthYear;
      }
      if (sex !== undefined) userData.sex = sex;

      const user = await updateUserAction.execute({ id, ...userData });

      return reply.send(mapUserToResponse(user));
    },
  });

  fastify.post('/users/login', {
    schema: {
      body: Type.Object({
        email: Type.String({ format: 'email' }),
        password: Type.String({ minLength: 8, maxLength: 64 }),
      }),
      response: {
        200: Type.Object({ accessToken: Type.String() }),
      },
    },
    config: {
      rateLimit: {
        max: 5,
        timeWindow: '1 minute',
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
        401: Type.Null(),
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
        id: Type.String({ format: 'uuid' }),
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

  fastify.post('/users/reset-password', {
    schema: {
      body: Type.Object({
        email: Type.String({ format: 'email', minLength: 1, maxLength: 255 }),
      }),
      response: {
        204: Type.Null(),
      },
    },
    config: {
      rateLimit: {
        max: 5,
        timeWindow: '1 hour',
      },
    },
    handler: async (request, reply) => {
      const { email } = request.body;

      await resetPasswordAction.execute({ email });

      return reply.status(204).send();
    },
  });

  fastify.post('/users/change-password', {
    schema: {
      body: Type.Object({
        token: Type.String({ minLength: 1 }),
        newPassword: Type.String({ minLength: 8, maxLength: 64 }),
      }),
      response: {
        204: Type.Null(),
      },
    },
    handler: async (request, reply) => {
      const { token, newPassword } = request.body;

      await changePasswordByTokenAction.execute({ token, newPassword });

      return reply.status(204).send();
    },
  });

  fastify.post('/users/:id/change-password', {
    schema: {
      params: Type.Object({
        id: Type.String({ format: 'uuid' }),
      }),
      body: Type.Object({
        currentPassword: Type.String({ minLength: 8, maxLength: 64 }),
        newPassword: Type.String({ minLength: 8, maxLength: 64 }),
      }),
      response: {
        204: Type.Null(),
      },
    },
    preHandler: [authenticationMiddleware, authorizationMiddleware],
    handler: async (request, reply) => {
      const { id } = request.params;
      const { currentPassword, newPassword } = request.body;

      await changePasswordAction.execute({ userId: id, currentPassword, newPassword });

      return reply.status(204).send();
    },
  });

  fastify.post('/users/verify-account', {
    schema: {
      body: Type.Object({
        token: Type.String({ minLength: 1 }),
      }),
      response: {
        204: Type.Null(),
      },
    },
    handler: async (request, reply) => {
      const { token } = request.body;

      await verifyAccountAction.execute({ token });

      return reply.status(204).send();
    },
  });

  fastify.post('/users/resend-verification-email', {
    schema: {
      body: Type.Object({
        email: Type.String({ format: 'email', minLength: 1, maxLength: 255 }),
      }),
      response: {
        204: Type.Null(),
      },
    },
    handler: async (request, reply) => {
      const { email } = request.body;

      await resendVerificationEmailAction.execute({ email });

      return reply.status(204).send();
    },
  });
}

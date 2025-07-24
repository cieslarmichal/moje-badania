import type { FastifyReply, FastifyRequest } from 'fastify';
import jwt from 'jsonwebtoken';

import type { Config } from '../../core/config.ts';
import { ForbiddenAccessError } from '../errors/forbiddenAccessError.ts';
import { UnauthorizedAccessError } from '../errors/unathorizedAccessError.ts';

import type { TokenPayload } from './tokenPayload.ts';

export interface AuthenticatedRequest extends FastifyRequest {
  user?: {
    userId: string;
    email: string;
  };
}

export function createAuthenticationMiddleware(config: Config) {
  return async function (request: AuthenticatedRequest, _reply: FastifyReply): Promise<void> {
    const authorizationHeader = request.headers.authorization;

    if (!authorizationHeader) {
      throw new UnauthorizedAccessError({
        reason: 'Authorization header is required',
      });
    }

    const [bearer, token] = authorizationHeader.split(' ');

    if (bearer !== 'Bearer' || !token) {
      throw new UnauthorizedAccessError({
        reason: 'Invalid authorization header format. Expected: Bearer <token>',
      });
    }

    try {
      const payload = jwt.verify(token, config.token.access.secret) as TokenPayload;

      request.user = {
        userId: payload.userId,
        email: payload.email,
      };
    } catch (error) {
      throw new UnauthorizedAccessError({
        reason: 'Invalid or expired access token',
        token: token.substring(0, 10) + '...',
      });
    }
  };
}

export function createAuthorizationMiddleware() {
  return async function (request: AuthenticatedRequest, _reply: FastifyReply): Promise<void> {
    if (!request.user) {
      throw new UnauthorizedAccessError({
        reason: 'User not authenticated',
      });
    }

    const { id: targetUserId } = request.params as { id: string };
    const { userId: currentUserId } = request.user;

    if (currentUserId !== targetUserId) {
      throw new ForbiddenAccessError({
        reason: 'You can only modify your own user data',
        userId: currentUserId,
        targetUserId,
      });
    }
  };
}

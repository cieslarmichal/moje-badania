import { Type } from '@sinclair/typebox';
import type { FastifyInstance } from 'fastify';

const userResponseSchema = Type.Object({
  id: Type.String(),
  email: Type.String(),
  name: Type.String(),
  createdAt: Type.String(),
});

export async function userRoutes(fastify: FastifyInstance): Promise<void> {
  // GET /users/:id - Get user by ID
  fastify.get('/users/:id', {
    schema: {
      params: Type.Object({
        id: Type.String(),
      }),
      response: {
        200: userResponseSchema,
        404: Type.Object({
          message: Type.String(),
        }),
      },
    },
    handler: async (request, reply) => {
      const { id } = request.params as { id: string };

      const dummyUser = {
        id,
        email: 'user@example.com',
        name: 'John Doe',
        createdAt: new Date().toISOString(),
      };

      return reply.send(dummyUser);
    },
  });
}

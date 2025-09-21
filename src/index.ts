import { openapi } from '@elysiajs/openapi'
import { eq } from 'drizzle-orm'
import { Elysia } from 'elysia'
import z from 'zod'
import { db } from './database/client'
import { users } from './database/schema/users'
import { betterAuthPluggin, OpenAPI } from './http/pluggins/better-atuh'

const app = new Elysia()
  .use(
    openapi({
      documentation: {
        components: await OpenAPI.components,
        paths: await OpenAPI.getPaths(),
      },
    })
  )
  .use(betterAuthPluggin)
  .get('/', () => 'Hello Elysia')
  .get(
    '/users',
    async ({ status }) => {
      const allUsers = await db.select().from(users)

      return status(200, allUsers)
    },
    {
      auth: false,
      detail: {
        summary: 'Get Users',
        description: 'Retrieve all users',
        tags: ['User'],
      },
      response: {
        200: z.array(z.object({ id: z.string(), name: z.string() })),
      },
    }
  )
  .get(
    '/users/:id',
    async ({ params, user, status }) => {
      const userId = params.id

      const authenticatedUserName = user.name
      const currentUser = await db
        .select()
        .from(users)
        .where(eq(users.id, userId))
        .limit(1)

      if (currentUser.length === 0) {
        return status(404, { message: 'User not found' })
      }

      console.log({ authenticatedUserName })

      return {
        id: currentUser[0].id,
        name: currentUser[0].name,
      }
    },
    {
      auth: true,
      detail: {
        summary: 'Get User by ID',
        description: 'Retrieve a user by their unique ID',
        tags: ['User'],
      },
      params: z.object({
        id: z.uuid(),
      }),
      response: {
        200: z.object({
          id: z.uuid(),
          name: z.string(),
        }),
        404: z.object({ message: z.string() }),
      },
    }
  )
  .listen(3000)

console.log(
  `🦊 Elysia is running at http://${app.server?.hostname}:${app.server?.port}`
)

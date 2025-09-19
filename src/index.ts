import { openapi } from '@elysiajs/openapi'
import { Elysia } from 'elysia'
import z from 'zod'

const app = new Elysia()
  .use(openapi())
  .get('/', () => 'Hello Elysia')
  .get(
    '/users/:id',
    ({ params }) => {
      const userId = params.id

      return { id: userId, name: 'John Doe' }
    },
    {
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
      },
    }
  )
  .listen(3000)

console.log(
  `🦊 Elysia is running at http://${app.server?.hostname}:${app.server?.port}`
)

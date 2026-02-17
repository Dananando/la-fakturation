import { eq } from 'drizzle-orm'
import { db } from '~/server/db'
import { practiceTypes } from '~/server/db/schema'

export default defineEventHandler(async (event) => {
  const id = Number(getRouterParam(event, 'id'))

  const [deleted] = await db.delete(practiceTypes).where(eq(practiceTypes.id, id)).returning()

  if (!deleted) {
    throw createError({
      statusCode: 404,
      message: 'Type de pratique non trouvé',
    })
  }

  return { success: true }
})

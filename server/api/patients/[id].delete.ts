import { eq } from 'drizzle-orm'
import { db } from '~/server/db'
import { patients } from '~/server/db/schema'

export default defineEventHandler(async (event) => {
  const id = Number(getRouterParam(event, 'id'))

  const [deleted] = await db.delete(patients).where(eq(patients.id, id)).returning()

  if (!deleted) {
    throw createError({
      statusCode: 404,
      message: 'Patient non trouvé',
    })
  }

  return { success: true }
})

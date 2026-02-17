import { eq } from 'drizzle-orm'
import { db } from '~/server/db'
import { practiceTypes } from '~/server/db/schema'

export default defineEventHandler(async (event) => {
  const query = getQuery(event)
  const practitionerId = Number(query.practitionerId)

  if (!practitionerId) {
    throw createError({
      statusCode: 400,
      message: 'practitionerId est requis',
    })
  }

  return await db
    .select()
    .from(practiceTypes)
    .where(eq(practiceTypes.practitionerId, practitionerId))
})

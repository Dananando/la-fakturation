import { eq } from 'drizzle-orm'
import { db } from '~/server/db'
import { patients } from '~/server/db/schema'

export default defineEventHandler(async (event) => {
  const id = Number(getRouterParam(event, 'id'))

  const [patient] = await db.select().from(patients).where(eq(patients.id, id))

  if (!patient) {
    throw createError({
      statusCode: 404,
      message: 'Patient non trouvé',
    })
  }

  return patient
})

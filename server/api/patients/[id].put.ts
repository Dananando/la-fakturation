import { eq } from 'drizzle-orm'
import { db } from '~/server/db'
import { patients } from '~/server/db/schema'

export default defineEventHandler(async (event) => {
  const id = Number(getRouterParam(event, 'id'))
  const body = await readBody(event)

  if (!body.firstName || !body.lastName) {
    throw createError({
      statusCode: 400,
      message: 'Champs obligatoires manquants (firstName, lastName)',
    })
  }

  const [updated] = await db
    .update(patients)
    .set({
      firstName: body.firstName,
      lastName: body.lastName,
      email: body.email || null,
      address: body.address || null,
      phone: body.phone || null,
    })
    .where(eq(patients.id, id))
    .returning()

  if (!updated) {
    throw createError({
      statusCode: 404,
      message: 'Patient non trouvé',
    })
  }

  return updated
})

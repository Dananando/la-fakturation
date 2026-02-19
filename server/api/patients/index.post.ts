import { db } from '~/server/db'
import { patients } from '~/server/db/schema'

export default defineEventHandler(async (event) => {
  const body = await readBody(event)

  if (!body.practitionerId || !body.firstName || !body.lastName) {
    throw createError({
      statusCode: 400,
      message: 'Champs obligatoires manquants (practitionerId, firstName, lastName)',
    })
  }

  const [created] = await db
    .insert(patients)
    .values({
      practitionerId: body.practitionerId,
      firstName: body.firstName,
      lastName: body.lastName,
      email: body.email || null,
      address: body.address || null,
      phone: body.phone || null,
    })
    .returning()

  return created
})

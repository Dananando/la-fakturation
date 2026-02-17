import { db } from '~/server/db'
import { practiceTypes } from '~/server/db/schema'

export default defineEventHandler(async (event) => {
  const body = await readBody(event)

  if (!body.practitionerId || !body.label || body.defaultPrice == null) {
    throw createError({
      statusCode: 400,
      message: 'Champs obligatoires manquants (practitionerId, label, defaultPrice)',
    })
  }

  const [created] = await db
    .insert(practiceTypes)
    .values({
      practitionerId: body.practitionerId,
      label: body.label,
      defaultPrice: body.defaultPrice,
    })
    .returning()

  return created
})

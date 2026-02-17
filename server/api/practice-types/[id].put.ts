import { eq } from 'drizzle-orm'
import { db } from '~/server/db'
import { practiceTypes } from '~/server/db/schema'

export default defineEventHandler(async (event) => {
  const id = Number(getRouterParam(event, 'id'))
  const body = await readBody(event)

  if (!body.label || body.defaultPrice == null) {
    throw createError({
      statusCode: 400,
      message: 'Champs obligatoires manquants (label, defaultPrice)',
    })
  }

  const [updated] = await db
    .update(practiceTypes)
    .set({
      label: body.label,
      defaultPrice: body.defaultPrice,
    })
    .where(eq(practiceTypes.id, id))
    .returning()

  if (!updated) {
    throw createError({
      statusCode: 404,
      message: 'Type de pratique non trouvé',
    })
  }

  return updated
})

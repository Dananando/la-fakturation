import * as practiceTypesRepo from '~/server/repositories/practiceTypes'

export default defineEventHandler(async (event) => {
  const id = Number(getRouterParam(event, 'id'))
  const body = await readBody(event)

  if (!body.label || body.defaultPrice == null) {
    throw createError({
      statusCode: 400,
      message: 'Champs obligatoires manquants (label, defaultPrice)',
    })
  }

  const updated = await practiceTypesRepo.update(id, {
    label: body.label,
    defaultPrice: body.defaultPrice,
  })

  if (!updated) {
    throw createError({
      statusCode: 404,
      message: 'Type de pratique non trouvé',
    })
  }

  return updated
})

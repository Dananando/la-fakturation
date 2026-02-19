import * as practiceTypesRepo from '~/server/repositories/practiceTypes'

export default defineEventHandler(async (event) => {
  const body = await readBody(event)

  if (!body.practitionerId || !body.label || body.defaultPrice == null) {
    throw createError({
      statusCode: 400,
      message: 'Champs obligatoires manquants (practitionerId, label, defaultPrice)',
    })
  }

  return await practiceTypesRepo.create({
    practitionerId: body.practitionerId,
    label: body.label,
    defaultPrice: body.defaultPrice,
  })
})

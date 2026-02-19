import * as practiceTypesRepo from '~/server/repositories/practiceTypes'

export default defineEventHandler(async (event) => {
  const query = getQuery(event)
  const practitionerId = Number(query.practitionerId)

  if (!practitionerId) {
    throw createError({
      statusCode: 400,
      message: 'practitionerId est requis',
    })
  }

  return await practiceTypesRepo.findByPractitionerId(practitionerId)
})

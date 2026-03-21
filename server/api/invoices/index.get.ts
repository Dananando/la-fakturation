import * as invoicesRepo from '~/server/repositories/invoices'

export default defineEventHandler(async (event) => {
  const query = getQuery(event)
  const practitionerId = Number(query.practitionerId)

  if (!practitionerId) {
    throw createError({
      statusCode: 400,
      message: 'Le paramètre practitionerId est requis',
    })
  }

  const filters = {
    status: query.status as string | undefined,
    month: query.month as string | undefined,
    patientId: query.patientId ? Number(query.patientId) : undefined,
  }

  return invoicesRepo.findByPractitionerId(practitionerId, filters)
})

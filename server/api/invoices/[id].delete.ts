import * as invoicesRepo from '~/server/repositories/invoices'

export default defineEventHandler(async (event) => {
  const id = Number(getRouterParam(event, 'id'))

  const existing = await invoicesRepo.findById(id)
  if (!existing) {
    throw createError({
      statusCode: 404,
      message: 'Facture non trouvée',
    })
  }

  if (existing.status !== 'draft') {
    throw createError({
      statusCode: 400,
      message: 'Seuls les brouillons peuvent être supprimés',
    })
  }

  await invoicesRepo.remove(id)
  return { success: true }
})

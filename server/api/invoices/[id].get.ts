import * as invoicesRepo from '~/server/repositories/invoices'

export default defineEventHandler(async (event) => {
  const id = Number(getRouterParam(event, 'id'))

  const invoice = await invoicesRepo.findByIdWithDetails(id)

  if (!invoice) {
    throw createError({
      statusCode: 404,
      message: 'Facture non trouvée',
    })
  }

  return invoice
})

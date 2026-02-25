import * as invoicesRepo from '~/server/repositories/invoices'

export default defineEventHandler(async (event) => {
  const id = Number(getRouterParam(event, 'id'))
  const body = await readBody(event)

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
      message: 'Seuls les brouillons peuvent être modifiés',
    })
  }

  if (body.items && body.items.length === 0) {
    throw createError({
      statusCode: 400,
      message: 'La facture doit contenir au moins une ligne',
    })
  }

  const updated = await invoicesRepo.update(
    id,
    {
      patientId: body.patientId,
      date: body.date,
      paymentMethod: body.paymentMethod,
      paymentTerms: body.paymentTerms,
    },
    body.items?.map((item: { description: string; practiceType?: string; quantity: number; unitPrice: number }) => ({
      description: item.description,
      practiceType: item.practiceType || null,
      quantity: item.quantity,
      unitPrice: item.unitPrice,
    })),
  )

  return updated
})

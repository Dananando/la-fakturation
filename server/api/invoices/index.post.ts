import * as invoicesRepo from '~/server/repositories/invoices'

export default defineEventHandler(async (event) => {
  const body = await readBody(event)

  if (!body.practitionerId || !body.patientId || !body.date) {
    throw createError({
      statusCode: 400,
      message: 'Champs obligatoires manquants (practitionerId, patientId, date)',
    })
  }

  if (!body.items || body.items.length === 0) {
    throw createError({
      statusCode: 400,
      message: 'La facture doit contenir au moins une ligne',
    })
  }

  const invoice = await invoicesRepo.create(
    {
      practitionerId: body.practitionerId,
      patientId: body.patientId,
      date: body.date,
      status: 'draft',
      paymentMethod: body.paymentMethod || null,
      paymentTerms: body.paymentTerms || 'Payable à réception',
    },
    body.items.map((item: { description: string; practiceType?: string; quantity: number; unitPrice: number }) => ({
      description: item.description,
      practiceType: item.practiceType || null,
      quantity: item.quantity,
      unitPrice: item.unitPrice,
    })),
  )

  return invoice
})

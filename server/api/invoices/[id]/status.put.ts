import * as invoicesRepo from '~/server/repositories/invoices'

const ALLOWED_TRANSITIONS: Record<string, string[]> = {
  draft: ['issued'],
  issued: ['paid', 'overdue', 'cancelled'],
  overdue: ['paid'],
}

export default defineEventHandler(async (event) => {
  const id = Number(getRouterParam(event, 'id'))
  const body = await readBody(event)

  if (!body.status) {
    throw createError({
      statusCode: 400,
      message: 'Le champ status est requis',
    })
  }

  const existing = await invoicesRepo.findById(id)
  if (!existing) {
    throw createError({
      statusCode: 404,
      message: 'Facture non trouvée',
    })
  }

  const allowed = ALLOWED_TRANSITIONS[existing.status] || []
  if (!allowed.includes(body.status)) {
    throw createError({
      statusCode: 400,
      message: `Transition de statut non autorisée : ${existing.status} → ${body.status}`,
    })
  }

  let invoiceNumber: string | undefined
  if (body.status === 'issued' && !existing.number) {
    invoiceNumber = await invoicesRepo.generateNumber(existing.date)
  }

  const updated = await invoicesRepo.updateStatus(id, body.status, invoiceNumber)
  return updated
})

import * as invoicesRepo from '~/server/repositories/invoices'
import { generateInvoicePdf } from '~/server/utils/pdfGenerator'

export default defineEventHandler(async (event) => {
  const id = Number(getRouterParam(event, 'id'))

  const invoice = await invoicesRepo.findByIdWithDetails(id)
  if (!invoice) {
    throw createError({
      statusCode: 404,
      message: 'Facture non trouvée',
    })
  }

  const pdfBuffer = await generateInvoicePdf(invoice)

  const filename = invoice.number
    ? `facture-${invoice.number}.pdf`
    : `facture-brouillon-${invoice.id}.pdf`

  setResponseHeaders(event, {
    'Content-Type': 'application/pdf',
    'Content-Disposition': `attachment; filename="${filename}"`,
    'Content-Length': String(pdfBuffer.length),
  })

  return pdfBuffer
})

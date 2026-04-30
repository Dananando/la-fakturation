import { Resend } from 'resend'
import * as invoicesRepo from '~/server/repositories/invoices'
import { generateInvoicePdf } from '~/server/utils/pdfGenerator'

export default defineEventHandler(async (event) => {
  const id = Number(getRouterParam(event, 'id'))

  const invoice = await invoicesRepo.findByIdWithDetails(id)
  if (!invoice) {
    throw createError({ statusCode: 404, message: 'Facture non trouvée' })
  }

  if (!['issued', 'overdue'].includes(invoice.status)) {
    throw createError({
      statusCode: 400,
      message: 'Seules les factures émises ou en retard peuvent être envoyées par email',
    })
  }

  if (!invoice.patient.email) {
    throw createError({
      statusCode: 400,
      message: "Le patient n'a pas d'adresse email",
    })
  }

  const config = useRuntimeConfig()
  if (!config.resendApiKey) {
    throw createError({
      statusCode: 500,
      message: "La clé API Resend n'est pas configurée",
    })
  }

  const pdfBuffer = await generateInvoicePdf(invoice)
  const practitionerName = `${invoice.practitioner.firstName} ${invoice.practitioner.lastName}`

  const resend = new Resend(config.resendApiKey)
  await resend.emails.send({
    from: config.resendFromEmail,
    to: invoice.patient.email,
    replyTo: invoice.practitioner.email,
    subject: `Facture n°${invoice.number} - ${practitionerName}`,
    html: `
      <p>Bonjour ${invoice.patient.firstName},</p>
      <p>Veuillez trouver ci-jointe la facture n°${invoice.number}.</p>
      <p>Cordialement,<br>${practitionerName}</p>
    `,
    attachments: [
      {
        filename: `facture-${invoice.number}.pdf`,
        content: pdfBuffer,
      },
    ],
  })

  await invoicesRepo.updateEmailSentAt(id)

  return await invoicesRepo.findByIdWithDetails(id)
})

import PdfPrinter from 'pdfmake/src/Printer.js'
import type { TDocumentDefinitions, TFontDictionary } from 'pdfmake/interfaces'

interface InvoiceData {
  id: number
  number: string | null
  date: string
  status: string
  paymentMethod: string | null
  paymentTerms: string
  totalAmount: number
  items: {
    description: string
    practiceType: string | null
    quantity: number
    unitPrice: number
  }[]
  patient: {
    firstName: string
    lastName: string
    email: string | null
    address: string | null
  }
  practitioner: {
    firstName: string
    lastName: string
    address: string
    siret: string
    profession: string
    taxMention: string
    email: string
    phone: string | null
  }
}

const fonts: TFontDictionary = {
  Helvetica: {
    normal: 'Helvetica',
    bold: 'Helvetica-Bold',
    italics: 'Helvetica-Oblique',
    bolditalics: 'Helvetica-BoldOblique',
  },
}

function formatCurrencyPdf(cents: number): string {
  return new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency: 'EUR',
  }).format(cents / 100)
}

function formatDate(date: string): string {
  return new Date(date).toLocaleDateString('fr-FR', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
}

const paymentMethodLabels: Record<string, string> = {
  cheque: 'Chèque',
  virement: 'Virement bancaire',
  especes: 'Espèces',
  carte: 'Carte bancaire',
}

export function generateInvoicePdf(invoice: InvoiceData): Promise<Buffer> {
  const printer = new PdfPrinter(fonts)

  const practitionerInfo = [
    {
      text: `${invoice.practitioner.firstName} ${invoice.practitioner.lastName}`,
      bold: true,
      fontSize: 14,
    },
    {
      text: invoice.practitioner.profession,
      color: '#666666',
      fontSize: 9,
      margin: [0, 2, 0, 0] as [number, number, number, number],
    },
    {
      text: invoice.practitioner.address,
      fontSize: 9,
      margin: [0, 2, 0, 0] as [number, number, number, number],
    },
    {
      text: `SIRET : ${invoice.practitioner.siret}`,
      fontSize: 9,
      margin: [0, 2, 0, 0] as [number, number, number, number],
    },
  ]

  if (invoice.practitioner.phone) {
    practitionerInfo.push({
      text: `Tél : ${invoice.practitioner.phone}`,
      fontSize: 9,
      margin: [0, 2, 0, 0] as [number, number, number, number],
    })
  }
  practitionerInfo.push({
    text: invoice.practitioner.email,
    fontSize: 9,
    margin: [0, 2, 0, 0] as [number, number, number, number],
  })

  const patientLines: object[] = [
    { text: `${invoice.patient.firstName} ${invoice.patient.lastName}`, bold: true },
  ]
  if (invoice.patient.address) {
    patientLines.push({ text: invoice.patient.address, fontSize: 9 })
  }
  if (invoice.patient.email) {
    patientLines.push({ text: invoice.patient.email, fontSize: 9 })
  }

  const itemRows: object[][] = [
    [
      { text: 'Description', bold: true, fillColor: '#f5f5f5' },
      { text: 'Quantité', bold: true, alignment: 'center', fillColor: '#f5f5f5' },
      { text: 'Prix unitaire', bold: true, alignment: 'right', fillColor: '#f5f5f5' },
      { text: 'Total', bold: true, alignment: 'right', fillColor: '#f5f5f5' },
    ],
  ]

  for (const item of invoice.items) {
    const desc = item.practiceType ? `${item.description} (${item.practiceType})` : item.description

    itemRows.push([
      { text: desc },
      { text: String(item.quantity), alignment: 'center' },
      { text: formatCurrencyPdf(item.unitPrice), alignment: 'right' },
      { text: formatCurrencyPdf(item.quantity * item.unitPrice), alignment: 'right' },
    ])
  }

  const footerLines: object[] = [
    { text: invoice.practitioner.taxMention, fontSize: 8, color: '#666666' },
    {
      text: `Conditions : ${invoice.paymentTerms}`,
      fontSize: 8,
      color: '#666666',
      margin: [0, 2, 0, 0] as [number, number, number, number],
    },
  ]

  if (invoice.paymentMethod) {
    footerLines.push({
      text: `Mode de paiement : ${paymentMethodLabels[invoice.paymentMethod] || invoice.paymentMethod}`,
      fontSize: 8,
      color: '#666666',
      margin: [0, 2, 0, 0] as [number, number, number, number],
    })
  }

  const docDefinition: TDocumentDefinitions = {
    defaultStyle: {
      font: 'Helvetica',
      fontSize: 10,
    },
    content: [
      {
        columns: [
          { stack: practitionerInfo, width: '*' },
          {
            stack: [
              { text: 'FACTURE', fontSize: 22, bold: true, alignment: 'right' },
              {
                text: invoice.number ? `N° ${invoice.number}` : 'Brouillon',
                fontSize: 12,
                alignment: 'right',
                italics: !invoice.number,
                color: invoice.number ? '#000000' : '#999999',
                margin: [0, 4, 0, 0] as [number, number, number, number],
              },
              {
                text: `Date : ${formatDate(invoice.date)}`,
                alignment: 'right',
                margin: [0, 4, 0, 0] as [number, number, number, number],
              },
            ],
            width: 'auto',
          },
        ],
      },
      {
        margin: [0, 30, 0, 20] as [number, number, number, number],
        stack: [
          {
            text: 'Facturé à :',
            fontSize: 8,
            color: '#666666',
            margin: [0, 0, 0, 4] as [number, number, number, number],
          },
          ...patientLines,
        ],
        fillColor: '#f9f9f9',
        padding: [10, 10, 10, 10] as unknown as undefined,
      } as object,
      {
        margin: [0, 10, 0, 20] as [number, number, number, number],
        table: {
          headerRows: 1,
          widths: ['*', 60, 80, 80],
          body: itemRows,
        },
        layout: 'lightHorizontalLines',
      },
      {
        columns: [
          { text: '', width: '*' },
          {
            width: 200,
            table: {
              widths: ['*', 'auto'],
              body: [
                [
                  { text: 'Total', bold: true, fontSize: 12 },
                  {
                    text: formatCurrencyPdf(invoice.totalAmount),
                    bold: true,
                    fontSize: 12,
                    alignment: 'right',
                  },
                ],
              ],
            },
            layout: 'noBorders',
            fillColor: '#e3f2fd',
          },
        ],
      },
      {
        margin: [0, 40, 0, 0] as [number, number, number, number],
        canvas: [
          { type: 'line', x1: 0, y1: 0, x2: 515, y2: 0, lineWidth: 0.5, lineColor: '#cccccc' },
        ],
      },
      {
        margin: [0, 10, 0, 0] as [number, number, number, number],
        stack: footerLines,
      },
    ],
  }

  return new Promise<Buffer>((resolve, reject) => {
    const pdfDoc = printer.createPdfKitDocument(docDefinition)
    const chunks: Buffer[] = []
    pdfDoc.on('data', (chunk: Buffer) => chunks.push(chunk))
    pdfDoc.on('end', () => resolve(Buffer.concat(chunks)))
    pdfDoc.on('error', reject)
    pdfDoc.end()
  })
}

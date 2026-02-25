import type { InferSelectModel, InferInsertModel } from 'drizzle-orm'
import type { invoices, invoiceItems } from '~/server/db/schema'

export type Invoice = InferSelectModel<typeof invoices>
export type InvoiceInsert = InferInsertModel<typeof invoices>

export type InvoiceItem = InferSelectModel<typeof invoiceItems>

export type InvoiceItemForm = {
  description: string
  practiceType: string | null
  quantity: number
  unitPrice: number
}

export type InvoiceForm = {
  patientId: number
  date: string
  paymentMethod: string | null
  paymentTerms: string
  items: InvoiceItemForm[]
}

export type InvoiceWithDetails = Invoice & {
  items: InvoiceItem[]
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

export type InvoiceStatus = 'draft' | 'issued' | 'paid' | 'overdue' | 'cancelled'
export type PaymentMethod = 'cheque' | 'virement' | 'especes' | 'carte'

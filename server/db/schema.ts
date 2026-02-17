import { sqliteTable, text, integer } from 'drizzle-orm/sqlite-core'
import { sql } from 'drizzle-orm'

export const practitioners = sqliteTable('practitioners', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  firstName: text('first_name').notNull(),
  lastName: text('last_name').notNull(),
  email: text('email').notNull(),
  phone: text('phone'),
  address: text('address').notNull(),
  siret: text('siret').notNull(),
  profession: text('profession').notNull().default('Psychologue'),
  taxMention: text('tax_mention')
    .notNull()
    .default('TVA non applicable, article 261, 4, 1° du CGI'),
  createdAt: text('created_at')
    .notNull()
    .default(sql`(datetime('now'))`),
})

export const patients = sqliteTable('patients', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  practitionerId: integer('practitioner_id')
    .notNull()
    .references(() => practitioners.id),
  firstName: text('first_name').notNull(),
  lastName: text('last_name').notNull(),
  email: text('email'),
  address: text('address'),
  phone: text('phone'),
  createdAt: text('created_at')
    .notNull()
    .default(sql`(datetime('now'))`),
})

export const invoices = sqliteTable('invoices', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  practitionerId: integer('practitioner_id')
    .notNull()
    .references(() => practitioners.id),
  patientId: integer('patient_id')
    .notNull()
    .references(() => patients.id),
  number: text('number').unique(),
  date: text('date').notNull(),
  status: text('status', {
    enum: ['draft', 'issued', 'paid', 'overdue', 'cancelled'],
  })
    .notNull()
    .default('draft'),
  paymentMethod: text('payment_method', {
    enum: ['cheque', 'virement', 'especes', 'carte'],
  }),
  paymentTerms: text('payment_terms').notNull().default('Payable à réception'),
  totalAmount: integer('total_amount').notNull().default(0),
  pdfPath: text('pdf_path'),
  emailSentAt: text('email_sent_at'),
  createdAt: text('created_at')
    .notNull()
    .default(sql`(datetime('now'))`),
})

export const invoiceItems = sqliteTable('invoice_items', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  invoiceId: integer('invoice_id')
    .notNull()
    .references(() => invoices.id),
  description: text('description').notNull(),
  practiceType: text('practice_type'),
  quantity: integer('quantity').notNull().default(1),
  unitPrice: integer('unit_price').notNull(),
})

export const practiceTypes = sqliteTable('practice_types', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  practitionerId: integer('practitioner_id')
    .notNull()
    .references(() => practitioners.id),
  label: text('label').notNull(),
  defaultPrice: integer('default_price').notNull(),
})

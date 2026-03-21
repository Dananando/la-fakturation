import { eq, and, like, desc } from 'drizzle-orm'
import { db } from '~/server/db'
import { invoices, invoiceItems, patients, practitioners } from '~/server/db/schema'

export type NewInvoice = typeof invoices.$inferInsert
export type NewInvoiceItem = typeof invoiceItems.$inferInsert

interface InvoiceFilters {
  status?: string
  month?: string
  patientId?: number
}

export const findByPractitionerId = async (practitionerId: number, filters?: InvoiceFilters) => {
  const conditions = [eq(invoices.practitionerId, practitionerId)]

  if (filters?.status) {
    conditions.push(eq(invoices.status, filters.status))
  }
  if (filters?.month) {
    conditions.push(like(invoices.date, `${filters.month}%`))
  }
  if (filters?.patientId) {
    conditions.push(eq(invoices.patientId, filters.patientId))
  }

  const rows = await db
    .select({
      id: invoices.id,
      practitionerId: invoices.practitionerId,
      patientId: invoices.patientId,
      number: invoices.number,
      date: invoices.date,
      status: invoices.status,
      paymentMethod: invoices.paymentMethod,
      paymentTerms: invoices.paymentTerms,
      totalAmount: invoices.totalAmount,
      pdfPath: invoices.pdfPath,
      emailSentAt: invoices.emailSentAt,
      createdAt: invoices.createdAt,
      patientFirstName: patients.firstName,
      patientLastName: patients.lastName,
    })
    .from(invoices)
    .innerJoin(patients, eq(invoices.patientId, patients.id))
    .where(and(...conditions))
    .orderBy(desc(invoices.createdAt))

  return rows.map((row) => ({
    id: row.id,
    practitionerId: row.practitionerId,
    patientId: row.patientId,
    number: row.number,
    date: row.date,
    status: row.status,
    paymentMethod: row.paymentMethod,
    paymentTerms: row.paymentTerms,
    totalAmount: row.totalAmount,
    pdfPath: row.pdfPath,
    emailSentAt: row.emailSentAt,
    createdAt: row.createdAt,
    patientName: `${row.patientLastName} ${row.patientFirstName}`,
  }))
}

export const findById = async (id: number) => {
  const rows = await db.select().from(invoices).where(eq(invoices.id, id)).limit(1)
  return rows[0] ?? null
}

export const findByIdWithDetails = async (id: number) => {
  const rows = await db
    .select()
    .from(invoices)
    .innerJoin(patients, eq(invoices.patientId, patients.id))
    .innerJoin(practitioners, eq(invoices.practitionerId, practitioners.id))
    .where(eq(invoices.id, id))
    .limit(1)

  if (rows.length === 0) return null

  const row = rows[0]
  const items = await db.select().from(invoiceItems).where(eq(invoiceItems.invoiceId, id))

  return {
    ...row.invoices,
    items,
    patient: {
      firstName: row.patients.firstName,
      lastName: row.patients.lastName,
      email: row.patients.email,
      address: row.patients.address,
    },
    practitioner: {
      firstName: row.practitioners.firstName,
      lastName: row.practitioners.lastName,
      address: row.practitioners.address,
      siret: row.practitioners.siret,
      profession: row.practitioners.profession,
      taxMention: row.practitioners.taxMention,
      email: row.practitioners.email,
      phone: row.practitioners.phone,
    },
  }
}

export const create = async (
  data: Omit<NewInvoice, 'id' | 'createdAt' | 'number' | 'pdfPath' | 'emailSentAt'>,
  items: Omit<NewInvoiceItem, 'id' | 'invoiceId'>[],
) => {
  const totalAmount = items.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0)

  const [created] = await db
    .insert(invoices)
    .values({ ...data, totalAmount })
    .returning()

  if (items.length > 0) {
    await db
      .insert(invoiceItems)
      .values(items.map((item) => ({ ...item, invoiceId: created.id })))
  }

  return created
}

export const update = async (
  id: number,
  data: Partial<Pick<NewInvoice, 'patientId' | 'date' | 'paymentMethod' | 'paymentTerms'>>,
  items?: Omit<NewInvoiceItem, 'id' | 'invoiceId'>[],
) => {
  const updateData: Record<string, unknown> = { ...data }

  if (items) {
    const totalAmount = items.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0)
    updateData.totalAmount = totalAmount

    await db.delete(invoiceItems).where(eq(invoiceItems.invoiceId, id))
    if (items.length > 0) {
      await db
        .insert(invoiceItems)
        .values(items.map((item) => ({ ...item, invoiceId: id })))
    }
  }

  const [updated] = await db
    .update(invoices)
    .set(updateData)
    .where(eq(invoices.id, id))
    .returning()

  return updated ?? null
}

export const remove = async (id: number) => {
  await db.delete(invoiceItems).where(eq(invoiceItems.invoiceId, id))
  const [deleted] = await db.delete(invoices).where(eq(invoices.id, id)).returning()
  return deleted ?? null
}

export const updateStatus = async (id: number, status: string, number?: string) => {
  const updateData: Record<string, unknown> = { status }
  if (number) {
    updateData.number = number
  }

  const [updated] = await db
    .update(invoices)
    .set(updateData)
    .where(eq(invoices.id, id))
    .returning()

  return updated ?? null
}

export const generateNumber = async (date: string): Promise<string> => {
  const yearMonth = date.substring(0, 7)
  const prefix = `${yearMonth}-`

  const rows = await db
    .select({ number: invoices.number })
    .from(invoices)
    .where(like(invoices.number, `${prefix}%`))
    .orderBy(desc(invoices.number))
    .limit(1)

  let nextSeq = 1
  if (rows.length > 0 && rows[0].number) {
    const lastSeq = parseInt(rows[0].number.split('-').pop()!, 10)
    nextSeq = lastSeq + 1
  }

  return `${prefix}${String(nextSeq).padStart(3, '0')}`
}

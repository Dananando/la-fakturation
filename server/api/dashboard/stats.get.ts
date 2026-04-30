import { eq, and, like, sql } from 'drizzle-orm'
import { db } from '~/server/db'
import { invoices, patients } from '~/server/db/schema'

export default defineEventHandler(async (event) => {
  const query = getQuery(event)
  const practitionerId = Number(query.practitionerId)

  if (!practitionerId) {
    throw createError({
      statusCode: 400,
      message: 'Le paramètre practitionerId est requis',
    })
  }

  const now = new Date()
  const currentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
  const currentYear = String(now.getFullYear())

  // Total par statut
  const statusCounts = await db
    .select({
      status: invoices.status,
      count: sql<number>`count(*)`,
      total: sql<number>`coalesce(sum(${invoices.totalAmount}), 0)`,
    })
    .from(invoices)
    .where(eq(invoices.practitionerId, practitionerId))
    .groupBy(invoices.status)

  // CA du mois en cours (factures émises/payées)
  const monthlyRevenue = await db
    .select({
      total: sql<number>`coalesce(sum(${invoices.totalAmount}), 0)`,
    })
    .from(invoices)
    .where(
      and(
        eq(invoices.practitionerId, practitionerId),
        like(invoices.date, `${currentMonth}%`),
        sql`${invoices.status} IN ('issued', 'paid')`,
      ),
    )

  // CA annuel (factures émises/payées)
  const yearlyRevenue = await db
    .select({
      total: sql<number>`coalesce(sum(${invoices.totalAmount}), 0)`,
    })
    .from(invoices)
    .where(
      and(
        eq(invoices.practitionerId, practitionerId),
        like(invoices.date, `${currentYear}%`),
        sql`${invoices.status} IN ('issued', 'paid')`,
      ),
    )

  // CA par mois (12 derniers mois)
  const monthlyBreakdown = await db
    .select({
      month: sql<string>`substr(${invoices.date}, 1, 7)`,
      total: sql<number>`coalesce(sum(${invoices.totalAmount}), 0)`,
    })
    .from(invoices)
    .where(
      and(
        eq(invoices.practitionerId, practitionerId),
        sql`${invoices.status} IN ('issued', 'paid')`,
      ),
    )
    .groupBy(sql`substr(${invoices.date}, 1, 7)`)
    .orderBy(sql`substr(${invoices.date}, 1, 7)`)

  // Nombre de patients
  const patientCount = await db
    .select({ count: sql<number>`count(*)` })
    .from(patients)
    .where(eq(patients.practitionerId, practitionerId))

  const statusMap: Record<string, { count: number; total: number }> = {}
  for (const row of statusCounts) {
    statusMap[row.status] = { count: row.count, total: row.total }
  }

  return {
    monthlyRevenue: monthlyRevenue[0]?.total ?? 0,
    yearlyRevenue: yearlyRevenue[0]?.total ?? 0,
    monthlyBreakdown,
    patientCount: patientCount[0]?.count ?? 0,
    invoicesByStatus: {
      draft: statusMap.draft || { count: 0, total: 0 },
      issued: statusMap.issued || { count: 0, total: 0 },
      paid: statusMap.paid || { count: 0, total: 0 },
      overdue: statusMap.overdue || { count: 0, total: 0 },
      cancelled: statusMap.cancelled || { count: 0, total: 0 },
    },
  }
})

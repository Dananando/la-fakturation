import { eq } from 'drizzle-orm'
import { db } from '~/server/db'
import { practitioners } from '~/server/db/schema'

export type Practitioner = typeof practitioners.$inferSelect
export type NewPractitioner = typeof practitioners.$inferInsert

export const findAll = async () => {
  return db.select().from(practitioners)
}

export const findFirst = async () => {
  const rows = await db.select().from(practitioners).limit(1)
  return rows[0] ?? null
}

export const create = async (data: NewPractitioner) => {
  const [created] = await db.insert(practitioners).values(data).returning()
  return created
}

export const update = async (id: number, data: Partial<NewPractitioner>) => {
  const [updated] = await db
    .update(practitioners)
    .set(data)
    .where(eq(practitioners.id, id))
    .returning()
  return updated ?? null
}

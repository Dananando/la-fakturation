import { eq } from 'drizzle-orm'
import { db } from '~/server/db'
import { practiceTypes } from '~/server/db/schema'

export type PracticeType = typeof practiceTypes.$inferSelect
export type NewPracticeType = typeof practiceTypes.$inferInsert

export const findByPractitionerId = async (practitionerId: number) => {
  return db.select().from(practiceTypes).where(eq(practiceTypes.practitionerId, practitionerId))
}

export const create = async (data: NewPracticeType) => {
  const [created] = await db.insert(practiceTypes).values(data).returning()
  return created
}

export const update = async (id: number, data: Pick<NewPracticeType, 'label' | 'defaultPrice'>) => {
  const [updated] = await db
    .update(practiceTypes)
    .set(data)
    .where(eq(practiceTypes.id, id))
    .returning()
  return updated ?? null
}

export const remove = async (id: number) => {
  const [deleted] = await db.delete(practiceTypes).where(eq(practiceTypes.id, id)).returning()
  return deleted ?? null
}

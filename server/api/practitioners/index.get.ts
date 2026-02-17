import { db } from '~/server/db'
import { practitioners } from '~/server/db/schema'

export default defineEventHandler(async () => {
  return await db.select().from(practitioners)
})

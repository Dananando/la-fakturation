import type { InferSelectModel, InferInsertModel } from 'drizzle-orm'
import type { practitioners } from '~/server/db/schema'

export type Practitioner = InferSelectModel<typeof practitioners>
export type PractitionerForm = Omit<InferInsertModel<typeof practitioners>, 'id' | 'createdAt'>

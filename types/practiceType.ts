import type { InferSelectModel, InferInsertModel } from 'drizzle-orm'
import type { practiceTypes } from '~/server/db/schema'

export type PracticeType = InferSelectModel<typeof practiceTypes>
export type PracticeTypeForm = Omit<InferInsertModel<typeof practiceTypes>, 'id' | 'practitionerId'>

import type { InferSelectModel, InferInsertModel } from 'drizzle-orm'
import type { patients } from '~/server/db/schema'

export type Patient = InferSelectModel<typeof patients>
export type PatientForm = Omit<
  InferInsertModel<typeof patients>,
  'id' | 'practitionerId' | 'createdAt'
>

import type { PracticeType, PracticeTypeForm } from '~/types/practiceType'
import type { ApiDeleteResponse } from '~/types/common'

export const usePracticeTypesApi = () => {
  const { api } = useApi()

  return {
    getAll: (practitionerId: number) =>
      api<PracticeType[]>(`/api/practice-types?practitionerId=${practitionerId}`),
    create: (practitionerId: number, body: PracticeTypeForm) =>
      api<PracticeType>('/api/practice-types', {
        method: 'POST',
        body: { practitionerId, ...body },
      }),
    update: (id: number, body: PracticeTypeForm) =>
      api<PracticeType>(`/api/practice-types/${id}`, { method: 'PUT', body }),
    remove: (id: number) =>
      api<ApiDeleteResponse>(`/api/practice-types/${id}`, { method: 'DELETE' }),
  }
}

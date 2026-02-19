import type { Practitioner, PractitionerForm } from '~/types/practitioner'

export const usePractitionersApi = () => {
  const { api } = useApi()

  return {
    getAll: () => api<Practitioner[]>('/api/practitioners'),
    save: (body: PractitionerForm) =>
      api<Practitioner>('/api/practitioners', { method: 'POST', body }),
  }
}

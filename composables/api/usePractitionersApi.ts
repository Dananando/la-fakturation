interface Practitioner {
  id: number
  firstName: string
  lastName: string
  email: string
  phone: string | null
  address: string
  siret: string
  profession: string
  taxMention: string
  createdAt: string
}

interface PractitionerForm {
  firstName: string
  lastName: string
  email: string
  phone: string
  address: string
  siret: string
  profession: string
  taxMention: string
}

export const usePractitionersApi = () => {
  const { api } = useApi()

  return {
    getAll: () => api<Practitioner[]>('/api/practitioners'),
    save: (body: PractitionerForm) =>
      api<Practitioner>('/api/practitioners', { method: 'POST', body }),
  }
}

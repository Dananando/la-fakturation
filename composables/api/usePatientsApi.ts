import type { Patient, PatientForm } from '~/types/patient'
import type { ApiDeleteResponse } from '~/types/common'

export const usePatientsApi = () => {
  const { api } = useApi()

  return {
    getAll: (practitionerId: number) =>
      api<Patient[]>(`/api/patients?practitionerId=${practitionerId}`),
    getOne: (id: number) => api<Patient>(`/api/patients/${id}`),
    create: (practitionerId: number, body: PatientForm) =>
      api<Patient>('/api/patients', {
        method: 'POST',
        body: { practitionerId, ...body },
      }),
    update: (id: number, body: PatientForm) =>
      api<Patient>(`/api/patients/${id}`, { method: 'PUT', body }),
    remove: (id: number) => api<ApiDeleteResponse>(`/api/patients/${id}`, { method: 'DELETE' }),
  }
}

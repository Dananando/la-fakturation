import type { Invoice, InvoiceForm, InvoiceWithDetails, InvoiceStatus } from '~/types/invoice'
import type { ApiDeleteResponse } from '~/types/common'

export const useInvoicesApi = () => {
  const { api } = useApi()

  return {
    getAll: (practitionerId: number, filters?: { status?: string; month?: string; patientId?: number }) => {
      const params = new URLSearchParams({ practitionerId: String(practitionerId) })
      if (filters?.status) params.set('status', filters.status)
      if (filters?.month) params.set('month', filters.month)
      if (filters?.patientId) params.set('patientId', String(filters.patientId))
      return api<(Invoice & { patientName: string })[]>(`/api/invoices?${params}`)
    },
    getOne: (id: number) => api<InvoiceWithDetails>(`/api/invoices/${id}`),
    create: (practitionerId: number, body: InvoiceForm) =>
      api<Invoice>('/api/invoices', {
        method: 'POST',
        body: { practitionerId, ...body },
      }),
    update: (id: number, body: InvoiceForm) =>
      api<Invoice>(`/api/invoices/${id}`, { method: 'PUT', body }),
    remove: (id: number) => api<ApiDeleteResponse>(`/api/invoices/${id}`, { method: 'DELETE' }),
    updateStatus: (id: number, status: InvoiceStatus) =>
      api<Invoice>(`/api/invoices/${id}/status`, { method: 'PUT', body: { status } }),
  }
}

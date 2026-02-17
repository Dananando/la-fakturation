import type { FetchError } from 'ofetch'

export function useApi() {
  const { showError } = useErrorHandler()

  async function api<T>(url: string, options?: Parameters<typeof $fetch>[1]): Promise<T> {
    try {
      return await $fetch<T>(url, options)
    } catch (err) {
      const fetchError = err as FetchError
      const statusCode = fetchError.statusCode ?? 500
      const message = fetchError.data?.message ?? fetchError.message ?? 'Erreur inconnue'
      showError(statusCode, message)
      throw err
    }
  }

  return { api }
}

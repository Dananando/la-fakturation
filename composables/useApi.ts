import type { FetchError } from 'ofetch'

export function useApi() {
  const { showError } = useErrorHandler()

  const api = async <T>(url: string, options?: Parameters<typeof $fetch>[1]): Promise<T> => {
    try {
      return (await $fetch<T>(url, options)) as T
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

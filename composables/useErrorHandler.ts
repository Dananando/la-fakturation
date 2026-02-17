interface AppError {
  visible: boolean
  statusCode: number
  message: string
}

export function useErrorHandler() {
  const error = useState<AppError>('app-error', () => ({
    visible: false,
    statusCode: 0,
    message: '',
  }))

  function showError(statusCode: number, message: string) {
    error.value = { visible: true, statusCode, message }
  }

  function clearError() {
    error.value = { visible: false, statusCode: 0, message: '' }
  }

  return { error, showError, clearError }
}

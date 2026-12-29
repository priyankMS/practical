export const getErrorMessage = (error) =>
  error.response?.data?.message || 'Unable to reach the server. Please try again.'

export const getErrorList = (error) => {
  const list = error.response?.data?.error
  return Array.isArray(list) ? list : []
}

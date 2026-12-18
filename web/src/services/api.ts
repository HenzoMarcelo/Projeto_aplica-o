export const API_BASE_URL = 'http://localhost:3000'
export const API_URL = `${API_BASE_URL}/api`

export function getImageUrl(image: string | null | undefined) {
  if (!image) return null

  if (image.startsWith('http://') || image.startsWith('https://')) {
    return image
  }

  return `${API_BASE_URL}${image.startsWith('/') ? '' : '/'}${image}`
}

export async function apiRequest(endpoint: string, options: RequestInit = {}) {
  const headers = new Headers(options.headers)

  const token = localStorage.getItem('token')

  if (token) {
    headers.set('Authorization', `Bearer ${token}`)
  }

  if (!(options.body instanceof FormData)) {
    headers.set('Content-Type', 'application/json')
  }

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers,
  })

  const data = response.status === 204
    ? null
    : await response.json()

  if (!response.ok) {
    throw new Error(data?.message || data?.error || 'Ocorreu um erro na requisição.')
  }

  return data
}
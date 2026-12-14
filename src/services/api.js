import axios from 'axios'

const TOKEN_KEY = 'stockflow_token'

export const tokenStorage = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (token) => localStorage.setItem(TOKEN_KEY, token),
  clear: () => localStorage.removeItem(TOKEN_KEY),
}

let onUnauthorized = null
export function setUnauthorizedHandler(fn) {
  onUnauthorized = fn
}

export class ApiError extends Error {
  constructor(message, status, data) {
    super(message)
    this.status = status
    this.data = data
  }
}

function extrairMensagem(data, status) {
  const detail = data?.detail
  if (typeof detail === 'string') return detail
  if (Array.isArray(detail) && detail.length) {
    return detail.map((d) => d.msg || d.loc?.join('.') || 'Dados inválidos.').join('; ')
  }
  if (data?.message) return data.message
  return `Erro ${status}. Tente novamente.`
}

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8000',
})

api.interceptors.request.use((config) => {
  const token = tokenStorage.get()
  if (token && !config.headers.Authorization) config.headers.Authorization = `Bearer ${token}`
  return config
})

api.interceptors.response.use(
  (res) => res,
  (error) => {
    if (!error.response) {
      return Promise.reject(new ApiError('Não foi possível conectar ao servidor.', 0))
    }
    const { status, data } = error.response
    if (status === 401 && !error.config?.skipUnauthorized) {
      tokenStorage.clear()
      onUnauthorized?.()
      return Promise.reject(new ApiError('Sessão expirada. Faça login novamente.', 401, data))
    }
    return Promise.reject(new ApiError(extrairMensagem(data, status), status, data))
  },
)

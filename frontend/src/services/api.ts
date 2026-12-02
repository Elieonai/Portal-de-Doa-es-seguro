const API_URL =
  import.meta.env.VITE_API_URL || 'http://localhost:3000/api'

export type UserRole = 'DONOR' | 'BENEFICIARY' | 'ADMIN'

export interface User {
  id: string
  name: string
  email: string
  role: UserRole
}

interface RegisterData {
  name: string
  email: string
  password: string
  role: 'DONOR' | 'BENEFICIARY'
}

interface LoginData {
  email: string
  password: string
}

interface RegisterResponse {
  message: string
  user: User
}

interface LoginResponse {
  message: string
  token: string
  user: User
}

interface UserResponse {
  message: string
  user: User
}

// Função central de comunicação com a API
async function request<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const headers = new Headers(options.headers)

  headers.set('Content-Type', 'application/json')

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers,
  })

  const data = await response.json()

  if (!response.ok) {
    throw new Error(
      data.error || data.message || 'Erro na comunicação com o servidor.'
    )
  }

  return data as T
}

// Cadastro de usuários
export function registerUser(data: RegisterData) {
  return request<RegisterResponse>('/auth/register', {
    method: 'POST',
    body: JSON.stringify(data),
  })
}

// Login de usuários
export function loginUser(data: LoginData) {
  return request<LoginResponse>('/auth/login', {
    method: 'POST',
    body: JSON.stringify(data),
  })
}

// Consultar usuário autenticado
export function getAuthenticatedUser(token: string) {
  return request<UserResponse>('/auth/me', {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${token}`,
    },
  })
}
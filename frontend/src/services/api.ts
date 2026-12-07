const API_URL =
  import.meta.env.VITE_API_URL || 'http://localhost:3000/api'

// ==========================================
// TIPOS DE USUÁRIOS E AUTENTICAÇÃO
// ==========================================

export type UserRole = 'DONOR' | 'BENEFICIARY' | 'ADMIN'

export type UserStatus = 'ACTIVE' | 'INACTIVE' | 'BLOCKED'

export interface User {
  id: string
  name: string
  email: string
  role: UserRole
}

export interface AdminUser extends User {
  status: UserStatus
  createdAt: string
  updatedAt: string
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

interface AdminUserResponse {
  message: string
  user: AdminUser
}

// ==========================================
// TIPOS DE CAMPANHAS
// ==========================================

export type CampaignStatus =
  | 'ACTIVE'
  | 'COMPLETED'
  | 'CANCELLED'

export interface Campaign {
  id: string
  name: string
  description: string
  goal: string
  status: CampaignStatus
  createdAt: string
  updatedAt: string
}

export interface CampaignData {
  name: string
  description: string
  goal: number | string
}

interface CampaignResponse {
  message: string
  campaign: Campaign
}

// ==========================================
// TIPOS DE DOAÇÕES
// ==========================================

export type DonationStatus =
  | 'PENDING'
  | 'COMPLETED'
  | 'CANCELLED'

export interface Donation {
  id: string
  donorId: string
  campaignId: string
  amount: string
  status: DonationStatus
  createdAt: string
  updatedAt: string
  campaign: {
    id: string
    name: string
  }
}

export interface AdminDonation extends Donation {
  donor: {
    id: string
    name: string
    email: string
  }
}

export interface DonationData {
  campaignId: string
  amount: number
}

interface DonationResponse {
  message: string
  donation: Donation
}

// ==========================================
// TIPOS DE SOLICITAÇÕES DE AJUDA
// ==========================================

export type HelpRequestStatus =
  | 'PENDING'
  | 'APPROVED'
  | 'REJECTED'
  | 'DELIVERED'

export type HelpRequestCategory =
  | 'Cesta básica'
  | 'Material escolar'
  | 'Itens de higiene'
  | 'Roupas e agasalhos'
  | 'Outros'

export type HelpRequestUpdateStatus =
  | 'APPROVED'
  | 'REJECTED'
  | 'DELIVERED'

export interface HelpRequest {
  id: string
  beneficiaryId: string
  category: HelpRequestCategory
  description: string
  status: HelpRequestStatus
  createdAt: string
  updatedAt: string
}

export interface AdminHelpRequest extends HelpRequest {
  beneficiary: {
    id: string
    name: string
    email: string
  }
}

export interface HelpRequestData {
  category: HelpRequestCategory
  description: string
}

interface HelpRequestResponse {
  message: string
  helpRequest: HelpRequest
}

interface AdminHelpRequestResponse {
  message: string
  helpRequest: AdminHelpRequest
}

// ==========================================
// TIPOS DE SEGURANÇA E AUDITORIA
// ==========================================

export interface AuditLog {
  id: string
  userId: string | null
  action: string
  details: string | null
  createdAt: string
  user: {
    id: string
    name: string
    email: string
    role: UserRole
  } | null
}

// ==========================================
// COMUNICAÇÃO COM A API
// ==========================================

async function request<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const headers = new Headers(options.headers)

  headers.set('Content-Type', 'application/json')

  const response = await fetch(
    `${API_URL}${endpoint}`,
    {
      ...options,
      headers,
    }
  )

  const data = await response.json()

  if (!response.ok) {
    throw new Error(
      data.error ||
      data.message ||
      'Erro na comunicação com o servidor.'
    )
  }

  return data as T
}

// ==========================================
// CABEÇALHO DE AUTENTICAÇÃO
// ==========================================

function getAuthHeaders(): HeadersInit {
  const token = sessionStorage.getItem('token')

  if (!token) {
    throw new Error(
      'Sessão não encontrada. Faça login novamente.'
    )
  }

  return {
    Authorization: `Bearer ${token}`,
  }
}

// ==========================================
// AUTENTICAÇÃO
// ==========================================

export function registerUser(data: RegisterData) {
  return request<RegisterResponse>(
    '/auth/register',
    {
      method: 'POST',
      body: JSON.stringify(data),
    }
  )
}

export function loginUser(data: LoginData) {
  return request<LoginResponse>(
    '/auth/login',
    {
      method: 'POST',
      body: JSON.stringify(data),
    }
  )
}

export function getAuthenticatedUser(token: string) {
  return request<UserResponse>(
    '/auth/me',
    {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  )
}

// ==========================================
// GERENCIAMENTO DE USUÁRIOS
// ==========================================

// Listar usuários cadastrados
// Acesso exclusivo do administrador

export async function getAllUsers() {
  return request<AdminUser[]>(
    '/users',
    {
      method: 'GET',
      headers: getAuthHeaders(),
    }
  )
}

// Alterar status de um usuário
// Acesso exclusivo do administrador

export async function updateUserStatus(
  id: string,
  status: UserStatus
) {
  return request<AdminUserResponse>(
    `/users/${encodeURIComponent(id)}/status`,
    {
      method: 'PATCH',
      headers: getAuthHeaders(),
      body: JSON.stringify({ status }),
    }
  )
}

// ==========================================
// GERENCIAMENTO DE CAMPANHAS
// ==========================================

export async function getCampaigns() {
  return request<Campaign[]>(
    '/campaigns',
    {
      method: 'GET',
      headers: getAuthHeaders(),
    }
  )
}

export async function getCampaignById(id: string) {
  return request<Campaign>(
    `/campaigns/${encodeURIComponent(id)}`,
    {
      method: 'GET',
      headers: getAuthHeaders(),
    }
  )
}

export async function createCampaign(
  data: CampaignData
) {
  return request<CampaignResponse>(
    '/campaigns',
    {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(data),
    }
  )
}

export async function updateCampaign(
  id: string,
  data: Partial<CampaignData>
) {
  return request<CampaignResponse>(
    `/campaigns/${encodeURIComponent(id)}`,
    {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify(data),
    }
  )
}

export async function updateCampaignStatus(
  id: string,
  status: CampaignStatus
) {
  return request<CampaignResponse>(
    `/campaigns/${encodeURIComponent(id)}/status`,
    {
      method: 'PATCH',
      headers: getAuthHeaders(),
      body: JSON.stringify({ status }),
    }
  )
}

// ==========================================
// GERENCIAMENTO DE DOAÇÕES
// ==========================================

export async function createDonation(
  data: DonationData
) {
  return request<DonationResponse>(
    '/donations',
    {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(data),
    }
  )
}

export async function getMyDonations() {
  return request<Donation[]>(
    '/donations/my',
    {
      method: 'GET',
      headers: getAuthHeaders(),
    }
  )
}

export async function getAllDonations() {
  return request<AdminDonation[]>(
    '/donations',
    {
      method: 'GET',
      headers: getAuthHeaders(),
    }
  )
}

// ==========================================
// GERENCIAMENTO DE SOLICITAÇÕES DE AJUDA
// ==========================================

// Criar uma solicitação de ajuda
// Acesso exclusivo do beneficiário

export async function createHelpRequest(
  data: HelpRequestData
) {
  return request<HelpRequestResponse>(
    '/help-requests',
    {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(data),
    }
  )
}

// Consultar as próprias solicitações
// Acesso exclusivo do beneficiário

export async function getMyHelpRequests() {
  return request<HelpRequest[]>(
    '/help-requests/my',
    {
      method: 'GET',
      headers: getAuthHeaders(),
    }
  )
}

// Consultar todas as solicitações
// Acesso exclusivo do administrador

export async function getAllHelpRequests() {
  return request<AdminHelpRequest[]>(
    '/help-requests',
    {
      method: 'GET',
      headers: getAuthHeaders(),
    }
  )
}

// Aprovar, rejeitar ou registrar entrega
// Acesso exclusivo do administrador

export async function updateHelpRequestStatus(
  id: string,
  status: HelpRequestUpdateStatus
) {
  return request<AdminHelpRequestResponse>(
    `/help-requests/${encodeURIComponent(id)}/status`,
    {
      method: 'PATCH',
      headers: getAuthHeaders(),
      body: JSON.stringify({ status }),
    }
  )
}

// ==========================================
// SEGURANÇA E AUDITORIA
// ==========================================

// Consultar registros de auditoria
// Acesso exclusivo do administrador

export async function getAllAuditLogs(
  limit: number = 100
) {
  if (
    !Number.isInteger(limit) ||
    limit < 1 ||
    limit > 500
  ) {
    throw new Error(
      'O limite deve estar entre 1 e 500 registros.'
    )
  }

  return request<AuditLog[]>(
    `/audit-logs?limit=${limit}`,
    {
      method: 'GET',
      headers: getAuthHeaders(),
    }
  )
}

// ==========================================
// ATUALIZAÇÃO DO PRÓPRIO PERFIL
// ==========================================

export interface UpdateProfileData {
  name: string
  email: string
  currentPassword: string
}

export interface ProfileResponse {
  message: string
  user: User & {
    status: UserStatus
    updatedAt: string
  }
}

export function updateProfile(data: UpdateProfileData) {
  return request<ProfileResponse>(
    '/auth/profile',
    {
      method: 'PATCH',
      headers: getAuthHeaders(),
      body: JSON.stringify(data),
    }
  )
}

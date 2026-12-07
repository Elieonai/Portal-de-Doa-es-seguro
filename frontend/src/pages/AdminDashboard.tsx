import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { logoutUser } from '../services/auth'
import { LayoutDashboard, Users, HandCoins, ClipboardList, Megaphone, ChartNoAxesCombined, ShieldCheck, LogOut, RefreshCw, UserRound } from 'lucide-react'
import { getCampaigns, createCampaign, updateCampaign, updateCampaignStatus, getAllDonations, getAllUsers, updateUserStatus, getAllHelpRequests, updateHelpRequestStatus, getAllAuditLogs, getAuthenticatedUser, updateProfile } from '../services/api'
import type { Campaign, CampaignStatus, AdminDonation, AdminUser, UserRole, UserStatus, AuditLog, User } from '../services/api'
import logo from '../assets/logo-je-solidario.png'

const roleLabels: Record<UserRole, string> = { DONOR: 'Doador', BENEFICIARY: 'Beneficiário', ADMIN: 'Administrador' }
const userStatusLabels: Record<UserStatus, string> = { ACTIVE: 'Ativo', INACTIVE: 'Inativo', BLOCKED: 'Bloqueado' }

type RequestStatus = 'PENDING' | 'APPROVED' | 'REJECTED' | 'DELIVERED'
type AdminHelpRequest = {
  id: string
  beneficiaryId: string
  beneficiary: { id: string; name: string; email: string }
  category: string
  description: string
  status: RequestStatus
  createdAt: string
  updatedAt: string
}
const requestLabels: Record<RequestStatus, string> = {
  PENDING: 'Em análise', APPROVED: 'Aprovada', REJECTED: 'Rejeitada', DELIVERED: 'Entregue',
}

const campaignLabels: Record<CampaignStatus, string> = { ACTIVE: 'Ativa', COMPLETED: 'Concluída', CANCELLED: 'Cancelada' }

const auditLabels: Record<string, string> = {
  USER_REGISTERED: 'Cadastro de usuário',
  USER_PROFILE_UPDATED: 'Atualização de perfil',
  USER_PROFILE_RATE_LIMITED: 'Bloqueio temporário de edição de perfil',
  USER_STATUS_UPDATED: 'Alteração de status de usuário',
  ADMIN_CREATED: 'Criação de administrador',
  ADMIN_PASSWORD_RESET: 'Redefinição de senha administrativa',
  CAMPAIGN_CREATED: 'Criação de campanha',
  CAMPAIGN_UPDATED: 'Edição de campanha',
  CAMPAIGN_STATUS_UPDATED: 'Alteração de status de campanha',
  DONATION_CREATED: 'Doação registrada',
  HELP_REQUEST_CREATED: 'Solicitação de ajuda registrada',
  HELP_REQUEST_STATUS_UPDATED: 'Alteração de status de solicitação',
}

function auditLabel(action: string) {
  return auditLabels[action] ?? action
}

function normalizeSearch(value: string) {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
}

function AdminDashboard() {
  const [activeTab, setActiveTab] = useState('overview')
  const [profile, setProfile] = useState<User | null>(null)
  const [profileLoading, setProfileLoading] = useState(true)
  const [profileRefresh, setProfileRefresh] = useState(0)
  const [profileError, setProfileError] = useState('')
  const [profileMessage, setProfileMessage] = useState('')
  const [profileEditing, setProfileEditing] = useState(false)
  const [profileSaving, setProfileSaving] = useState(false)
  const [profileName, setProfileName] = useState('')
  const [currentPassword, setCurrentPassword] = useState('')
  const profileLock = useRef(false)

  useEffect(() => {
    let cancelled = false
    const token = sessionStorage.getItem('token')
    async function loadProfile() {
      try {
        if (!token) throw new Error('Sessão indisponível. Entre novamente.')
        const response = await getAuthenticatedUser(token)
        if (response.user.role !== 'ADMIN') throw new Error('Perfil administrativo indisponível.')
        if (!cancelled && sessionStorage.getItem('token') === token) setProfile(response.user)
      } catch (error) {
        if (!cancelled) {
          setProfile(null)
          setProfileError(error instanceof Error ? error.message : 'Erro ao consultar perfil.')
        }
      } finally {
        if (!cancelled) setProfileLoading(false)
      }
    }
    void loadProfile()
    return () => { cancelled = true }
  }, [profileRefresh])

  function cancelProfileEdit() {
    setProfileEditing(false)
    setCurrentPassword('')
    setProfileError('')
    setProfileMessage('')
  }

  async function handleProfileUpdate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!profile || profileLoading || profileLock.current) return
    setProfileError('')
    setProfileMessage('')
    const name = profileName.trim()
    if (name.length < 3 || name.length > 100 || !currentPassword || new TextEncoder().encode(currentPassword).length > 72) {
      setProfileError('Confira o nome e a senha atual.')
      return
    }
    const token = sessionStorage.getItem('token')
    if (!token) { setProfileError('Sessão indisponível. Entre novamente.'); return }
    profileLock.current = true
    setProfileSaving(true)
    try {
      const response = await updateProfile({ name, email: profile.email, currentPassword })
      if (sessionStorage.getItem('token') !== token) return
      setProfile(response.user)
      sessionStorage.setItem('user', JSON.stringify(response.user))
      setProfileEditing(false)
      setProfileMessage(response.message)
      reloadUsers()
      reloadAuditLogs()
    } catch (error) {
      setProfileError(error instanceof Error ? error.message : 'Erro ao atualizar perfil.')
      reloadAuditLogs()
    } finally {
      setCurrentPassword('')
      setProfileSaving(false)
      profileLock.current = false
    }
  }
  const [campaignName, setCampaignName] = useState('')
  const [campaignGoal, setCampaignGoal] = useState('')
  const [editingCampaign, setEditingCampaign] = useState<string | null>(null)
  const [campaignDescription, setCampaignDescription] = useState('')
  const [campaignLoading, setCampaignLoading] = useState(true)
  const [campaignError, setCampaignError] = useState('')
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')

  const [users, setUsers] = useState<AdminUser[]>([])
  const [userLoading, setUserLoading] = useState(true)
  const [userError, setUserError] = useState('')
  const [userMessage, setUserMessage] = useState('')
  const [userSaving, setUserSaving] = useState(false)
  const [userRefresh, setUserRefresh] = useState(0)

  useEffect(() => {
    let cancelled = false
    getAllUsers()
      .then(data => { if (!cancelled) setUsers(data) })
      .catch((error: unknown) => {
        if (!cancelled) setUserError(error instanceof Error ? error.message : 'Erro ao consultar usuários.')
      })
      .finally(() => { if (!cancelled) setUserLoading(false) })
    return () => { cancelled = true }
  }, [userRefresh])

  function reloadUsers() {
    setUserLoading(true)
    setUserError('')
    setUserMessage('')
    setUserRefresh(value => value + 1)
  }

  const [donations, setDonations] = useState<AdminDonation[]>([])
  const [donationLoading, setDonationLoading] = useState(true)
  const [donationError, setDonationError] = useState('')
  const [donationRefresh, setDonationRefresh] = useState(0)

  useEffect(() => {
    let cancelled = false
    getAllDonations()
      .then(data => { if (!cancelled) setDonations(data) })
      .catch((error: unknown) => {
        if (!cancelled) setDonationError(error instanceof Error ? error.message : 'Erro ao consultar doações.')
      })
      .finally(() => { if (!cancelled) setDonationLoading(false) })
    return () => { cancelled = true }
  }, [donationRefresh])

  function reloadDonations() {
    setDonationLoading(true)
    setDonationError('')
    setDonationRefresh(value => value + 1)
  }

  function donationLabel(status: string) {
    return ({ COMPLETED: 'Concluída', PENDING: 'Pendente', CANCELLED: 'Cancelada', FAILED: 'Falhou' } as Record<string, string>)[status] ?? status
  }

  const [requests, setRequests] = useState<AdminHelpRequest[]>([])
  const [requestLoading, setRequestLoading] = useState(true)
  const [requestError, setRequestError] = useState('')
  const [requestMessage, setRequestMessage] = useState('')
  const [requestSaving, setRequestSaving] = useState(false)
  const [requestRefresh, setRequestRefresh] = useState(0)
  const requestLock = useRef(false)

  useEffect(() => {
    let cancelled = false
    getAllHelpRequests()
      .then(data => { if (!cancelled) setRequests(data) })
      .catch((error: unknown) => {
        if (!cancelled) setRequestError(error instanceof Error ? error.message : 'Erro ao consultar solicitações.')
      })
      .finally(() => { if (!cancelled) setRequestLoading(false) })
    return () => { cancelled = true }
  }, [requestRefresh])

  function reloadRequests() {
    if (requestLock.current) return
    setRequestLoading(true)
    setRequestError('')
    setRequestMessage('')
    setRequestRefresh(value => value + 1)
  }

  const [campaigns, setCampaigns] = useState<Campaign[]>([])

  useEffect(() => {
    let cancelled = false
    getCampaigns()
      .then((data) => { if (!cancelled) setCampaigns(data) })
      .catch((error: unknown) => { if (!cancelled) setCampaignError(error instanceof Error ? error.message : 'Erro ao consultar campanhas.') })
      .finally(() => { if (!cancelled) setCampaignLoading(false) })
    return () => { cancelled = true }
  }, [])

  async function reloadCampaigns() {
    setCampaignLoading(true)
    setCampaignError('')
    try { setCampaigns(await getCampaigns()) }
    catch (error) { setCampaignError(error instanceof Error ? error.message : 'Erro ao consultar campanhas.') }
    finally { setCampaignLoading(false) }
  }

  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([])
  const [auditLoading, setAuditLoading] = useState(true)
  const [auditError, setAuditError] = useState('')
  const [auditRefresh, setAuditRefresh] = useState(0)
  const [auditSearch, setAuditSearch] = useState('')
  const [auditFilter, setAuditFilter] = useState('')

  useEffect(() => {
    let cancelled = false
    getAllAuditLogs(100)
      .then(data => { if (!cancelled) setAuditLogs(data) })
      .catch((error: unknown) => {
        if (!cancelled) {
          setAuditLogs([])
          setAuditError(error instanceof Error ? error.message : 'Erro ao consultar auditoria.')
        }
      })
      .finally(() => { if (!cancelled) setAuditLoading(false) })
    return () => { cancelled = true }
  }, [auditRefresh])

  function reloadAuditLogs() {
    setAuditLoading(true)
    setAuditError('')
    setAuditRefresh(value => value + 1)
  }

  const auditActions = Array.from(new Set(auditLogs.map(log => log.action)))
    .sort((a, b) => auditLabel(a).localeCompare(auditLabel(b), 'pt-BR'))
  const filteredAuditLogs = auditLogs.filter(log => {
    const query = normalizeSearch(auditSearch.trim())
    const searchable = normalizeSearch([
      auditLabel(log.action), log.action, log.user?.name, log.user?.email,
      log.user ? roleLabels[log.user.role] : 'Sem usuário associado',
      log.details, log.id, new Date(log.createdAt).toLocaleString('pt-BR'),
    ].join(' '))
    return (!auditFilter || log.action === auditFilter) && searchable.includes(query)
  })

  const refreshing = profileLoading || userLoading || donationLoading || requestLoading || campaignLoading || auditLoading
  const refreshDisabled = profileSaving || profileEditing || refreshing || userSaving || requestSaving || saving

  function reloadAll() {
    if (refreshDisabled || requestLock.current) return
    setProfileLoading(true)
    setProfileError('')
    setProfileRefresh(value => value + 1)
    reloadUsers()
    reloadDonations()
    reloadRequests()
    void reloadCampaigns()
    reloadAuditLogs()
  }

  const menu = [
    { id: 'overview', label: 'Visão geral', icon: LayoutDashboard },
    { id: 'users', label: 'Usuários', icon: Users },
    { id: 'donations', label: 'Doações', icon: HandCoins },
    { id: 'requests', label: 'Solicitações', icon: ClipboardList },
    { id: 'campaigns', label: 'Campanhas', icon: Megaphone },
    { id: 'reports', label: 'Relatórios', icon: ChartNoAxesCombined },
    { id: 'security', label: 'Segurança', icon: ShieldCheck },
    { id: 'profile', label: 'Meu perfil', icon: UserRound },
  ]

  const completedDonations = donations.filter(
    (donation) => donation.status === 'COMPLETED'
  )

  const totalRaised = completedDonations.reduce(
    (sum, donation) => sum + Number(donation.amount),
    0
  )

  const pendingRequests = requests.filter(
    (request) => request.status === 'PENDING'
  )

  const activeCampaigns = campaigns.filter(
    (campaign) => campaign.status === 'ACTIVE'
  )

  const activeUsers = users.filter(
    (user) => user.status === 'ACTIVE'
  )

  const cardClass =
    'rounded-xl border border-slate-200 bg-white p-6 shadow-sm'

  const inputClass =
    'w-full rounded-lg border border-slate-300 p-3 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100'

  function formatCurrency(value: number) {
    return value.toLocaleString('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    })
  }

  async function toggleUser(user: AdminUser) {
    if (user.role === 'ADMIN' || userSaving || userLoading) return
    const status: UserStatus = user.status === 'ACTIVE' ? 'BLOCKED' : 'ACTIVE'
    if (!window.confirm(`${status === 'BLOCKED' ? 'Bloquear' : 'Reativar'} a conta de ${user.name}?`)) return
    setUserSaving(true)
    setUserError('')
    setUserMessage('')
    try {
      const response = await updateUserStatus(user.id, status)
      setUsers(previous => previous.map(item => item.id === user.id ? response.user : item))
      setUserMessage(response.message)
      reloadAuditLogs()
    } catch (error) {
      setUserError(error instanceof Error ? error.message : 'Erro ao alterar status do usuário.')
    } finally {
      setUserSaving(false)
    }
  }

  async function updateRequest(id: string, status: Exclude<RequestStatus, 'PENDING'>) {
    if (requestLock.current || requestLoading) return
    const current = requests.find(item => item.id === id)
    if (!current) return
    const allowed = (current.status === 'PENDING' && (status === 'APPROVED' || status === 'REJECTED')) ||
      (current.status === 'APPROVED' && status === 'DELIVERED')
    if (!allowed || !window.confirm(`Alterar a solicitação para ${requestLabels[status]}?`)) return
    requestLock.current = true
    setRequestSaving(true)
    setRequestError('')
    setRequestMessage('')
    try {
      await updateHelpRequestStatus(id, status)
      setRequestMessage('Status da solicitação atualizado com sucesso.')
      reloadAuditLogs()
      setRequestLoading(true)
      setRequestRefresh(value => value + 1)
    } catch (error) {
      setRequestError(error instanceof Error ? error.message : 'Erro ao atualizar solicitação.')
    } finally {
      requestLock.current = false
      setRequestSaving(false)
    }
  }

  async function changeCampaignStatus(id: string, status: CampaignStatus) {
    setSaving(true)
    setMessage('')
    setCampaignError('')
    try {
      const { campaign } = await updateCampaignStatus(id, status)
      setCampaigns(previous => previous.map(item => item.id === id ? campaign : item))
      setMessage('Status atualizado com sucesso!')
      reloadAuditLogs()
    } catch (error) {
      setCampaignError(error instanceof Error ? error.message : 'Erro ao alterar status.')
    } finally { setSaving(false) }
  }

  async function handleCampaign(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const name = campaignName.trim()
    const description = campaignDescription.trim()
    const goal = campaignGoal.trim()
    setMessage('')
    setCampaignError('')
    if (name.length < 3 || name.length > 120 || description.length < 10 || description.length > 2000 || !/^\d{1,10}(\.\d{1,2})?$/.test(goal) || Number(goal) <= 0) {
      setCampaignError('Informe nome, descrição e meta válidos.')
      return
    }
    setSaving(true)
    try {
      const data = { name, description, goal }
      const response = editingCampaign === null ? await createCampaign(data) : await updateCampaign(editingCampaign, data)
      setCampaigns(previous => editingCampaign === null ? [response.campaign, ...previous] : previous.map(item => item.id === editingCampaign ? response.campaign : item))
      setMessage(response.message)
      reloadAuditLogs()
      setCampaignName('')
      setCampaignDescription('')
      setCampaignGoal('')
      setEditingCampaign(null)
    } catch (error) {
      setCampaignError(error instanceof Error ? error.message : 'Erro ao salvar campanha.')
    } finally { setSaving(false) }
  }

  function editCampaign(campaign: Campaign) {
    setEditingCampaign(campaign.id)
    setCampaignName(campaign.name)
    setCampaignDescription(campaign.description)
    setCampaignGoal(campaign.goal)
    setMessage('')
    setCampaignError('')
  }

  function statusClass(status: string) {
    if (
      ['Ativo', 'Ativa', 'Aprovada', 'Concluída'].includes(status)
    ) {
      return 'bg-emerald-100 text-emerald-700'
    }

    if (
      ['Bloqueado', 'Inativo', 'Inativa', 'Rejeitada', 'Cancelada'].includes(status)
    ) {
      return 'bg-red-100 text-red-700'
    }

    if (status === 'Entregue') {
      return 'bg-blue-100 text-blue-700'
    }

    return 'bg-amber-100 text-amber-700'
  }

  return (
    <div className="min-h-screen bg-[#e5f1fa] md:flex">

      {/* Menu lateral */}
      <aside className="flex flex-col bg-[#00315c] p-6 text-white md:min-h-screen md:w-64 md:shrink-0">

        <div className="mb-10">
          <Link to="/" className="block rounded-xl bg-white p-4">
            <img src={logo} alt="J&E Solidário" className="mx-auto h-28 w-full object-contain" />
          </Link>
          <p className="mt-4 text-center text-sm font-medium text-blue-200">
            Área administrativa
          </p>
        </div>

        <nav className="flex-1 space-y-2">
          {menu.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                if (profileLock.current) return
                if (activeTab === 'profile' && item.id !== 'profile' && profileEditing) cancelProfileEdit()
                setActiveTab(item.id)
                setMessage('')
              }}
              className={`flex w-full items-center gap-3 rounded-lg px-4 py-3 text-left text-sm transition ${activeTab === item.id
                ? 'bg-brand-600 font-semibold text-white'
                : 'text-blue-100 hover:bg-blue-900'
                }`}
            >
              <item.icon size={20} aria-hidden="true" />
              {item.label}
            </button>
          ))}
        </nav>

        <Link
          to="/login"
          onClick={logoutUser}
          replace
          className="mt-8 flex items-center gap-3 rounded-lg px-4 py-3 text-sm text-blue-100 transition hover:bg-blue-900"
        >
          <LogOut size={20} aria-hidden="true" />
          Sair
        </Link>

      </aside>

      <div className="min-w-0 flex-1">

        {/* Cabeçalho */}
        <header className="flex items-center justify-between border-b border-slate-200 bg-white px-6 py-5">

          <h2 className="font-semibold text-slate-800">
            Painel administrativo
          </h2>

          <div className="flex flex-wrap items-center justify-end gap-3">
            <button type="button" onClick={reloadAll} disabled={refreshDisabled}
              className="inline-flex items-center gap-2 rounded-lg border border-blue-200 bg-white px-4 py-2 text-sm font-semibold text-[#0066cc] transition hover:bg-blue-50 disabled:opacity-50">
              <RefreshCw size={16} className={refreshing ? 'animate-spin' : ''} aria-hidden="true" />
              {refreshing ? 'Atualizando...' : 'Atualizar dados'}
            </button>

            <div className="hidden text-right sm:block">
              <p className="text-sm font-semibold text-slate-800">
                {profile?.name ?? (profileLoading ? 'Carregando...' : 'Administrador')}
              </p>

              <p className="text-xs text-slate-500">
                Acesso administrativo
              </p>
            </div>

            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 font-bold text-blue-700">
              {profile?.name.trim().charAt(0).toLocaleUpperCase('pt-BR') || 'A'}
            </div>

          </div>

        </header>

        <main className="mx-auto max-w-7xl space-y-8 p-6 lg:p-10">

          {['overview', 'donations', 'reports'].includes(activeTab) && (donationLoading || donationError) && (
            <div className="space-y-2">
              {donationLoading && <p role="status">Carregando doações...</p>}
              {donationError && <p role="alert" className="rounded-lg bg-red-100 p-3 text-red-700">{donationError}</p>}
            </div>
          )}

          {['overview', 'users', 'reports'].includes(activeTab) && (userLoading || userError || userMessage) && (
            <div className="space-y-2">
              {userLoading && <p role="status">Carregando usuários...</p>}
              {userError && <p role="alert" className="rounded-lg bg-red-100 p-3 text-red-700">{userError}</p>}
              {userMessage && <p role="status" className="rounded-lg bg-emerald-100 p-3 text-emerald-700">{userMessage}</p>}
            </div>
          )}

          {['overview', 'requests', 'reports'].includes(activeTab) && (requestLoading || requestError || requestMessage) && (
            <div className="space-y-2">
              {requestLoading && <p role="status">Carregando solicitações...</p>}
              {requestError && <p role="alert" className="rounded-lg bg-red-100 p-3 text-red-700">{requestError}</p>}
              {requestMessage && <p role="status" className="rounded-lg bg-emerald-100 p-3 text-emerald-700">{requestMessage}</p>}
            </div>
          )}

          {activeTab !== 'campaigns' && campaignError && (
            <p role="alert" className="rounded-lg bg-red-100 p-3 text-red-700">{campaignError}</p>
          )}

          {/* Visão geral */}
          {activeTab === 'overview' && (
            <>
              <div>
                <h2 className="text-3xl font-bold text-[#00315c]">
                  Olá, {profile?.name ?? 'administrador'}!
                </h2>

                <p className="mt-2 text-slate-500">
                  Usuários, campanhas, doações e solicitações integrados ao banco de dados.
                </p>
              </div>

              <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">

                {[
                  {
                    label: 'Total de usuários ',
                    value: userLoading ? 'Carregando...' : userError ? 'Indisponível' : users.length,
                    color: 'text-slate-900',
                  },
                  {
                    label: 'Total arrecadado',
                    value: donationLoading ? 'Carregando...' : donationError ? 'Indisponível' : formatCurrency(totalRaised),
                    color: 'text-blue-700',
                  },
                  {
                    label: 'Total de doações',
                    value: donationLoading ? 'Carregando...' : donationError ? 'Indisponível' : donations.length,
                    color: 'text-blue-700',
                  },
                  {
                    label: 'Doações concluídas',
                    value: donationLoading ? 'Carregando...' : donationError ? 'Indisponível' : completedDonations.length,
                    color: 'text-emerald-600',
                  },
                  {
                    label: 'Solicitações pendentes',
                    value: requestLoading ? 'Carregando...' : requestError ? 'Indisponível' : pendingRequests.length,
                    color: 'text-amber-600',
                  },
                  {
                    label: 'Campanhas ativas',
                    value: campaignLoading ? 'Carregando...' : campaignError ? 'Indisponível' : activeCampaigns.length,
                    color: 'text-emerald-600',
                  },
                ].map((item) => (
                  <div key={item.label} className={cardClass}>
                    <p className="text-sm text-slate-500">
                      {item.label}
                    </p>

                    <p className={`mt-3 text-2xl font-bold ${item.color}`}>
                      {item.value}
                    </p>
                  </div>
                ))}

              </div>

              {/* Gráfico */}
              <section className={cardClass}>

                <h2 className="mb-6 text-xl font-bold text-slate-900">
                  Doações simuladas por campanha
                </h2>
                {!donationLoading && !donationError && completedDonations.length === 0 && <p>Nenhuma doação concluída.</p>}

                <div className="space-y-6">

                  {!donationLoading && !donationError && Array.from(
                    new Set(completedDonations.map((d) => d.campaignId))
                  ).map((campaignId) => {
                    const name = completedDonations.find(d => d.campaignId === campaignId)?.campaign.name ?? campaignId
                    const raised = completedDonations
                      .filter((donation) => donation.campaignId === campaignId)
                      .reduce((sum, donation) => sum + Number(donation.amount), 0)

                    const percentage =
                      totalRaised > 0
                        ? (raised / totalRaised) * 100
                        : 0

                    return (
                      <div key={campaignId}>

                        <div className="mb-2 flex justify-between gap-3 text-sm">
                          <span className="font-medium text-slate-700">
                            {name}
                          </span>

                          <span className="text-slate-500">
                            {formatCurrency(raised)}
                          </span>
                        </div>

                        <div className="h-3 overflow-hidden rounded-full bg-slate-100">
                          <div
                            className="h-full rounded-full bg-[#0066cc]"
                            style={{ width: `${percentage}%` }}
                          />
                        </div>

                      </div>
                    )
                  })}

                </div>

              </section>

            </>
          )}

          {/* Gerenciamento de usuários */}
          {activeTab === 'users' && (
            <section className={cardClass}>

              <h2 className="text-2xl font-bold text-slate-900">
                Gerenciamento de usuários
              </h2>

              <p className="mb-6 mt-2 text-slate-500">
                Gerencie as contas cadastradas no banco de dados. Contas administrativas são protegidas.
              </p>
              {!userLoading && !userError && users.length === 0 && <p>Nenhum usuário cadastrado.</p>}

              <div className="overflow-x-auto">

                <table className="w-full text-left text-sm">

                  <thead className="border-b border-slate-200 text-slate-500">
                    <tr>
                      <th className="p-3">Nome</th>
                      <th className="p-3">E-mail</th>
                      <th className="p-3">Perfil</th>
                      <th className="p-3">Status</th>
                      <th className="p-3">Ações</th>
                    </tr>
                  </thead>

                  <tbody>
                    {!userLoading && users.map((user) => (
                      <tr key={user.id} className="border-b border-slate-100">

                        <td className="p-3 font-medium">
                          {user.name}
                        </td>

                        <td className="p-3 text-slate-500">
                          {user.email}
                        </td>

                        <td className="p-3">
                          {roleLabels[user.role]}
                        </td>

                        <td className="p-3">
                          <span className={`rounded-full px-3 py-1 text-xs ${statusClass(userStatusLabels[user.status])}`}>
                            {userStatusLabels[user.status]}
                          </span>
                        </td>

                        <td className="p-3">
                          {user.role === 'ADMIN' ? (
                            <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500"><ShieldCheck size={16} /> Protegido</span>
                          ) : (
                            <button
                              type="button"
                              disabled={userSaving || userLoading}
                              onClick={() => toggleUser(user)}
                              className={`rounded-lg px-3 py-2 text-xs font-semibold disabled:opacity-50 ${user.status === 'ACTIVE'
                                ? 'bg-red-100 text-red-700 hover:bg-red-200'
                                : 'bg-emerald-100 text-emerald-700 hover:bg-emerald-200'}`}
                            >
                              {user.status === 'ACTIVE' ? 'Bloquear' : user.status === 'INACTIVE' ? 'Reativar' : 'Desbloquear'}
                            </button>
                          )}
                        </td>

                      </tr>
                    ))}
                  </tbody>

                </table>

              </div>

            </section>
          )}

          {/* Gerenciamento de doações */}
          {activeTab === 'donations' && (
            <section className={cardClass}>

              <h2 className="text-2xl font-bold text-slate-900">
                Gerenciamento de doações
              </h2>

              <p className="mb-6 mt-2 text-slate-500">
                Acompanhe as contribuições simuladas registradas no banco de dados.
              </p>
              {!donationLoading && !donationError && donations.length === 0 && <p>Nenhuma doação registrada.</p>}

              <div className="overflow-x-auto">

                <table className="w-full text-left text-sm">

                  <thead className="border-b border-slate-200 text-slate-500">
                    <tr>
                      <th className="p-3">Doador</th>
                      <th className="p-3">Campanha</th>
                      <th className="p-3">Data</th>
                      <th className="p-3">Valor</th>
                      <th className="p-3">Status</th>
                    </tr>
                  </thead>

                  <tbody>
                    {!donationLoading && !donationError && donations.map((donation) => (
                      <tr key={donation.id} className="border-b border-slate-100">

                        <td className="p-3 font-medium">
                          {donation.donor.name}
                          <p className="text-xs text-slate-500">{donation.donor.email}</p>
                        </td>

                        <td className="p-3">
                          {donation.campaign.name}
                        </td>

                        <td className="p-3">{new Date(donation.createdAt).toLocaleDateString('pt-BR')}</td>
                        <td className="p-3 font-semibold">
                          {formatCurrency(Number(donation.amount))}
                        </td>

                        <td className="p-3">
                          <span className={`rounded-full px-3 py-1 text-xs ${statusClass(donationLabel(donation.status))}`}>
                            {donationLabel(donation.status)}
                          </span>
                        </td>

                      </tr>
                    ))}
                  </tbody>

                </table>

              </div>

            </section>
          )}

          {/* Gerenciamento de solicitações */}
          {(activeTab === 'overview' ||
            activeTab === 'requests') && (
              <section className={cardClass}>

                <h2 className="mb-6 text-xl font-bold text-slate-900">
                  {activeTab === 'overview'
                    ? 'Solicitações pendentes'
                    : 'Gerenciamento de solicitações'}
                </h2>

                {!requestLoading && !requestError &&
                  (activeTab === 'overview' ? pendingRequests : requests).length === 0 && (
                    <p className="text-sm text-slate-500">
                      {activeTab === 'overview' ? 'Nenhuma solicitação pendente.' : 'Nenhuma solicitação cadastrada.'}
                    </p>
                  )}

                <div className="space-y-4">

                  {!requestLoading && !requestError && (activeTab === 'overview'
                    ? pendingRequests
                    : requests
                  ).map((request) => (
                    <div
                      key={request.id}
                      className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 p-4"
                    >

                      <div>
                        <p className="font-semibold text-slate-800">
                          {request.beneficiary.name}
                        </p>

                        <p className="mt-1 text-sm text-slate-500">
                          {request.category}
                        </p>
                        <p className="text-xs text-slate-500">{request.beneficiary.email}</p>
                        <p className="mt-2 whitespace-pre-wrap break-words text-sm text-slate-700">{request.description}</p>
                        <p className="mt-1 text-xs text-slate-500">{new Date(request.createdAt).toLocaleDateString('pt-BR')}</p>

                        <span className={`mt-2 inline-block rounded-full px-3 py-1 text-xs ${statusClass(requestLabels[request.status])}`}>
                          {requestLabels[request.status]}
                        </span>
                      </div>

                      <div className="flex flex-wrap gap-2">

                        {request.status === 'PENDING' && (
                          <>
                            <button
                              type="button"
                              disabled={requestSaving || requestLoading}
                              onClick={() =>
                                updateRequest(request.id, 'APPROVED')
                              }
                              className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
                            >
                              Aprovar
                            </button>

                            <button
                              type="button"
                              disabled={requestSaving || requestLoading}
                              onClick={() =>
                                updateRequest(request.id, 'REJECTED')
                              }
                              className="rounded-lg bg-red-100 px-4 py-2 text-sm font-semibold text-red-700 hover:bg-red-200"
                            >
                              Rejeitar
                            </button>
                          </>
                        )}

                        {request.status === 'APPROVED' && (
                          <button
                            type="button"
                            disabled={requestSaving || requestLoading}
                            onClick={() =>
                              updateRequest(request.id, 'DELIVERED')
                            }
                            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
                          >
                            Confirmar entrega
                          </button>
                        )}

                      </div>

                    </div>
                  ))}

                </div>

              </section>
            )}

          {/* Gerenciamento de campanhas */}
          {activeTab === 'campaigns' && (
            <>
              <section className={cardClass}>

                <h2 className="mb-6 text-xl font-bold text-slate-900">
                  {editingCampaign !== null
                    ? 'Editar campanha'
                    : 'Nova campanha'}
                </h2>

                <form
                  onSubmit={handleCampaign}
                  className="space-y-4"
                >

                  <div>
                    <label
                      htmlFor="campaignName"
                      className="mb-2 block text-sm font-medium"
                    >
                      Nome da campanha
                    </label>

                    <input
                      id="campaignName"
                      type="text"
                      required
                      minLength={3}
                      maxLength={120}
                      value={campaignName}
                      onChange={(event) =>
                        setCampaignName(event.target.value)
                      }
                      placeholder="Ex.: Campanha de inverno"
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label htmlFor="campaignDescription" className="mb-2 block text-sm font-medium">Descrição</label>
                    <textarea id="campaignDescription" required minLength={10} maxLength={2000} rows={4} value={campaignDescription} onChange={event => setCampaignDescription(event.target.value)} className={inputClass} />
                  </div>

                  <div>
                    <label
                      htmlFor="campaignGoal"
                      className="mb-2 block text-sm font-medium"
                    >
                      Meta de arrecadação (R$)
                    </label>

                    <input
                      id="campaignGoal"
                      type="number"
                      min="0.01"
                      max="9999999999.99"
                      step="0.01"
                      required
                      value={campaignGoal}
                      onChange={(event) =>
                        setCampaignGoal(event.target.value)
                      }
                      placeholder="5000"
                      className={inputClass}
                    />
                  </div>

                  <div className="flex flex-wrap gap-3">

                    <button
                      type="submit"
                      disabled={saving || campaignLoading}
                      className="rounded-lg bg-[#0066cc] px-6 py-3 font-semibold text-white hover:bg-blue-800"
                    >
                      {editingCampaign !== null
                        ? 'Salvar alterações'
                        : 'Criar campanha'}
                    </button>

                    {editingCampaign !== null && (
                      <button
                        type="button"
                        onClick={() => {
                          setEditingCampaign(null)
                          setCampaignName('')
                          setCampaignGoal('')
                          setCampaignDescription('')
                          setMessage('')
                        }}
                        className="rounded-lg bg-slate-100 px-6 py-3 text-slate-700"
                      >
                        Cancelar
                      </button>
                    )}

                  </div>

                  {campaignError && <p role="alert" className="rounded-lg bg-red-100 p-3 text-sm text-red-700">{campaignError}</p>}
                  {message && (
                    <p
                      role="status"
                      className="rounded-lg bg-slate-100 p-3 text-sm text-slate-700"
                    >
                      {message}
                    </p>
                  )}

                </form>

              </section>

              <section className={cardClass}>

                <h2 className="mb-6 text-xl font-bold text-slate-900">
                  Campanhas cadastradas
                </h2>
                {campaignLoading && <p role="status">Carregando campanhas...</p>}
                {!campaignLoading && !campaignError && campaigns.length === 0 && <p>Nenhuma campanha cadastrada.</p>}

                <div className="grid gap-4 sm:grid-cols-2">

                  {campaigns.map((campaign) => (
                    <div
                      key={campaign.id}
                      className="rounded-xl border border-slate-200 p-5"
                    >

                      <h3 className="font-bold text-slate-800">
                        {campaign.name}
                      </h3>

                      <p className="mt-2 text-sm text-slate-500">{campaign.description}</p>
                      <p className="mt-2 text-sm text-slate-500">
                        Meta: {formatCurrency(Number(campaign.goal))}
                      </p>

                      <span className={`mt-3 inline-block rounded-full px-3 py-1 text-xs ${statusClass(campaignLabels[campaign.status])}`}>
                        {campaignLabels[campaign.status]}
                      </span>

                      <div className="mt-4 flex flex-wrap gap-2">

                        <button
                          type="button"
                          disabled={saving || campaignLoading}
                          onClick={() => editCampaign(campaign)}
                          className="rounded-lg bg-slate-100 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-200"
                        >
                          Editar
                        </button>

                        {(['ACTIVE', 'COMPLETED', 'CANCELLED'] as const).filter(status => status !== campaign.status).map(status => (
                          <button key={status} type="button" disabled={saving || campaignLoading} onClick={() => changeCampaignStatus(campaign.id, status)} className="rounded-lg bg-blue-100 px-4 py-2 text-sm font-medium text-blue-700 hover:bg-blue-200">
                            {status === 'ACTIVE' ? 'Ativar' : status === 'COMPLETED' ? 'Concluir' : 'Cancelar campanha'}
                          </button>
                        ))}

                      </div>

                    </div>
                  ))}

                </div>

              </section>
            </>
          )}

          {/* Relatórios */}
          {activeTab === 'reports' && (
            <section className={cardClass}>

              <h2 className="text-2xl font-bold text-slate-900">
                Relatórios da plataforma
              </h2>

              <p className="mb-6 mt-2 text-slate-500">
                Usuários, doações e solicitações consultados no banco de dados.
              </p>

              <div className="grid gap-4 sm:grid-cols-2">

                {[
                  {
                    label: 'Usuários ativos',
                    value: userLoading ? 'Carregando...' : userError ? 'Indisponível' : activeUsers.length,
                  },
                  {
                    label: 'Usuários bloqueados',
                    value: userLoading ? 'Carregando...' : userError ? 'Indisponível' : users.filter(user => user.status === 'BLOCKED').length,
                  },
                  {
                    label: 'Usuários inativos',
                    value: userLoading ? 'Carregando...' : userError ? 'Indisponível' : users.filter(user => user.status === 'INACTIVE').length,
                  },
                  {
                    label: 'Total arrecadado',
                    value: donationLoading ? 'Carregando...' : donationError ? 'Indisponível' : formatCurrency(totalRaised),
                  },
                  {
                    label: 'Doações concluídas',
                    value: donationLoading ? 'Carregando...' : donationError ? 'Indisponível' : completedDonations.length,
                  },
                  {
                    label: 'Solicitações aprovadas',
                    value: requestLoading ? 'Carregando...' : requestError ? 'Indisponível' : requests.filter(
                      (request) => request.status === 'APPROVED'
                    ).length,
                  },
                  {
                    label: 'Benefícios entregues',
                    value: requestLoading ? 'Carregando...' : requestError ? 'Indisponível' : requests.filter(
                      (request) => request.status === 'DELIVERED'
                    ).length,
                  },
                ].map((item) => (
                  <div
                    key={item.label}
                    className="rounded-xl bg-slate-50 p-5"
                  >
                    <p className="text-sm text-slate-500">
                      {item.label}
                    </p>

                    <p className="mt-2 text-2xl font-bold text-blue-700">
                      {item.value}
                    </p>
                  </div>
                ))}

              </div>

            </section>
          )}

          {/* Meu perfil */}
          {activeTab === 'profile' && (
            <section className={cardClass}>
              <h2 className="text-2xl font-bold text-slate-900">Meu perfil</h2>
              <p className="mt-2 text-slate-500">Gerencie seus dados cadastrais administrativos.</p>
              {profileLoading && <p role="status" className="mt-4">Carregando perfil...</p>}
              {!profileLoading && profile && (
                <div className="mt-6 space-y-5">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div><p className="text-sm text-slate-500">Nome completo</p><p className="font-semibold">{profile.name}</p></div>
                    <div><p className="text-sm text-slate-500">E-mail</p><p className="break-words font-semibold">{profile.email}</p></div>
                    <div><p className="text-sm text-slate-500">Perfil de acesso</p><p className="font-semibold">Administrador</p></div>
                  </div>
                  {!profileEditing ? (
                    <button type="button" onClick={() => { setProfileName(profile.name); setCurrentPassword(''); setProfileError(''); setProfileMessage(''); setProfileEditing(true) }} className="rounded-lg bg-[#0066cc] px-5 py-3 font-semibold text-white hover:bg-blue-800">Editar perfil</button>
                  ) : (
                    <form onSubmit={handleProfileUpdate} className="max-w-xl space-y-4 border-t border-slate-200 pt-5">
                      <div>
                        <label htmlFor="profileName" className="mb-2 block font-medium">Nome completo</label>
                        <input id="profileName" autoComplete="name" required minLength={3} maxLength={100} value={profileName} disabled={profileSaving} onChange={event => setProfileName(event.target.value)} className={inputClass} />
                      </div>
                      <div>
                        <label htmlFor="profileEmail" className="mb-2 block font-medium">E-mail protegido</label>
                        <input id="profileEmail" type="email" value={profile.email} readOnly className={`${inputClass} bg-slate-100`} />
                      </div>
                      <div>
                        <label htmlFor="currentPassword" className="mb-2 block font-medium">Senha atual</label>
                        <input id="currentPassword" type="password" autoComplete="current-password" required value={currentPassword} disabled={profileSaving} onChange={event => setCurrentPassword(event.target.value)} className={inputClass} />
                      </div>
                      <div className="flex flex-wrap gap-3">
                        <button type="submit" disabled={profileSaving} className="rounded-lg bg-[#0066cc] px-5 py-3 font-semibold text-white disabled:opacity-50">{profileSaving ? 'Salvando...' : 'Salvar alterações'}</button>
                        <button type="button" disabled={profileSaving} onClick={cancelProfileEdit} className="rounded-lg bg-slate-100 px-5 py-3 text-slate-700">Cancelar</button>
                      </div>
                    </form>
                  )}
                  <div className="rounded-lg border border-blue-200 bg-blue-50 p-4 text-sm text-slate-700">
                    <p className="font-semibold">Proteção da conta administrativa</p>
                    <p className="mt-2">Somente o nome pode ser alterado. Cinco tentativas incorretas de confirmação da senha em 15 minutos bloqueiam temporariamente a edição por 15 minutos. Alterações são registradas na auditoria.</p>
                  </div>
                </div>
              )}
              {profileError && <p role="alert" className="mt-4 rounded-lg bg-red-100 p-3 text-red-700">{profileError}</p>}
              {profileMessage && <p role="status" className="mt-4 rounded-lg bg-emerald-100 p-3 text-emerald-700">{profileMessage}</p>}
            </section>
          )}

          {/* Segurança e auditoria */}
          {activeTab === 'security' && (
            <>
              <div>
                <h2 className="text-3xl font-bold text-[#00315c]">Segurança e Auditoria</h2>
                <p className="mt-2 text-slate-500">Monitoramento e rastreabilidade das operações registradas na plataforma.</p>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div className={cardClass}>
                  <ClipboardList size={24} className="mb-3 text-[#0066cc]" aria-hidden="true" />
                  <p className="text-sm text-slate-500">Registros carregados</p>
                  <p className="mt-2 text-2xl font-bold text-[#00315c]">{auditLoading ? 'Carregando...' : auditError ? 'Indisponível' : auditLogs.length}</p>
                  <p className="mt-1 text-xs text-slate-500">Até 100 registros mais recentes</p>
                </div>
                <div className={cardClass}>
                  <ShieldCheck size={24} className="mb-3 text-emerald-600" aria-hidden="true" />
                  <p className="text-sm text-slate-500">Controle de acesso</p>
                  <p className="mt-2 text-xl font-bold text-emerald-700">Restrito a administradores</p>
                  <p className="mt-1 text-xs text-slate-500">Consulta protegida por autenticação e RBAC</p>
                </div>
              </div>

              <section className={cardClass}>
                <h2 className="text-xl font-bold text-slate-900">Histórico de auditoria</h2>
                <p className="mt-2 text-sm text-slate-500">Consulte as operações registradas no banco de dados. Histórico somente para leitura.</p>
                <div className="my-6 grid gap-4 md:grid-cols-2">
                  <div>
                    <label htmlFor="auditSearch" className="mb-2 block text-sm font-medium text-slate-700">Buscar registros</label>
                    <input id="auditSearch" type="search" value={auditSearch} onChange={event => setAuditSearch(event.target.value)} placeholder="Operação, responsável ou detalhes" className={inputClass} />
                  </div>
                  <div>
                    <label htmlFor="auditFilter" className="mb-2 block text-sm font-medium text-slate-700">Tipo de operação</label>
                    <select id="auditFilter" value={auditFilter} onChange={event => setAuditFilter(event.target.value)} className={inputClass}>
                      <option value="">Todas as operações</option>
                      {auditActions.map(action => <option key={action} value={action}>{auditLabel(action)}</option>)}
                    </select>
                  </div>
                </div>
                {auditLoading && <p role="status" className="text-sm text-slate-500">Carregando registros de auditoria...</p>}
                {auditError && <p role="alert" className="rounded-lg bg-red-100 p-3 text-sm text-red-700">{auditError}</p>}
                {!auditLoading && !auditError && (
                  <>
                    <p role="status" className="mb-4 text-sm text-slate-500">{filteredAuditLogs.length} de {auditLogs.length} registros carregados</p>
                    {filteredAuditLogs.length === 0 ? (
                      <p className="rounded-lg bg-slate-50 p-4 text-sm text-slate-500">Nenhum registro encontrado.</p>
                    ) : (
                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                          <thead className="border-b border-slate-200 text-slate-500">
                            <tr>
                              <th scope="col" className="p-3">Operação</th>
                              <th scope="col" className="p-3">Responsável</th>
                              <th scope="col" className="p-3">Data e horário</th>
                              <th scope="col" className="p-3">Detalhes</th>
                            </tr>
                          </thead>
                          <tbody>
                            {filteredAuditLogs.map(log => (
                              <tr key={log.id} className="border-b border-slate-100 align-top">
                                <td className="p-3 font-medium text-[#00315c]">{auditLabel(log.action)}</td>
                                <td className="p-3">
                                  {log.user?.name ?? 'Sem usuário associado'}
                                  {log.user && <p className="mt-1 text-xs text-slate-500">{roleLabels[log.user.role]}</p>}
                                </td>
                                <td className="whitespace-nowrap p-3 text-slate-600">{new Date(log.createdAt).toLocaleString('pt-BR')}</td>
                                <td className="p-3 text-slate-600">
                                  <details>
                                    <summary className="cursor-pointer font-medium text-[#0066cc]">Ver detalhes</summary>
                                    <p className="mt-2 max-w-xs whitespace-pre-wrap break-all text-xs">{log.details ?? 'Sem detalhes adicionais.'}</p>
                                    <p className="mt-2 max-w-xs break-all text-xs text-slate-500">ID: {log.id}</p>
                                  </details>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </>
                )}
              </section>

              <section className={cardClass}>
                <h2 className="mb-4 text-xl font-bold text-slate-900">Controles de segurança implementados</h2>
                <div className="grid gap-3 sm:grid-cols-2">
                  {['Autenticação JWT', 'Controle de acesso por perfil (RBAC)', 'Hash de senhas com bcrypt', 'Proteção de rotas administrativas', 'Registro de operações de auditoria', 'Verificação de contas ativas'].map(item => (
                    <div key={item} className="flex items-center gap-3 rounded-lg border border-slate-200 p-4 text-sm text-slate-700">
                      <ShieldCheck size={20} className="shrink-0 text-emerald-600" aria-hidden="true" />
                      {item}
                    </div>
                  ))}
                </div>
                <p className="mt-4 text-xs text-slate-500">O histórico apresenta os eventos registrados pela aplicação, não todos os acessos ou tentativas de login.</p>
              </section>
            </>
          )}

          <footer className="mt-10 text-center text-xs text-slate-400">
            J&E Solidário — Projeto acadêmico. Usuários, campanhas, doações, solicitações e auditoria persistidos no banco de dados.
          </footer>

        </main>

      </div>
    </div>
  )
}

export default AdminDashboard

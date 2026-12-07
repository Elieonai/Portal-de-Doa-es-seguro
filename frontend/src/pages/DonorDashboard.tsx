import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { Link } from 'react-router-dom'
import {
  LayoutDashboard,
  HeartHandshake,
  History,
  UserRound,
  ShieldCheck,
  LogOut,
  RefreshCw,
} from 'lucide-react'
import { logoutUser } from '../services/auth'
import { createDonation, getMyDonations, getAuthenticatedUser, updateProfile } from '../services/api'
import type { Donation, User } from '../services/api'
import logo from '../assets/logo-je-solidario.png'


type Campaign = {
  id: string
  name: string
  status: string
}

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api'

function DonorDashboard() {
  const [activeTab, setActiveTab] = useState('overview')
  const [campaign, setCampaign] = useState('')
  const [campaigns, setCampaigns] = useState<Campaign[]>([])
  const [loadingCampaigns, setLoadingCampaigns] = useState(true)
  const [campaignError, setCampaignError] = useState('')
  const [refresh, setRefresh] = useState(0)
  const [user, setUser] = useState<User | null>(null)
  const [loadingProfile, setLoadingProfile] = useState(true)
  const [profileError, setProfileError] = useState('')
  const [editingProfile, setEditingProfile] = useState(false)
  const [profileName, setProfileName] = useState('')
  const [profileEmail, setProfileEmail] = useState('')
  const [currentPassword, setCurrentPassword] = useState('')
  const [savingProfile, setSavingProfile] = useState(false)
  const [profileFeedback, setProfileFeedback] = useState('')
  const [profileSaved, setProfileSaved] = useState(false)

  function cancelProfileEdit() {
    setEditingProfile(false)
    setCurrentPassword('')
    setProfileFeedback('')
    setProfileSaved(false)
  }

  function startProfileEdit() {
    if (!user || loadingProfile || savingProfile) return
    setProfileName(user.name)
    setProfileEmail(user.email)
    setCurrentPassword('')
    setProfileFeedback('')
    setProfileSaved(false)
    setEditingProfile(true)
  }

  async function handleProfileUpdate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (savingProfile || !user || loadingProfile) return
    setProfileFeedback('')
    setProfileSaved(false)
    if (profileName.trim().length < 3 || !currentPassword || new TextEncoder().encode(currentPassword).length > 72) {
      setProfileFeedback('Confira o nome e a senha atual.')
      return
    }
    setSavingProfile(true)
    const token = sessionStorage.getItem('token')
    try {
      const response = await updateProfile({
        name: profileName.trim(),
        email: profileEmail.trim().toLowerCase(),
        currentPassword,
      })
      if (sessionStorage.getItem('token') !== token) return
      setUser(response.user)
      sessionStorage.setItem('user', JSON.stringify(response.user))
      setEditingProfile(false)
      setProfileSaved(true)
      setProfileFeedback(response.message)
    } catch (error) {
      setProfileFeedback(error instanceof Error ? error.message : 'Não foi possível atualizar o perfil.')
    } finally {
      setCurrentPassword('')
      setSavingProfile(false)
    }
  }

  useEffect(() => {
    let active = true
    async function loadProfile() {
      setLoadingProfile(true)
      setProfileError('')
      setUser(null)
      try {
        const token = sessionStorage.getItem('token')
        if (!token) throw new Error('Sessão indisponível. Entre novamente.')
        const response = await getAuthenticatedUser(token)
        if (!response.user || response.user.role !== 'DONOR') {
          throw new Error('Perfil de acesso indisponível.')
        }
        if (active) setUser(response.user)
      } catch (error) {
        if (active) setProfileError(error instanceof Error ? error.message : 'Não foi possível carregar o perfil.')
      } finally {
        if (active) setLoadingProfile(false)
      }
    }
    void loadProfile()
    return () => { active = false }
  }, [refresh])

  const displayName = user?.name || (loadingProfile ? 'Carregando...' : 'Perfil indisponível')
  const initial = user?.name.trim().charAt(0).toLocaleUpperCase('pt-BR') || 'D'


  useEffect(() => {
    const controller = new AbortController()

    async function loadCampaigns() {
      setLoadingCampaigns(true)
      setCampaignError('')
      try {
        const token = sessionStorage.getItem('token')
        if (!token) throw new Error('Sessão indisponível. Entre novamente.')
        const response = await fetch(`${API_URL}/campaigns`, {
          headers: { Authorization: `Bearer ${token}` },
          signal: controller.signal,
        })
        const data = await response.json()
        if (!response.ok) throw new Error(data.error || 'Não foi possível consultar as campanhas.')
        const list = Array.isArray(data) ? data : data.campaigns ?? data.value
        if (!Array.isArray(list)) throw new Error('Resposta inesperada da API.')
        if (controller.signal.aborted) return
        const activeCampaigns: Campaign[] = list.filter((item: Campaign) => item.status === 'ACTIVE')
        setCampaigns(activeCampaigns)
        setCampaign((previous) => activeCampaigns.some((item) => item.id === previous) ? previous : '')
      } catch (error) {
        if (!controller.signal.aborted) {
          setCampaignError(error instanceof Error ? error.message : 'Falha ao carregar campanhas.')
        }
      } finally {
        if (!controller.signal.aborted) setLoadingCampaigns(false)
      }
    }

    void loadCampaigns()
    return () => controller.abort()
  }, [activeTab, refresh])
  const [amount, setAmount] = useState('')
  const [message, setMessage] = useState('')

  const [donations, setDonations] = useState<Donation[]>([])
  const [loadingDonations, setLoadingDonations] = useState(true)
  const [donationError, setDonationError] = useState('')
  const [historyRefresh, setHistoryRefresh] = useState(0)
  const [submitting, setSubmitting] = useState(false)
  const [success, setSuccess] = useState(false)

  useEffect(() => {
    let active = true
    async function loadDonations() {
      setLoadingDonations(true)
      setDonationError('')
      try {
        const data = await getMyDonations()
        if (!Array.isArray(data)) throw new Error('Resposta inesperada da API.')
        if (active) setDonations(data)
      } catch (error) {
        if (active) setDonationError(error instanceof Error ? error.message : 'Falha ao consultar doações.')
      } finally {
        if (active) setLoadingDonations(false)
      }
    }
    void loadDonations()
    return () => { active = false }
  }, [historyRefresh])

  const menu = [
    { id: 'overview', label: 'Visão geral', icon: LayoutDashboard },
    { id: 'donate', label: 'Nova doação', icon: HeartHandshake },
    { id: 'history', label: 'Minhas doações', icon: History },
    { id: 'profile', label: 'Meu perfil', icon: UserRound },
    { id: 'security', label: 'Segurança', icon: ShieldCheck },
  ]

  const completed = donations.filter(
    (donation) => donation.status === 'COMPLETED'
  )

  const total = completed.reduce(
    (sum, donation) => sum + Math.round(Number(donation.amount) * 100),
    0
  )

  const refreshing = loadingCampaigns || loadingDonations || loadingProfile

  function refreshData() {
    if (refreshing || submitting || savingProfile || editingProfile) return
    setLoadingCampaigns(true)
    setLoadingDonations(true)
    setRefresh((previous) => previous + 1)
    setHistoryRefresh((previous) => previous + 1)
  }

  function formatCurrency(value: number) {
    return value.toLocaleString('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    })
  }

  async function handleDonation(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (submitting) return
    setSuccess(false)
    setMessage('')
    const selectedCampaign = campaigns.find((item) => item.id === campaign)
    if (loadingCampaigns || campaignError || !selectedCampaign) {
      setMessage('Selecione uma campanha ativa.')
      return
    }
    const value = Number(amount)
    if (!Number.isFinite(value) || value < 1 || value > 9999999999.99 || !/^\d+(\.\d{1,2})?$/.test(String(value))) {
      setMessage('Informe um valor válido, com até duas casas decimais.')
      return
    }
    setSubmitting(true)
    try {
      const response = await createDonation({ campaignId: selectedCampaign.id, amount: value })
      setDonations((previous) => [response.donation, ...previous.filter((item) => item.id !== response.donation.id)])
      setAmount('')
      setSuccess(true)
      setMessage('Doação simulada realizada com sucesso!')
      setHistoryRefresh((previous) => previous + 1)
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Não foi possível registrar a doação.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#EAF4FC] md:flex">

      {/* Menu lateral */}
      <aside className="flex flex-col bg-[#003366] p-6 text-white md:min-h-screen md:w-64 md:shrink-0">

        {/* Identidade visual */}
        <div className="mb-10">
          <Link
            to="/"
            className="block rounded-xl bg-white p-4"
          >
            <img
              src={logo}
              alt="J&E Solidário"
              className="mx-auto h-28 w-full object-contain"
            />
          </Link>

          <p className="mt-4 text-center text-sm font-medium text-blue-200">
            Área do doador
          </p>
        </div>

        {/* Navegação */}
        <nav className="flex-1 space-y-2">
          {menu.map((item) => (
            <button
              key={item.id}
              type="button"
              aria-pressed={activeTab === item.id}
              disabled={savingProfile}
              onClick={() => {
                if (item.id === 'donate' && activeTab !== 'donate') setLoadingCampaigns(true)
                if (item.id !== 'profile' && activeTab === 'profile') cancelProfileEdit()
                setActiveTab(item.id)
                setMessage('')
              }}
              className={`flex w-full cursor-pointer items-center gap-3 rounded-lg px-4 py-3 text-left text-sm transition ${activeTab === item.id
                ? 'bg-[#0066CC] font-semibold text-white shadow-sm'
                : 'text-blue-100 hover:bg-[#004080]'
                }`}
            >
              <item.icon size={20} strokeWidth={1.8} className="shrink-0" aria-hidden="true" />
              {item.label}
            </button>
          ))}
        </nav>

        {/* Logout */}
        <Link
          to="/login"
          className="mt-8 flex items-center justify-center gap-3 rounded-lg border border-blue-400 px-4 py-3 text-center text-sm font-medium transition hover:border-red-500 hover:bg-red-600"
          onClick={logoutUser}
        >
          <LogOut size={20} strokeWidth={1.8} aria-hidden="true" />
          Sair
        </Link>

        <p className="mt-6 text-center text-xs text-blue-200">
          J&E Solidário
        </p>

      </aside>

      {/* Conteúdo principal */}
      <div className="min-w-0 flex-1">

        {/* Cabeçalho */}
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-blue-100 bg-white px-6 py-5 shadow-sm">

          <div>
            <h2 className="font-semibold text-[#003366]">
              Painel do doador
            </h2>

            <p className="mt-1 hidden text-xs text-slate-500 sm:block">
              Solidariedade com segurança e transparência.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={refreshData}
              disabled={refreshing || submitting || savingProfile || editingProfile}
              aria-busy={refreshing}
              className="flex cursor-pointer items-center gap-2 rounded-lg border border-blue-200 bg-white px-4 py-2 text-sm font-semibold text-[#0066CC] shadow-sm transition hover:bg-blue-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <RefreshCw size={16} className={refreshing ? 'animate-spin' : ''} aria-hidden="true" />
              {refreshing ? 'Atualizando...' : 'Atualizar dados'}
            </button>
            <div className="hidden text-right sm:block">
              <p className="text-sm font-semibold text-[#003366]">
                {displayName}
              </p>

              <p className="text-xs text-slate-500">
                Doador
              </p>
            </div>

            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-blue-100 font-bold text-[#0066CC]">
              {initial}
            </div>
          </div>

        </header>

        <main className="mx-auto max-w-7xl p-6 lg:p-10">
          {campaignError && activeTab !== 'donate' && (
            <p role="alert" className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{campaignError}</p>
          )}
          {donationError && activeTab !== 'overview' && activeTab !== 'history' && (
            <p role="alert" className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{donationError}</p>
          )}


          {/* Visão geral */}
          {activeTab === 'overview' && (
            <div className="space-y-8">

              <div>
                <h2 className="text-3xl font-bold text-[#003366]">
                  Olá, {user?.name.trim().split(/\s+/)[0] || 'doador'}!
                </h2>

                <p className="mt-2 text-slate-500">
                  Acompanhe suas contribuições e transforme vidas.
                </p>
              </div>

              {/* Indicadores */}
              <div className="grid gap-5 sm:grid-cols-3">

                <div className="rounded-xl border border-blue-100 bg-white p-6 shadow-sm">
                  <p className="text-sm text-slate-500">
                    Total doado
                  </p>

                  <p className="mt-3 text-3xl font-bold text-[#0066CC]">
                    {loadingDonations || donationError ? '—' : formatCurrency(total / 100)}
                  </p>

                  <p className="mt-2 text-xs text-slate-400">
                    Contribuições concluídas
                  </p>
                </div>

                <div className="rounded-xl border border-blue-100 bg-white p-6 shadow-sm">
                  <p className="text-sm text-slate-500">
                    Total de doações
                  </p>

                  <p className="mt-3 text-3xl font-bold text-[#003366]">
                    {loadingDonations || donationError ? '—' : donations.length}
                  </p>

                  <p className="mt-2 text-xs text-slate-400">
                    Doações registradas
                  </p>
                </div>

                <div className="rounded-xl border border-blue-100 bg-white p-6 shadow-sm">
                  <p className="text-sm text-slate-500">
                    Doações concluídas
                  </p>

                  <p className="mt-3 text-3xl font-bold text-emerald-600">
                    {loadingDonations || donationError ? '—' : completed.length}
                  </p>

                  <p className="mt-2 text-xs text-slate-400">
                    Contribuições finalizadas
                  </p>
                </div>

              </div>

              {/* Banner */}
              <section className="rounded-2xl bg-linear-to-r from-[#003366] to-[#0066CC] p-8 text-white shadow-md">

                <span className="inline-block rounded-full bg-white/15 px-4 py-1 text-xs font-medium">
                  Doar. Compartilhar. Transformar.
                </span>

                <h2 className="mt-4 text-2xl font-bold">
                  Faça a diferença hoje!
                </h2>

                <p className="mt-2 text-blue-100">
                  Sua contribuição pode transformar vidas.
                </p>

                <button
                  type="button"
                  onClick={() => { setLoadingCampaigns(true); setMessage(''); setActiveTab('donate') }}
                  className="mt-6 cursor-pointer rounded-lg bg-white px-6 py-3 font-semibold text-[#0066CC] transition hover:bg-blue-50"
                >
                  Realizar doação
                </button>

              </section>

            </div>
          )}

          {/* Formulário de doação */}
          {activeTab === 'donate' && (
            <section className="max-w-2xl rounded-2xl border border-blue-100 bg-white p-8 shadow-sm">

              <h2 className="text-2xl font-bold text-[#003366]">
                Nova doação
              </h2>

              <p className="mb-8 mt-2 text-slate-500">
                Escolha uma campanha e informe o valor.
              </p>

              <form
                onSubmit={handleDonation}
                className="space-y-6"
              >

                <div>
                  <label
                    htmlFor="campaign"
                    className="mb-2 block font-medium text-slate-700"
                  >
                    Campanha
                  </label>

                  <select
                    id="campaign"
                    required
                    disabled={submitting || loadingCampaigns || !!campaignError || campaigns.length === 0}
                    value={campaign}
                    onChange={(event) =>
                      setCampaign(event.target.value)
                    }
                    className="w-full rounded-lg border border-slate-300 bg-white p-3 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  >
                    <option value="">{loadingCampaigns ? 'Carregando campanhas...' : 'Selecione uma campanha'}</option>
                    {campaigns.map((item) => (
                      <option key={item.id} value={item.id}>{item.name}</option>
                    ))}
                  </select>
                  {campaignError && <p role="alert" className="mt-2 text-sm text-red-700">{campaignError}</p>}
                  {!loadingCampaigns && !campaignError && campaigns.length === 0 && (
                    <p className="mt-2 text-sm text-slate-500">Nenhuma campanha ativa disponível.</p>
                  )}

                </div>

                <div>
                  <label
                    htmlFor="amount"
                    className="mb-2 block font-medium text-slate-700"
                  >
                    Valor da doação (R$)
                  </label>

                  <input
                    id="amount"
                    disabled={submitting}
                    max="9999999999.99"
                    type="number"
                    min="1"
                    step="0.01"
                    required
                    value={amount}
                    onChange={(event) =>
                      setAmount(event.target.value)
                    }
                    placeholder="0,00"
                    className="w-full rounded-lg border border-slate-300 p-3 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </div>

                <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
                  <strong>Ambiente demonstrativo</strong>

                  <p className="mt-1">
                    Esta doação é simulada. Nenhum valor real será
                    cobrado.
                  </p>
                </div>

                <button
                  type="submit"
                  disabled={submitting || loadingCampaigns || !!campaignError || !campaigns.some((item) => item.id === campaign)}
                  className="w-full cursor-pointer rounded-lg bg-[#0066CC] py-3 font-semibold text-white shadow-sm transition hover:bg-[#0052A3] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {submitting ? 'Registrando doação...' : 'Confirmar doação simulada'}
                </button>

                {message && (
                  <p
                    role="status"
                    className={`rounded-lg border p-4 text-sm ${success
                      ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                      : 'border-red-200 bg-red-50 text-red-700'
                      }`}
                  >
                    {message}
                  </p>
                )}

              </form>

            </section>
          )}

          {/* Histórico de doações */}
          {(activeTab === 'overview' ||
            activeTab === 'history') && (
              <section className="mt-8 rounded-xl border border-blue-100 bg-white p-6 shadow-sm">

                <h2 className="mb-6 text-xl font-bold text-[#003366]">
                  {activeTab === 'overview'
                    ? 'Doações recentes'
                    : 'Minhas doações'}
                </h2>

                {loadingDonations && <p role="status" className="mb-4 text-sm text-slate-500">Carregando doações...</p>}
                {donationError && <p role="alert" className="mb-4 text-sm text-red-700">{donationError}</p>}
                {!loadingDonations && !donationError && donations.length === 0 && <p className="mb-4 text-sm text-slate-500">Nenhuma doação registrada.</p>}
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">

                    <thead className="border-b border-blue-100 bg-blue-50 text-[#003366]">
                      <tr>
                        <th className="p-3">Campanha</th>
                        <th className="p-3">Data</th>
                        <th className="p-3">Valor</th>
                        <th className="p-3">Status</th>
                      </tr>
                    </thead>

                    <tbody>
                      {(!loadingDonations && !donationError ? (activeTab === 'overview'
                        ? donations.slice(0, 5)
                        : donations) : []
                      ).map((donation) => (
                        <tr
                          key={donation.id}
                          className="border-b border-slate-100 transition hover:bg-blue-50/50"
                        >
                          <td className="p-3 font-medium text-slate-800">
                            {donation.campaign.name}
                          </td>

                          <td className="p-3 text-slate-500">
                            {new Date(donation.createdAt).toLocaleDateString('pt-BR')}
                          </td>

                          <td className="p-3 font-semibold text-[#003366]">
                            {formatCurrency(Number(donation.amount))}
                          </td>

                          <td className="p-3">
                            <span
                              className={`inline-block rounded-full px-3 py-1 text-xs font-medium ${donation.status === 'COMPLETED'
                                ? 'bg-emerald-100 text-emerald-700'
                                : donation.status === 'CANCELLED' ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-700'
                                }`}
                            >
                              {donation.status === 'COMPLETED' ? 'Concluída' : donation.status === 'CANCELLED' ? 'Cancelada' : 'Pendente'}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>

                  </table>
                </div>

              </section>
            )}

          {/* Perfil */}
          {activeTab === 'profile' && (
            <section className="rounded-xl border border-blue-100 bg-white p-8 shadow-sm">

              <h2 className="text-2xl font-bold text-[#003366]">
                Meu perfil
              </h2>

              <p className="mt-2 text-sm text-slate-500">
                Informações da sua conta.
              </p>

              {loadingProfile && <p role="status" className="mt-6 text-sm text-slate-500">Carregando perfil...</p>}
              {profileError && <p role="alert" className="mt-6 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">{profileError}</p>}
              {!loadingProfile && !profileError && user && (
                <>
                  <div className="mt-6 flex items-center gap-4">
                    <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-blue-100 text-2xl font-bold text-[#0066CC]">
                      {initial}
                    </div>
                    <div className="min-w-0 break-words">
                      <p className="font-semibold text-[#003366]">{user.name}</p>
                      <p className="text-sm text-slate-500">J&E Solidário</p>
                    </div>
                  </div>
                  <div className="mt-6 space-y-4 break-words rounded-xl bg-blue-50 p-5 text-slate-600">
                    <p><strong>Nome:</strong> {user.name}</p>
                    <p><strong>E-mail:</strong> {user.email}</p>
                    <p><strong>Perfil:</strong> Doador</p>
                  </div>
                  {!editingProfile && (
                    <button type="button" onClick={startProfileEdit}
                      className="mt-6 rounded-lg bg-[#0066CC] px-6 py-3 font-semibold text-white transition hover:bg-[#0052A3]">
                      Editar perfil
                    </button>
                  )}
                  {editingProfile && (
                    <form onSubmit={handleProfileUpdate} className="mt-6 max-w-xl space-y-5">
                      <h3 className="text-lg font-semibold text-[#003366]">Editar dados cadastrais</h3>
                      <div>
                        <label htmlFor="profileName" className="mb-2 block font-medium text-slate-700">Nome completo</label>
                        <input id="profileName" autoComplete="name" required minLength={3} maxLength={100}
                          value={profileName} disabled={savingProfile} onChange={(event) => setProfileName(event.target.value)}
                          className="w-full rounded-lg border border-slate-300 p-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100" />
                      </div>
                      <div>
                        <label htmlFor="profileEmail" className="mb-2 block font-medium text-slate-700">E-mail</label>
                        <input id="profileEmail" type="email" autoComplete="email" required maxLength={254}
                          value={profileEmail} disabled={savingProfile} onChange={(event) => setProfileEmail(event.target.value)}
                          className="w-full rounded-lg border border-slate-300 p-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100" />
                        <p className="mt-2 text-xs text-slate-500">Se alterar o e-mail, utilize o novo endereço no próximo login.</p>
                      </div>
                      <div>
                        <label htmlFor="currentPassword" className="mb-2 block font-medium text-slate-700">Senha atual</label>
                        <input id="currentPassword" type="password" autoComplete="current-password" required maxLength={72}
                          value={currentPassword} disabled={savingProfile} onChange={(event) => setCurrentPassword(event.target.value)}
                          className="w-full rounded-lg border border-slate-300 p-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100" />
                      </div>
                      <p className="rounded-lg border border-blue-100 bg-blue-50 p-4 text-sm text-slate-600">Por segurança, confirme sua senha atual. Cinco tentativas incorretas podem bloquear a edição por 15 minutos.</p>
                      <div className="flex flex-wrap gap-3">
                        <button type="submit" disabled={savingProfile} className="rounded-lg bg-[#0066CC] px-6 py-3 font-semibold text-white hover:bg-[#0052A3] disabled:opacity-50">
                          {savingProfile ? 'Salvando...' : 'Salvar alterações'}
                        </button>
                        <button type="button" disabled={savingProfile} onClick={cancelProfileEdit} className="rounded-lg border border-slate-300 px-6 py-3 font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50">Cancelar</button>
                      </div>
                    </form>
                  )}
                  {profileFeedback && (
                    <p role={profileSaved ? 'status' : 'alert'} className={`mt-4 rounded-lg border p-4 text-sm ${profileSaved ? 'border-emerald-200 bg-emerald-50 text-emerald-700' : 'border-red-200 bg-red-50 text-red-700'}`}>
                      {profileFeedback}
                    </p>
                  )}
                </>
              )}

            </section>
          )}

          {/* Segurança */}
          {activeTab === 'security' && (
            <section className="rounded-xl border border-blue-100 bg-white p-8 shadow-sm">

              <h2 className="text-2xl font-bold text-[#003366]">
                Segurança da conta
              </h2>

              <p className="mt-2 text-slate-500">
                Proteção e privacidade das suas informações.
              </p>

              <div className="mt-6 space-y-4">

                <div className="rounded-xl border border-blue-100 bg-blue-50 p-5">
                  <h3 className="font-semibold text-[#003366]">
                    Autenticação
                  </h3>

                  <p className="mt-2 text-sm text-slate-600">
                    O acesso ao portal utiliza autenticação por
                    e-mail e senha.
                  </p>
                </div>

                <div className="rounded-xl border border-blue-100 bg-blue-50 p-5">
                  <h3 className="font-semibold text-[#003366]">
                    Controle de acesso
                  </h3>

                  <p className="mt-2 text-sm text-slate-600">
                    Cada usuário possui permissões de acordo
                    com seu perfil de acesso.
                  </p>
                </div>

                <div className="rounded-xl border border-blue-100 bg-blue-50 p-5">
                  <h3 className="font-semibold text-[#003366]">
                    Proteção de senhas
                  </h3>

                  <p className="mt-2 text-sm text-slate-600">
                    As senhas são armazenadas no servidor
                    utilizando hash criptográfico.
                  </p>
                </div>

                <div className="rounded-xl border border-blue-100 bg-blue-50 p-5">
                  <h3 className="font-semibold text-[#003366]">
                    Encerramento de sessão
                  </h3>

                  <p className="mt-2 text-sm text-slate-600">
                    Utilize a opção Sair para encerrar sua sessão
                    neste navegador.
                  </p>
                </div>

              </div>

            </section>
          )}

          {/* Rodapé */}
          <footer className="mt-10 border-t border-blue-100 pt-6 text-center">

            <p className="text-sm font-semibold text-[#003366]">
              J&E Solidário
            </p>

            <p className="mt-1 text-xs text-slate-500">
              Tecnologia que protege. Solidariedade que transforma.
            </p>

            <p className="mt-2 text-xs text-slate-400">
              Projeto acadêmico — Doações simuladas.
            </p>

          </footer>

        </main>
      </div>
    </div>
  )
}

export default DonorDashboard

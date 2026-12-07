import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { logoutUser } from '../services/auth'
import { LayoutDashboard, HandHeart, ClipboardList, PackageCheck, UserRound, ShieldCheck, LogOut, RefreshCw } from 'lucide-react'
import logo from '../assets/logo-je-solidario.png'

import { createHelpRequest, getMyHelpRequests, getAuthenticatedUser, updateProfile } from '../services/api'
import type { HelpRequest, HelpRequestCategory, User } from '../services/api'

const statusLabels = {
  PENDING: 'Em análise',
  APPROVED: 'Aprovada',
  REJECTED: 'Rejeitada',
  DELIVERED: 'Entregue',
}

function formatDate(value: string) {
  return new Date(value).toLocaleDateString('pt-BR')
}

function BeneficiaryDashboard() {
  const [activeTab, setActiveTab] = useState('overview')
  const [category, setCategory] = useState<HelpRequestCategory>('Cesta básica')
  const [description, setDescription] = useState('')
  const [message, setMessage] = useState('')

  const [requests, setRequests] = useState<HelpRequest[]>([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [formError, setFormError] = useState(false)
  const submitLock = useRef(false)
  const [refresh, setRefresh] = useState(0)

  const [profileRefresh, setProfileRefresh] = useState(0)
  const profileSubmitLock = useRef(false)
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
    if (profileSubmitLock.current || savingProfile || !user || loadingProfile) return
    setProfileFeedback('')
    setProfileSaved(false)
    if (profileName.trim().length < 3 || !currentPassword || new TextEncoder().encode(currentPassword).length > 72) {
      setProfileFeedback('Confira o nome e a senha atual.')
      return
    }
    profileSubmitLock.current = true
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
      profileSubmitLock.current = false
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
        if (!response.user || response.user.role !== 'BENEFICIARY') {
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
  }, [profileRefresh])

  const displayName = user?.name || (loadingProfile ? 'Carregando...' : 'Perfil indisponível')
  const initial = user?.name.trim().charAt(0).toLocaleUpperCase('pt-BR') || 'B'

  useEffect(() => {
    let cancelled = false
    getMyHelpRequests()
      .then((data) => {
        if (!cancelled) setRequests(data)
      })
      .catch((error: unknown) => {
        if (!cancelled) setLoadError(error instanceof Error ? error.message : 'Erro ao consultar solicitações.')
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => { cancelled = true }
  }, [refresh])

  function refreshRequests() {
    setLoading(true)
    setLoadError('')
    setRefresh((value) => value + 1)
  }

  const refreshing = loading || loadingProfile

  function refreshData() {
    if (refreshing || submitting || savingProfile || editingProfile) return
    refreshRequests()
    setProfileRefresh((value) => value + 1)
  }

  const menu = [
    { id: 'overview', label: 'Visão geral', icon: LayoutDashboard },
    { id: 'request', label: 'Solicitar ajuda', icon: HandHeart },
    { id: 'history', label: 'Minhas solicitações', icon: ClipboardList },
    { id: 'received', label: 'Ajuda recebida', icon: PackageCheck },
    { id: 'profile', label: 'Meu perfil', icon: UserRound },
    { id: 'security', label: 'Segurança', icon: ShieldCheck },
  ]

  const pending = requests.filter(
    (request) => request.status === 'PENDING'
  )

  const approved = requests.filter(
    (request) => request.status === 'APPROVED'
  )

  const received = requests.filter(
    (request) => request.status === 'DELIVERED'
  )

  const statusClasses = {
    PENDING: 'bg-amber-100 text-amber-700',
    APPROVED: 'bg-emerald-100 text-emerald-700',
    REJECTED: 'bg-red-100 text-red-700',
    DELIVERED: 'bg-blue-100 text-blue-700',
  }

  async function handleRequest(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (submitLock.current || loading) return
    setMessage('')
    setFormError(false)
    const text = description.trim()
    if (text.length < 10 || text.length > 500) {
      setFormError(true)
      setMessage('Descreva sua necessidade com 10 a 500 caracteres.')
      return
    }
    submitLock.current = true
    setSubmitting(true)
    try {
      const response = await createHelpRequest({ category, description: text })
      setRequests((previous) => [response.helpRequest, ...previous.filter((item) => item.id !== response.helpRequest.id)])
      setDescription('')
      setMessage(response.message)
      refreshRequests()
    } catch (error: unknown) {
      setFormError(true)
      setMessage(error instanceof Error ? error.message : 'Erro ao registrar solicitação.')
    } finally {
      submitLock.current = false
      setSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#E8F4FC] md:flex">

      {/* Menu lateral */}
      <aside className="flex flex-col bg-[#003366] p-6 text-white md:min-h-screen md:w-64 md:shrink-0">

        <div className="mb-10">
          <Link to="/" className="block rounded-xl bg-white p-4">
            <img
              src={logo}
              alt="J&E Solidário"
              className="mx-auto h-28 w-full object-contain"
            />
          </Link>

          <p className="mt-4 text-center text-sm font-medium text-blue-200">
            Área do beneficiário
          </p>
        </div>

        <nav className="flex-1 space-y-2">
          {menu.map((item) => (
            <button
              key={item.id}
              type="button"
              disabled={savingProfile}
              aria-pressed={activeTab === item.id}
              onClick={() => {
                if (item.id !== 'profile' && activeTab === 'profile') cancelProfileEdit()
                setActiveTab(item.id)
                setMessage('')
              }}
              className={`flex w-full items-center gap-3 rounded-lg px-4 py-3 text-left text-sm transition ${activeTab === item.id
                ? 'bg-[#0066CC] font-semibold text-white'
                : 'text-blue-100 hover:bg-white/10'
                }`}
            >
              <item.icon size={20} className="shrink-0" aria-hidden="true" />
              {item.label}
            </button>
          ))}
        </nav>

        <Link
          to="/login"
          className="mt-8 flex items-center justify-center gap-3 rounded-lg border border-blue-400/40 px-4 py-3 text-sm transition hover:bg-white/10"
          onClick={logoutUser}
        >
          <LogOut size={20} aria-hidden="true" />
          Sair
        </Link>

      </aside>

      {/* Conteúdo principal */}
      <div className="min-w-0 flex-1">

        {/* Cabeçalho */}
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-white px-6 py-5">

          <h2 className="font-semibold text-slate-800">
            Painel do beneficiário
          </h2>

          <div className="flex items-center gap-3">

            <button
              type="button"
              onClick={refreshData}
              disabled={refreshing || submitting || savingProfile || editingProfile}
              aria-busy={refreshing}
              className="inline-flex items-center gap-2 rounded-lg border border-blue-200 bg-white px-4 py-2 text-sm font-semibold text-[#0066CC] transition hover:bg-blue-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <RefreshCw size={16} className={refreshing ? 'motion-safe:animate-spin' : ''} aria-hidden="true" />
              {refreshing ? 'Atualizando...' : 'Atualizar dados'}
            </button>

            <div className="hidden text-right sm:block">
              <p className="text-sm font-semibold text-slate-800">
                {displayName}
              </p>

              <p className="text-xs text-slate-500">
                Beneficiário
              </p>
            </div>

            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 font-bold text-[#0066CC]">
              {initial}
            </div>

          </div>

        </header>

        <main className="mx-auto max-w-7xl p-6 lg:p-10">

          {(loading || loadError) && (
            <div className="mb-5 space-y-3">
              {loading && <p role="status" className="text-sm text-slate-600">Consultando solicitações...</p>}
              {loadError && <p role="alert" className="rounded-lg bg-red-50 p-4 text-red-700">{loadError} Os dados exibidos podem estar desatualizados.</p>}
            </div>
          )}

          {/* Visão geral */}
          {activeTab === 'overview' && (
            <div className="space-y-8">

              <div>
                <h2 className="text-3xl font-bold text-[#003366]">
                  Olá, {user?.name.trim().split(/\s+/)[0] || 'beneficiário'}!
                </h2>

                <p className="mt-2 text-slate-500">
                  Encontre apoio e acompanhe suas solicitações.
                </p>
              </div>

              {/* Indicadores */}
              <div className="grid gap-5 sm:grid-cols-3">

                <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
                  <p className="text-sm text-slate-500">
                    Total de solicitações
                  </p>

                  <p className="mt-3 text-3xl font-bold text-[#003366]">
                    {loading || loadError ? '—' : requests.length}
                  </p>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
                  <p className="text-sm text-slate-500">
                    Em análise
                  </p>

                  <p className="mt-3 text-3xl font-bold text-amber-600">
                    {loading || loadError ? '—' : pending.length}
                  </p>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
                  <p className="text-sm text-slate-500">
                    Solicitações aprovadas
                  </p>

                  <p className="mt-3 text-3xl font-bold text-emerald-600">
                    {loading || loadError ? '—' : approved.length}
                  </p>
                </div>

              </div>

              {/* Banner */}
              <section className="rounded-2xl bg-linear-to-r from-[#003366] to-[#0066CC] p-8 text-white shadow-md">

                <h2 className="text-2xl font-bold">
                  Precisa de apoio?
                </h2>

                <p className="mt-2 text-blue-100">
                  Envie uma solicitação de ajuda pelo nosso portal.
                </p>

                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('request')
                    setMessage('')
                  }}
                  className="mt-6 rounded-lg bg-white px-6 py-3 font-semibold text-[#0066CC] transition hover:bg-blue-50"
                >
                  Solicitar ajuda
                </button>

              </section>

            </div>
          )}

          {/* Formulário de solicitação */}
          {activeTab === 'request' && (
            <section className="max-w-2xl rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">

              <h2 className="text-2xl font-bold text-[#003366]">
                Nova solicitação
              </h2>

              <p className="mb-8 mt-2 text-slate-500">
                Selecione o tipo de ajuda que você precisa.
              </p>

              <form onSubmit={handleRequest} className="space-y-6">

                <div>
                  <label
                    htmlFor="category"
                    className="mb-2 block font-medium text-slate-700"
                  >
                    Tipo de ajuda
                  </label>

                  <select
                    id="category"
                    value={category}
                    disabled={submitting}
                    onChange={(event) =>
                      setCategory(event.target.value as HelpRequestCategory)
                    }
                    className="w-full rounded-lg border border-slate-300 bg-white p-3 outline-none focus:border-[#0066CC] focus:ring-2 focus:ring-blue-100"
                  >
                    <option>Cesta básica</option>
                    <option>Material escolar</option>
                    <option>Itens de higiene</option>
                    <option>Roupas e agasalhos</option>
                    <option>Outros</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="description"
                    className="mb-2 block font-medium text-slate-700"
                  >
                    Descrição da necessidade
                  </label>

                  <textarea
                    id="description"
                    rows={5}
                    required
                    minLength={10}
                    maxLength={500}
                    value={description}
                    disabled={submitting}
                    onChange={(event) =>
                      setDescription(event.target.value)
                    }
                    placeholder="Descreva brevemente o tipo de ajuda necessária..."
                    className="w-full resize-y rounded-lg border border-slate-300 p-3 outline-none focus:border-[#0066CC] focus:ring-2 focus:ring-blue-100"
                  />

                  <p className="mt-1 text-right text-xs text-slate-500">
                    {description.length}/500 caracteres
                  </p>
                </div>

                <div className="rounded-lg bg-amber-50 p-4 text-sm text-amber-800">
                  Esta solicitação será registrada no banco para fins acadêmicos. Não informe
                  dados pessoais reais ou informações sensíveis.
                </div>

                <button
                  type="submit"
                  disabled={submitting || loading}
                  className="w-full rounded-lg bg-[#0066CC] py-3 font-semibold text-white transition hover:bg-[#0055AA] disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {submitting ? 'Enviando...' : 'Enviar solicitação'}
                </button>

                {message && (
                  <p
                    role="status"
                    className={`rounded-lg p-4 text-sm ${formError ? 'bg-red-50 text-red-700' : 'bg-emerald-50 text-emerald-700'}`}
                  >
                    {message}
                  </p>
                )}

              </form>

            </section>
          )}

          {/* Histórico de solicitações */}
          {(activeTab === 'overview' ||
            activeTab === 'history') && (
              <section className="mt-8 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">

                <h2 className="mb-6 text-xl font-bold text-[#003366]">
                  {activeTab === 'overview'
                    ? 'Solicitações recentes'
                    : 'Minhas solicitações'}
                </h2>

                <div className="overflow-x-auto">

                  <table className="w-full text-left text-sm">

                    <thead className="border-b border-slate-200 text-slate-500">
                      <tr>
                        <th className="p-3">Tipo de ajuda</th>
                        <th className="p-3">Descrição</th>
                        <th className="p-3">Data</th>
                        <th className="p-3">Status</th>
                      </tr>
                    </thead>

                    <tbody>
                      {!loading && !loadError && requests.length === 0 && (
                        <tr><td colSpan={4} className="p-6 text-center text-slate-500">Nenhuma solicitação cadastrada.</td></tr>
                      )}
                      {(activeTab === 'overview'
                        ? requests.slice(0, 5)
                        : requests
                      ).map((request) => (
                        <tr
                          key={request.id}
                          className="border-b border-slate-100"
                        >
                          <td className="p-3 font-medium text-slate-800">
                            {request.category}
                          </td>

                          <td className="max-w-xs break-words p-3 text-slate-600">
                            {request.description}
                          </td>

                          <td className="whitespace-nowrap p-3 text-slate-500">
                            {formatDate(request.createdAt)}
                          </td>

                          <td className="p-3">
                            <span
                              className={`inline-block whitespace-nowrap rounded-full px-3 py-1 text-xs font-medium ${statusClasses[request.status]
                                }`}
                            >
                              {statusLabels[request.status]}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>

                  </table>

                </div>

              </section>
            )}

          {/* Ajuda recebida */}
          {activeTab === 'received' && (
            <section className="rounded-xl border border-slate-200 bg-white p-8">

              <h2 className="text-2xl font-bold text-[#003366]">
                Ajuda recebida
              </h2>

              <p className="mt-2 text-slate-500">
                Consulte os benefícios que já foram entregues.
              </p>

              {loading || loadError ? (
                <p className="mt-6 text-slate-500">Aguardando consulta válida das ajudas recebidas.</p>
              ) : received.length === 0 ? (
                <div className="mt-8 rounded-xl border-2 border-dashed border-slate-200 p-10 text-center">

                  <p className="font-semibold text-slate-700">
                    Nenhuma ajuda recebida
                  </p>

                  <p className="mt-2 text-sm text-slate-500">
                    Os benefícios entregues aparecerão aqui.
                  </p>

                </div>
              ) : (
                <div className="mt-6 space-y-4">
                  {received.map((request) => (
                    <div
                      key={request.id}
                      className="rounded-lg border border-slate-200 p-4"
                    >
                      <p className="font-semibold text-slate-800">
                        {request.category}
                      </p>

                      <p className="mt-1 text-sm text-slate-500">
                        Solicitação: {formatDate(request.createdAt)}
                      </p>

                      <span className="mt-3 inline-block rounded-full bg-blue-100 px-3 py-1 text-xs text-blue-700">
                        Entregue
                      </span>
                    </div>
                  ))}
                </div>
              )}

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
                    <p><strong>Perfil:</strong> Beneficiário</p>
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
            <section className="rounded-xl border border-slate-200 bg-white p-8">

              <h2 className="text-2xl font-bold text-[#003366]">
                Segurança da conta
              </h2>

              <p className="mt-4 text-slate-600">
                O acesso às solicitações é protegido por autenticação e permissões de perfil. A alteração de senha pelo painel ainda não está disponível.
              </p>

            </section>
          )}

          <footer className="mt-10 text-center text-xs text-slate-400">
            J&E Solidário — Projeto acadêmico. Solicitações persistidas no banco de dados.
          </footer>

        </main>

      </div>
    </div>
  )
}

export default BeneficiaryDashboard

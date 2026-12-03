import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { logoutUser } from '../services/auth'
import { LayoutDashboard, Users, HandCoins, ClipboardList, Megaphone, ChartNoAxesCombined, ShieldCheck, LogOut } from 'lucide-react'
import logo from '../assets/logo-je-solidario.png'

type User = {
  id: number
  name: string
  email: string
  role: 'Doador' | 'Beneficiário'
  status: 'Ativo' | 'Bloqueado'
}

type Donation = {
  id: number
  donor: string
  campaign: string
  amount: number
  status: 'Concluída' | 'Pendente'
}

type HelpRequest = {
  id: number
  beneficiary: string
  category: string
  status: 'Em análise' | 'Aprovada' | 'Recusada' | 'Entregue'
}

type Campaign = {
  id: number
  name: string
  goal: number
  status: 'Ativa' | 'Inativa'
}

function AdminDashboard() {
  const [activeTab, setActiveTab] = useState('overview')
  const [campaignName, setCampaignName] = useState('')
  const [campaignGoal, setCampaignGoal] = useState('')
  const [editingCampaign, setEditingCampaign] = useState<number | null>(null)
  const [message, setMessage] = useState('')

  const [users, setUsers] = useState<User[]>([
    {
      id: 1,
      name: 'Doador 01',
      email: 'doador01@example.com',
      role: 'Doador',
      status: 'Ativo',
    },
    {
      id: 2,
      name: 'Beneficiário 01',
      email: 'beneficiario01@example.com',
      role: 'Beneficiário',
      status: 'Ativo',
    },
    {
      id: 3,
      name: 'Doador 02',
      email: 'doador02@example.com',
      role: 'Doador',
      status: 'Ativo',
    },
    {
      id: 4,
      name: 'Beneficiário 02',
      email: 'beneficiario02@example.com',
      role: 'Beneficiário',
      status: 'Bloqueado',
    },
  ])

  const [donations] = useState<Donation[]>([
    {
      id: 1,
      donor: 'Doador 01',
      campaign: 'Campanha de alimentos',
      amount: 1000,
      status: 'Concluída',
    },
    {
      id: 2,
      donor: 'Doador 02',
      campaign: 'Apoio às famílias',
      amount: 750,
      status: 'Concluída',
    },
    {
      id: 3,
      donor: 'Doador 01',
      campaign: 'Apoio à educação',
      amount: 450,
      status: 'Concluída',
    },
    {
      id: 4,
      donor: 'Doador 02',
      campaign: 'Campanha de higiene',
      amount: 250,
      status: 'Concluída',
    },
  ])

  const [requests, setRequests] = useState<HelpRequest[]>([
    {
      id: 1,
      beneficiary: 'Beneficiário 01',
      category: 'Cesta básica',
      status: 'Em análise',
    },
    {
      id: 2,
      beneficiary: 'Beneficiário 02',
      category: 'Material escolar',
      status: 'Em análise',
    },
    {
      id: 3,
      beneficiary: 'Beneficiário 01',
      category: 'Itens de higiene',
      status: 'Aprovada',
    },
  ])

  const [campaigns, setCampaigns] = useState<Campaign[]>([
    {
      id: 1,
      name: 'Campanha de alimentos',
      goal: 5000,
      status: 'Ativa',
    },
    {
      id: 2,
      name: 'Apoio às famílias',
      goal: 3000,
      status: 'Ativa',
    },
    {
      id: 3,
      name: 'Apoio à educação',
      goal: 2000,
      status: 'Ativa',
    },
    {
      id: 4,
      name: 'Campanha de higiene',
      goal: 1500,
      status: 'Ativa',
    },
  ])

  const menu = [
    { id: 'overview', label: 'Visão geral', icon: LayoutDashboard },
    { id: 'users', label: 'Usuários', icon: Users },
    { id: 'donations', label: 'Doações', icon: HandCoins },
    { id: 'requests', label: 'Solicitações', icon: ClipboardList },
    { id: 'campaigns', label: 'Campanhas', icon: Megaphone },
    { id: 'reports', label: 'Relatórios', icon: ChartNoAxesCombined },
    { id: 'security', label: 'Segurança', icon: ShieldCheck },
  ]

  const completedDonations = donations.filter(
    (donation) => donation.status === 'Concluída'
  )

  const totalRaised = completedDonations.reduce(
    (sum, donation) => sum + donation.amount,
    0
  )

  const pendingRequests = requests.filter(
    (request) => request.status === 'Em análise'
  )

  const activeCampaigns = campaigns.filter(
    (campaign) => campaign.status === 'Ativa'
  )

  const activeUsers = users.filter(
    (user) => user.status === 'Ativo'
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

  function toggleUser(id: number) {
    setUsers((previous) =>
      previous.map((user) =>
        user.id === id
          ? {
            ...user,
            status:
              user.status === 'Ativo'
                ? 'Bloqueado'
                : 'Ativo',
          }
          : user
      )
    )
  }

  function updateRequest(
    id: number,
    status: HelpRequest['status']
  ) {
    setRequests((previous) =>
      previous.map((request) => {
        if (request.id !== id) return request

        const canUpdate =
          (request.status === 'Em análise' &&
            (status === 'Aprovada' || status === 'Recusada')) ||
          (request.status === 'Aprovada' &&
            status === 'Entregue')

        return canUpdate
          ? { ...request, status }
          : request
      })
    )
  }

  function toggleCampaign(id: number) {
    setCampaigns((previous) =>
      previous.map((campaign) =>
        campaign.id === id
          ? {
            ...campaign,
            status:
              campaign.status === 'Ativa'
                ? 'Inativa'
                : 'Ativa',
          }
          : campaign
      )
    )
  }

  function handleCampaign(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const goal = Number(campaignGoal)
    const name = campaignName.trim()

    if (!name || !Number.isFinite(goal) || goal <= 0) {
      setMessage('Preencha os dados corretamente.')
      return
    }

    if (editingCampaign !== null) {
      setCampaigns((previous) =>
        previous.map((campaign) =>
          campaign.id === editingCampaign
            ? { ...campaign, name, goal }
            : campaign
        )
      )

      setMessage('Campanha atualizada com sucesso!')
    } else {
      setCampaigns((previous) => [
        ...previous,
        {
          id: Date.now(),
          name,
          goal,
          status: 'Ativa',
        },
      ])

      setMessage('Campanha criada com sucesso!')
    }

    setCampaignName('')
    setCampaignGoal('')
    setEditingCampaign(null)
  }

  function editCampaign(campaign: Campaign) {
    setEditingCampaign(campaign.id)
    setCampaignName(campaign.name)
    setCampaignGoal(String(campaign.goal))
    setMessage('')
  }

  function statusClass(status: string) {
    if (
      ['Ativo', 'Ativa', 'Aprovada', 'Concluída'].includes(status)
    ) {
      return 'bg-emerald-100 text-emerald-700'
    }

    if (
      ['Bloqueado', 'Inativa', 'Recusada'].includes(status)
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
                setActiveTab(item.id)
                setMessage('')
              }}
              className={`flex w-full items-center gap-3 rounded-lg px-4 py-3 text-left text-sm transition ${activeTab === item.id
                  ? 'bg-[#0066cc] font-semibold text-white'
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

          <div className="flex items-center gap-3">

            <div className="hidden text-right sm:block">
              <p className="text-sm font-semibold text-slate-800">
                Administrador
              </p>

              <p className="text-xs text-slate-500">
                Conta demonstrativa
              </p>
            </div>

            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 font-bold text-blue-700">
              A
            </div>

          </div>

        </header>

        <main className="mx-auto max-w-7xl space-y-8 p-6 lg:p-10">

          {/* Visão geral */}
          {activeTab === 'overview' && (
            <>
              <div>
                <h2 className="text-3xl font-bold text-[#00315c]">
                  Olá, administrador!
                </h2>

                <p className="mt-2 text-slate-500">
                  Gerencie e acompanhe as atividades da plataforma.
                </p>
              </div>

              <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">

                {[
                  {
                    label: 'Total de usuários',
                    value: users.length,
                    color: 'text-slate-900',
                  },
                  {
                    label: 'Total arrecadado',
                    value: formatCurrency(totalRaised),
                    color: 'text-blue-700',
                  },
                  {
                    label: 'Solicitações pendentes',
                    value: pendingRequests.length,
                    color: 'text-amber-600',
                  },
                  {
                    label: 'Campanhas ativas',
                    value: activeCampaigns.length,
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
                  Doações por campanha
                </h2>

                <div className="space-y-6">

                  {Array.from(
                    new Set(completedDonations.map((d) => d.campaign))
                  ).map((name) => {
                    const raised = completedDonations
                      .filter((donation) => donation.campaign === name)
                      .reduce((sum, donation) => sum + donation.amount, 0)

                    const percentage =
                      totalRaised > 0
                        ? (raised / totalRaised) * 100
                        : 0

                    return (
                      <div key={name}>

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
                Consulte e gerencie as contas cadastradas.
              </p>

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
                    {users.map((user) => (
                      <tr key={user.id} className="border-b border-slate-100">

                        <td className="p-3 font-medium">
                          {user.name}
                        </td>

                        <td className="p-3 text-slate-500">
                          {user.email}
                        </td>

                        <td className="p-3">
                          {user.role}
                        </td>

                        <td className="p-3">
                          <span className={`rounded-full px-3 py-1 text-xs ${statusClass(user.status)}`}>
                            {user.status}
                          </span>
                        </td>

                        <td className="p-3">
                          <button
                            type="button"
                            onClick={() => toggleUser(user.id)}
                            className={`rounded-lg px-3 py-2 text-xs font-semibold ${user.status === 'Ativo'
                                ? 'bg-red-100 text-red-700 hover:bg-red-200'
                                : 'bg-emerald-100 text-emerald-700 hover:bg-emerald-200'
                              }`}
                          >
                            {user.status === 'Ativo'
                              ? 'Bloquear'
                              : 'Desbloquear'}
                          </button>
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
                Acompanhe as contribuições registradas.
              </p>

              <div className="overflow-x-auto">

                <table className="w-full text-left text-sm">

                  <thead className="border-b border-slate-200 text-slate-500">
                    <tr>
                      <th className="p-3">Doador</th>
                      <th className="p-3">Campanha</th>
                      <th className="p-3">Valor</th>
                      <th className="p-3">Status</th>
                    </tr>
                  </thead>

                  <tbody>
                    {donations.map((donation) => (
                      <tr key={donation.id} className="border-b border-slate-100">

                        <td className="p-3 font-medium">
                          {donation.donor}
                        </td>

                        <td className="p-3">
                          {donation.campaign}
                        </td>

                        <td className="p-3 font-semibold">
                          {formatCurrency(donation.amount)}
                        </td>

                        <td className="p-3">
                          <span className={`rounded-full px-3 py-1 text-xs ${statusClass(donation.status)}`}>
                            {donation.status}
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

                {activeTab === 'overview' &&
                  pendingRequests.length === 0 && (
                    <p className="text-sm text-slate-500">
                      Nenhuma solicitação pendente.
                    </p>
                  )}

                <div className="space-y-4">

                  {(activeTab === 'overview'
                    ? pendingRequests
                    : requests
                  ).map((request) => (
                    <div
                      key={request.id}
                      className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 p-4"
                    >

                      <div>
                        <p className="font-semibold text-slate-800">
                          {request.beneficiary}
                        </p>

                        <p className="mt-1 text-sm text-slate-500">
                          {request.category}
                        </p>

                        <span className={`mt-2 inline-block rounded-full px-3 py-1 text-xs ${statusClass(request.status)}`}>
                          {request.status}
                        </span>
                      </div>

                      <div className="flex flex-wrap gap-2">

                        {request.status === 'Em análise' && (
                          <>
                            <button
                              type="button"
                              onClick={() =>
                                updateRequest(request.id, 'Aprovada')
                              }
                              className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
                            >
                              Aprovar
                            </button>

                            <button
                              type="button"
                              onClick={() =>
                                updateRequest(request.id, 'Recusada')
                              }
                              className="rounded-lg bg-red-100 px-4 py-2 text-sm font-semibold text-red-700 hover:bg-red-200"
                            >
                              Recusar
                            </button>
                          </>
                        )}

                        {request.status === 'Aprovada' && (
                          <button
                            type="button"
                            onClick={() =>
                              updateRequest(request.id, 'Entregue')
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
                      maxLength={100}
                      value={campaignName}
                      onChange={(event) =>
                        setCampaignName(event.target.value)
                      }
                      placeholder="Ex.: Campanha de inverno"
                      className={inputClass}
                    />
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
                      min="1"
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
                          setMessage('')
                        }}
                        className="rounded-lg bg-slate-100 px-6 py-3 text-slate-700"
                      >
                        Cancelar
                      </button>
                    )}

                  </div>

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

                <div className="grid gap-4 sm:grid-cols-2">

                  {campaigns.map((campaign) => (
                    <div
                      key={campaign.id}
                      className="rounded-xl border border-slate-200 p-5"
                    >

                      <h3 className="font-bold text-slate-800">
                        {campaign.name}
                      </h3>

                      <p className="mt-2 text-sm text-slate-500">
                        Meta: {formatCurrency(campaign.goal)}
                      </p>

                      <span className={`mt-3 inline-block rounded-full px-3 py-1 text-xs ${statusClass(campaign.status)}`}>
                        {campaign.status}
                      </span>

                      <div className="mt-4 flex flex-wrap gap-2">

                        <button
                          type="button"
                          onClick={() => editCampaign(campaign)}
                          className="rounded-lg bg-slate-100 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-200"
                        >
                          Editar
                        </button>

                        <button
                          type="button"
                          onClick={() => toggleCampaign(campaign.id)}
                          className="rounded-lg bg-emerald-100 px-4 py-2 text-sm font-medium text-emerald-700 hover:bg-emerald-200"
                        >
                          {campaign.status === 'Ativa'
                            ? 'Desativar'
                            : 'Ativar'}
                        </button>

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
                Resumo dos resultados demonstrativos.
              </p>

              <div className="grid gap-4 sm:grid-cols-2">

                {[
                  {
                    label: 'Usuários ativos',
                    value: activeUsers.length,
                  },
                  {
                    label: 'Usuários bloqueados',
                    value: users.length - activeUsers.length,
                  },
                  {
                    label: 'Total arrecadado',
                    value: formatCurrency(totalRaised),
                  },
                  {
                    label: 'Doações concluídas',
                    value: completedDonations.length,
                  },
                  {
                    label: 'Solicitações aprovadas',
                    value: requests.filter(
                      (request) => request.status === 'Aprovada'
                    ).length,
                  },
                  {
                    label: 'Benefícios entregues',
                    value: requests.filter(
                      (request) => request.status === 'Entregue'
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

          {/* Segurança */}
          {activeTab === 'security' && (
            <section className={cardClass}>

              <h2 className="text-2xl font-bold text-slate-900">
                Segurança da plataforma
              </h2>

              <p className="mt-2 text-slate-500">
                Recursos de proteção e monitoramento.
              </p>

              <div className="mt-6 space-y-3">

                {[
                  'Autenticação de usuários',
                  'Controle de acesso por perfil (RBAC)',
                  'Armazenamento seguro de senhas',
                  'Proteção de rotas administrativas',
                  'Registro de atividades e auditoria',
                  'Gerenciamento de sessões',
                ].map((item) => (
                  <div
                    key={item}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 p-4"
                  >
                    <span className="text-sm font-medium text-slate-700">
                      {item}
                    </span>

                    <span className="rounded-full bg-amber-100 px-3 py-1 text-xs text-amber-700">
                      A implementar
                    </span>
                  </div>
                ))}

              </div>

            </section>
          )}

          <footer className="mt-10 text-center text-xs text-slate-400">
            J&E Solidário — Projeto acadêmico. Dados simulados.
          </footer>

        </main>

      </div>
    </div>
  )
}

export default AdminDashboard

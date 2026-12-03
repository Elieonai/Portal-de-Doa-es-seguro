import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link } from 'react-router-dom'
import {
  LayoutDashboard,
  HeartHandshake,
  History,
  UserRound,
  ShieldCheck,
  LogOut,
} from 'lucide-react'
import { logoutUser } from '../services/auth'
import logo from '../assets/logo-je-solidario.png'


type Donation = {
  id: number
  campaign: string
  amount: number
  date: string
  status: 'Concluída' | 'Pendente'
}

function DonorDashboard() {
  const [activeTab, setActiveTab] = useState('overview')
  const [campaign, setCampaign] = useState('Campanha de alimentos')
  const [amount, setAmount] = useState('')
  const [message, setMessage] = useState('')

  const [donations, setDonations] = useState<Donation[]>([
    {
      id: 1,
      campaign: 'Campanha de alimentos',
      amount: 100,
      date: '20/11/2026',
      status: 'Concluída',
    },
    {
      id: 2,
      campaign: 'Apoio às famílias',
      amount: 150,
      date: '22/11/2026',
      status: 'Concluída',
    },
    {
      id: 3,
      campaign: 'Campanha solidária',
      amount: 100,
      date: '25/11/2026',
      status: 'Pendente',
    },
  ])

  const menu = [
    { id: 'overview', label: 'Visão geral', icon: LayoutDashboard },
    { id: 'donate', label: 'Nova doação', icon: HeartHandshake },
    { id: 'history', label: 'Minhas doações', icon: History },
    { id: 'profile', label: 'Meu perfil', icon: UserRound },
    { id: 'security', label: 'Segurança', icon: ShieldCheck },
  ]

  const completed = donations.filter(
    (donation) => donation.status === 'Concluída'
  )

  const total = completed.reduce(
    (sum, donation) => sum + donation.amount,
    0
  )

  function formatCurrency(value: number) {
    return value.toLocaleString('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    })
  }

  function handleDonation(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const value = Number(amount)

    if (!Number.isFinite(value) || value < 1) {
      setMessage('Informe um valor válido para a doação.')
      return
    }

    const newDonation: Donation = {
      id: Date.now(),
      campaign,
      amount: value,
      date: new Date().toLocaleDateString('pt-BR'),
      status: 'Concluída',
    }

    setDonations((previous) => [newDonation, ...previous])
    setAmount('')
    setMessage('Doação simulada realizada com sucesso!')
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
              onClick={() => {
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
        <header className="flex items-center justify-between border-b border-blue-100 bg-white px-6 py-5 shadow-sm">

          <div>
            <h2 className="font-semibold text-[#003366]">
              Painel do doador
            </h2>

            <p className="mt-1 hidden text-xs text-slate-500 sm:block">
              Solidariedade com segurança e transparência.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden text-right sm:block">
              <p className="text-sm font-semibold text-[#003366]">
                Doador
              </p>

              <p className="text-xs text-slate-500">
                Conta demonstrativa
              </p>
            </div>

            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-blue-100 font-bold text-[#0066CC]">
              D
            </div>
          </div>

        </header>

        <main className="mx-auto max-w-7xl p-6 lg:p-10">

          {/* Visão geral */}
          {activeTab === 'overview' && (
            <div className="space-y-8">

              <div>
                <h2 className="text-3xl font-bold text-[#003366]">
                  Olá, doador!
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
                    {formatCurrency(total)}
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
                    {donations.length}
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
                    {completed.length}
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
                  onClick={() => setActiveTab('donate')}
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
                    value={campaign}
                    onChange={(event) =>
                      setCampaign(event.target.value)
                    }
                    className="w-full rounded-lg border border-slate-300 bg-white p-3 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  >
                    <option>Campanha de alimentos</option>
                    <option>Apoio às famílias</option>
                    <option>Campanha solidária</option>
                    <option>Apoio à educação</option>
                  </select>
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
                  className="w-full cursor-pointer rounded-lg bg-[#0066CC] py-3 font-semibold text-white shadow-sm transition hover:bg-[#0052A3]"
                >
                  Confirmar doação simulada
                </button>

                {message && (
                  <p
                    role="status"
                    className={`rounded-lg border p-4 text-sm ${message === 'Doação simulada realizada com sucesso!'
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
                      {(activeTab === 'overview'
                        ? donations.slice(0, 5)
                        : donations
                      ).map((donation) => (
                        <tr
                          key={donation.id}
                          className="border-b border-slate-100 transition hover:bg-blue-50/50"
                        >
                          <td className="p-3 font-medium text-slate-800">
                            {donation.campaign}
                          </td>

                          <td className="p-3 text-slate-500">
                            {donation.date}
                          </td>

                          <td className="p-3 font-semibold text-[#003366]">
                            {formatCurrency(donation.amount)}
                          </td>

                          <td className="p-3">
                            <span
                              className={`inline-block rounded-full px-3 py-1 text-xs font-medium ${donation.status === 'Concluída'
                                ? 'bg-emerald-100 text-emerald-700'
                                : 'bg-amber-100 text-amber-700'
                                }`}
                            >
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

          {/* Perfil */}
          {activeTab === 'profile' && (
            <section className="rounded-xl border border-blue-100 bg-white p-8 shadow-sm">

              <h2 className="text-2xl font-bold text-[#003366]">
                Meu perfil
              </h2>

              <p className="mt-2 text-sm text-slate-500">
                Informações da sua conta.
              </p>

              <div className="mt-6 flex items-center gap-4">
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-blue-100 text-2xl font-bold text-[#0066CC]">
                  D
                </div>

                <div>
                  <p className="font-semibold text-[#003366]">
                    Doador demonstrativo
                  </p>

                  <p className="text-sm text-slate-500">
                    J&E Solidário
                  </p>
                </div>
              </div>

              <div className="mt-6 space-y-4 rounded-xl bg-blue-50 p-5 text-slate-600">
                <p>
                  <strong>Nome:</strong> Doador demonstrativo
                </p>

                <p>
                  <strong>Perfil:</strong> Doador
                </p>

                <p className="text-sm">
                  A exibição dos dados da conta será integrada
                  em uma próxima etapa.
                </p>
              </div>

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

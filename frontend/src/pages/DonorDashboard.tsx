
import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { logoutUser } from '../services/auth'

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
    { id: 'overview', label: 'Visão geral' },
    { id: 'donate', label: 'Nova doação' },
    { id: 'history', label: 'Minhas doações' },
    { id: 'profile', label: 'Meu perfil' },
    { id: 'security', label: 'Segurança' },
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
    <div className="min-h-screen bg-slate-50 md:flex">

      {/* Menu lateral */}
      <aside className="flex flex-col bg-emerald-950 p-6 text-white md:min-h-screen md:w-64 md:shrink-0">

        <div className="mb-10">
          <h1 className="text-xl font-bold">
            Portal Solidário
          </h1>

          <p className="mt-2 text-sm text-emerald-300">
            Área do doador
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
              className={`w-full cursor-pointer rounded-lg px-4 py-3 text-left text-sm transition ${
                activeTab === item.id
                  ? 'bg-emerald-700 font-semibold text-white'
                  : 'text-emerald-100 hover:bg-emerald-900'
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>

        <Link
          to="/login"
          className="mt-8 block rounded-lg border border-emerald-700 px-4 py-3 text-center text-sm transition hover:bg-emerald-900"
          onClick={logoutUser}
        >
          Sair
        </Link>

      </aside>

      {/* Conteúdo principal */}
      <div className="min-w-0 flex-1">

        {/* Cabeçalho */}
        <header className="flex items-center justify-between border-b border-slate-200 bg-white px-6 py-5">

          <h2 className="font-semibold text-slate-800">
            Painel do doador
          </h2>

          <div className="flex items-center gap-3">
            <div className="hidden text-right sm:block">
              <p className="text-sm font-semibold text-slate-800">
                Doador
              </p>
              <p className="text-xs text-slate-500">
                Conta demonstrativa
              </p>
            </div>

            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-100 font-bold text-emerald-700">
              D
            </div>
          </div>

        </header>

        <main className="mx-auto max-w-7xl p-6 lg:p-10">

          {/* Visão geral */}
          {activeTab === 'overview' && (
            <div className="space-y-8">

              <div>
                <h2 className="text-3xl font-bold text-slate-900">
                  Olá, doador!
                </h2>

                <p className="mt-2 text-slate-500">
                  Acompanhe suas contribuições e transforme vidas.
                </p>
              </div>

              {/* Indicadores */}
              <div className="grid gap-5 sm:grid-cols-3">

                <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
                  <p className="text-sm text-slate-500">
                    Total doado
                  </p>

                  <p className="mt-3 text-3xl font-bold text-emerald-600">
                    {formatCurrency(total)}
                  </p>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
                  <p className="text-sm text-slate-500">
                    Total de doações
                  </p>

                  <p className="mt-3 text-3xl font-bold text-slate-900">
                    {donations.length}
                  </p>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
                  <p className="text-sm text-slate-500">
                    Doações concluídas
                  </p>

                  <p className="mt-3 text-3xl font-bold text-emerald-600">
                    {completed.length}
                  </p>
                </div>

              </div>

              {/* Banner */}
              <section className="rounded-2xl bg-emerald-600 p-8 text-white">

                <h2 className="text-2xl font-bold">
                  Faça a diferença hoje!
                </h2>

                <p className="mt-2 text-emerald-100">
                  Sua contribuição pode transformar vidas.
                </p>

                <button
                  type="button"
                  onClick={() => setActiveTab('donate')}
                  className="mt-6 cursor-pointer rounded-lg bg-white px-6 py-3 font-semibold text-emerald-700 transition hover:bg-emerald-50"
                >
                  Realizar doação
                </button>

              </section>

            </div>
          )}

          {/* Formulário de doação */}
          {activeTab === 'donate' && (
            <section className="max-w-2xl rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">

              <h2 className="text-2xl font-bold text-slate-900">
                Nova doação
              </h2>

              <p className="mb-8 mt-2 text-slate-500">
                Escolha uma campanha e informe o valor.
              </p>

              <form onSubmit={handleDonation} className="space-y-6">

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
                    className="w-full rounded-lg border border-slate-300 bg-white p-3 outline-none focus:border-emerald-500"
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
                    className="w-full rounded-lg border border-slate-300 p-3 outline-none focus:border-emerald-500"
                  />
                </div>

                <div className="rounded-lg bg-amber-50 p-4 text-sm text-amber-800">
                  Esta doação é simulada. Nenhum valor real será
                  cobrado.
                </div>

                <button
                  type="submit"
                  className="w-full cursor-pointer rounded-lg bg-emerald-600 py-3 font-semibold text-white transition hover:bg-emerald-700"
                >
                  Confirmar doação simulada
                </button>

                {message && (
                  <p
                    role="status"
                    className="rounded-lg bg-slate-100 p-4 text-sm text-slate-700"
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
            <section className="mt-8 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">

              <h2 className="mb-6 text-xl font-bold text-slate-900">
                {activeTab === 'overview'
                  ? 'Doações recentes'
                  : 'Minhas doações'}
              </h2>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">

                  <thead className="border-b border-slate-200 text-slate-500">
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
                        className="border-b border-slate-100"
                      >
                        <td className="p-3 font-medium text-slate-800">
                          {donation.campaign}
                        </td>

                        <td className="p-3 text-slate-500">
                          {donation.date}
                        </td>

                        <td className="p-3 font-semibold">
                          {formatCurrency(donation.amount)}
                        </td>

                        <td className="p-3">
                          <span
                            className={`inline-block rounded-full px-3 py-1 text-xs font-medium ${
                              donation.status === 'Concluída'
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
            <section className="rounded-xl border border-slate-200 bg-white p-8">

              <h2 className="text-2xl font-bold text-slate-900">
                Meu perfil
              </h2>

              <div className="mt-6 space-y-4 text-slate-600">
                <p>
                  <strong>Nome:</strong> Doador demonstrativo
                </p>

                <p>
                  <strong>Perfil:</strong> Doador
                </p>

                <p>
                  Os dados reais da conta serão disponibilizados
                  após a integração com o servidor.
                </p>
              </div>

            </section>
          )}

          {/* Segurança */}
          {activeTab === 'security' && (
            <section className="rounded-xl border border-slate-200 bg-white p-8">

              <h2 className="text-2xl font-bold text-slate-900">
                Segurança da conta
              </h2>

              <p className="mt-4 text-slate-600">
                O gerenciamento de senhas, sessões e controle de
                acesso será implementado na etapa de autenticação.
              </p>

            </section>
          )}

          <footer className="mt-10 text-center text-xs text-slate-400">
            Portal Solidário — Projeto demonstrativo.
          </footer>

        </main>
      </div>
    </div>
  )
}

export default DonorDashboard

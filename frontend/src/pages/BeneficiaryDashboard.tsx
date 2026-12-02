
import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { logoutUser } from '../services/auth'

type HelpRequest = {
  id: number
  category: string
  description: string
  date: string
  status: 'Em análise' | 'Aprovada' | 'Recusada' | 'Entregue'
}

function BeneficiaryDashboard() {
  const [activeTab, setActiveTab] = useState('overview')
  const [category, setCategory] = useState('Cesta básica')
  const [description, setDescription] = useState('')
  const [message, setMessage] = useState('')

  const [requests, setRequests] = useState<HelpRequest[]>([
    {
      id: 1,
      category: 'Cesta básica',
      description: 'Auxílio com alimentação familiar.',
      date: '20/11/2026',
      status: 'Aprovada',
    },
    {
      id: 2,
      category: 'Material escolar',
      description: 'Auxílio com materiais escolares.',
      date: '23/11/2026',
      status: 'Em análise',
    },
    {
      id: 3,
      category: 'Itens de higiene',
      description: 'Auxílio com produtos de higiene.',
      date: '25/11/2026',
      status: 'Aprovada',
    },
  ])

  const menu = [
    { id: 'overview', label: 'Visão geral' },
    { id: 'request', label: 'Solicitar ajuda' },
    { id: 'history', label: 'Minhas solicitações' },
    { id: 'received', label: 'Ajuda recebida' },
    { id: 'profile', label: 'Meu perfil' },
    { id: 'security', label: 'Segurança' },
  ]

  const pending = requests.filter(
    (request) => request.status === 'Em análise'
  )

  const approved = requests.filter(
    (request) => request.status === 'Aprovada'
  )

  const received = requests.filter(
    (request) => request.status === 'Entregue'
  )

  const statusClasses = {
    'Em análise': 'bg-amber-100 text-amber-700',
    Aprovada: 'bg-emerald-100 text-emerald-700',
    Recusada: 'bg-red-100 text-red-700',
    Entregue: 'bg-blue-100 text-blue-700',
  }

  function handleRequest(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (description.trim().length < 10) {
      setMessage('Descreva sua necessidade com pelo menos 10 caracteres.')
      return
    }

    const newRequest: HelpRequest = {
      id: Date.now(),
      category,
      description: description.trim(),
      date: new Date().toLocaleDateString('pt-BR'),
      status: 'Em análise',
    }

    setRequests((previous) => [newRequest, ...previous])
    setDescription('')
    setMessage('Solicitação simulada registrada com sucesso!')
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
            Área do beneficiário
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
              className={`w-full rounded-lg px-4 py-3 text-left text-sm transition ${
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
            Painel do beneficiário
          </h2>

          <div className="flex items-center gap-3">

            <div className="hidden text-right sm:block">
              <p className="text-sm font-semibold text-slate-800">
                Beneficiário
              </p>

              <p className="text-xs text-slate-500">
                Conta demonstrativa
              </p>
            </div>

            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-100 font-bold text-emerald-700">
              B
            </div>

          </div>

        </header>

        <main className="mx-auto max-w-7xl p-6 lg:p-10">

          {/* Visão geral */}
          {activeTab === 'overview' && (
            <div className="space-y-8">

              <div>
                <h2 className="text-3xl font-bold text-slate-900">
                  Olá, beneficiário!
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

                  <p className="mt-3 text-3xl font-bold text-slate-900">
                    {requests.length}
                  </p>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
                  <p className="text-sm text-slate-500">
                    Em análise
                  </p>

                  <p className="mt-3 text-3xl font-bold text-amber-600">
                    {pending.length}
                  </p>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
                  <p className="text-sm text-slate-500">
                    Solicitações aprovadas
                  </p>

                  <p className="mt-3 text-3xl font-bold text-emerald-600">
                    {approved.length}
                  </p>
                </div>

              </div>

              {/* Banner */}
              <section className="rounded-2xl bg-emerald-600 p-8 text-white">

                <h2 className="text-2xl font-bold">
                  Precisa de apoio?
                </h2>

                <p className="mt-2 text-emerald-100">
                  Envie uma solicitação de ajuda pelo nosso portal.
                </p>

                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('request')
                    setMessage('')
                  }}
                  className="mt-6 rounded-lg bg-white px-6 py-3 font-semibold text-emerald-700 transition hover:bg-emerald-50"
                >
                  Solicitar ajuda
                </button>

              </section>

            </div>
          )}

          {/* Formulário de solicitação */}
          {activeTab === 'request' && (
            <section className="max-w-2xl rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">

              <h2 className="text-2xl font-bold text-slate-900">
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
                    onChange={(event) =>
                      setCategory(event.target.value)
                    }
                    className="w-full rounded-lg border border-slate-300 bg-white p-3 outline-none focus:border-emerald-500"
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
                    onChange={(event) =>
                      setDescription(event.target.value)
                    }
                    placeholder="Descreva brevemente o tipo de ajuda necessária..."
                    className="w-full resize-y rounded-lg border border-slate-300 p-3 outline-none focus:border-emerald-500"
                  />

                  <p className="mt-1 text-right text-xs text-slate-500">
                    {description.length}/500 caracteres
                  </p>
                </div>

                <div className="rounded-lg bg-amber-50 p-4 text-sm text-amber-800">
                  Esta solicitação é demonstrativa. Não informe
                  dados pessoais reais ou informações sensíveis.
                </div>

                <button
                  type="submit"
                  className="w-full rounded-lg bg-emerald-600 py-3 font-semibold text-white transition hover:bg-emerald-700"
                >
                  Enviar solicitação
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

          {/* Histórico de solicitações */}
          {(activeTab === 'overview' ||
            activeTab === 'history') && (
            <section className="mt-8 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">

              <h2 className="mb-6 text-xl font-bold text-slate-900">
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
                          {request.date}
                        </td>

                        <td className="p-3">
                          <span
                            className={`inline-block whitespace-nowrap rounded-full px-3 py-1 text-xs font-medium ${
                              statusClasses[request.status]
                            }`}
                          >
                            {request.status}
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

              <h2 className="text-2xl font-bold text-slate-900">
                Ajuda recebida
              </h2>

              <p className="mt-2 text-slate-500">
                Consulte os benefícios que já foram entregues.
              </p>

              {received.length === 0 ? (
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
                        Solicitação: {request.date}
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
            <section className="rounded-xl border border-slate-200 bg-white p-8">

              <h2 className="text-2xl font-bold text-slate-900">
                Meu perfil
              </h2>

              <div className="mt-6 space-y-4 text-slate-600">

                <p>
                  <strong>Nome:</strong> Beneficiário demonstrativo
                </p>

                <p>
                  <strong>Perfil:</strong> Beneficiário
                </p>

                <p>
                  Os dados da conta serão disponibilizados após
                  a integração com o servidor.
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

export default BeneficiaryDashboard

import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { loginUser } from '../services/api'
import logo from '../assets/logo-je-solidario.png'

function Login() {
  const navigate = useNavigate()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    setError('')
    setLoading(true)

    try {
      const response = await loginUser({
        email: email.trim(),
        password,
      })

      const routes = {
        DONOR: '/doador',
        BENEFICIARY: '/beneficiario',
        ADMIN: '/admin',
      }

      const destination = routes[response.user.role]

      if (!destination || !response.token) {
        throw new Error('Resposta de autenticação inválida.')
      }

      sessionStorage.setItem('token', response.token)

      sessionStorage.setItem(
        'user',
        JSON.stringify(response.user)
      )

      navigate(destination, { replace: true })
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Não foi possível realizar o login.'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-gradient-to-br from-brand-50 to-brand-100 px-4 py-10">

      <div className="w-full max-w-md">

        {/* Identidade visual */}
        <div className="mb-8 text-center">

          <Link to="/" className="inline-block">
            <img
              src={logo}
              alt="J&E Solidário"
              className="mx-auto h-32 w-auto object-contain"
            />
          </Link>

          <p className="mt-4 text-sm font-medium text-brand-800">
            Solidariedade com segurança e transparência.
          </p>

        </div>

        {/* Formulário de login */}
        <div className="rounded-2xl border border-brand-100 bg-white p-8 shadow-xl">

          <h1 className="text-2xl font-bold text-brand-950">
            Bem-vindo de volta!
          </h1>

          <p className="mb-6 mt-2 text-sm text-slate-500">
            Entre na sua conta para continuar.
          </p>

          {/* Mensagem de erro */}
          {error && (
            <div
              role="alert"
              className="mb-5 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
            >
              {error}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-5">

            {/* E-mail */}
            <div>
              <label
                htmlFor="email"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                E-mail
              </label>

              <input
                id="email"
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="seu@email.com"
                autoComplete="email"
                required
                disabled={loading}
                className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none transition focus:border-brand-600 focus:ring-2 focus:ring-brand-100"
              />
            </div>

            {/* Senha */}
            <div>
              <label
                htmlFor="password"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Senha
              </label>

              <input
                id="password"
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Digite sua senha"
                autoComplete="current-password"
                required
                disabled={loading}
                className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none transition focus:border-brand-600 focus:ring-2 focus:ring-brand-100"
              />
            </div>

            {/* Botão de login */}
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-brand-600 py-3 font-semibold text-white shadow-sm transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? 'Entrando...' : 'Entrar'}
            </button>

          </form>

          {/* Cadastro */}
          <div className="mt-6 border-t border-brand-100 pt-6 text-center">

            <p className="text-sm text-slate-600">
              Ainda não possui uma conta?
            </p>

            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">

              <Link
                to="/cadastro"
                className="rounded-lg border border-brand-600 px-3 py-3 text-sm font-medium text-brand-700 transition hover:bg-brand-50"
              >
                Quero ser doador
              </Link>

              <Link
                to="/cadastro"
                className="rounded-lg border border-brand-600 px-3 py-3 text-sm font-medium text-brand-700 transition hover:bg-brand-50"
              >
                Preciso de ajuda
              </Link>

            </div>

          </div>

        </div>

        {/* Voltar para a página inicial */}
        <div className="mt-6 text-center">

          <Link
            to="/"
            className="text-sm font-medium text-brand-700 transition hover:text-brand-900"
          >
            ← Voltar para o início
          </Link>

          <p className="mt-6 text-xs text-slate-500">
            J&E Solidário — Projeto acadêmico independente
          </p>

        </div>

      </div>

    </main>
  )
}

export default Login
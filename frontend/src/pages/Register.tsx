import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { registerUser } from '../services/api'

function Register() {
  const navigate = useNavigate()

  const [role, setRole] = useState<'DONOR' | 'BENEFICIARY'>('DONOR')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [accepted, setAccepted] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')

    if (loading) return

    if (password.length < 8) {
      setError('A senha deve possuir pelo menos 8 caracteres.')
      return
    }

    if (password !== confirmPassword) {
      setError('As senhas não coincidem.')
      return
    }

    if (!accepted) {
      setError('Você precisa aceitar os termos do projeto.')
      return
    }

    try {
      setLoading(true)

      await registerUser({
        name: name.trim(),
        email: email.trim().toLowerCase(),
        password,
        role,
      })

      navigate('/login', {
        replace: true,
        state: {
          message: 'Cadastro realizado com sucesso! Faça seu login.',
        },
      })
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Não foi possível realizar o cadastro.'
      )
    } finally {
      setLoading(false)
    }
  }

  const inputClass =
    'w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100'

  return (
    <main className="min-h-screen bg-emerald-50 flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-lg rounded-2xl bg-white p-8 shadow-lg">

        <div className="mb-8 text-center">
          <Link
            to="/"
            className="text-2xl font-bold text-emerald-700"
          >
            Portal Solidário
          </Link>

          <h1 className="mt-4 text-2xl font-bold text-slate-900">
            Crie sua conta
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Faça parte de uma rede de solidariedade.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">

          <div>
            <p className="mb-3 text-sm font-semibold text-slate-700">
              Como você deseja participar?
            </p>

            <div className="grid grid-cols-2 gap-3">
              <label
                className={`cursor-pointer rounded-xl border p-4 text-center ${
                  role === 'DONOR'
                    ? 'border-emerald-600 bg-emerald-50'
                    : 'border-slate-200'
                }`}
              >
                <input
                  type="radio"
                  name="role"
                  value="DONOR"
                  checked={role === 'DONOR'}
                  onChange={() => setRole('DONOR')}
                  className="accent-emerald-600"
                />

                <span className="mt-2 block font-semibold">
                  Quero doar
                </span>

                <span className="text-xs text-slate-500">
                  Seja um doador
                </span>
              </label>

              <label
                className={`cursor-pointer rounded-xl border p-4 text-center ${
                  role === 'BENEFICIARY'
                    ? 'border-emerald-600 bg-emerald-50'
                    : 'border-slate-200'
                }`}
              >
                <input
                  type="radio"
                  name="role"
                  value="BENEFICIARY"
                  checked={role === 'BENEFICIARY'}
                  onChange={() => setRole('BENEFICIARY')}
                  className="accent-emerald-600"
                />

                <span className="mt-2 block font-semibold">
                  Preciso de ajuda
                </span>

                <span className="text-xs text-slate-500">
                  Seja um beneficiário
                </span>
              </label>
            </div>
          </div>

          <div>
            <label htmlFor="name" className="mb-2 block text-sm font-medium">
              Nome completo
            </label>

            <input
              id="name"
              type="text"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Digite seu nome"
              autoComplete="name"
              required
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="email" className="mb-2 block text-sm font-medium">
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
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="password" className="mb-2 block text-sm font-medium">
              Senha
            </label>

            <input
              id="password"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Mínimo de 8 caracteres"
              autoComplete="new-password"
              minLength={8}
              required
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="confirmPassword" className="mb-2 block text-sm font-medium">
              Confirmar senha
            </label>

            <input
              id="confirmPassword"
              type="password"
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              placeholder="Repita sua senha"
              autoComplete="new-password"
              required
              className={inputClass}
            />
          </div>

          <label className="flex items-start gap-3 text-sm text-slate-600">
            <input
              type="checkbox"
              checked={accepted}
              onChange={(event) => setAccepted(event.target.checked)}
              required
              className="mt-1 accent-emerald-600"
            />

            <span>
              Estou ciente de que este é um projeto acadêmico
              com doações simuladas.
            </span>
          </label>

          {error && (
            <div
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
            >
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-emerald-600 py-3 font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? 'Criando conta...' : 'Criar conta'}
          </button>

        </form>

        <p className="mt-6 text-center text-sm text-slate-600">
          Já possui uma conta?{' '}
          <Link to="/login" className="font-semibold text-emerald-700">
            Entrar
          </Link>
        </p>

        <div className="mt-4 text-center">
          <Link to="/" className="text-sm text-slate-500 hover:text-emerald-700">
            Voltar para o início
          </Link>
        </div>

      </div>
    </main>
  )
}

export default Register
import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { registerUser } from '../services/api'
import logo from '../assets/logo-je-solidario.png'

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
    'w-full rounded-lg border border-slate-300 px-4 py-3 outline-none transition focus:border-brand-600 focus:ring-2 focus:ring-brand-100'

  return (
    <main className="flex min-h-screen items-center justify-center bg-gradient-to-br from-brand-50 to-brand-100 px-4 py-8">

      <div className="w-full max-w-lg">

        {/* Identidade visual */}
        <div className="mb-6 text-center">

          <Link to="/" className="inline-block">
            <img
              src={logo}
              alt="J&E Solidário"
              className="mx-auto h-28 w-auto object-contain"
            />
          </Link>

          <p className="mt-3 text-sm font-medium text-brand-800">
            Solidariedade com segurança e transparência.
          </p>

        </div>

        {/* Card de cadastro */}
        <div className="rounded-2xl border border-brand-100 bg-white p-6 shadow-xl sm:p-8">

          <div className="mb-6 text-center">

            <h1 className="text-2xl font-bold text-brand-950">
              Crie sua conta
            </h1>

            <p className="mt-2 text-sm text-slate-500">
              Faça parte de uma rede de solidariedade.
            </p>

          </div>

          <form onSubmit={handleSubmit} className="space-y-5">

            {/* Seleção de perfil */}
            <fieldset>

              <legend className="mb-3 text-sm font-semibold text-brand-900">
                Como você deseja participar?
              </legend>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">

                {/* Doador */}
                <label
                  className={`cursor-pointer rounded-xl border-2 p-4 text-center transition ${role === 'DONOR'
                      ? 'border-brand-600 bg-brand-50'
                      : 'border-slate-200 hover:border-brand-300'
                    }`}
                >
                  <input
                    type="radio"
                    name="role"
                    value="DONOR"
                    checked={role === 'DONOR'}
                    onChange={() => setRole('DONOR')}
                    className="accent-brand-600"
                  />

                  <span className="mt-2 block font-semibold text-brand-900">
                    Quero doar
                  </span>

                  <span className="text-xs text-slate-500">
                    Seja um doador
                  </span>

                </label>

                {/* Beneficiário */}
                <label
                  className={`cursor-pointer rounded-xl border-2 p-4 text-center transition ${role === 'BENEFICIARY'
                      ? 'border-brand-600 bg-brand-50'
                      : 'border-slate-200 hover:border-brand-300'
                    }`}
                >
                  <input
                    type="radio"
                    name="role"
                    value="BENEFICIARY"
                    checked={role === 'BENEFICIARY'}
                    onChange={() => setRole('BENEFICIARY')}
                    className="accent-brand-600"
                  />

                  <span className="mt-2 block font-semibold text-brand-900">
                    Preciso de ajuda
                  </span>

                  <span className="text-xs text-slate-500">
                    Seja um beneficiário
                  </span>

                </label>

              </div>

            </fieldset>

            {/* Nome completo */}
            <div>
              <label
                htmlFor="name"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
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
                className={inputClass}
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
                placeholder="Mínimo de 8 caracteres"
                autoComplete="new-password"
                minLength={8}
                required
                className={inputClass}
              />
            </div>

            {/* Confirmação de senha */}
            <div>
              <label
                htmlFor="confirmPassword"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Confirmar senha
              </label>

              <input
                id="confirmPassword"
                type="password"
                value={confirmPassword}
                onChange={(event) =>
                  setConfirmPassword(event.target.value)
                }
                placeholder="Repita sua senha"
                autoComplete="new-password"
                required
                className={inputClass}
              />
            </div>

            {/* Aviso de ambiente acadêmico */}
            <div className="rounded-xl border border-brand-200 bg-brand-50 p-4">

              <p className="mb-3 text-sm font-semibold text-brand-900">
                Ambiente demonstrativo
              </p>

              <label className="flex items-start gap-3 text-sm text-slate-600">

                <input
                  type="checkbox"
                  checked={accepted}
                  onChange={(event) => setAccepted(event.target.checked)}
                  required
                  className="mt-1 accent-brand-600"
                />

                <span>
                  Estou ciente de que este é um projeto acadêmico
                  com doações simuladas e sem transações financeiras reais.
                </span>

              </label>

            </div>

            {/* Mensagem de erro */}
            {error && (
              <div
                role="alert"
                className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
              >
                {error}
              </div>
            )}

            {/* Botão de cadastro */}
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-brand-600 py-3 font-semibold text-white shadow-sm transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? 'Criando conta...' : 'Criar conta'}
            </button>

          </form>

          {/* Acesso à conta */}
          <div className="mt-6 border-t border-brand-100 pt-6">

            <p className="text-center text-sm text-slate-600">
              Já possui uma conta?{' '}
              <Link
                to="/login"
                className="font-semibold text-brand-700 hover:text-brand-900"
              >
                Entrar
              </Link>
            </p>

          </div>

        </div>

        {/* Rodapé */}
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

export default Register
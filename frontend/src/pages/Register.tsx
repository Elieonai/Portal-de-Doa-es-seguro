
import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link } from 'react-router-dom'

function Register() {
  const [role, setRole] = useState('donor')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [message, setMessage] = useState('')
  const [isError, setIsError] = useState(false)

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (password !== confirmPassword) {
      setIsError(true)
      setMessage('As senhas não coincidem.')
      return
    }

    setIsError(false)
    setMessage(
      'Formulário validado! O cadastro será disponibilizado após a integração com o servidor.'
    )
  }

  const inputClass =
    'w-full rounded-lg border border-slate-300 px-4 py-3 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200'

  return (
    <main className="flex min-h-screen items-center justify-center bg-emerald-50 px-4 py-12">

      <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-lg sm:p-8">

        {/* Cabeçalho */}
        <div className="mb-8 text-center">

          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-100">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-8 w-8 text-emerald-600"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M16 21v-2a4 4 0 00-4-4H6a4 4 0 00-4 4v2M9 11a4 4 0 100-8 4 4 0 000 8M19 8v6M16 11h6"
              />
            </svg>
          </div>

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
            Faça parte dessa transformação.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">

          {/* Seleção de perfil */}
          <fieldset>
            <legend className="mb-3 text-sm font-medium text-slate-700">
              Como deseja participar?
            </legend>

            <div className="grid grid-cols-2 gap-3">

              <label
                className={`cursor-pointer rounded-xl border-2 p-4 text-center transition ${
                  role === 'donor'
                    ? 'border-emerald-500 bg-emerald-50'
                    : 'border-slate-200 hover:border-emerald-300'
                }`}
              >
                <input
                  type="radio"
                  name="role"
                  value="donor"
                  checked={role === 'donor'}
                  onChange={() => setRole('donor')}
                  className="accent-emerald-600"
                />

                <span className="mt-2 block font-semibold text-emerald-700">
                  Doador
                </span>

                <span className="mt-1 block text-xs text-slate-500">
                  Quero ajudar
                </span>
              </label>

              <label
                className={`cursor-pointer rounded-xl border-2 p-4 text-center transition ${
                  role === 'beneficiary'
                    ? 'border-emerald-500 bg-emerald-50'
                    : 'border-slate-200 hover:border-emerald-300'
                }`}
              >
                <input
                  type="radio"
                  name="role"
                  value="beneficiary"
                  checked={role === 'beneficiary'}
                  onChange={() => setRole('beneficiary')}
                  className="accent-emerald-600"
                />

                <span className="mt-2 block font-semibold text-emerald-700">
                  Beneficiário
                </span>

                <span className="mt-1 block text-xs text-slate-500">
                  Preciso de ajuda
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
              name="name"
              type="text"
              autoComplete="name"
              placeholder="Digite seu nome completo"
              className={inputClass}
              required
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
              name="email"
              type="email"
              autoComplete="email"
              placeholder="Digite seu e-mail"
              className={inputClass}
              required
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
              autoComplete="new-password"
              placeholder="Crie uma senha"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              minLength={8}
              className={inputClass}
              required
            />

            <p className="mt-1 text-xs text-slate-500">
              Utilize pelo menos 8 caracteres.
            </p>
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
              autoComplete="new-password"
              placeholder="Repita sua senha"
              value={confirmPassword}
              onChange={(event) =>
                setConfirmPassword(event.target.value)
              }
              className={inputClass}
              required
            />
          </div>

          {/* Aviso de demonstração */}
          <label className="flex items-start gap-2 text-sm text-slate-600">
            <input
              type="checkbox"
              required
              className="mt-1 accent-emerald-600"
            />

            <span>
              Estou ciente de que esta plataforma é um projeto
              demonstrativo e não realiza doações reais.
            </span>
          </label>

          {/* Mensagem de validação */}
          {message && (
            <div
              role={isError ? 'alert' : 'status'}
              className={`rounded-lg p-3 text-sm ${
                isError
                  ? 'bg-red-50 text-red-700'
                  : 'bg-emerald-50 text-emerald-700'
              }`}
            >
              {message}
            </div>
          )}

          {/* Botão de cadastro */}
          <button
            type="submit"
            className="w-full cursor-pointer rounded-lg bg-emerald-600 py-3 font-semibold text-white transition hover:bg-emerald-700"
          >
            Criar minha conta
          </button>

        </form>

        {/* Link para login */}
        <div className="mt-8 border-t border-slate-200 pt-6 text-center">

          <p className="text-sm text-slate-600">
            Já possui uma conta?
          </p>

          <Link
            to="/login"
            className="mt-2 inline-block font-semibold text-emerald-700 hover:underline"
          >
            Entrar
          </Link>

          <Link
            to="/"
            className="mt-4 block text-sm text-slate-500 hover:text-emerald-700"
          >
            Voltar para o início
          </Link>

        </div>

      </div>
    </main>
  )
}

export default Register

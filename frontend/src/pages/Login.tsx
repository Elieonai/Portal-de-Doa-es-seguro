
import { Link } from 'react-router-dom'
import { useState } from 'react'

function Login() {
  const [mensagem, setMensagem] = useState('')

  return (
    <main className="flex min-h-screen items-center justify-center bg-emerald-50 px-4 py-12">

      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-lg">

        {/* Identidade visual */}
        <div className="mb-8 text-center">

          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-100">
            <svg
              className="h-9 w-9 text-emerald-600"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={1.8}
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11z"
              />
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="m9 12 2 2 4-4"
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
            Bem-vindo de volta!
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Acesse sua conta para continuar.
          </p>

        </div>

        {/* Formulário de login */}
        <form
          className="space-y-5"
          onSubmit={(event) => {
            event.preventDefault()
            setMensagem('A autenticação ainda está em desenvolvimento.')
          }}
        >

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
              placeholder="Digite seu e-mail"
              autoComplete="email"
              required
              className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200"
            />
          </div>

          <div>
            <label
              htmlFor="senha"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
              Senha
            </label>

            <input
              id="senha"
              name="senha"
              type="password"
              placeholder="Digite sua senha"
              autoComplete="current-password"
              required
              className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200"
            />
          </div>

          <button
            type="submit"
            className="w-full rounded-lg bg-emerald-600 py-3 font-semibold text-white transition hover:bg-emerald-700"
          >
            Entrar
          </button>

          {mensagem && (
            <p role="status" className="text-center text-sm text-slate-600">
              {mensagem}
            </p>
          )}

        </form>

        {/* Opções de cadastro */}
        <div className="mt-8 border-t border-slate-200 pt-6 text-center">

          <p className="text-sm text-slate-500">
            Ainda não possui uma conta?
          </p>

          <div className="mt-4 flex flex-col gap-3">

           <Link
  to="/cadastro"
  className="block font-semibold text-emerald-700 hover:underline"
>
  Quero ser doador
</Link>

<Link
  to="/cadastro"
  className="mt-3 block font-semibold text-emerald-700 hover:underline"
>
  Preciso de ajuda
</Link>

          </div>

        </div>

        <Link
          to="/"
          className="mt-8 block text-center text-sm text-slate-500 hover:text-emerald-700"
        >
          ← Voltar para o início
        </Link>

      </div>

    </main>
  )
}

export default Login

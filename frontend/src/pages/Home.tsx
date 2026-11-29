import { Link } from 'react-router-dom'

function Home() {
  return (
    <div className="min-h-screen bg-slate-50">

      {/* Cabeçalho */}
      <header className="border-b border-slate-200 bg-white">
        <nav className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-6 py-5">

          <a href="#" className="text-2xl font-bold text-emerald-700">
            Portal Solidário
          </a>

          <div className="flex flex-wrap items-center gap-6">
            <a href="#" className="text-slate-600 hover:text-emerald-600">
              Início
            </a>

            <a href="#sobre" className="text-slate-600 hover:text-emerald-600">
              Sobre
            </a>

            <Link
  to="/login"
  className="rounded-lg bg-emerald-600 px-6 py-2 text-white hover:bg-emerald-700"
>
  Entrar
</Link>
          </div>

        </nav>
      </header>

      {/* Seção principal */}
      <main>
        <section className="bg-emerald-50 px-6 py-24 text-center">

          <span className="rounded-full bg-emerald-100 px-4 py-2 text-sm font-semibold text-emerald-700">
            Solidariedade com segurança
          </span>

          <h1 className="mx-auto mt-8 max-w-4xl text-4xl font-bold text-slate-900 md:text-6xl">
            Pequenas ações,
            <span className="block text-emerald-600">
              grandes transformações.
            </span>
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-slate-600">
            Conectamos pessoas que desejam ajudar a quem
            mais precisa, por meio de uma plataforma de
            doações desenvolvida com foco em segurança,
            transparência e responsabilidade.
          </p>

          <div className="mt-10 flex flex-wrap justify-center gap-4">

            <Link
  to="/cadastro"
  className="rounded-xl bg-emerald-600 px-8 py-4 font-semibold text-white transition hover:bg-emerald-700"
>
  Quero doar
</Link>

            <Link
  to="/cadastro"
  className="rounded-xl border-2 border-emerald-600 px-8 py-4 font-semibold text-emerald-700 transition hover:bg-emerald-100"
>
  Preciso de ajuda
</Link>

          </div>
        </section>

        {/* Como funciona */}
        <section id="sobre" className="mx-auto max-w-7xl px-6 py-20">

          <h2 className="text-center text-3xl font-bold text-slate-900">
            Como funciona?
          </h2>

          <p className="mt-3 text-center text-slate-500">
            A solidariedade começa com uma atitude.
          </p>

          <div className="mt-12 grid gap-6 md:grid-cols-3">

            <article className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
              <span className="text-3xl font-bold text-emerald-600">
                01
              </span>
              <h3 className="mt-4 text-xl font-bold">
                Cadastre-se
              </h3>
              <p className="mt-3 text-slate-600">
                Crie sua conta e escolha seu perfil de acesso.
              </p>
            </article>

            <article className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
              <span className="text-3xl font-bold text-emerald-600">
                02
              </span>
              <h3 className="mt-4 text-xl font-bold">
                Faça a diferença
              </h3>
              <p className="mt-3 text-slate-600">
                Realize doações simuladas ou solicite ajuda.
              </p>
            </article>

            <article className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
              <span className="text-3xl font-bold text-emerald-600">
                03
              </span>
              <h3 className="mt-4 text-xl font-bold">
                Segurança
              </h3>
              <p className="mt-3 text-slate-600">
                Uma plataforma com foco na proteção dos
                dados e no controle de acesso.
              </p>
            </article>

          </div>
        </section>
      </main>

      {/* Rodapé */}
      <footer className="bg-slate-900 px-6 py-10 text-center text-white">
        <h2 className="text-xl font-bold">
          Portal Solidário
        </h2>

        <p className="mt-3 text-sm text-slate-400">
          Portal de Doações com Acesso Seguro
        </p>

        <p className="mt-4 text-xs text-slate-400">
          Projeto acadêmico — Doações simuladas.
        </p>
      </footer>

    </div>
  )
}

export default Home

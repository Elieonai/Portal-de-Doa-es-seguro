import { Link } from 'react-router-dom'
import logo from '../assets/logo-je-solidario.png'

function Home() {
  return (
    <div className="min-h-screen bg-white">

      {/* Cabeçalho */}
      <header className="border-b border-brand-100 bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-6 py-4">

          <Link to="/" className="flex items-center gap-3">
            <img
              src={logo}
              alt="J&E Solidário"
              className="h-20 w-auto object-contain"
            />
          </Link>

          <nav className="flex items-center gap-6">
            <Link
              to="/"
              className="font-medium text-brand-900 hover:text-brand-600"
            >
              Início
            </Link>

            <a
              href="#sobre"
              className="font-medium text-brand-900 hover:text-brand-600"
            >
              Sobre
            </a>

            <Link
              to="/login"
              className="rounded-lg bg-brand-600 px-6 py-3 font-semibold text-white transition hover:bg-brand-700"
            >
              Entrar
            </Link>
          </nav>

        </div>
      </header>

      {/* Seção principal */}
      <main>
        <section className="bg-gradient-to-br from-brand-50 to-brand-100">
          <div className="mx-auto grid max-w-7xl items-center gap-12 px-6 py-20 md:grid-cols-2 md:py-28">

            <div>
              <span className="inline-block rounded-full bg-brand-100 px-4 py-2 text-sm font-semibold text-brand-800">
                Solidariedade com segurança
              </span>

              <h1 className="mt-6 text-4xl font-bold leading-tight text-brand-950 md:text-6xl">
                Pequenas ações,
                <span className="block text-brand-600">
                  grandes transformações.
                </span>
              </h1>

              <p className="mt-6 max-w-xl text-lg leading-relaxed text-slate-600">
                O J&E Solidário conecta pessoas que desejam
                ajudar a quem precisa de apoio, promovendo
                solidariedade, segurança e transparência.
              </p>

              <div className="mt-8 flex flex-wrap gap-4">
                <Link
                  to="/cadastro"
                  className="rounded-xl bg-brand-600 px-8 py-4 font-semibold text-white shadow-md transition hover:bg-brand-700"
                >
                  Quero doar
                </Link>

                <Link
                  to="/cadastro"
                  className="rounded-xl border-2 border-brand-600 bg-white px-8 py-4 font-semibold text-brand-700 transition hover:bg-brand-50"
                >
                  Preciso de ajuda
                </Link>
              </div>

              <p className="mt-6 text-sm text-slate-500">
                Projeto acadêmico • Doações simuladas
              </p>
            </div>

            <div className="flex justify-center">
              <div className="w-full max-w-md rounded-3xl bg-white p-8 shadow-xl">

                <img
                  src={logo}
                  alt="Logotipo J&E Solidário"
                  className="mx-auto w-full max-w-xs object-contain"
                />

                <div className="mt-6 border-t border-brand-100 pt-6 text-center">
                  <p className="text-xl font-bold text-brand-900">
                    Doar. Compartilhar. Transformar.
                  </p>

                  <p className="mt-2 text-sm text-slate-500">
                    Tecnologia que protege.
                    Solidariedade que transforma.
                  </p>
                </div>

              </div>
            </div>

          </div>
        </section>

        {/* Como funciona */}
        <section id="sobre" className="mx-auto max-w-7xl px-6 py-20">

          <div className="mb-12 text-center">
            <h2 className="text-3xl font-bold text-brand-950">
              Como funciona?
            </h2>

            <p className="mt-3 text-slate-600">
              Uma plataforma simples, acessível e segura.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-3">

            <article className="rounded-2xl border border-brand-100 bg-white p-8 shadow-sm">
              <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-brand-100 text-xl font-bold text-brand-700">
                01
              </div>

              <h3 className="text-xl font-bold text-brand-900">
                Cadastre-se
              </h3>

              <p className="mt-3 leading-relaxed text-slate-600">
                Crie sua conta como doador ou beneficiário
                e acesse seu painel personalizado.
              </p>
            </article>

            <article className="rounded-2xl border border-brand-100 bg-white p-8 shadow-sm">
              <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-red-50 text-xl font-bold text-solidarity-red">
                02
              </div>

              <h3 className="text-xl font-bold text-brand-900">
                Faça a diferença
              </h3>

              <p className="mt-3 leading-relaxed text-slate-600">
                Participe de campanhas solidárias ou
                solicite apoio por meio da plataforma.
              </p>
            </article>

            <article className="rounded-2xl border border-brand-100 bg-white p-8 shadow-sm">
              <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-brand-100 text-xl font-bold text-brand-700">
                03
              </div>

              <h3 className="text-xl font-bold text-brand-900">
                Segurança e confiança
              </h3>

              <p className="mt-3 leading-relaxed text-slate-600">
                Autenticação de usuários, controle de acesso
                por perfil e proteção das credenciais.
              </p>
            </article>

          </div>
        </section>

        {/* Chamada final */}
        <section className="bg-brand-900 px-6 py-16 text-center text-white">

          <h2 className="text-3xl font-bold">
            Juntos podemos transformar vidas.
          </h2>

          <p className="mx-auto mt-4 max-w-xl text-brand-100">
            Faça parte de uma comunidade que acredita
            no poder da solidariedade.
          </p>

          <Link
            to="/cadastro"
            className="mt-8 inline-block rounded-xl bg-white px-8 py-4 font-bold text-brand-900 transition hover:bg-brand-100"
          >
            Faça parte
          </Link>

        </section>
      </main>

      {/* Rodapé */}
      <footer className="bg-brand-950 px-6 py-8 text-center">

        <p className="text-lg font-bold text-white">
          J&E Solidário
        </p>

        <p className="mt-2 text-sm text-brand-200">
          Portal de Doações com Acesso Seguro
        </p>

        <p className="mt-4 text-xs text-brand-300">
          © 2026 J&E Solidário — Projeto acadêmico independente.
        </p>

        <p className="mt-2 text-xs text-brand-300">
          Ambiente demonstrativo. Nenhuma transação
          financeira real é realizada.
        </p>

      </footer>

    </div>
  )
}

export default Home
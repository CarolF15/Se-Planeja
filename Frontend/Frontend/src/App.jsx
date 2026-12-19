
import { useEffect, useState } from 'react'
import './App.css'

// Imagens da identidade visual
import bannerSePlaneja from './assets/banner-se-planeja.png'
import logoSePlaneja from './assets/logo-se-planeja.png'
import iconeSePlaneja from './assets/icone-se-planeja.png'
// Componente principal do Se Planeja
function App() {

  // Controla a tela que está sendo exibida.
  const [telaAtual, setTelaAtual] = useState('inicio')

  // Leva a usuária até a seção escolhida na página.
  function navegarPara(secao) {
    document.getElementById(secao)?.scrollIntoView({
      behavior: 'smooth'
    })
  }

  return (
    <main className="pagina-inicial" data-theme="light">

      {/* Tela de login e cadastro */}
      {telaAtual === 'acesso' && (
        <section className="tela-acesso">

          <div className="formulario-acesso">

            <h1>Bem-vinda de volta!</h1>

            <p>
              Entre na sua conta para continuar sua jornada.
            </p>

            <form>
              <label htmlFor="email-login">E-mail</label>
              <input
                type="email"
                id="email-login"
                placeholder="Digite seu e-mail"
              />

              <label htmlFor="senha-login">Senha</label>
              <input
                type="password"
                id="senha-login"
                placeholder="Digite sua senha"
              />

              <button type="submit">
                Entrar
              </button>
            </form>

            <p>
              Ainda não tem uma conta?{' '}
              <button
                type="button"
                onClick={() => setTelaAtual('cadastro')}
              >
                Cadastre-se aqui
              </button>
            </p>

          </div>

        </section>
      )}

      {/* Tela de cadastro */}
      {telaAtual === 'cadastro' && (
        <section className="tela-acesso">

          <div className="formulario-acesso">

            <h1>Vamos começar?</h1>

            <p>
              Crie sua conta e comece a organizar sua jornada.
            </p>

            <form>

              <label htmlFor="nome-cadastro">Nome completo</label>
              <input
                type="text"
                id="nome-cadastro"
                placeholder="Digite seu nome"
              />

              <label htmlFor="email-cadastro">E-mail</label>
              <input
                type="email"
                id="email-cadastro"
                placeholder="Digite seu e-mail"
              />

              <label htmlFor="senha-cadastro">Senha</label>
              <input
                type="password"
                id="senha-cadastro"
                placeholder="Digite sua senha"
              />

              <label htmlFor="confirmar-senha">Confirmar senha</label>
              <input
                type="password"
                id="confirmar-senha"
                placeholder="Confirme sua senha"
              />

              <button type="submit">
                Criar minha conta
              </button>

            </form>

            <p>
              Já tem uma conta?{' '}
              <button
                type="button"
                onClick={() => setTelaAtual('acesso')}
              >
                Faça login aqui
              </button>
            </p>

          </div>

        </section>
      )}

      {/* BANNER DE APRESENTAÇÃO */}

      {(telaAtual === 'inicio' || telaAtual === 'apresentacao') && (
        <>
      <section className="banner-principal">

        <img
          src={bannerSePlaneja}
          alt="Se Planeja — Seu futuro na tecnologia começa com você."
          className="imagem-banner"
        />

        <button
          className="botao-conhecer"
          onClick={() => navegarPara('apresentacao')}
        >
          Quero conhecer →
        </button>

      </section>

      <section className="apresentacao" id="apresentacao">

          {/* Apresentação */}
          <div className="apresentacao-intro">

            <h2 className="titulo-apresentacao">
              CONHEÇA A SE PLANEJA
            </h2>

            <p className="subtitulo-apresentacao">
              Seus estudos com direção, organização e propósito.
            </p>

            <p>
              A Se Planeja é um sistema de organização de estudos
              desenvolvido para mulheres que desejam ingressar ou
              estão em transição de carreira para a área de tecnologia.
            </p>

            <p>
              Sabemos que começar nessa jornada pode ser desafiador.
              São muitas tecnologias para conhecer, cursos para
              acompanhar, conteúdos para estudar e, muitas vezes,
              pouco tempo disponível para conciliar tudo isso com a rotina.
            </p>

            <p>
              Por isso, a Se Planeja foi pensada para ajudar você
              a transformar seus objetivos em passos possíveis.
            </p>

          </div>

          {/* Funcionalidades */}
          <div className="funcionalidades">

            <h3>O que você pode fazer com a Se Planeja?</h3>

            <div className="grade-funcionalidades">

              <article className="cartao-funcionalidade">
                <span className="numero-funcionalidade">01</span>
                <h4>Organizar seus estudos</h4>
                <p>
                  Cadastre matérias, conteúdos e atividades
                  em um só lugar.
                </p>
              </article>

              <article className="cartao-funcionalidade">
                <span className="numero-funcionalidade">02</span>
                <h4>Definir prioridades</h4>
                <p>
                  Identifique o que precisa de mais atenção
                  considerando prazos, dificuldades e tempo disponível.
                </p>
              </article>

              <article className="cartao-funcionalidade">
                <span className="numero-funcionalidade">03</span>
                <h4>Planejar sua rotina</h4>
                <p>
                  Gere um cronograma de estudos de acordo
                  com sua disponibilidade.
                </p>
              </article>

              <article className="cartao-funcionalidade">
                <span className="numero-funcionalidade">04</span>
                <h4>Praticar o que aprendeu</h4>
                <p>
                  Utilize exercícios para testar seus conhecimentos.
                </p>
              </article>

              <article className="cartao-funcionalidade">
                <span className="numero-funcionalidade">05</span>
                <h4>Acompanhar sua evolução</h4>
                <p>
                  Consulte seu desempenho e identifique
                  o que precisa ser revisado.
                </p>
              </article>

              <article className="cartao-funcionalidade">
                <span className="numero-funcionalidade">06</span>
                <h4>Reorganizar seus estudos</h4>
                <p>
                  Ajuste seu planejamento quando sua rotina mudar
                  ou surgirem imprevistos.
                </p>
              </article>

            </div>

          </div>

          {/* Mensagem final */}
          <div className="mensagem-final">

            <h3>
              Você não precisa aprender tudo de uma vez.
            </h3>

            <p>
              Precisa de um caminho que faça sentido para você.
            </p>

            <span>
              Seu caminho, seu ritmo, suas conquistas.
            </span>

            {/* Botão para iniciar a jornada na Se Planeja */}
            <button
              className="botao-primeiro-passo"
              onClick={() => setTelaAtual('cadastro')}
            >
              Quero dar o primeiro passo →
            </button>

          </div>

      </section>
        </>
      )}

      {/* DASHBOARD — VISÃO GERAL */}

      {telaAtual === 'dashboard' && (
      <section id="painel" className="dashboard">

        {/* MENU LATERAL */}

        <aside className="menu-lateral">
          <div className="menu-logo">
            <img
              src={logoSePlaneja}
              alt="Se Planeja"
              className="imagem-logo"
            />
          </div>

          <nav className="menu-navegacao">
            <p className="menu-titulo">MENU PRINCIPAL</p>

            <a href="#painel" className="menu-item ativo">
              <span>⌂</span>
              Visão geral
            </a>

            <a href="#materias" className="menu-item">
              <span>▤</span>
              Matérias
            </a>

            <a href="#cronograma" className="menu-item">
              <span>▦</span>
              Cronograma
            </a>

            <a href="#atividades" className="menu-item">
              <span>✓</span>
              Atividades
            </a>

            <a href="#exercicios" className="menu-item">
              <span>✎</span>
              Exercícios
            </a>

            <a href="#progresso" className="menu-item">
              <span>◷</span>
              Meu progresso
            </a>
          </nav>

          <div className="menu-rodape">
            <p>Cada passo importa.</p>
            <span>Você está construindo seu futuro, no seu ritmo.</span>
          </div>
        </aside>

        {/* CONTEÚDO PRINCIPAL */}

        <div className="dashboard-conteudo">

          {/* CABEÇALHO */}

          <header className="dashboard-cabecalho">
            <div>
              <span className="cabecalho-etiqueta">
                SEU ESPAÇO DE APRENDIZADO
              </span>

              <h2>Olá, vamos estudar?</h2>

              <p>
                Um novo dia para aprender e avançar na sua jornada.
              </p>
            </div>

            <div className="perfil-usuario">

              <span>Modo demonstração</span>
              <div className="avatar-usuario">S</div>
            </div>
          </header>

          {/* CARTÕES DE RESUMO */}

          <section className="resumo-estudos">
            <article className="card-resumo">
              <span>Matérias cadastradas</span>
              <strong>4</strong>
              <p>Suas áreas de aprendizado</p>
            </article>

            <article className="card-resumo">
              <span>Atividades pendentes</span>
              <strong>3</strong>
              <p>O que ainda precisa ser feito</p>
            </article>

            <article className="card-resumo">
              <span>Horas disponíveis</span>
              <strong>2h</strong>
              <p>Tempo disponível para estudar</p>
            </article>

            <article className="card-resumo">
              <span>Progresso dos estudos</span>
              <strong>65%</strong>
              <p>Seu desenvolvimento até aqui</p>
            </article>
          </section>

          {/* AVISO DE PLANEJAMENTO */}

          <div className="aviso-planejamento">
            <span>!</span>
            <p>
              Seu planejamento está um pouquinho cheio.
              Vamos reorganizar?
            </p>
          </div>

          {/* PLANO DE HOJE E EVOLUÇÃO */}

          <section className="dashboard-secao">
            <div className="area-planejamento">

              {/* SEU PLANO DE HOJE */}

              <article className="card-planejamento plano-hoje">
                <div className="secao-cabecalho">
                  <h3>Seu plano de hoje</h3>
                  <p>Pequenos passos fazem a diferença.</p>
                </div>

                <div className="atividade-item">
                  <span className="atividade-checkbox">✓</span>
                  <div className="atividade-info">
                    <h4>Introdução ao JavaScript</h4>
                    <p>Programação • 60 minutos</p>
                    <span className="status-concluida">Concluída</span>
                  </div>
                </div>

                <div className="atividade-item">
                  <span className="atividade-checkbox pendente"></span>
                  <div className="atividade-info">
                    <h4>Estudar estruturas de repetição</h4>
                    <p>JavaScript • 45 minutos</p>
                    <span className="status-andamento">Em andamento</span>
                  </div>
                </div>

                <div className="atividade-item">
                  <span className="atividade-checkbox pendente"></span>
                  <div className="atividade-info">
                    <h4>Resolver exercícios de lógica</h4>
                    <p>Lógica de programação • 30 minutos</p>
                    <span className="status-pendente">Pendente</span>
                  </div>
                </div>
              </article>

              {/* MINHA EVOLUÇÃO */}

              <article className="card-planejamento evolucao">
                <div className="secao-cabecalho">
                  <h3>Minha evolução</h3>
                  <p>Acompanhe seu ritmo de estudos.</p>
                </div>

                <div className="progresso-cabecalho">
                  <span>Progresso geral</span>
                  <strong>65%</strong>
                </div>

                <div className="barra-progresso">
                  <div className="barra-progresso-preenchida"></div>
                </div>

                <div className="resultado-exercicios">
                  <span>Resultados dos exercícios</span>
                  <strong>80%</strong>
                  <p>de aproveitamento nas atividades realizadas</p>
                </div>

                <div className="mensagem-evolucao">
                  Cada passo conta. Continue no seu ritmo!
                </div>
              </article>
            </div>
          </section>

          {/* GRÁFICO SEMANAL */}

          <section className="dashboard-secao card-semanal" id="progresso">
            <div className="secao-cabecalho">
              <h3>Seu ritmo durante a semana</h3>
              <p>Visualize sua dedicação aos estudos.</p>
            </div>

            <div className="grafico-semanal">
              <div className="dia-grafico">
                <div className="barra-grafico segunda"></div>
                <span>Seg</span>
              </div>

              <div className="dia-grafico">
                <div className="barra-grafico terca"></div>
                <span>Ter</span>
              </div>

              <div className="dia-grafico">
                <div className="barra-grafico quarta"></div>
                <span>Qua</span>
              </div>

              <div className="dia-grafico">
                <div className="barra-grafico quinta"></div>
                <span>Qui</span>
              </div>

              <div className="dia-grafico">
                <div className="barra-grafico sexta"></div>
                <span>Sex</span>
              </div>

              <div className="dia-grafico">
                <div className="barra-grafico sabado"></div>
                <span>Sáb</span>
              </div>

              <div className="dia-grafico">
                <div className="barra-grafico domingo"></div>
                <span>Dom</span>
              </div>
            </div>
          </section>

        </div>
      </section>
      )}
    </main>
  )
}

export default App

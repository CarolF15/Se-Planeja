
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

  // Dados preenchidos no formulário de cadastro.
  const [nome, setNome] = useState('')
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [confirmarSenha, setConfirmarSenha] = useState('')

  // Armazena os dados do formulário de login.
  const [emailLogin, setEmailLogin] = useState('')
  const [senhaLogin, setSenhaLogin] = useState('')

  // Armazena a mensagem de retorno do cadastro.
  const [mensagemCadastro, setMensagemCadastro] = useState('')

  // Armazena os dados da usuária autenticada.
  const [usuarioLogado, setUsuarioLogado] = useState(null)

  // Armazena as matérias cadastradas pela usuária.
  const [materias, setMaterias] = useState([])

  // Armazena as atividades cadastradas pela usuária.
  const [atividades, setAtividades] = useState([])

  // Armazena a disponibilidade semanal da usuária.
  const [disponibilidade, setDisponibilidade] = useState([])

  // Armazena os estudos agendados no cronograma.
  const [cronograma, setCronograma] = useState([])

  // Realiza as validações iniciais do cadastro.
  const cadastrarUsuario = async () => {
    if (!nome || !email || !senha || !confirmarSenha) {
      alert('Preencha todos os campos.')
      return
    }

    if (senha !== confirmarSenha) {
      alert('As senhas não são iguais.')
      return
    }

    try {
      // Envia os dados do formulário para o backend.
      const resposta = await fetch('http://localhost:3001/usuarios', {
        method: 'POST',

        // Informa que os dados serão enviados em JSON.
        headers: {
          'Content-Type': 'application/json'
        },

        // Converte os dados do cadastro para JSON.
        body: JSON.stringify({
          nome,
          email,
          senha
        })
      })

      // Converte a resposta do servidor para JSON.
      const dados = await resposta.json()

      // Verifica se o cadastro foi realizado.
      if (!resposta.ok) {
        alert(dados.mensagem || 'Não foi possível realizar o cadastro.')
        return
      }

      // Limpa os campos após o cadastro bem-sucedido.
      setNome('')
      setEmail('')
      setSenha('')
      setConfirmarSenha('')

      setMensagemCadastro(dados.mensagem)

    } catch (erro) {
      console.error('Erro ao cadastrar:', erro)
      alert('Não foi possível conectar ao servidor.')
    }
  }

  // Realiza o login da usuária.
  const fazerLogin = async (e) => {
    // Impede que a página seja recarregada pelo formulário.
    e.preventDefault()

    // Verifica se os campos foram preenchidos.
    if (!emailLogin || !senhaLogin) {
      alert('Informe seu e-mail e sua senha.')
      return
    }

    try {
      // Envia o e-mail e a senha para o backend.
      const resposta = await fetch('http://localhost:3001/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          email: emailLogin,
          senha: senhaLogin
        })
      })

      // Converte a resposta do backend para JSON.
      const dados = await resposta.json()

      // Verifica se o login foi realizado com sucesso.
      if (!resposta.ok) {
        alert(dados.mensagem)
        return
      }

      // Guarda o token de autenticação no navegador.
      localStorage.setItem('token', dados.token)

      // Guarda os dados da usuária autenticada.
      localStorage.setItem('usuario', JSON.stringify(dados.usuario))

      // Atualiza os dados da usuária no React.
      setUsuarioLogado(dados.usuario)

      // Busca as matérias da usuária.
      buscarMaterias(dados.token)

      // Busca as atividades da usuária.
      buscarAtividades(dados.token)

      // Busca a disponibilidade da usuária.
      buscarDisponibilidade(dados.token)

      // Busca o cronograma da usuária.
      buscarCronograma(dados.token)

      // Atualiza a tela para o dashboard.
      setTelaAtual('dashboard')

    } catch (erro) {
      // Informa quando não for possível conectar ao backend.
      alert('Não foi possível conectar ao servidor.')
      console.error('Erro ao realizar login:', erro)
    }
  }

  // Verifica se a usuária possui um token válido.
  const verificarAutenticacao = async () => {
    // Recupera o token salvo no navegador.
    const token = localStorage.getItem('token')

    // Se não existir token, não permite acessar o dashboard.
    if (!token) {
      setTelaAtual('acesso')
      return
    }

    try {
      // Envia o token para o backend validar.
      const resposta = await fetch('http://localhost:3001/perfil', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })

      // Se o token for inválido ou estiver expirado,
      // remove os dados salvos e volta para o login.
      if (!resposta.ok) {
        // Remove os dados quando o token não for válido.
        localStorage.removeItem('token')
        localStorage.removeItem('usuario')
        setTelaAtual('acesso')
      } else {
        // Recupera os dados da usuária salvos no navegador.
        const usuarioSalvo = localStorage.getItem('usuario')

        if (usuarioSalvo) {
          setUsuarioLogado(JSON.parse(usuarioSalvo))
        }

        // Busca as matérias usando o token validado.
        buscarMaterias(token)

        // Busca as atividades usando o token validado.
        buscarAtividades(token)

        // Busca a disponibilidade usando o token validado.
        buscarDisponibilidade(token)

        // Busca o cronograma usando o token validado.
        buscarCronograma(token)

        // Mantém a usuária autenticada no dashboard.
        setTelaAtual('dashboard')
      }

    } catch (erro) {
      console.error('Erro ao verificar autenticação:', erro)
    }
  }

  // Encerra a sessão da usuária.
  const fazerLogout = () => {
    // Remove o token de autenticação.
    localStorage.removeItem('token')

    // Remove os dados da usuária.
    localStorage.removeItem('usuario')

    // Retorna para a tela inicial.
    setTelaAtual('inicio')
  }

  // Busca as matérias cadastradas pela usuária.
  const buscarMaterias = async (token) => {
    try {
      // Solicita as matérias ao backend.
      const resposta = await fetch('http://localhost:3001/materias', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })

      // Converte a resposta para JSON.
      const dados = await resposta.json()

      // Mostra no console o que o backend enviou.
      console.log('Matérias recebidas do backend:', dados.materias)

      // Verifica se a consulta foi realizada com sucesso.
      if (!resposta.ok) {
        console.error('Erro ao buscar matérias:', dados.mensagem)
        return
      }

      // Atualiza a lista de matérias no React.
      setMaterias(dados.materias)

    } catch (erro) {
      console.error('Erro ao conectar com o servidor:', erro)
    }
  }

  // Busca as atividades cadastradas pela usuária.
  const buscarAtividades = async (token) => {
    try {
      // Solicita as atividades ao backend.
      const resposta = await fetch('http://localhost:3001/atividades', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })

      // Converte a resposta para JSON.
      const dados = await resposta.json()

      // Verifica se a consulta foi realizada com sucesso.
      if (!resposta.ok) {
        console.error('Erro ao buscar atividades:', dados.mensagem)
        return
      }

      // Atualiza a lista de atividades no React.
      setAtividades(dados.atividades)

    } catch (erro) {
      console.error('Erro ao conectar com o servidor:', erro)
    }
  }

  // Busca a disponibilidade semanal da usuária.
  const buscarDisponibilidade = async (token) => {
    try {
      // Solicita a disponibilidade ao backend.
      const resposta = await fetch('http://localhost:3001/disponibilidade', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })

      // Converte a resposta para JSON.
      const dados = await resposta.json()

      // Verifica se a consulta foi realizada com sucesso.
      if (!resposta.ok) {
        console.error('Erro ao buscar disponibilidade:', dados.mensagem)
        return
      }

      // Atualiza a disponibilidade no React.
      setDisponibilidade(dados.disponibilidade)

    } catch (erro) {
      console.error('Erro ao conectar com o servidor:', erro)
    }
  }

  // Busca os estudos agendados no cronograma.
  const buscarCronograma = async (token) => {
    try {
      // Solicita o cronograma ao backend.
      const resposta = await fetch('http://localhost:3001/cronograma', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })

      // Converte a resposta para JSON.
      const dados = await resposta.json()

      // Verifica se a consulta foi realizada com sucesso.
      if (!resposta.ok) {
        console.error('Erro ao buscar cronograma:', dados.mensagem)
        return
      }

      // Atualiza o cronograma no React.
      setCronograma(dados.cronograma)

    } catch (erro) {
      console.error('Erro ao conectar com o servidor:', erro)
    }
  }

  // Verifica a autenticação quando a aplicação é carregada.
  useEffect(() => {
    verificarAutenticacao()
  }, [])

  // Leva a usuária até a seção escolhida na página.
  function navegarPara(secao) {
    document.getElementById(secao)?.scrollIntoView({
      behavior: 'smooth'
    })
  }

  // Seleciona somente os estudos que ainda não foram concluídos.
  const estudosPendentes = cronograma
    .filter(estudo => !estudo.concluida)
    .sort((a, b) => new Date(a.data_estudo) - new Date(b.data_estudo))

  // Calcula o total de horas disponíveis na semana.
  const totalHorasDisponiveis = disponibilidade.reduce(
    (total, dia) => total + Number(dia.horas_disponiveis),
    0
  )

  // Calcula o percentual de atividades concluídas.
  const progressoEstudos = atividades.length > 0
    ? Math.round(
        (atividades.filter(
          atividade => atividade.status === 'concluida'
        ).length / atividades.length) * 100
      )
    : 0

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

            <form onSubmit={fazerLogin}>
              <label htmlFor="email-login">E-mail</label>
              <input
                type="email"
                id="email-login"
                placeholder="Digite seu e-mail"
                value={emailLogin}
                onChange={(e) => setEmailLogin(e.target.value)}
              />

              <label htmlFor="senha-login">Senha</label>
              <input
                type="password"
                id="senha-login"
                placeholder="Digite sua senha"
                value={senhaLogin}
                onChange={(e) => setSenhaLogin(e.target.value)}
              />

              <button type="submit">
                Entrar
              </button>
            </form>

            <button
              type="button"
              className="botao-voltar-inicio"
              onClick={() => setTelaAtual('inicio')}
            >
              ← Voltar ao início
            </button>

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

              {mensagemCadastro && (
                <p className="mensagem-sucesso">
                  {mensagemCadastro}
                </p>
              )}
              <label htmlFor="nome-cadastro">Nome completo</label>
              <input
                type="text"
                id="nome-cadastro"
                placeholder="Digite seu nome"
                value={nome}
                onChange={(e) => setNome(e.target.value)}
              />

              <label htmlFor="email-cadastro">E-mail</label>
              <input
                type="email"
                id="email-cadastro"
                placeholder="Digite seu e-mail"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />

              <label htmlFor="senha-cadastro">Senha</label>
              <input
                type="password"
                id="senha-cadastro"
                placeholder="Crie uma senha"
                value={senha}
                onChange={(e) => setSenha(e.target.value)}
              />

              <label htmlFor="confirmar-senha">Confirmar senha</label>
              <input
                type="password"
                id="confirmar-senha"
                placeholder="Confirme sua senha"
                value={confirmarSenha}
                onChange={(e) => setConfirmarSenha(e.target.value)}
              />

              <button type="submit" onClick={cadastrarUsuario}>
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
      <header className="cabecalho-inicial">
        <img
          src={logoSePlaneja}
          alt="Logo da Se Planeja"
          className="logo-cabecalho"
        />

        <nav className="navegacao-inicial">
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          >
            Início
          </button>

          <button
            type="button"
            onClick={() => navegarPara('apresentacao')}
          >
            Conheça a plataforma
          </button>

          <button
            type="button"
            className="botao-entrar"
            onClick={() => setTelaAtual('acesso')}
          >
            Entrar
          </button>
        </nav>
      </header>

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
            <div className="perfil-usuario">
              <span>{usuarioLogado?.nome || 'Usuária'}</span>

              <div className="avatar-usuario">
                {usuarioLogado?.nome?.charAt(0).toUpperCase() || 'U'}
              </div>

              <button
                type="button"
                onClick={fazerLogout}
                className="botao-sair"
              >
                Sair
              </button>
            </div>
          </header>

          <div className="dashboard-boas-vindas">
            <span className="cabecalho-etiqueta">
              SEU ESPAÇO DE APRENDIZADO
            </span>

            <h2>Olá, vamos estudar?</h2>

            <p>
              Um novo dia para aprender e avançar na sua jornada.
            </p>
          </div>

          {/* CARTÕES DE RESUMO */}

          <section className="resumo-estudos">
            <article className="card-resumo">
              <span>Matérias cadastradas</span>
              <strong>{materias.length}</strong>
              <p>Suas áreas de aprendizado</p>
            </article>

            <article className="card-resumo">
              <span>Atividades pendentes</span>
              <strong>{atividades.length}</strong>
              <p>O que ainda precisa ser feito</p>
            </article>

            <article className="card-resumo">
              <span>Horas disponíveis</span>
              <strong>{totalHorasDisponiveis}h</strong>
              <p>Tempo disponível para estudar</p>
            </article>

            <article className="card-resumo">
              <span>Progresso dos estudos</span>
              <strong>{progressoEstudos}%</strong>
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

                {estudosPendentes.length > 0 ? (
                  estudosPendentes.map(estudo => (
                    <div className="atividade-item" key={estudo.id}>
                      <span className="atividade-checkbox pendente"></span>

                      <div className="atividade-info">
                        <h4>{estudo.titulo}</h4>

                        <p>
                          {estudo.materia} • {estudo.duracao_minutos} minutos
                        </p>

                        <span className="status-pendente">
                          {new Date(estudo.data_estudo).toLocaleDateString('pt-BR')}
                        </span>
                      </div>
                    </div>
                  ))
                ) : (
                  <p>Você ainda não tem estudos pendentes no cronograma. Que tal organizar seu próximo passo?</p>
                )}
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

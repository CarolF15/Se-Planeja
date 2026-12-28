
import { useEffect, useRef, useState } from 'react'
import './App.css'

// Imagens da identidade visual
import bannerSePlaneja from './assets/banner-se-planeja.png'
import logoSePlaneja from './assets/logo-se-planeja.png'
import iconeSePlaneja from './assets/icone-se-planeja.png'

function FeedbackMessage({ feedback, onDismiss }) {
  useEffect(() => {
    if (!feedback || feedback.tipo === 'erro' || feedback.tipo === 'aviso') return undefined
    const timer = window.setTimeout(onDismiss, 5000)
    return () => window.clearTimeout(timer)
  }, [feedback, onDismiss])

  if (!feedback) return null
  const icones = { sucesso: '✓', erro: '!', aviso: '△', informacao: 'i' }
  const urgente = feedback.tipo === 'erro' || feedback.tipo === 'aviso'

  return (
    <div className={`feedback-integrado feedback-${feedback.tipo}`} role={urgente ? 'alert' : 'status'} aria-live={urgente ? 'assertive' : 'polite'}>
      <span className="feedback-icone" aria-hidden="true">{icones[feedback.tipo] || icones.informacao}</span>
      <p>{feedback.mensagem}</p>
      <button type="button" className="feedback-fechar" onClick={onDismiss} aria-label="Dispensar mensagem">×</button>
    </div>
  )
}

function ConfirmationDialog({ confirmation, onCancel, onConfirm }) {
  const cancelRef = useRef(null)
  const confirmRef = useRef(null)

  useEffect(() => {
    if (!confirmation) return undefined
    cancelRef.current?.focus()
    return undefined
  }, [confirmation])

  if (!confirmation) return null

  const handleKeyDown = evento => {
    if (evento.key === 'Escape' && !confirmation.submitting) {
      evento.preventDefault()
      onCancel()
    } else if (evento.key === 'Tab') {
      const first = cancelRef.current
      const last = confirmRef.current
      if (evento.shiftKey && document.activeElement === first) {
        evento.preventDefault()
        last?.focus()
      } else if (!evento.shiftKey && document.activeElement === last) {
        evento.preventDefault()
        first?.focus()
      }
    }
  }

  return (
    <div className="confirmacao-overlay" onMouseDown={evento => { if (evento.target === evento.currentTarget && !confirmation.submitting) onCancel() }}>
      <section className="confirmacao-dialogo" role="dialog" aria-modal="true" aria-labelledby="confirmacao-titulo" aria-describedby="confirmacao-descricao" onKeyDown={handleKeyDown}>
        <h2 id="confirmacao-titulo">{confirmation.titulo}</h2>
        <p id="confirmacao-descricao">{confirmation.descricao}</p>
        <div className="confirmacao-acoes">
          <button ref={cancelRef} type="button" className="confirmacao-cancelar" onClick={onCancel} disabled={confirmation.submitting}>Cancelar</button>
          <button ref={confirmRef} type="button" className="confirmacao-confirmar" onClick={onConfirm} disabled={confirmation.submitting}>
            {confirmation.submitting ? 'Aguarde…' : confirmation.textoConfirmacao}
          </button>
        </div>
      </section>
    </div>
  )
}


const TUTORIAIS_POR_PAGINA = {
  painel: { titulo: 'Visão geral', etapas: [
    { alvo: '.resumo-estudos', titulo: 'Acompanhe seu resumo', texto: 'Estes cartões mostram suas jornadas cadastradas, atividades pendentes e progresso geral.' },
    { alvo: '.plano-hoje', titulo: 'Veja o que estudar hoje', texto: 'Aqui ficam as atividades previstas para hoje. Quando terminar, use Concluir. Se precisar, você pode reabrir uma atividade.' },
    { alvo: '.minhas-praticas', titulo: 'Retome suas práticas', texto: 'Este resumo mostra suas práticas recentes. Use Ver histórico completo para consultar todos os resultados.' }
  ] },
  materias: { titulo: 'Jornadas de aprendizagem', etapas: [
    { alvo: '#materias .secao-cabecalho button', titulo: 'Comece uma jornada', texto: 'Clique em + Nova jornada para abrir o formulário de cadastro.' },
    { alvo: '#materias', titulo: 'Preencha os dados', texto: 'Informe nome, objetivo, nível de conhecimento e como deseja definir os conteúdos. Depois, clique em Criar jornada.' },
    { alvo: '.lista-materias', titulo: 'Gerencie suas jornadas', texto: 'As jornadas cadastradas aparecem aqui. Use Editar para atualizar as informações ou a ação de exclusão quando necessário.' }
  ] },
  atividades: { titulo: 'Plano de estudos', etapas: [
    { alvo: '#materia-planejamento-ia', titulo: 'Escolha uma jornada', texto: 'Selecione a jornada para a qual deseja organizar atividades. O nível é preenchido automaticamente, mas pode ser ajustado.' },
    { alvo: '.botao-planejamento-principal', titulo: 'Gere sugestões', texto: 'Descreva o que deseja estudar e clique em Gerar sugestões. Revise as propostas antes de adicioná-las ao plano.' },
    { alvo: '.secao-atividades', titulo: 'Acompanhe suas atividades', texto: 'As atividades salvas aparecem aqui. Confira conteúdo, prazo, dificuldade e tempo estimado; use as ações disponíveis para editar ou arquivar.' }
  ] },
  estudos: { titulo: 'Meu espaço de estudos', etapas: [
    { alvo: '.lista-conteudos-estudo', titulo: 'Escolha um conteúdo', texto: 'Seus conteúdos aparecem nesta lista. Clique em Abrir conteúdo na atividade que deseja estudar.' },
    { alvo: '.painel-material-estudo', titulo: 'Consulte o material', texto: 'Depois de selecionar uma atividade, o material salvo aparece neste painel. Se ainda não houver material, você poderá solicitar a geração.' },
    { alvo: '.painel-material-estudo', titulo: 'Prepare seu material', texto: 'Clique em Gerar material de estudo para criar uma explicação organizada, com objetivos, exemplos, resumo e referências.' }
  ] },
  cronograma: { titulo: 'Agenda de estudos', etapas: [
    { alvo: '.disponibilidade-semanal', titulo: 'Informe seus horários', texto: 'Ajuste os horários de início e fim em cada dia. Você pode adicionar mais de um intervalo por dia.' },
    { alvo: '.botao-salvar-disponibilidade', titulo: 'Salve sua disponibilidade', texto: 'Depois de preencher os horários, clique em Salvar disponibilidade para registrar sua rotina.' },
    { alvo: '.botao-gerar-cronograma', titulo: 'Organize sua agenda', texto: 'Clique em Organizar minha agenda para distribuir as atividades conforme o tempo disponível. O resultado aparece na lista abaixo.' }
  ] },
  exercicios: { titulo: 'Práticas', etapas: [
    { alvo: '#atividade-exercicios', titulo: 'Selecione uma atividade', texto: 'Escolha o conteúdo que deseja revisar. As questões serão criadas com base na atividade selecionada.' },
    { alvo: '.secao-materias form button[type="submit"]', titulo: 'Gere as questões', texto: 'Clique em Gerar exercícios. Quando as questões aparecerem, leia cada enunciado e marque uma alternativa.' },
    { alvo: '.secao-materias', titulo: 'Envie suas respostas', texto: 'Depois de responder, clique em Enviar respostas para conferir pontuação, gabarito e explicações.' }
  ] },
  progresso: { titulo: 'Minha evolução', etapas: [
    { alvo: '.secao-historico-praticas', titulo: 'Consulte seu histórico', texto: 'Esta página reúne as práticas concluídas. Se ainda não houver tentativas, o histórico ficará vazio até você finalizar a primeira prática.' },
    { alvo: '.lista-grupos-historico-praticas', titulo: 'Veja os resultados por jornada', texto: 'As tentativas ficam organizadas por jornada. Cada registro representa uma tentativa, inclusive quando você pratica o mesmo conteúdo mais de uma vez.' },
    { alvo: '.detalhes-historico-pratica', titulo: 'Acompanhe seus resultados', texto: 'Confira o percentual de acertos e a data de cada tentativa. Use essas informações para identificar assuntos que merecem revisão.' }
  ] }
}

function AjudaContextual({ area, onFechar }) {
  const tutorial = TUTORIAIS_POR_PAGINA[area] || TUTORIAIS_POR_PAGINA.painel
  const [indice, setIndice] = useState(0)
  const [posicao, setPosicao] = useState(null)
  const etapa = tutorial.etapas[indice]

  useEffect(() => {
    let ativo = true
    let frame
    const localizar = () => {
      const elemento = document.querySelector(etapa.alvo)
      if (!elemento) { setPosicao(null); return }
      elemento.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'nearest' })
      frame = window.requestAnimationFrame(() => {
        if (!ativo) return
        const r = elemento.getBoundingClientRect()
        setPosicao({ top: Math.max(8, r.top - 5), left: Math.max(8, r.left - 5), width: Math.min(r.width + 10, window.innerWidth - 16), height: Math.min(r.height + 10, window.innerHeight - 16) })
      })
    }
    const timer = window.setTimeout(localizar, 100)
    window.addEventListener('resize', localizar)
    window.addEventListener('scroll', localizar, true)
    return () => {
      ativo = false
      window.clearTimeout(timer)
      if (frame) window.cancelAnimationFrame(frame)
      window.removeEventListener('resize', localizar)
      window.removeEventListener('scroll', localizar, true)
    }
  }, [etapa])

  return (
    <div className="tour-guia-overlay" role="presentation">
      {posicao && <div className="tour-guia-destaque" style={{ top: posicao.top, left: posicao.left, width: posicao.width, height: posicao.height }} />}
      <section className="tour-guia-cartao" role="dialog" aria-modal="true" aria-labelledby="tour-pagina-titulo">
        <div className="tour-guia-progresso"><span>COMO USAR ESTA PÁGINA</span><span>{indice + 1} de {tutorial.etapas.length}</span></div>
        <h2 id="tour-pagina-titulo">{etapa.titulo}</h2>
        <p>{etapa.texto}</p>
        {!posicao && <small>Este recurso pode não estar visível até que uma etapa anterior seja realizada.</small>}
        <div className="tour-guia-acoes">
          <button type="button" className="tour-guia-pular" onClick={onFechar}>Fechar tutorial</button>
          <div>
            <button type="button" onClick={() => setIndice(i => Math.max(0, i - 1))} disabled={indice === 0}>Anterior</button>
            <button type="button" className="tour-guia-avancar" onClick={() => indice === tutorial.etapas.length - 1 ? onFechar() : setIndice(i => i + 1)}>{indice === tutorial.etapas.length - 1 ? 'Concluir' : 'Próximo'}</button>
          </div>
        </div>
      </section>
    </div>
  )
}

const ETAPAS_GUIA = [
  { pagina: 'painel', alvo: '[data-tour="painel"]', titulo: 'Visão geral', texto: 'Este é seu painel. Aqui você acompanha um resumo das jornadas, atividades pendentes e progresso.' },
  { pagina: 'materias', alvo: '[data-tour="materias"]', titulo: 'Jornadas de aprendizagem', texto: 'Cadastre as áreas que deseja aprender. Cada jornada reúne matérias e objetivos de aprendizagem.' },
  { pagina: 'atividades', alvo: '[data-tour="atividades"]', titulo: 'Plano de estudos', texto: 'Organize o que precisa estudar em atividades. Revise os conteúdos, prazos, dificuldades e tempos estimados.' },
  { pagina: 'cronograma', alvo: '[data-tour="cronograma"]', titulo: 'Agenda de estudos', texto: 'Informe seus horários disponíveis e gere um cronograma compatível com sua rotina. Você pode acompanhar as atividades por aqui.' },
  { pagina: 'estudos', alvo: '[data-tour="estudos"]', titulo: 'Meu espaço de estudos', texto: 'Abra uma atividade e gere seu material de estudo. A explicação fica salva para você consultar novamente.' },
  { pagina: 'exercicios', alvo: '[data-tour="exercicios"]', titulo: 'Práticas', texto: 'Depois de estudar, gere questões relacionadas ao conteúdo, responda e envie para ver sua correção.' },
  { pagina: 'progresso', alvo: '[data-tour="progresso"]', titulo: 'Minha evolução', texto: 'Consulte seu histórico de práticas e acompanhe seus resultados ao longo da jornada.' }
]

function TourGuiado({ indice, onProximo, onAnterior, onFechar }) {
  const etapa = ETAPAS_GUIA[indice]
  const [posicao, setPosicao] = useState(null)

  useEffect(() => {
    let ativo = true
    setPosicao(null)
    const localizar = () => {
      const elemento = document.querySelector(etapa.alvo)
      if (!elemento) return
      const retangulo = elemento.getBoundingClientRect()
      if (ativo) setPosicao({
        top: Math.max(12, retangulo.top),
        left: Math.max(12, retangulo.left),
        width: retangulo.width,
        height: retangulo.height
      })
    }
    const frame = window.requestAnimationFrame(localizar)
    window.addEventListener('resize', localizar)
    window.addEventListener('scroll', localizar, true)
    const observador = new MutationObserver(localizar)
    observador.observe(document.body, { childList: true, subtree: true })
    return () => {
      ativo = false
      window.cancelAnimationFrame(frame)
      window.removeEventListener('resize', localizar)
      window.removeEventListener('scroll', localizar, true)
      observador.disconnect()
    }
  }, [etapa])

  return (
    <div className="tour-guia-overlay" role="presentation">
      {posicao && <div className="tour-guia-destaque" style={{ top: posicao.top, left: posicao.left, width: posicao.width, height: posicao.height }} />}
      <section className="tour-guia-cartao" role="dialog" aria-modal="true" aria-labelledby="tour-guia-titulo">
        <div className="tour-guia-progresso"><span>CONHEÇA O SE PLANEJA</span><span>{indice + 1} de {ETAPAS_GUIA.length}</span></div>
        <h2 id="tour-guia-titulo">{etapa.titulo}</h2>
        <p>{etapa.texto}</p>
        {!posicao && <small>Carregando esta área da plataforma…</small>}
        <div className="tour-guia-acoes">
          <button type="button" className="tour-guia-pular" onClick={onFechar}>Pular tour</button>
          <div>
            <button type="button" onClick={onAnterior} disabled={indice === 0}>Anterior</button>
            <button type="button" className="tour-guia-avancar" onClick={onProximo}>{indice === ETAPAS_GUIA.length - 1 ? 'Concluir' : 'Próximo'}</button>
          </div>
        </div>
      </section>
    </div>
  )
}

// Componente principal do Se Planeja
function App() {

  // Controla a tela que está sendo exibida.
  const [telaAtual, setTelaAtual] = useState('inicio')
  const [feedback, setFeedback] = useState(null)
  const [confirmation, setConfirmation] = useState(null)
  const [indiceTour, setIndiceTour] = useState(null)
  const [ajudaAberta, setAjudaAberta] = useState(false)
  const confirmationResolver = useRef(null)
  const confirmationTrigger = useRef(null)
  const [errosCadastro, setErrosCadastro] = useState({})
  const [errosLogin, setErrosLogin] = useState({})
  const [errosAtividade, setErrosAtividade] = useState({})

  const mostrarFeedback = (mensagem, tipo = 'erro') => {
    setFeedback({ mensagem, tipo })
  }
  const dispensarFeedback = () => setFeedback(null)
  const solicitarConfirmacao = opcoes => new Promise(resolve => {
    confirmationTrigger.current = document.activeElement
    confirmationResolver.current = resolve
    setConfirmation({ ...opcoes, submitting: false })
  })
  const responderConfirmacao = async confirmado => {
    if (confirmado && confirmation?.aoConfirmar) {
      setConfirmation(atual => ({ ...atual, submitting: true }))
      try {
        await confirmation.aoConfirmar()
      } finally {
        setConfirmation(null)
        confirmationResolver.current?.(true)
        confirmationResolver.current = null
        requestAnimationFrame(() => confirmationTrigger.current?.focus?.())
      }
      return
    }
    setConfirmation(null)
    confirmationResolver.current?.(confirmado)
    confirmationResolver.current = null
    requestAnimationFrame(() => confirmationTrigger.current?.focus?.())
  }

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

  // Armazena o nome digitado no formulário de matérias.
  const [nomeMateria, setNomeMateria] = useState('')
  const [objetivoMateria, setObjetivoMateria] = useState('')
  const [nivelMateria, setNivelMateria] = useState('iniciante')
  const [tipoTrilhaMateria, setTipoTrilhaMateria] = useState('sugerida')

  // Identifica a matéria que está sendo editada.
  const [materiaEmEdicao, setMateriaEmEdicao] = useState(null)

  // Controla a exibição do formulário de matérias.
  const [mostrarFormularioMateria, setMostrarFormularioMateria] = useState(false)

  // Controla a página selecionada no menu lateral.
  const [paginaAtiva, setPaginaAtiva] = useState('painel')
  const paginaAtivaRef = useRef('painel')
  const sessaoExerciciosRef = useRef(0)

  // Armazena as atividades cadastradas pela usuária.
  const [atividades, setAtividades] = useState([])

  // Controla o título da atividade.
  const [tituloAtividade, setTituloAtividade] = useState('')

  // Controla a matéria vinculada à atividade.
  const [materiaAtividade, setMateriaAtividade] = useState('')

  // Controla o conteúdo que será estudado.
  const [conteudoAtividade, setConteudoAtividade] = useState('')
  const [carregandoSugestaoConteudo, setCarregandoSugestaoConteudo] = useState(false)
  const [erroSugestaoConteudo, setErroSugestaoConteudo] = useState('')

  // Controla o prazo da atividade.
  const [prazoAtividade, setPrazoAtividade] = useState('')

  // Controla a dificuldade da atividade.
  const [dificuldadeAtividade, setDificuldadeAtividade] = useState('media')

  // Controla o tempo estimado em minutos.
  const [tempoAtividade, setTempoAtividade] = useState('')

  // Controla o status da atividade.
  const [statusAtividade, setStatusAtividade] = useState('pendente')

  // Identifica se estamos cadastrando ou editando uma atividade.
  const [atividadeEmEdicao, setAtividadeEmEdicao] = useState(null)

  // Material didático persistido de cada atividade.
  const [atividadeMaterialSelecionada, setAtividadeMaterialSelecionada] = useState(null)
  const [materialEstudo, setMaterialEstudo] = useState(null)
  const [carregandoMaterial, setCarregandoMaterial] = useState(false)
  const [gerandoMaterial, setGerandoMaterial] = useState(false)
  const [erroMaterial, setErroMaterial] = useState('')


  // Controla a exibição do formulário.
  const [mostrarFormularioAtividade, setMostrarFormularioAtividade] = useState(false)

  const [materiaPlanejamentoIA, setMateriaPlanejamentoIA] = useState('')
  const [nivelPlanejamentoIA, setNivelPlanejamentoIA] = useState('iniciante')
  const [objetivoAprendizadoIA, setObjetivoAprendizadoIA] = useState('')
  const [sugestoesPlanejamentoIA, setSugestoesPlanejamentoIA] = useState([])
  const [carregandoPlanejamentoIA, setCarregandoPlanejamentoIA] = useState(false)
  const [carregandoCadastroLoteIA, setCarregandoCadastroLoteIA] = useState(false)
  const [erroPlanejamentoIA, setErroPlanejamentoIA] = useState('')
  const [mensagemPlanejamentoIA, setMensagemPlanejamentoIA] = useState('')
  const planejamentoAtivoRef = useRef(false)
  const navegarPagina = proximaPagina => {
    const saindoDosExercicios = paginaAtivaRef.current === 'exercicios' && proximaPagina !== 'exercicios'
    if (saindoDosExercicios) {
      sessaoExerciciosRef.current += 1
      setTentativaExercicios(null)
      setRespostasExercicios({})
      setResultadoExercicios(null)
      setErroExercicios('')
      setCarregandoExercicios(false)
      setEnviandoRespostasExercicios(false)
      envioRespostasExerciciosRef.current = false
      setFeedback(atual => (
        atual?.mensagem === 'Respostas enviadas e corrigidas com sucesso!' ? null : atual
      ))
    }

    const planejamentoAtivo = telaAtual === 'dashboard' && proximaPagina === 'atividades'
    planejamentoAtivoRef.current = planejamentoAtivo
    if (!planejamentoAtivo) {
      setSugestoesPlanejamentoIA([])
    }
    paginaAtivaRef.current = proximaPagina
    setPaginaAtiva(proximaPagina)
  }

  // Armazena a disponibilidade semanal da usuária.
  const [disponibilidade, setDisponibilidade] = useState([])
  const [disponibilidadeCarregada, setDisponibilidadeCarregada] = useState(false)
  const [salvandoDisponibilidade, setSalvandoDisponibilidade] = useState(false)
  const disponibilidadeSavePromiseRef = useRef(null)

  // Intervalos de estudo por dia. Os totais são derivados dos horários.
  const diasDisponibilidade = ['segunda', 'terca', 'quarta', 'quinta', 'sexta', 'sabado', 'domingo']
  const [intervalosPorDia, setIntervalosPorDia] = useState(() =>
    Object.fromEntries(diasDisponibilidade.map(dia => [dia, []]))
  )
  const minutosHorario = horario => {
    const [h, m] = horario.split(':').map(Number)
    return h * 60 + m
  }
  const minutosDia = intervalos => intervalos.reduce((total, intervalo) => {
    if (!intervalo.hora_inicio || !intervalo.hora_fim) return total
    return total + Math.max(0, minutosHorario(intervalo.hora_fim) - minutosHorario(intervalo.hora_inicio))
  }, 0)
  const totalHorasSemana = Object.values(intervalosPorDia).reduce((total, intervalos) => total + minutosDia(intervalos) / 60, 0)

  const alterarIntervalo = (dia, indice, campo, valor) => {
    setIntervalosPorDia(atual => ({ ...atual, [dia]: atual[dia].map((item, i) => i === indice ? { ...item, [campo]: valor } : item) }))
  }
  const adicionarIntervalo = dia => {
    setIntervalosPorDia(atual => ({ ...atual, [dia]: [...atual[dia], { hora_inicio: '', hora_fim: '' }] }))
  }
  const removerIntervalo = (dia, indice) => {
    setIntervalosPorDia(atual => ({ ...atual, [dia]: atual[dia].filter((_, i) => i !== indice) }))
  }

  // Converte horas decimais em horas e minutos.
  function formatarHorasMinutos(horas) {
    const totalMinutos = Math.round(Number(horas) * 60)
    const h = Math.floor(totalMinutos / 60)
    const min = totalMinutos % 60

    if (h === 0) return `${min} min`
    if (min === 0) return `${h} h`

    return `${h} h ${min} min`
  }

  // Armazena os estudos agendados no cronograma.
  const [cronograma, setCronograma] = useState([])
  const [sobrecargaCronograma, setSobrecargaCronograma] = useState(null)
  const [tentativasHistorico, setTentativasHistorico] = useState(null)

  const [atividadeSelecionadaExercicios, setAtividadeSelecionadaExercicios] = useState('')
  const [tentativaExercicios, setTentativaExercicios] = useState(null)
  const [respostasExercicios, setRespostasExercicios] = useState({})
  const [resultadoExercicios, setResultadoExercicios] = useState(null)
  const [carregandoExercicios, setCarregandoExercicios] = useState(false)
  const [enviandoRespostasExercicios, setEnviandoRespostasExercicios] = useState(false)
  const [erroExercicios, setErroExercicios] = useState('')
  const envioRespostasExerciciosRef = useRef(false)
  const resumoResultadoExerciciosRef = useRef(null)
  const questoesRespondidasExercicios = tentativaExercicios?.questoes.filter(questao =>
    ['A', 'B', 'C', 'D'].includes(respostasExercicios[questao.id])
  ).length ?? 0

  useEffect(() => {
    if (!resultadoExercicios) return
    resumoResultadoExerciciosRef.current?.scrollIntoView({
      behavior: 'smooth',
      block: 'start'
    })
  }, [resultadoExercicios])

  // Realiza as validações iniciais do cadastro.
  const cadastrarUsuario = async () => {
    if (!nome || !email || !senha || !confirmarSenha) {
      setErrosCadastro({ nome: 'Preencha este campo.', email: 'Preencha este campo.', senha: 'Preencha este campo.', confirmarSenha: 'Preencha este campo.' })
      return
    }

    if (senha !== confirmarSenha) {
      setErrosCadastro({ confirmarSenha: 'As senhas não são iguais.' })
      return
    }

    try {
      // Envia os dados do formulário para o backend.
      const resposta = await fetch('/api/usuarios', {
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
        mostrarFeedback(dados.mensagem || 'Não foi possível realizar o cadastro.', 'erro')
        return
      }

      // Limpa os campos após o cadastro bem-sucedido.
      setNome('')
      setEmail('')
      setSenha('')
      setConfirmarSenha('')

      setErrosCadastro({})
      setErrosLogin({})
      setEmailLogin(email)
      setSenhaLogin('')
      setMensagemCadastro(dados.mensagem || 'Cadastro realizado com sucesso! Redirecionando para o login...')

    } catch (erro) {
      console.error('Erro ao cadastrar:', erro)
      mostrarFeedback('Não foi possível conectar ao servidor.', 'erro')
    }
  }

  // Exibe o sucesso no cadastro antes de redirecionar para o login.
  useEffect(() => {
    if (telaAtual !== 'cadastro' || !mensagemCadastro) return undefined
    const timer = window.setTimeout(() => {
      setMensagemCadastro('')
      setTelaAtual('acesso')
    }, 2500)
    return () => window.clearTimeout(timer)
  }, [telaAtual, mensagemCadastro])

  // Realiza o login da usuária.
  const fazerLogin = async (e) => {
    // Impede que a página seja recarregada pelo formulário.
    e.preventDefault()

    // Verifica se os campos foram preenchidos.
    if (!emailLogin || !senhaLogin) {
      setErrosLogin({ emailLogin: !emailLogin ? 'Informe seu e-mail.' : '', senhaLogin: !senhaLogin ? 'Informe sua senha.' : '' })
      return
    }

    try {
      // Envia o e-mail e a senha para o backend.
      const resposta = await fetch('/api/login', {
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
        mostrarFeedback(dados.mensagem || 'Não foi possível entrar.', 'erro')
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
      buscarTentativas(dados.token)

      // Atualiza a tela para o dashboard.
      setTelaAtual('dashboard')

    } catch (erro) {
      // Informa quando não for possível conectar ao backend.
      mostrarFeedback('Não foi possível conectar ao servidor.', 'erro')
      console.error('Erro ao realizar login:', erro)
    }
  }

  // Verifica se a usuária possui um token válido.
  const verificarAutenticacao = async () => {
    // Recupera o token salvo no navegador.
    const token = localStorage.getItem('token')

    // Sem token, mantém a página inicial pública.
    if (!token) {
      return
    }

    try {
      // Envia o token para o backend validar.
      const resposta = await fetch('/api/perfil', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })

      // Se o token for inválido ou estiver expirado, remove a sessão
      // e mantém a página inicial pública.
      if (!resposta.ok) {
        // Remove os dados quando o token não for válido.
        localStorage.removeItem('token')
        localStorage.removeItem('usuario')
        setTelaAtual('inicio')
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
        buscarTentativas(token)

        // Mantém a usuária autenticada no dashboard.
        setTelaAtual('dashboard')
      }

    } catch (erro) {
      console.error('Erro ao verificar autenticação:', erro)
    }
  }

  // Encerra a sessão da usuária.
  const fazerLogout = () => {
    planejamentoAtivoRef.current = false
    setSugestoesPlanejamentoIA([])
    setTentativasHistorico(null)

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
      const resposta = await fetch('/api/materias', {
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

  const cadastrarMateria = async (materia, token) => {
    try {
      const resposta = await fetch('/api/materias', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(materia)
      })

      const dados = await resposta.json()

      if (!resposta.ok) {
        mostrarFeedback(dados.mensagem || 'Erro ao cadastrar matéria.', 'erro')
        return false
      }

      await buscarMaterias(token)

      mostrarFeedback('Matéria cadastrada com sucesso!', 'sucesso')
      return true

    } catch (erro) {
      console.error('Erro ao cadastrar matéria:', erro)
      mostrarFeedback('Não foi possível conectar ao servidor.', 'erro')
      return false
    }
  }

  // Atualiza uma matéria existente.
  const editarMateria = async (id, materia, token) => {
    try {
      const resposta = await fetch(`/api/materias/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(materia)
      })

      const dados = await resposta.json()

      if (!resposta.ok) {
        mostrarFeedback(dados.mensagem || 'Erro ao atualizar matéria.', 'erro')
        return false
      }

      await buscarMaterias(token)

      mostrarFeedback('Matéria atualizada com sucesso!', 'sucesso')
      return true

    } catch (erro) {
      console.error('Erro ao editar matéria:', erro)
      mostrarFeedback('Não foi possível conectar ao servidor.', 'erro')
      return false
    }
  }

  // Exclui uma matéria existente.
  const excluirMateria = async (id, token) => {
    // Confirma se a usuária realmente deseja excluir.
    const confirmar = await solicitarConfirmacao({ titulo: 'Excluir matéria?', descricao: 'Esta ação removerá a matéria da sua lista. Deseja continuar?', textoConfirmacao: 'Excluir matéria' })
    if (!confirmar) return

    try {
      const resposta = await fetch(`/api/materias/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })

      const dados = await resposta.json()

      if (!resposta.ok) {
        mostrarFeedback(dados.mensagem || 'Erro ao excluir matéria.', 'erro')
        return
      }

      // Atualiza a lista após a exclusão.
      await buscarMaterias(token)

      mostrarFeedback('Matéria excluída com sucesso!', 'sucesso')

    } catch (erro) {
      console.error('Erro ao excluir matéria:', erro)
      mostrarFeedback('Não foi possível conectar ao servidor.', 'erro')
    }
  }

  // Busca as atividades cadastradas pela usuária.
  const buscarAtividades = async (token) => {
    try {
      const resposta = await fetch('/api/atividades', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })

      const dados = await resposta.json()

      if (!resposta.ok) {
        console.error('Erro ao buscar atividades:', dados.mensagem)
        return false
      }

      if (!Array.isArray(dados.atividades)) {
        console.error('O servidor retornou uma lista de atividades inválida.')
        return false
      }

      setAtividades(dados.atividades)
      return true
    } catch (erro) {
      console.error('Erro ao conectar com o servidor:', erro)
      return false
    }
  }

  const gerarExercicios = async () => {
    const sessaoExercicios = sessaoExerciciosRef.current
    const atividadeId = Number(atividadeSelecionadaExercicios)
    const token = localStorage.getItem('token')

    if (!Number.isInteger(atividadeId) || atividadeId <= 0) {
      setErroExercicios('Selecione uma atividade para gerar os exercícios.')
      return
    }

    if (!token) {
      setErroExercicios('Sua sessão expirou. Faça login novamente.')
      return
    }

    setCarregandoExercicios(true)
    setErroExercicios('')
    setTentativaExercicios(null)
    setRespostasExercicios({})
    setResultadoExercicios(null)

    try {
      const resposta = await fetch(
        `/api/atividades/${atividadeId}/exercicios/gerar`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`
          }
        }
      )

      const dados = await resposta.json()
      if (sessaoExercicios !== sessaoExerciciosRef.current || paginaAtivaRef.current !== 'exercicios') return

      if (!resposta.ok) {
        setErroExercicios(dados.mensagem || 'Não foi possível gerar os exercícios.')
        return
      }

      const opcoes = ['A', 'B', 'C', 'D']
      const questoesValidas = Array.isArray(dados.questoes) &&
        dados.questoes.length === 5 &&
        dados.questoes.every(questao =>
          questao &&
          questao.id != null &&
          typeof questao.enunciado === 'string' &&
          questao.alternativas &&
          opcoes.every(opcao => typeof questao.alternativas[opcao] === 'string')
        )
      const tentativaId = Number(dados.tentativa_id)

      if (!Number.isInteger(tentativaId) || tentativaId <= 0 || !questoesValidas) {
        setErroExercicios('O servidor retornou exercícios em um formato inválido.')
        return
      }

      setTentativaExercicios({
        tentativa_id: tentativaId,
        questoes: dados.questoes
      })
    } catch (erro) {
      console.error('Erro ao gerar exercícios:', erro)
      if (sessaoExercicios === sessaoExerciciosRef.current && paginaAtivaRef.current === 'exercicios') {
        setErroExercicios('Não foi possível conectar ao servidor.')
      }
    } finally {
      if (sessaoExercicios === sessaoExerciciosRef.current) {
        setCarregandoExercicios(false)
      }
    }
  }

  const enviarRespostasExercicios = async () => {
    if (!tentativaExercicios || envioRespostasExerciciosRef.current) return
    const sessaoExercicios = sessaoExerciciosRef.current

    const questoes = tentativaExercicios.questoes
    const todasRespondidas = questoes.length === 5 && questoes.every(
      questao => ['A', 'B', 'C', 'D'].includes(respostasExercicios[questao.id])
    )
    if (!todasRespondidas) {
      setErroExercicios('Selecione uma alternativa para cada questão antes de enviar.')
      return
    }

    const token = localStorage.getItem('token')
    if (!token) {
      setErroExercicios('Sua sessão expirou. Faça login novamente.')
      return
    }

    envioRespostasExerciciosRef.current = true
    setEnviandoRespostasExercicios(true)
    setErroExercicios('')
    try {
      const resposta = await fetch(
        `/api/tentativas/${tentativaExercicios.tentativa_id}/responder`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({
            respostas: questoes.map(questao => ({
              exercicio_id: Number(questao.id),
              resposta: respostasExercicios[questao.id]
            }))
          })
        }
      )
      const dados = await resposta.json()

      if (sessaoExercicios !== sessaoExerciciosRef.current || paginaAtivaRef.current !== 'exercicios') {
        if (resposta.ok) await buscarTentativas(token)
        return
      }

      if (!resposta.ok) {
        setErroExercicios(dados.mensagem || 'Não foi possível enviar as respostas.')
        return
      }

      const resultadoValido = Number(dados.tentativa_id) === tentativaExercicios.tentativa_id &&
        Array.isArray(dados.resultado) &&
        dados.resultado.length === questoes.length &&
        dados.resultado.every(item => (
          Number.isInteger(Number(item.exercicio_id)) &&
          typeof item.acertou === 'boolean' &&
          ['A', 'B', 'C', 'D'].includes(item.resposta_correta) &&
          typeof item.explicacao === 'string'
        ))

      if (!resultadoValido) {
        setErroExercicios('O servidor retornou um resultado de correção inválido.')
        return
      }

      setResultadoExercicios(dados)
      mostrarFeedback('Respostas enviadas e corrigidas com sucesso!', 'sucesso')
      await buscarTentativas(token)
    } catch (erro) {
      console.error('Erro ao enviar respostas dos exercícios:', erro)
      if (sessaoExercicios === sessaoExerciciosRef.current && paginaAtivaRef.current === 'exercicios') {
        setErroExercicios('Não foi possível conectar ao servidor para enviar as respostas.')
      }
    } finally {
      if (sessaoExercicios === sessaoExerciciosRef.current) {
        envioRespostasExerciciosRef.current = false
        setEnviandoRespostasExercicios(false)
      }
    }
  }

  // Cadastra uma nova atividade no backend.
  const cadastrarAtividade = async (atividade, token) => {
    try {
      const resposta = await fetch('/api/atividades', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(atividade)
      })

      const dados = await resposta.json()

      if (!resposta.ok) {
        mostrarFeedback(dados.mensagem || 'Erro ao cadastrar atividade.', 'erro')
        return false
      }

      await buscarAtividades(token)

      mostrarFeedback('Atividade cadastrada com sucesso!', 'sucesso')
      return true
    } catch (erro) {
      console.error('Erro ao cadastrar atividade:', erro)
      mostrarFeedback('Não foi possível conectar ao servidor.', 'erro')
      return false
    }
  }

  // Atualiza uma atividade existente no backend.
  const editarAtividade = async (id, atividade, token, mostrarAlertaSucesso = true) => {
    try {
      const resposta = await fetch(`/api/atividades/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(atividade)
      })

      const dados = await resposta.json()

      if (!resposta.ok) {
        mostrarFeedback(dados.mensagem || 'Erro ao atualizar atividade.', 'erro')
        return false
      }

      await buscarAtividades(token)
      const cronogramaAtualizado = await buscarCronograma(token)

      if (!cronogramaAtualizado) {
        mostrarFeedback('A atividade foi atualizada, mas o cronograma não pôde ser atualizado. Recarregue a página para conferir os dados recentes.', 'aviso')
      } else if (mostrarAlertaSucesso) {
        mostrarFeedback('Atividade atualizada com sucesso!', 'sucesso')
      }
      return true
    } catch (erro) {
      console.error('Erro ao editar atividade:', erro)
      mostrarFeedback('Não foi possível conectar ao servidor.', 'erro')
      return false
    }
  }

  const alterarStatusOcorrencia = async (cronogramaId, novoStatus, mostrarSucesso = false) => {
    const token = localStorage.getItem('token')

    if (!token) {
      mostrarFeedback('Faça login para alterar o status do estudo.', 'aviso')
      return false
    }

    try {
      const resposta = await fetch(`/api/cronograma/${cronogramaId}/concluir`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ status: novoStatus })
      })
      const dados = await resposta.json()

      if (!resposta.ok) {
        mostrarFeedback(dados.mensagem || 'Não foi possível atualizar o status do estudo.', 'erro')
        return false
      }

      if (dados.atividade) {
        setAtividades(atuais => atuais.map(atividade => (
          Number(atividade.id) === Number(dados.atividade.id) ? dados.atividade : atividade
        )))
      }

      if (!await buscarCronograma(token)) {
        mostrarFeedback('O status foi salvo, mas o cronograma não pôde ser atualizado. Recarregue a página para conferir os dados recentes.', 'aviso')
        return false
      }

      if (mostrarSucesso) {
        mostrarFeedback(novoStatus === 'concluida' ? 'Estudo marcado como concluído!' : 'Estudo marcado como pendente.', 'sucesso')
      }
      return true
    } catch (erro) {
      console.error('Erro ao atualizar status do estudo:', erro)
      mostrarFeedback('Não foi possível conectar ao servidor.', 'erro')
      return false
    }
  }

  // Exclui uma atividade do backend.
  const arquivarAtividade = async (id, token) => {
    const confirmar = await solicitarConfirmacao({ titulo: 'Arquivar atividade?', descricao: 'Ela sairá da lista ativa, mas o histórico do cronograma e dos exercícios será preservado.', textoConfirmacao: 'Arquivar atividade' })
    if (!confirmar) return false

    try {
      const resposta = await fetch(`/api/atividades/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })

      const dados = await resposta.json()

      if (!resposta.ok) {
        mostrarFeedback(dados.mensagem || 'Erro ao arquivar atividade.', 'erro')
        return false
      }

      setAtividades(atividadesAtuais => atividadesAtuais.filter(
        atividade => Number(atividade.id) !== Number(id)
      ))
      const atividadesAtualizadas = await buscarAtividades(token)
      const cronogramaAtualizado = await buscarCronograma(token)

      const problemasAtualizacao = []
      if (!atividadesAtualizadas) {
        problemasAtualizacao.push('a lista de atividades não pôde ser atualizada')
      }
      if (!cronogramaAtualizado) {
        problemasAtualizacao.push('o cronograma não pôde ser atualizado')
      }

      const mensagem = dados.mensagem || 'Atividade arquivada com sucesso. O histórico foi preservado.'
      mostrarFeedback(problemasAtualizacao.length > 0
        ? `${mensagem} Porém, ${problemasAtualizacao.join(' e ')}. Recarregue a página para conferir os dados recentes.`
        : mensagem, problemasAtualizacao.length > 0 ? 'aviso' : 'sucesso')
      return true
    } catch (erro) {
      console.error('Erro ao arquivar atividade:', erro)
      mostrarFeedback('Não foi possível conectar ao servidor.', 'erro')
      return false
    }
  }

  const abrirMaterialEstudo = async atividade => {
    navegarPagina('estudos')
    setAtividadeMaterialSelecionada(atividade)
    setMaterialEstudo(null)
    setErroMaterial('')
    setCarregandoMaterial(true)
    try {
      const token = localStorage.getItem('token')
      const resposta = await fetch(`/api/atividades/${atividade.id}/material`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      const dados = await resposta.json()
      if (!resposta.ok) throw new Error(dados.mensagem || 'Não foi possível consultar o material.')
      setMaterialEstudo(dados.material)
    } catch (erro) {
      setErroMaterial(erro.message || 'Não foi possível consultar o material.')
    } finally {
      setCarregandoMaterial(false)
    }
  }

  const gerarMaterialEstudo = async () => {
    if (!atividadeMaterialSelecionada) return
    setGerandoMaterial(true)
    setErroMaterial('')
    try {
      const token = localStorage.getItem('token')
      const resposta = await fetch(
        `/api/atividades/${atividadeMaterialSelecionada.id}/material/gerar`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({})
        }
      )
      const dados = await resposta.json()
      if (!resposta.ok) throw new Error(dados.mensagem || 'Não foi possível gerar o material.')
      setMaterialEstudo(dados.material)
      mostrarFeedback(dados.mensagem || 'Material salvo com sucesso.', 'sucesso')
    } catch (erro) {
      setErroMaterial(erro.message || 'Não foi possível gerar o material.')
    } finally {
      setGerandoMaterial(false)
    }
  }

  // Abre o formulário preenchido com os dados da atividade selecionada.
  const abrirEdicaoAtividade = (atividade) => {
    setAtividadeEmEdicao(atividade)
    setTituloAtividade(atividade.titulo || '')
    setMateriaAtividade(String(atividade.materia_id ?? ''))
    setConteudoAtividade(atividade.conteudo || '')
    setPrazoAtividade(atividade.prazo ? String(atividade.prazo).slice(0, 10) : '')
    setDificuldadeAtividade(atividade.dificuldade || 'media')
    setTempoAtividade(String(atividade.tempo_estimado ?? ''))
    setStatusAtividade(atividade.status || 'pendente')
    setMostrarFormularioAtividade(true)
  }

  const fecharFormularioAtividade = () => {
    setTituloAtividade('')
    setMateriaAtividade('')
    setConteudoAtividade('')
    setErroSugestaoConteudo('')
    setPrazoAtividade('')
    setDificuldadeAtividade('media')
    setTempoAtividade('')
    setStatusAtividade('pendente')
    setAtividadeEmEdicao(null)
    setMostrarFormularioAtividade(false)
  }

  const sugerirConteudoAtividade = async () => {
    setErroSugestaoConteudo('')

    const materiaId = Number(materiaAtividade)
    const tempoEstimado = Number(tempoAtividade)

    if (!tituloAtividade.trim() || !materiaAtividade || !tempoAtividade) {
      setErroSugestaoConteudo('Preencha o título, a matéria e o tempo estimado antes de pedir uma sugestão.')
      return
    }

    if (!Number.isInteger(materiaId) || materiaId <= 0) {
      setErroSugestaoConteudo('Selecione uma matéria válida.')
      return
    }

    if (!['baixa', 'media', 'alta'].includes(dificuldadeAtividade)) {
      setErroSugestaoConteudo('Selecione uma dificuldade válida.')
      return
    }

    if (!Number.isInteger(tempoEstimado) || tempoEstimado <= 0) {
      setErroSugestaoConteudo('O tempo estimado deve ser um número inteiro maior que zero.')
      return
    }

    const token = localStorage.getItem('token')

    if (!token) {
      setErroSugestaoConteudo('Sua sessão expirou. Faça login novamente.')
      return
    }

    if (conteudoAtividade.trim()) {
      const confirmar = await solicitarConfirmacao({ titulo: 'Substituir conteúdo?', descricao: 'O conteúdo atual será substituído pela sugestão de IA. Deseja continuar?', textoConfirmacao: 'Substituir conteúdo' })
      if (!confirmar) return
    }

    setCarregandoSugestaoConteudo(true)

    try {
      const resposta = await fetch('/api/atividades/conteudo/sugerir', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          titulo: tituloAtividade.trim(),
          materia_id: materiaId,
          dificuldade: dificuldadeAtividade,
          tempo_estimado: tempoEstimado
        })
      })

      let dados

      try {
        dados = await resposta.json()
      } catch {
        setErroSugestaoConteudo('Não foi possível gerar a sugestão agora. Tente novamente.')
        return
      }

      if (!resposta.ok) {
        setErroSugestaoConteudo(
          dados.mensagem || 'Não foi possível gerar a sugestão agora. Tente novamente.'
        )
        return
      }

      if (typeof dados.conteudo_sugerido !== 'string' || !dados.conteudo_sugerido.trim()) {
        setErroSugestaoConteudo('O servidor não retornou uma sugestão válida.')
        return
      }

      setConteudoAtividade(dados.conteudo_sugerido)
    } catch (erro) {
      console.error('Erro ao sugerir conteúdo de estudo:', erro)
      setErroSugestaoConteudo('Não foi possível gerar a sugestão agora. Tente novamente.')
    } finally {
      setCarregandoSugestaoConteudo(false)
    }
  }

  const atualizarSugestaoPlanejamentoIA = (id, campo, valor) => {
    setSugestoesPlanejamentoIA(sugestoes =>
      sugestoes.map(sugestao =>
        sugestao.id === id
          ? { ...sugestao, [campo]: valor }
          : sugestao
      )
    )
  }

  const normalizarTituloSugestaoIA = titulo =>
    titulo
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[^\w\s]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()

  const gerarSugestoesPlanejamentoIA = async () => {
    setErroPlanejamentoIA('')
    setMensagemPlanejamentoIA('')

    const materiaId = Number(materiaPlanejamentoIA)
    if (!Number.isInteger(materiaId) || materiaId <= 0) {
      setErroPlanejamentoIA('Selecione uma matéria antes de gerar sugestões.')
      return
    }

    if (!['iniciante', 'intermediario', 'avancado'].includes(nivelPlanejamentoIA)) {
      setErroPlanejamentoIA('Selecione um nível de conhecimento válido.')
      return
    }

    const token = localStorage.getItem('token')
    if (!token) {
      setErroPlanejamentoIA('Sua sessão expirou. Faça login novamente.')
      return
    }

    setCarregandoPlanejamentoIA(true)

    try {
      const resposta = await fetch(
        '/api/atividades/planejamento/sugerir',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({
            materia_id: materiaId,
            nivel_conhecimento: nivelPlanejamentoIA,
            objetivo_aprendizado: objetivoAprendizadoIA.trim(),
            titulos_existentes: sugestoesPlanejamentoIA
              .map(sugestao => sugestao.titulo.trim())
              .filter(Boolean)
          })
        }
      )
      if (!planejamentoAtivoRef.current) return

      let dados
      try {
        dados = await resposta.json()
      } catch {
        if (planejamentoAtivoRef.current) {
          setErroPlanejamentoIA(
            'O servidor retornou uma resposta inválida. Tente novamente.'
          )
        }
        return
      }
      if (!planejamentoAtivoRef.current) return

      if (!resposta.ok) {
        if (dados?.codigo === 'GROQ_TEMPORARIAMENTE_INDISPONIVEL') {
          setErroPlanejamentoIA(
            'A geração de sugestões está temporariamente indisponível. Aguarde alguns instantes e tente novamente. Suas matérias e atividades continuam disponíveis.'
          )
          return
        }

        const mensagemServidor = dados && typeof dados === 'object' &&
          typeof dados.mensagem === 'string'
          ? dados.mensagem
          : ''
        setErroPlanejamentoIA(
          mensagemServidor || 'Não foi possível gerar as sugestões agora. Tente novamente.'
        )
        return
      }

      const camposValidos = [
        'titulo',
        'conteudo',
        'dificuldade',
        'tempo_estimado'
      ]
      const dificuldadesValidas = ['baixa', 'media', 'alta']
      const sugestoesValidas = dados &&
        typeof dados === 'object' &&
        !Array.isArray(dados) &&
        Object.keys(dados).length === 1 &&
        Object.prototype.hasOwnProperty.call(dados, 'sugestoes') &&
        Array.isArray(dados.sugestoes) &&
        dados.sugestoes.length === 4 &&
        dados.sugestoes.every(sugestao =>
          sugestao &&
          typeof sugestao === 'object' &&
          !Array.isArray(sugestao) &&
          Object.keys(sugestao).length === camposValidos.length &&
          camposValidos.every(campo =>
            Object.prototype.hasOwnProperty.call(sugestao, campo)
          ) &&
          typeof sugestao.titulo === 'string' &&
          Boolean(sugestao.titulo.trim()) &&
          /[\p{L}\p{N}]/u.test(sugestao.titulo) &&
          sugestao.titulo.trim().length <= 120 &&
          typeof sugestao.conteudo === 'string' &&
          Boolean(sugestao.conteudo.trim()) &&
          sugestao.conteudo.trim().length <= 10000 &&
          dificuldadesValidas.includes(sugestao.dificuldade) &&
          Number.isInteger(sugestao.tempo_estimado) &&
          sugestao.tempo_estimado >= 1 &&
          sugestao.tempo_estimado <= 1440
        )

      if (!sugestoesValidas) {
        setErroPlanejamentoIA(
          'O servidor retornou sugestões em formato inválido. As sugestões atuais foram preservadas.'
        )
        return
      }

      const novasSugestoes = dados.sugestoes.map(sugestao => ({
        ...sugestao,
        id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
        materia_id: materiaId,
        chave_idempotencia: crypto.randomUUID(),
        prazo: '',
        selecionada: false
      }))

      setSugestoesPlanejamentoIA(sugestoesAtuais => {
        const titulosConhecidos = new Set(
          sugestoesAtuais.map(sugestao =>
            normalizarTituloSugestaoIA(sugestao.titulo)
          )
        )
        const sugestoesSemDuplicatas = novasSugestoes.filter(sugestao => {
          const tituloNormalizado = normalizarTituloSugestaoIA(sugestao.titulo)
          if (titulosConhecidos.has(tituloNormalizado)) return false

          titulosConhecidos.add(tituloNormalizado)
          return true
        })

        return [...sugestoesAtuais, ...sugestoesSemDuplicatas]
      })
      setMensagemPlanejamentoIA(
        'Rodada recebida. Títulos repetidos são ignorados e suas sugestões anteriores foram preservadas.'
      )
    } catch (erro) {
      console.error('Erro ao gerar sugestões de planejamento:', erro)
      if (planejamentoAtivoRef.current) {
        setErroPlanejamentoIA(
          'Não foi possível conectar ao servidor. Verifique sua conexão e tente novamente.'
        )
      }
    } finally {
      setCarregandoPlanejamentoIA(false)
    }
  }

  // Valida e salva a atividade preenchida no formulário.
  const adicionarSugestoesSelecionadasIA = async () => {
    const sugestoesSelecionadas = sugestoesPlanejamentoIA.filter(
      sugestao => sugestao.selecionada
    )

    setErroPlanejamentoIA('')
    setMensagemPlanejamentoIA('')

    if (sugestoesSelecionadas.length === 0) {
      setErroPlanejamentoIA('Selecione ao menos uma sugestão para adicionar.')
      return
    }

    const token = localStorage.getItem('token')
    if (!token) {
      setErroPlanejamentoIA('Sua sessão expirou. Faça login novamente.')
      return
    }

    setCarregandoCadastroLoteIA(true)
    const chavesCadastradas = new Set()
    const falhas = []
    let erroGeral = ''
    let erroAtualizacaoLista = ''

    try {
      // A rota aceita até quatro atividades por requisição.
      for (let inicio = 0; inicio < sugestoesSelecionadas.length; inicio += 4) {
        const lote = sugestoesSelecionadas.slice(inicio, inicio + 4)
        const atividadesParaEnviar = lote.map(sugestao => ({
          chave_idempotencia: sugestao.chave_idempotencia,
          titulo: sugestao.titulo,
          materia_id: sugestao.materia_id,
          conteudo: sugestao.conteudo,
          prazo: sugestao.prazo || null,
          dificuldade: sugestao.dificuldade,
          tempo_estimado: Number(sugestao.tempo_estimado)
        }))

        let resposta
        let dados
        try {
          resposta = await fetch('/api/atividades/lote', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ atividades: atividadesParaEnviar })
          })
          dados = await resposta.json()
        } catch (erro) {
          console.error('Erro ao cadastrar atividades selecionadas:', erro)
          erroGeral = 'Não foi possível conectar ao servidor. As sugestões não confirmadas foram mantidas para nova tentativa.'
          break
        }

        if (!resposta.ok && resposta.status !== 207) {
          erroGeral = dados && typeof dados.mensagem === 'string'
            ? dados.mensagem
            : 'Não foi possível cadastrar as sugestões selecionadas.'
          break
        }

        if (!dados || !Array.isArray(dados.resultados)) {
          erroGeral = 'O servidor retornou um resultado inválido. As sugestões deste lote foram mantidas.'
          break
        }

        const chavesDoLote = new Set(lote.map(sugestao => sugestao.chave_idempotencia))
        const resultadosValidos = dados.resultados.filter(resultado =>
          resultado && chavesDoLote.has(resultado.chave_idempotencia)
        )

        for (const resultado of resultadosValidos) {
          if (resultado.status === 'criada') {
            chavesCadastradas.add(resultado.chave_idempotencia)
          } else if (resultado.status === 'ja_existente' && resultado.arquivada === true) {
            const sugestaoArquivada = lote.find(
              sugestao => sugestao.chave_idempotencia === resultado.chave_idempotencia
            )
            falhas.push(
              `${sugestaoArquivada?.titulo || 'Uma sugestão'}: ${resultado.mensagem || 'a atividade já existe, mas está arquivada.'}`
            )
          } else if (resultado.status === 'ja_existente') {
            chavesCadastradas.add(resultado.chave_idempotencia)
          } else {
            const sugestaoComFalha = lote.find(
              sugestao => sugestao.chave_idempotencia === resultado.chave_idempotencia
            )
            falhas.push(sugestaoComFalha?.titulo || 'Uma sugestão')
          }
        }

        const chavesRespondidas = new Set(
          resultadosValidos.map(resultado => resultado.chave_idempotencia)
        )
        lote
          .filter(sugestao => !chavesRespondidas.has(sugestao.chave_idempotencia))
          .forEach(sugestao => falhas.push(sugestao.titulo))
      }

      if (chavesCadastradas.size > 0) {
        setSugestoesPlanejamentoIA(sugestoesAtuais =>
          sugestoesAtuais.filter(
            sugestao => !chavesCadastradas.has(sugestao.chave_idempotencia)
          )
        )

        let respostaAtividades
        try {
          respostaAtividades = await fetch('/api/atividades', {
            headers: {
              'Authorization': `Bearer ${token}`
            }
          })
        } catch (erro) {
          console.error('Erro de conexão ao atualizar atividades:', erro)
          erroAtualizacaoLista = 'não foi possível conectar ao servidor para atualizar a lista'
        }

        if (respostaAtividades) {
          let dadosAtividades
          try {
            dadosAtividades = await respostaAtividades.json()
          } catch (erro) {
            console.error('Resposta JSON inválida ao atualizar atividades:', erro)
            erroAtualizacaoLista = 'o servidor retornou uma resposta JSON inválida ao atualizar a lista'
          }

          if (!erroAtualizacaoLista) {
            if (!respostaAtividades.ok) {
              erroAtualizacaoLista = dadosAtividades && typeof dadosAtividades.mensagem === 'string'
                ? dadosAtividades.mensagem
                : `a atualização da lista falhou (HTTP ${respostaAtividades.status})`
            } else if (!dadosAtividades || !Array.isArray(dadosAtividades.atividades)) {
              erroAtualizacaoLista = 'o servidor retornou uma lista de atividades inválida'
            } else {
              setAtividades(dadosAtividades.atividades)
            }
          }
        }
      }

      const avisoAtualizacaoLista = erroAtualizacaoLista
        ? ` As atividades foram cadastradas, mas a lista não pôde ser atualizada: ${erroAtualizacaoLista}.`
        : ''

      if (erroGeral) {
        const resumoParcial = chavesCadastradas.size > 0
          ? `${chavesCadastradas.size} atividade(s) cadastrada(s). `
          : ''
        setErroPlanejamentoIA(`${resumoParcial}${erroGeral}${avisoAtualizacaoLista}`)
      } else if (falhas.length > 0) {
        const titulos = [...new Set(falhas)]
        setErroPlanejamentoIA(
          `${chavesCadastradas.size} atividade(s) cadastrada(s). Falha ao cadastrar: ${titulos.join(', ')}. As sugestões com falha foram mantidas para nova tentativa.${avisoAtualizacaoLista}`
        )
      } else if (erroAtualizacaoLista) {
        setErroPlanejamentoIA(
          `${chavesCadastradas.size} atividade(s) foram cadastradas, mas a lista não pôde ser atualizada: ${erroAtualizacaoLista}.`
        )
      } else {
        setMensagemPlanejamentoIA(
          `${chavesCadastradas.size} atividade(s) cadastrada(s) com sucesso.`
        )
      }
    } finally {
      setCarregandoCadastroLoteIA(false)
    }
  }

  const salvarAtividade = async () => {
    if (!tituloAtividade.trim() || !materiaAtividade || !tempoAtividade) {
      setErrosAtividade({ titulo: !tituloAtividade.trim() ? 'Informe o título.' : '', materia: !materiaAtividade ? 'Selecione uma matéria.' : '', tempo: !tempoAtividade ? 'Informe o tempo estimado.' : '' })
      return false
    }

    const tempoEstimado = Number(tempoAtividade)

    if (!Number.isInteger(tempoEstimado) || tempoEstimado <= 0) {
      setErrosAtividade({ tempo: 'Informe um número inteiro maior que zero.' })
      return false
    }

    const token = localStorage.getItem('token')

    if (!token) {
      mostrarFeedback('Faça login para cadastrar uma atividade.', 'aviso')
      return false
    }

    const atividade = {
      titulo: tituloAtividade.trim(),
      materia_id: Number(materiaAtividade),
      conteudo: conteudoAtividade,
      prazo: prazoAtividade || null,
      dificuldade: dificuldadeAtividade,
      tempo_estimado: Number(tempoAtividade),
      status: atividadeEmEdicao ? statusAtividade : 'pendente'
    }

    const sucesso = atividadeEmEdicao
      ? await editarAtividade(atividadeEmEdicao.id, atividade, token)
      : await cadastrarAtividade(atividade, token)

    if (sucesso) {
      fecharFormularioAtividade()
    }

    return sucesso
  }

  // Busca a disponibilidade semanal da usuária.
  const buscarDisponibilidade = async (token, atualizarCampos = true, informarFalha = true) => {
    try {
      // Solicita a disponibilidade ao backend.
      const resposta = await fetch('/api/disponibilidade', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })

      // Converte a resposta para JSON.
      const dados = await resposta.json()

      // Verifica se a consulta foi realizada com sucesso.
      if (!resposta.ok) {
        console.error('Erro ao buscar disponibilidade:', dados.mensagem)
        setDisponibilidadeCarregada(false)
        if (informarFalha) {
          mostrarFeedback(dados.mensagem || 'Não foi possível carregar a disponibilidade salva.', 'erro')
        }
        return null
      }

      if (!Array.isArray(dados.disponibilidade)) {
        setDisponibilidadeCarregada(false)
        if (informarFalha) {
          mostrarFeedback('O servidor retornou uma disponibilidade inválida.', 'erro')
        }
        return null
      }

      setDisponibilidade(dados.disponibilidade)
      setDisponibilidadeCarregada(true)
      if (atualizarCampos) {
        setIntervalosPorDia(Object.fromEntries(diasDisponibilidade.map(dia => {
          const registro = dados.disponibilidade.find(item => item.dia_semana === dia)
          return [dia, (registro?.intervalos || []).map(intervalo => ({
            hora_inicio: intervalo.hora_inicio?.slice(0, 5) || '',
            hora_fim: intervalo.hora_fim?.slice(0, 5) || ''
          }))]
        })))
      }

      return dados.disponibilidade

    } catch (erro) {
      console.error('Erro ao conectar com o servidor:', erro)
      setDisponibilidadeCarregada(false)
      if (informarFalha) {
        mostrarFeedback('Não foi possível carregar a disponibilidade. Verifique a conexão e tente novamente.', 'erro')
      }
      return null
    }
  }

  // Salva ou atualiza a disponibilidade de um dia.
  const salvarDisponibilidade = async (diaSemana, intervalos, token, disponibilidadeExistente) => {
    try {
      // Define se será um cadastro ou uma edição.
      const metodo = disponibilidadeExistente ? 'PUT' : 'POST'

      // Define a URL conforme a existência do registro.
      const url = disponibilidadeExistente
        ? `/api/disponibilidade/${disponibilidadeExistente.id}`
        : '/api/disponibilidade'

      // Calcula também o total de horas para manter compatibilidade com
      // o backend que valida o campo horas_disponiveis.
      const totalMinutos = intervalos.reduce((total, intervalo) => {
        const [horaInicio, minutoInicio] = intervalo.hora_inicio.split(':').map(Number)
        const [horaFim, minutoFim] = intervalo.hora_fim.split(':').map(Number)
        return total + ((horaFim * 60 + minutoFim) - (horaInicio * 60 + minutoInicio))
      }, 0)
      const horasDisponiveis = Number((totalMinutos / 60).toFixed(2))

      // Envia os intervalos e o total calculado para o backend.
      const resposta = await fetch(url, {
        method: metodo,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          dia_semana: diaSemana,
          horas_disponiveis: horasDisponiveis,
          intervalos: intervalos.map(({ hora_inicio, hora_fim }) => ({ hora_inicio, hora_fim }))
        })
      })

      const dados = await resposta.json()

      if (!resposta.ok) {
        mostrarFeedback(dados.mensagem || 'Não foi possível salvar a disponibilidade.', 'erro')
        return false
      }

      return dados.disponibilidade || false

    } catch (erro) {
      console.error('Erro ao salvar disponibilidade:', erro)
      mostrarFeedback('Não foi possível confirmar o salvamento da disponibilidade. Verifique a conexão e tente novamente.', 'erro')
      return false
    }
  }

  // Salva a disponibilidade de todos os dias da semana.
  const salvarTodasDisponibilidades = async ({ mostrarSucesso = true, contextoGeracao = false } = {}) => {
    if (disponibilidadeSavePromiseRef.current) {
      return disponibilidadeSavePromiseRef.current
    }

    setSalvandoDisponibilidade(true)
    const operacao = (async () => {
    const token = localStorage.getItem('token')

    if (!token) {
      mostrarFeedback('Faça login para salvar sua disponibilidade.', 'aviso')
      return false
    }

    if (!disponibilidadeCarregada) {
      const disponibilidadeAtual = await buscarDisponibilidade(token, true, false)
      if (!disponibilidadeAtual) {
        mostrarFeedback('Não foi possível carregar a disponibilidade atual. Nenhuma gravação foi feita.', 'erro')
        return false
      }
      mostrarFeedback('A disponibilidade foi carregada. Confira os valores e clique novamente para salvar ou gerar o cronograma.', 'informacao')
      return false
    }

    const intervalosParaSalvar = intervalosPorDia
    for (const dia of diasDisponibilidade) {
      const intervalos = intervalosParaSalvar[dia]
      if (intervalos.some(i => !i.hora_inicio || !i.hora_fim || i.hora_fim <= i.hora_inicio)) {
        mostrarFeedback('Preencha os horários de início e fim. O fim deve ser após o início.', 'aviso')
        return false
      }
      const ordenados = [...intervalos].sort((a, b) => a.hora_inicio.localeCompare(b.hora_inicio))
      if (ordenados.some((item, i) => i > 0 && item.hora_inicio < ordenados[i - 1].hora_fim)) {
        mostrarFeedback('Existem intervalos sobrepostos no mesmo dia. Ajuste os horários antes de salvar.', 'aviso')
        return false
      }
    }
    const registrosDisponibilidade = await buscarDisponibilidade(token, false, false)
    if (!registrosDisponibilidade) {
      mostrarFeedback('Não foi possível confirmar a disponibilidade salva. Nenhuma gravação foi feita.', 'erro')
      return false
    }
    const registrosAtualizados = [...registrosDisponibilidade]

    const diasDaSemana = [
      'segunda',
      'terca',
      'quarta',
      'quinta',
      'sexta',
      'sabado',
      'domingo'
    ]

    // Salva um dia por vez para evitar conflitos entre requisições.
    for (const dia of diasDaSemana) {
      const disponibilidadeSalva = await salvarDisponibilidade(
        dia,
        intervalosParaSalvar[dia],
        token,
        registrosAtualizados.find(registro => registro.dia_semana === dia)
      )

      if (!disponibilidadeSalva) {
        return false
      }

      const indice = registrosAtualizados.findIndex(registro => registro.dia_semana === dia)
      if (indice >= 0) registrosAtualizados[indice] = disponibilidadeSalva
      else registrosAtualizados.push(disponibilidadeSalva)
    }

    const disponibilidadeConfirmada = await buscarDisponibilidade(token, true, false)
    if (!disponibilidadeConfirmada) {
      mostrarFeedback(
        contextoGeracao
          ? 'Os valores foram enviados para salvar, mas não foi possível confirmar a disponibilidade no servidor. O cronograma não foi gerado.'
          : 'Os valores foram enviados para salvar, mas a tela não conseguiu confirmar a disponibilidade atual. Recarregue os dados antes de gerar o cronograma.',
        'aviso'
      )
      return false
    }

    if (mostrarSucesso) {
      mostrarFeedback('Disponibilidade semanal salva com sucesso!', 'sucesso')
    }
    return true
    })()

    disponibilidadeSavePromiseRef.current = operacao
    try {
      return await operacao
    } finally {
      disponibilidadeSavePromiseRef.current = null
      setSalvandoDisponibilidade(false)
    }
  }

  // Busca os estudos agendados no cronograma.
  const buscarCronograma = async (token) => {
    try {
      // Solicita o cronograma ao backend.
      const resposta = await fetch('/api/cronograma', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })

      // Converte a resposta para JSON.
      const dados = await resposta.json()

      // Verifica se a consulta foi realizada com sucesso.
      if (!resposta.ok) {
        console.error('Erro ao buscar cronograma:', dados.mensagem || resposta.statusText)
        return false
      }

      if (!Array.isArray(dados.cronograma)) {
        console.error('Resposta inválida ao buscar cronograma.')
        return false
      }

      // Atualiza o cronograma no React.
      setCronograma(dados.cronograma)
      return true

    } catch (erro) {
      console.error('Erro ao conectar com o servidor:', erro)
      return false
    }
  }

  const buscarTentativas = async token => {
    try {
      const resposta = await fetch('/api/tentativas', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })
      const dados = await resposta.json()

      if (!resposta.ok || !Array.isArray(dados.tentativas)) {
        console.error('Não foi possível consultar o histórico de práticas.')
        return false
      }

      setTentativasHistorico(dados.tentativas.filter(tentativa => Boolean(tentativa.realizado_em)))
      return true
    } catch (erro) {
      console.error('Erro ao consultar o histórico de práticas:', erro)
      return false
    }
  }

  // Gera e salva um cronograma com base nas atividades e disponibilidade.
  const gerarCronograma = async () => {
    const token = localStorage.getItem('token')

    if (!token) {
      mostrarFeedback('Faça login para gerar seu cronograma.', 'aviso')
      return
    }

    try {
      const disponibilidadeSalva = await salvarTodasDisponibilidades({
        mostrarSucesso: false,
        contextoGeracao: true
      })
      if (!disponibilidadeSalva) return

      const resposta = await fetch('/api/cronograma/gerar', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })

      const dados = await resposta.json()

      if (!resposta.ok) {
        mostrarFeedback(dados.mensagem || 'Não foi possível gerar o cronograma.', 'erro')
        return
      }

      const sobrecarga = dados.sobrecarga
      const existeSobrecarga = sobrecarga?.existe === true
      setSobrecargaCronograma(existeSobrecarga)

      const cronogramaAtualizado = await buscarCronograma(token)

      if (!cronogramaAtualizado) {
        mostrarFeedback('O cronograma foi gerado, mas não foi possível atualizar a lista exibida. Recarregue a página para conferir os dados recentes.', 'aviso')
        return
      }

      if (existeSobrecarga) {
        const quantidade = Number(sobrecarga.total_atividades) || 0
        const atividades = quantidade === 1
          ? '1 atividade ficou parcialmente ou totalmente sem horário'
          : `${quantidade} atividades ficaram parcialmente ou totalmente sem horário`
        const horasPendentes = Number(sobrecarga.horas_necessarias) || 0

        mostrarFeedback(`Cronograma gerado, mas ${atividades}. Restam ${formatarHorasMinutos(horasPendentes)} de estudo para distribuir.`, 'aviso')
      } else {
        mostrarFeedback('Cronograma gerado com sucesso! Todas as atividades pendentes foram distribuídas.', 'sucesso')
      }
    } catch (erro) {
      console.error('Erro ao gerar cronograma:', erro)
      mostrarFeedback('Erro ao conectar com o servidor.', 'erro')
    }
  }

  const concluirEstudo = (id) => alterarStatusOcorrencia(id, 'concluida', true)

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

  const dataNoFusoSaoPaulo = valor => {
    const partes = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'America/Sao_Paulo',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    }).formatToParts(new Date(valor))
    const valores = Object.fromEntries(partes.map(parte => [parte.type, parte.value]))
    return `${valores.year}-${valores.month}-${valores.day}`
  }
  const formatarDataProgramada = valor => {
    const [ano, mes, dia] = String(valor).slice(0, 10).split('-')
    return `${dia}/${mes}/${ano}`
  }
  const dataAtual = dataNoFusoSaoPaulo(new Date())
  const estudosDeHoje = estudosPendentes.filter(
    estudo => String(estudo.data_estudo).slice(0, 10) === dataAtual
  )
  const estudosConcluidosHoje = cronograma
    .filter(estudo => (
      estudo.concluida === true &&
      estudo.concluida_em &&
      dataNoFusoSaoPaulo(estudo.concluida_em) === dataAtual
    ))
    .sort((a, b) => new Date(a.concluida_em) - new Date(b.concluida_em))
  const proximoEstudo = estudosPendentes.find(
    estudo => String(estudo.data_estudo).slice(0, 10) > dataAtual
  )

  // Calcula o total de horas disponíveis na semana.
  const totalHorasDisponiveis = disponibilidade.reduce(
    (total, dia) => total + Number(dia.horas_disponiveis),
    0
  )
  const disponibilidadeSemanalDashboard = [
    { valor: 'segunda', nome: 'Seg' },
    { valor: 'terca', nome: 'Ter' },
    { valor: 'quarta', nome: 'Qua' },
    { valor: 'quinta', nome: 'Qui' },
    { valor: 'sexta', nome: 'Sex' },
    { valor: 'sabado', nome: 'Sáb' },
    { valor: 'domingo', nome: 'Dom' }
  ].map(dia => ({
    ...dia,
    horas: Number(disponibilidade.find(item => item.dia_semana === dia.valor)?.horas_disponiveis ?? 0)
  }))
  const praticasConcluidas = tentativasHistorico || []
  const ultimaPratica = praticasConcluidas[0] || null
  const gruposPraticasPorMateria = [...praticasConcluidas]
    .map(pratica => {
      const pontuacaoValida = pratica.pontuacao !== null && pratica.pontuacao !== undefined &&
        Number.isFinite(Number(pratica.pontuacao)) &&
        Number(pratica.pontuacao) >= 0 && Number(pratica.pontuacao) <= 100
      const totalQuestoesValido = Number.isInteger(Number(pratica.total_questoes)) && Number(pratica.total_questoes) > 0
      const acertosValidos = Number.isInteger(Number(pratica.acertos)) &&
        Number(pratica.acertos) >= 0 && Number(pratica.acertos) <= Number(pratica.total_questoes)
      const percentualAcertos = pontuacaoValida && totalQuestoesValido && acertosValidos
        ? Math.round(Number(pratica.pontuacao))
        : null
      const resultadoValido = percentualAcertos !== null &&
        percentualAcertos === Math.round((Number(pratica.acertos) / Number(pratica.total_questoes)) * 100)

      return {
        ...pratica,
        materiaGrupo: pratica.materia?.trim() || 'Sem matéria',
        percentualAcertos: resultadoValido ? percentualAcertos : null
      }
    })
    .sort((a, b) => new Date(b.realizado_em).getTime() - new Date(a.realizado_em).getTime())
    .reduce((grupos, pratica) => {
      const grupo = grupos.find(item => item.materia === pratica.materiaGrupo)
      if (grupo) grupo.praticas.push(pratica)
      else grupos.push({ materia: pratica.materiaGrupo, praticas: [pratica] })
      return grupos
    }, [])

  // Calcula o percentual de atividades concluídas.
  const progressoEstudos = atividades.length > 0
    ? Math.round(
        (atividades.filter(
          atividade => atividade.status === 'concluida'
        ).length / atividades.length) * 100
      )
    : 0
  const tempoSelecionadoSugestoesIA = sugestoesPlanejamentoIA.reduce(
    (total, sugestao) => total + (
      sugestao.selecionada ? Number(sugestao.tempo_estimado) || 0 : 0
    ),
    0
  )

  return (
    <main className="pagina-inicial" data-theme="light">
      <FeedbackMessage feedback={feedback} onDismiss={dispensarFeedback} />
      <ConfirmationDialog
        confirmation={confirmation}
        onCancel={() => responderConfirmacao(false)}
        onConfirm={() => responderConfirmacao(true)}
      />
      {indiceTour !== null && (
        <TourGuiado
          indice={indiceTour}
          onFechar={() => setIndiceTour(null)}
          onAnterior={() => {
            const proximo = Math.max(0, indiceTour - 1)
            setIndiceTour(proximo)
            navegarPagina(ETAPAS_GUIA[proximo].pagina)
          }}
          onProximo={() => {
            if (indiceTour === ETAPAS_GUIA.length - 1) {
              setIndiceTour(null)
              return
            }
            const proximo = indiceTour + 1
            setIndiceTour(proximo)
            navegarPagina(ETAPAS_GUIA[proximo].pagina)
          }}
        />
      )}

      {ajudaAberta && <AjudaContextual area={paginaAtiva} onFechar={() => setAjudaAberta(false)} />}

      {/* Tela de login e cadastro */}
      {telaAtual === 'acesso' && (
        <section className="tela-acesso">

          <div className="formulario-acesso">

            <h1>Bem-vinda de volta!</h1>

            <p>
              Entre na sua conta para continuar sua jornada.
            </p>

            <form onSubmit={evento => { setMensagemCadastro(''); fazerLogin(evento) }}>
              <label htmlFor="email-login">E-mail</label>
              <input
                type="email"
                id="email-login"
                placeholder="Digite seu e-mail"
                value={emailLogin}
                aria-invalid={Boolean(errosLogin.emailLogin)}
                aria-describedby={errosLogin.emailLogin ? 'erro-email-login' : undefined}
                onChange={(e) => { setEmailLogin(e.target.value); setErrosLogin(atual => ({ ...atual, emailLogin: '' })) }}
              />
              {errosLogin.emailLogin && <p id="erro-email-login" className="erro-campo-formulario" role="alert">{errosLogin.emailLogin}</p>}

              <label htmlFor="senha-login">Senha</label>
              <input
                type="password"
                id="senha-login"
                placeholder="Digite sua senha"
                value={senhaLogin}
                aria-invalid={Boolean(errosLogin.senhaLogin)}
                aria-describedby={errosLogin.senhaLogin ? 'erro-senha-login' : undefined}
                onChange={(e) => { setSenhaLogin(e.target.value); setErrosLogin(atual => ({ ...atual, senhaLogin: '' })) }}
              />
              {errosLogin.senhaLogin && <p id="erro-senha-login" className="erro-campo-formulario" role="alert">{errosLogin.senhaLogin}</p>}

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

            {mensagemCadastro && (
              <p className="mensagem-sucesso" role="status">{mensagemCadastro}</p>
            )}

            <form onSubmit={evento => { evento.preventDefault(); cadastrarUsuario() }}>

              <label htmlFor="nome-cadastro">Nome completo</label>
              <input
                type="text"
                id="nome-cadastro"
                placeholder="Digite seu nome"
                value={nome}
                aria-invalid={Boolean(errosCadastro.nome)}
                aria-describedby={errosCadastro.nome ? 'erro-nome-cadastro' : undefined}
                onChange={(e) => { setNome(e.target.value); setErrosCadastro(atual => ({ ...atual, nome: '' })) }}
              />
              {errosCadastro.nome && <p id="erro-nome-cadastro" className="erro-campo-formulario" role="alert">{errosCadastro.nome}</p>}

              <label htmlFor="email-cadastro">E-mail</label>
              <input
                type="email"
                id="email-cadastro"
                placeholder="Digite seu e-mail"
                value={email}
                aria-invalid={Boolean(errosCadastro.email)}
                aria-describedby={errosCadastro.email ? 'erro-email-cadastro' : undefined}
                onChange={(e) => { setEmail(e.target.value); setErrosCadastro(atual => ({ ...atual, email: '' })) }}
              />
              {errosCadastro.email && <p id="erro-email-cadastro" className="erro-campo-formulario" role="alert">{errosCadastro.email}</p>}

              <label htmlFor="senha-cadastro">Senha</label>
              <input
                type="password"
                id="senha-cadastro"
                placeholder="Crie uma senha"
                value={senha}
                aria-invalid={Boolean(errosCadastro.senha)}
                aria-describedby={errosCadastro.senha ? 'erro-senha-cadastro' : undefined}
                onChange={(e) => { setSenha(e.target.value); setErrosCadastro(atual => ({ ...atual, senha: '' })) }}
              />
              {errosCadastro.senha && <p id="erro-senha-cadastro" className="erro-campo-formulario" role="alert">{errosCadastro.senha}</p>}

              <label htmlFor="confirmar-senha">Confirmar senha</label>
              <input
                type="password"
                id="confirmar-senha"
                placeholder="Confirme sua senha"
                value={confirmarSenha}
                aria-invalid={Boolean(errosCadastro.confirmarSenha)}
                aria-describedby={errosCadastro.confirmarSenha ? 'erro-confirmar-senha' : undefined}
                onChange={(e) => { setConfirmarSenha(e.target.value); setErrosCadastro(atual => ({ ...atual, confirmarSenha: '' })) }}
              />
              {errosCadastro.confirmarSenha && <p id="erro-confirmar-senha" className="erro-campo-formulario" role="alert">{errosCadastro.confirmarSenha}</p>}

              <button type="submit" disabled={Boolean(mensagemCadastro)}>
                Criar minha conta
              </button>

            </form>

            <p>
              Já tem uma conta?{' '}
              <button
                type="button"
                onClick={() => { setMensagemCadastro(''); setTelaAtual('acesso') }}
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
          alt="Sua jornada de aprendizagem começa aqui. Seu caminho, seu ritmo, suas conquistas."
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
              A Se Planeja é um sistema de organização de estudos desenvolvido
              para mulheres adultas que querem aprender, avançar em seus objetivos
              e acompanhar sua evolução, respeitando sua rotina e seu próprio ritmo.
            </p>

            <p>
              Psicologia, idiomas, faculdade, concursos, tecnologia, cursos
              livres e outras áreas: cada jornada de aprendizagem tem seus
              próprios conteúdos, objetivos e desafios para conciliar com a rotina.
            </p>

            <p>
              Por isso, a Se Planeja ajuda você a transformar seus objetivos
              em um planejamento organizado, considerando suas prioridades,
              dificuldades e disponibilidade de tempo.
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
                  Organize suas atividades considerando prazos,
                  dificuldades e tempo estimado.
                </p>
              </article>

              <article className="cartao-funcionalidade">
                <span className="numero-funcionalidade">03</span>
                <h4>Planejar sua rotina</h4>
                <p>
                  Monte um cronograma com base nos dias
                  e horários disponíveis.
                </p>
              </article>

              <article className="cartao-funcionalidade">
                <span className="numero-funcionalidade">04</span>
                <h4>Aprender e praticar</h4>
                <p>
                  Gere materiais de estudo e pratique com questões
                  relacionadas às suas atividades.
                </p>
              </article>

              <article className="cartao-funcionalidade">
                <span className="numero-funcionalidade">05</span>
                <h4>Acompanhar sua evolução</h4>
                <p>
                  Consulte seu desempenho e acompanhe
                  seu progresso nos estudos.
                </p>
              </article>

              <article className="cartao-funcionalidade">
                <span className="numero-funcionalidade">06</span>
                <h4>Reorganizar seus estudos</h4>
                <p>
                  Adapte seu planejamento quando sua rotina mudar
                  ou surgirem imprevistos.
                </p>
              </article>

            </div>

          </div>

          {/* Vídeo de apresentação do projeto */}
          <div className="video-apresentacao" style={{ maxWidth: '800px', margin: '32px auto', padding: '0 16px' }}>
            <h3>Vídeo de apresentação</h3>
            <div style={{ position: 'relative', width: '100%', aspectRatio: '16 / 9', overflow: 'hidden', borderRadius: '12px' }}>
              <iframe
                src="https://www.youtube-nocookie.com/embed/kwqUvCwQl4Y"
                title="Vídeo de apresentação do Se Planeja"
                style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', border: 0 }}
                loading="lazy"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                referrerPolicy="strict-origin-when-cross-origin"
                allowFullScreen
              />
            </div>
            <p><a href="https://youtu.be/kwqUvCwQl4Y" target="_blank" rel="noopener noreferrer">Assistir no YouTube</a></p>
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

            <button
              type="button"
              data-tour="painel"
              className={`menu-item ${paginaAtiva === 'painel' ? 'ativo' : ''}`}
              onClick={() => navegarPagina('painel')}
            >
              <span>⌂</span>
              Visão geral
            </button>

            <button
              type="button"
              data-tour="materias"
              className={`menu-item ${paginaAtiva === 'materias' ? 'ativo' : ''}`}
              onClick={() => navegarPagina('materias')}
            >
              <span>▤</span>
              Jornadas de aprendizagem
            </button>

            <button
              type="button"
              data-tour="atividades"
              className={`menu-item ${paginaAtiva === 'atividades' ? 'ativo' : ''}`}
              onClick={() => navegarPagina('atividades')}
            >
              <span>✓</span>
              Plano de estudos
            </button>

            <button
              type="button"
              data-tour="estudos"
              className={`menu-item ${paginaAtiva === 'estudos' ? 'ativo' : ''}`}
              onClick={() => navegarPagina('estudos')}
            >
              <span>▣</span>
              Meu espaço de estudos
            </button>

            <button
              type="button"
              data-tour="cronograma"
              className={`menu-item ${paginaAtiva === 'cronograma' ? 'ativo' : ''}`}
              onClick={() => navegarPagina('cronograma')}
            >
              <span>▦</span>
              Agenda de estudos
            </button>

            <button
              type="button"
              data-tour="exercicios"
              className={`menu-item ${paginaAtiva === 'exercicios' ? 'ativo' : ''}`}
              onClick={() => navegarPagina('exercicios')}
            >
              <span>✎</span>
              Práticas
            </button>

            <button
              type="button"
              data-tour="progresso"
              className={`menu-item ${paginaAtiva === 'progresso' ? 'ativo' : ''}`}
              onClick={() => navegarPagina('progresso')}
            >
              <span>◷</span>
              Minha evolução
            </button>
          </nav>

          <div className="menu-ajuda">
            <button type="button" className="botao-menu-como-usar" onClick={() => setAjudaAberta(true)}>
              <span aria-hidden="true">✦</span> Como usar esta página
            </button>
            <button type="button" className="botao-menu-manual" onClick={() => navegarPagina('manual')}>
              <span aria-hidden="true">▤</span> Manual do usuário
            </button>
          </div>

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

          {paginaAtiva === 'painel' && (
            <>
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
              <span>Jornadas cadastradas</span>
              <strong>{materias.length}</strong>
              <p>Suas áreas de aprendizado</p>
            </article>

            <article className="card-resumo">
              <span>Atividades pendentes</span>
              <strong>
                {atividades.filter(atividade => atividade.status !== 'concluida').length}
              </strong>
              <p>O que ainda precisa ser feito</p>
            </article>

            <article className="card-resumo">
              <span>Progresso dos estudos</span>
              <strong>{progressoEstudos}%</strong>
              <p>Seu desenvolvimento até aqui</p>
            </article>
          </section>

          <section className="disponibilidade-dashboard" aria-label="Disponibilidade semanal">
            <div className="disponibilidade-dashboard-resumo">
              <span>Tempo disponível nesta semana</span>
              <strong>{totalHorasDisponiveis}h</strong>
            </div>
            <div className="disponibilidade-dashboard-dias">
              {disponibilidadeSemanalDashboard.map(dia => (
                <div className="disponibilidade-dashboard-dia" key={dia.valor}>
                  <span>{dia.nome}</span>
                  <strong>{formatarHorasMinutos(dia.horas)}</strong>
                </div>
              ))}
            </div>
          </section>

          {/* AVISO DE PLANEJAMENTO */}

          {sobrecargaCronograma === true && (
            <div className="aviso-planejamento">
              <span>!</span>
              <p>
                Seu planejamento está um pouquinho cheio.
                Vamos reorganizar?
              </p>
            </div>
          )}

          {/* PLANO DE HOJE E EVOLUÇÃO */}

          <section className="dashboard-secao">
            <div className="area-planejamento dashboard-plano-destaque">

              {/* SEU PLANO DE HOJE */}

              <article className="card-planejamento plano-hoje">
                <div className="secao-cabecalho">
                  <h3>Seu plano de hoje</h3>
                  <p>Pequenos passos fazem a diferença.</p>
                </div>

                {estudosDeHoje.length > 0 ? (
                  estudosDeHoje.map(estudo => {
                    return (
                      <div className="atividade-item" key={estudo.id}>
                        <div className="acoes-plano-hoje">
                          <span className="status-atividade status-atividade-pendente">Pendente</span>
                          <button type="button" className="botao-acao-estudo" onClick={() => concluirEstudo(estudo.id)}>
                            Concluir
                          </button>
                        </div>

                        <div className="atividade-info">
                          <h4>{estudo.titulo}</h4>

                          <p>
                            {estudo.materia} • {formatarHorasMinutos(estudo.duracao_minutos / 60)}
                          </p>

                          <span className="status-pendente">
                            {new Date(estudo.data_estudo).toLocaleDateString('pt-BR')}
                          </span>
                        </div>
                      </div>
                    )
                  })
                ) : (
                  <p>
                    {proximoEstudo
                      ? `Você não tem estudos pendentes para hoje. Próximo estudo agendado para ${new Date(`${String(proximoEstudo.data_estudo).slice(0, 10)}T00:00:00`).toLocaleDateString('pt-BR')}.`
                      : 'Não há estudos pendentes para hoje nem próximos estudos pendentes.'}
                  </p>
                )}

                {estudosConcluidosHoje.length > 0 && (
                  <section className="estudos-concluidos-hoje" aria-labelledby="titulo-concluidos-hoje">
                    <h4 id="titulo-concluidos-hoje">Concluídos hoje</h4>
                    {estudosConcluidosHoje.map(estudo => {
                      return (
                        <div className="atividade-item atividade-concluida-hoje" key={estudo.id}>
                          <div className="acoes-plano-hoje">
                            <span className="status-atividade status-atividade-concluida">Concluída</span>
                            <button type="button" className="botao-acao-estudo" onClick={() => alterarStatusOcorrencia(estudo.id, 'pendente', true)}>
                              Reabrir
                            </button>
                          </div>
                          <div className="atividade-info">
                            <h4>{estudo.titulo}</h4>
                            <p>
                              {estudo.materia} • {formatarHorasMinutos(estudo.duracao_minutos / 60)}
                            </p>
                            <span className="status-concluida">
                              Concluída em {new Intl.DateTimeFormat('pt-BR', {
                                timeZone: 'America/Sao_Paulo',
                                dateStyle: 'short',
                                timeStyle: 'short'
                              }).format(new Date(estudo.concluida_em))}
                              {' • Programada para '}{formatarDataProgramada(estudo.data_estudo)}
                            </span>
                          </div>
                        </div>
                      )
                    })}
                  </section>
                )}
              </article>

            </div>
          </section>

          <section className="dashboard-secao">
            <article className="card-planejamento minhas-praticas">
              <div className="secao-cabecalho">
                <div>
                  <h3>Minhas práticas</h3>
                  <p>Um resumo do que você já estudou.</p>
                </div>
                <button type="button" className="botao-historico-praticas" onClick={() => navegarPagina('progresso')}>
                  Ver histórico completo
                </button>
              </div>

              {tentativasHistorico === null ? (
                <p className="mensagem-praticas-vazias">Seu resumo de práticas será exibido aqui.</p>
              ) : praticasConcluidas.length > 0 ? (
                <div className="resumo-praticas-concluidas">
                  <div className="quantidade-praticas">
                    <strong>{praticasConcluidas.length}</strong>
                    <span>práticas concluídas</span>
                  </div>
                  <div className="ultima-pratica">
                    <span>Última atividade praticada</span>
                    <strong>{ultimaPratica.atividade || 'Atividade sem título'}</strong>
                    {ultimaPratica.materia && <span>{ultimaPratica.materia}</span>}
                    <time dateTime={ultimaPratica.realizado_em}>
                      {new Intl.DateTimeFormat('pt-BR', {
                        timeZone: 'America/Sao_Paulo',
                        dateStyle: 'long',
                        timeStyle: 'short'
                      }).format(new Date(ultimaPratica.realizado_em))}
                    </time>
                  </div>
                </div>
              ) : (
                <p className="mensagem-praticas-vazias">
                  Suas práticas concluídas aparecerão aqui. Cada estudo conta no seu ritmo.
                </p>
              )}
            </article>
          </section>

            </>
          )}

          {/* GERENCIAMENTO DE MATÉRIAS */}
          {paginaAtiva === 'materias' && (
          <section className="dashboard-secao secao-materias" id="materias">
            <div className="secao-cabecalho">
              <div>
                <h3>Minhas jornadas de aprendizagem</h3>
                <p>Organize o que você quer aprender e acompanhar.</p>
              </div>

              <button
                type="button"
                onClick={() => {
                  setMateriaEmEdicao(null)
                  setNomeMateria('')
                  setMostrarFormularioMateria(!mostrarFormularioMateria)
                }}
              >
                {mostrarFormularioMateria ? 'Cancelar' : '+ Nova jornada'}
              </button>
            </div>

            {mostrarFormularioMateria && (
              <form
                onSubmit={async (evento) => {
                  evento.preventDefault()

                  const token = localStorage.getItem('token')
                  const materia = {
                    nome: nomeMateria.trim(),
                    objetivo: objetivoMateria.trim(),
                    nivel: nivelMateria,
                    tipo_trilha: tipoTrilhaMateria
                  }

                  let sucesso = false

                  if (materiaEmEdicao) {
                    sucesso = await editarMateria(
                      materiaEmEdicao.id,
                      materia,
                      token
                    )
                  } else {
                    sucesso = await cadastrarMateria(materia, token)
                  }

                  if (sucesso) {
                    setNomeMateria('')
                    setObjetivoMateria('')
                    setNivelMateria('iniciante')
                    setTipoTrilhaMateria('sugerida')
                    setMateriaEmEdicao(null)
                    setMostrarFormularioMateria(false)
                  }
                }}
              >
                <label htmlFor="nome-materia">Nome da jornada</label>

                <input
                  id="nome-materia"
                  type="text"
                  value={nomeMateria}
                  onChange={(evento) => setNomeMateria(evento.target.value)}
                  placeholder="Ex.: Desenvolvimento web, inglês para conversação, gestão de projetos..."
                  maxLength={100}
                  required
                />

                <label htmlFor="objetivo-materia">O que você deseja aprender nesta jornada?</label>

                <textarea
                  id="objetivo-materia"
                  value={objetivoMateria}
                  onChange={(evento) => setObjetivoMateria(evento.target.value)}
                  placeholder="Ex.: Aprender conversação em inglês para viagens."
                  maxLength={200}
                />

                <label htmlFor="nivel-materia">Qual é seu nível de conhecimento?</label>

                <select
                  id="nivel-materia"
                  value={nivelMateria}
                  onChange={(evento) => setNivelMateria(evento.target.value)}
                >
                  <option value="iniciante">Iniciante</option>
                  <option value="intermediario">Intermediário</option>
                  <option value="avancado">Avançado</option>
                </select>

                <label htmlFor="tipo-trilha-materia">Como deseja definir o que vai estudar?</label>

                <select
                  id="tipo-trilha-materia"
                  value={tipoTrilhaMateria}
                  onChange={(evento) => setTipoTrilhaMateria(evento.target.value)}
                >
                  <option value="sugerida">Quero sugestões para minha jornada</option>
                  <option value="propria">Quero montar minha própria jornada</option>
                </select>

                <button type="submit">
                  {materiaEmEdicao ? 'Salvar alterações' : 'Criar jornada'}
                </button>
              </form>
            )}

            <div className="lista-materias">
              {materias.length > 0 ? (
                materias.map((materia) => (
                  <article className="materia-item" key={materia.id}>
                    <span>{materia.nome}</span>

                    <div className="acoes-materia">
                      <button
                        type="button"
                        onClick={() => {
                          setMateriaEmEdicao(materia)
                          setNomeMateria(materia.nome)
                          setObjetivoMateria(materia.objetivo || '')
                          setNivelMateria(materia.nivel || 'iniciante')
                          setTipoTrilhaMateria(materia.tipo_trilha || 'sugerida')
                          setMostrarFormularioMateria(true)
                        }}
                      >
                        Editar
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          const token = localStorage.getItem('token')
                          excluirMateria(materia.id, token)
                        }}
                      >
                        Excluir
                      </button>
                    </div>
                  </article>
                ))
              ) : (
                <p>Você ainda não criou uma jornada. Comece escolhendo o que deseja aprender!</p>
              )}
            </div>
          </section>
          )}

          {/* CRONOGRAMA DE ESTUDOS */}
          {paginaAtiva === 'cronograma' && (
            <section className="dashboard-secao secao-cronograma">
              <div className="secao-cabecalho">
                <div>
                  <h3>Minha agenda de estudos</h3>
                  <p>
                    Organize seus estudos e acompanhe o que precisa ser feito.
                  </p>
                </div>
              </div>

              {/* DISPONIBILIDADE SEMANAL */}
              <div className="disponibilidade-semanal">
                <div className="disponibilidade-cabecalho">
                  <h4>Minha disponibilidade</h4>
                  <p>Informe os horários em que pode estudar. Você pode adicionar mais de um intervalo por dia.</p>
                </div>

                <div className="disponibilidade-dias">
                  {[
                    { valor: 'segunda', nome: 'Segunda-feira' },
                    { valor: 'terca', nome: 'Terça-feira' },
                    { valor: 'quarta', nome: 'Quarta-feira' },
                    { valor: 'quinta', nome: 'Quinta-feira' },
                    { valor: 'sexta', nome: 'Sexta-feira' },
                    { valor: 'sabado', nome: 'Sábado' },
                    { valor: 'domingo', nome: 'Domingo' }
                  ].map(dia => (
                    <div className="disponibilidade-dia" key={dia.valor}>
                      <strong>{dia.nome}</strong>
                      {intervalosPorDia[dia.valor].map((intervalo, indice) => (
                        <div className="intervalo-disponibilidade" key={indice}>
                          <label>Início
                            <input type="time" value={intervalo.hora_inicio} disabled={salvandoDisponibilidade}
                              onChange={e => alterarIntervalo(dia.valor, indice, 'hora_inicio', e.target.value)} />
                          </label>
                          <label>Fim
                            <input type="time" value={intervalo.hora_fim} disabled={salvandoDisponibilidade}
                              onChange={e => alterarIntervalo(dia.valor, indice, 'hora_fim', e.target.value)} />
                          </label>
                          <button type="button" className="remover-intervalo" disabled={salvandoDisponibilidade}
                            onClick={() => removerIntervalo(dia.valor, indice)}>Remover</button>
                        </div>
                      ))}
                      <button type="button" className="adicionar-intervalo" disabled={salvandoDisponibilidade}
                        onClick={() => adicionarIntervalo(dia.valor)}>+ Adicionar horário</button>
                      <span className="total-dia-disponibilidade">{formatarHorasMinutos(minutosDia(intervalosPorDia[dia.valor]) / 60)}</span>
                    </div>
                  ))}
                </div>

                <div className="total-horas-semana">
                  <span>Total disponível na semana</span>
                  <strong>
                    {formatarHorasMinutos(totalHorasSemana)}
                  </strong>
                </div>

                <button
                  type="button"
                  className="botao-salvar-disponibilidade"
                  onClick={() => salvarTodasDisponibilidades()}
                  disabled={salvandoDisponibilidade}
                >
                  {salvandoDisponibilidade ? 'Salvando disponibilidade...' : 'Salvar disponibilidade'}
                </button>
              </div>

              <button
                type="button"
                className="botao-gerar-cronograma"
                onClick={gerarCronograma}
                disabled={salvandoDisponibilidade}
              >
                {salvandoDisponibilidade ? 'Salvando disponibilidade...' : 'Organizar minha agenda'}
              </button>

              <div className="resumo-cronograma">
                <article className="card-resumo">
                  <span>Estudos pendentes</span>
                  <strong>{estudosPendentes.length}</strong>
                </article>

                <article className="card-resumo">
                  <span>Estudos concluídos</span>
                  <strong>
                    {cronograma.filter(estudo => estudo.concluida).length}
                  </strong>
                </article>
              </div>

              <div className="lista-cronograma">
                {cronograma.length > 0 ? (
                  cronograma.map(estudo => {
                      const statusOcorrencia = estudo.concluida ? 'concluida' : 'pendente'
                      return (
                      <article className="estudo-cronograma" key={estudo.id}>
                        <div className="estudo-cronograma-data">
                          <strong>
                            {new Date(estudo.data_estudo).toLocaleDateString(
                              'pt-BR',
                              { weekday: 'short' }
                            )}
                          </strong>

                          <span>
                            {new Date(estudo.data_estudo).toLocaleDateString(
                              'pt-BR'
                            )}
                          </span>
                        </div>

                        <div className="estudo-cronograma-info">
                          <h4>{estudo.titulo}</h4>
                          <p>{estudo.materia}</p>
                          <span>{formatarHorasMinutos(estudo.duracao_minutos / 60)}</span>
                        </div>

                        <div className="acoes-estudo-cronograma">
                          <span className={`status-atividade status-atividade-${statusOcorrencia}`}>
                            {estudo.concluida ? 'Concluída' : 'Pendente'}
                          </span>
                          <button
                            type="button"
                            onClick={() => alterarStatusOcorrencia(
                              estudo.id,
                              estudo.concluida ? 'pendente' : 'concluida',
                              true
                            )}
                          >
                            {estudo.concluida ? 'Reabrir' : 'Concluir'}
                          </button>
                        </div>
                      </article>
                      )
                  })
                ) : (
                  <p>
                    Sua agenda ainda está vazia. Organize seus estudos
                    para começar a organizar seus estudos.
                  </p>
                )}
              </div>
            </section>
          )}

          {paginaAtiva === 'atividades' && (
            <section className="secao-atividades">
              <header className="cabecalho-atividades">
                <h2>Meu plano de estudos</h2>
                <p>
                  Organize novas atividades com apoio da IA ou continue
                  acompanhando seus estudos cadastrados.
                </p>
              </header>

              <section className="planejamento-ia">
                <div className="cabecalho-bloco-atividades">
                  <div>
                    <h3>Monte seu plano de estudos</h3>
                    <p>
                      Escolha uma jornada e indique o que deseja estudar.
                    </p>
                  </div>
                </div>

                <div className="planejamento-ia-campos">
                  <div className="campo-planejamento-ia">
                    <label htmlFor="materia-planejamento-ia">Jornada de aprendizagem</label>
                    <select
                      id="materia-planejamento-ia"
                      value={materiaPlanejamentoIA}
                      onChange={evento => {
                        const materiaId = evento.target.value
                        const materiaSelecionada = materias.find(
                          materia => String(materia.id) === materiaId
                        )

                        setMateriaPlanejamentoIA(materiaId)
                        setNivelPlanejamentoIA(
                          materiaSelecionada?.nivel || 'iniciante'
                        )
                        setErroPlanejamentoIA('')
                        setMensagemPlanejamentoIA('')
                      }}
                    >
                      <option value="">Selecione uma jornada</option>
                      {materias.map(materia => (
                        <option key={materia.id} value={materia.id}>
                          {materia.nome}
                        </option>
                      ))}
                    </select>
                    {materias.length === 0 && (
                      <span className="ajuda-planejamento-ia">
                        Crie uma jornada de aprendizagem antes de montar seu plano.
                      </span>
                    )}
                  </div>

                  <div className="campo-planejamento-ia">
                    <label htmlFor="nivel-planejamento-ia">
                      Nível de conhecimento
                    </label>
                    <select
                      id="nivel-planejamento-ia"
                      value={nivelPlanejamentoIA}
                      onChange={evento => setNivelPlanejamentoIA(evento.target.value)}
                      disabled={!materiaPlanejamentoIA}
                    >
                      <option value="iniciante">Iniciante</option>
                      <option value="intermediario">Intermediário</option>
                      <option value="avancado">Avançado</option>
                    </select>
                    <span className="ajuda-planejamento-ia">
                      Você pode ajustar o nível sem alterar o cadastro da matéria.
                    </span>
                  </div>

                  <div className="campo-planejamento-ia campo-objetivo-planejamento">
                    <label htmlFor="objetivo-aprendizado-ia">
                      O que deseja estudar ou aprofundar? (opcional)
                    </label>
                    <textarea
                      id="objetivo-aprendizado-ia"
                      value={objetivoAprendizadoIA}
                      onChange={evento => setObjetivoAprendizadoIA(evento.target.value)}
                      maxLength={200}
                      placeholder="Ex.: revisar teorias da personalidade para uma prova."
                    />
                    <span className="ajuda-planejamento-ia">
                      O objetivo é opcional e pode ser deixado em branco.
                    </span>
                  </div>

                  <button
                    type="button"
                    className="botao-planejamento-principal"
                    onClick={gerarSugestoesPlanejamentoIA}
                    disabled={!materiaPlanejamentoIA || carregandoPlanejamentoIA}
                  >
                    {carregandoPlanejamentoIA ? 'Gerando sugestões...' : 'Gerar sugestões'}
                  </button>
                  {erroPlanejamentoIA && (
                    <p className="mensagem-planejamento-ia erro-planejamento-ia" role="alert">
                      {erroPlanejamentoIA}
                    </p>
                  )}
                  {mensagemPlanejamentoIA && (
                    <p className="mensagem-planejamento-ia" role="status">
                      {mensagemPlanejamentoIA}
                    </p>
                  )}
                </div>
              </section>

              <section className="sugestoes-planejamento">
                <div className="cabecalho-bloco-atividades">
                  <div>
                    <h3>Sugestões para revisar</h3>
                    <p>
                      Revise e edite cada sugestão antes de decidir quais adicionar.
                    </p>
                  </div>
                  <span className="contador-sugestoes">
                    {sugestoesPlanejamentoIA.length}{' '}
                    {sugestoesPlanejamentoIA.length === 1 ? 'sugestão' : 'sugestões'}
                  </span>
                </div>

                {sugestoesPlanejamentoIA.length === 0 ? (
                  <p className="estado-vazio-planejamento">
                    Selecione uma matéria e gere sugestões para começar. Nenhuma
                    atividade será criada automaticamente.
                  </p>
                ) : (
                  <div className="lista-sugestoes-planejamento">
                    {sugestoesPlanejamentoIA.map(sugestao => (
                      <article
                        className="cartao-sugestao-planejamento"
                        key={sugestao.id}
                      >
                        <label className="selecao-sugestao-planejamento">
                          <input
                            aria-label={`Selecionar sugestão: ${sugestao.titulo}`}
                            type="checkbox"
                            checked={Boolean(sugestao.selecionada)}
                            onChange={evento =>
                              atualizarSugestaoPlanejamentoIA(
                                sugestao.id,
                                'selecionada',
                                evento.target.checked
                              )
                            }
                          />
                          <span>Selecionar esta sugestão</span>
                        </label>

                        <div className="campos-sugestao-planejamento">
                          <div className="campo-planejamento-ia campo-titulo-sugestao">
                            <label htmlFor={`titulo-sugestao-${sugestao.id}`}>
                              Título
                            </label>
                            <input
                              id={`titulo-sugestao-${sugestao.id}`}
                              type="text"
                              value={sugestao.titulo}
                              onChange={evento =>
                                atualizarSugestaoPlanejamentoIA(
                                  sugestao.id,
                                  'titulo',
                                  evento.target.value
                                )
                              }
                            />
                          </div>

                          <div className="campo-planejamento-ia campo-conteudo-sugestao">
                            <label htmlFor={`conteudo-sugestao-${sugestao.id}`}>
                              Conteúdo a estudar
                            </label>
                            <textarea
                              id={`conteudo-sugestao-${sugestao.id}`}
                              value={sugestao.conteudo}
                              onChange={evento =>
                                atualizarSugestaoPlanejamentoIA(
                                  sugestao.id,
                                  'conteudo',
                                  evento.target.value
                                )
                              }
                            />
                          </div>

                          <div className="campo-planejamento-ia">
                            <label htmlFor={`dificuldade-sugestao-${sugestao.id}`}>
                              Dificuldade
                            </label>
                            <select
                              id={`dificuldade-sugestao-${sugestao.id}`}
                              value={sugestao.dificuldade}
                              onChange={evento =>
                                atualizarSugestaoPlanejamentoIA(
                                  sugestao.id,
                                  'dificuldade',
                                  evento.target.value
                                )
                              }
                            >
                              <option value="baixa">Baixa</option>
                              <option value="media">Média</option>
                              <option value="alta">Alta</option>
                            </select>
                          </div>

                          <div className="campo-planejamento-ia">
                            <label htmlFor={`tempo-sugestao-${sugestao.id}`}>
                              Tempo estimado (minutos)
                            </label>
                            <input
                              id={`tempo-sugestao-${sugestao.id}`}
                              type="number"
                              min="1"
                              step="1"
                              value={sugestao.tempo_estimado}
                              onChange={evento =>
                                atualizarSugestaoPlanejamentoIA(
                                  sugestao.id,
                                  'tempo_estimado',
                                  evento.target.value
                                )
                              }
                            />
                          </div>

                          <div className="campo-planejamento-ia">
                            <label htmlFor={`prazo-sugestao-${sugestao.id}`}>
                              Prazo (opcional)
                            </label>
                            <input
                              id={`prazo-sugestao-${sugestao.id}`}
                              type="date"
                              value={sugestao.prazo || ''}
                              onChange={evento =>
                                atualizarSugestaoPlanejamentoIA(
                                  sugestao.id,
                                  'prazo',
                                  evento.target.value
                                )
                              }
                            />
                          </div>
                        </div>

                        <p className="duracao-sugestao-planejamento">
                          Duração estimada:{' '}
                          <strong>{Number(sugestao.tempo_estimado) || 0} min</strong>
                        </p>
                      </article>
                    ))}
                  </div>
                )}

                <div className="acoes-sugestoes-planejamento">
                  <p>
                    Tempo selecionado:{' '}
                    <strong>
                      {formatarHorasMinutos(tempoSelecionadoSugestoesIA / 60)}
                    </strong>
                  </p>
                  <div>
                    <button
                      type="button"
                      className="botao-planejamento-secundario"
                      onClick={gerarSugestoesPlanejamentoIA}
                      disabled={!materiaPlanejamentoIA || carregandoPlanejamentoIA}
                    >
                      {carregandoPlanejamentoIA ? 'Gerando sugestões...' : 'Gerar mais sugestões'}
                    </button>
                    <button
                      type="button"
                      className="botao-planejamento-principal"
                      onClick={adicionarSugestoesSelecionadasIA}
                      disabled={
                        carregandoCadastroLoteIA ||
                        !sugestoesPlanejamentoIA.some(sugestao => sugestao.selecionada)
                      }
                    >
                      {carregandoCadastroLoteIA
                        ? 'Adicionando...'
                        : 'Adicionar selecionadas'}
                    </button>
                  </div>
                </div>
              </section>

              <section className="atividades-cadastradas">
                <div className="cabecalho-bloco-atividades">
                  <div>
                    <h3>Atividades cadastradas</h3>
                    <p>
                      Acompanhe prazos, conteúdos e status das suas atividades.
                    </p>
                  </div>
                </div>

                {atividades.length === 0 ? (
                  <p className="estado-vazio-planejamento">
                    Você ainda não cadastrou atividades. Crie uma pelo
                    planejamento ou pelo cadastro manual.
                  </p>
                ) : (
                  <div className="lista-atividades-cadastradas">
                    {atividades.map(atividade => {
                      const materiaRelacionada = materias.find(
                        materia => Number(materia.id) === Number(atividade.materia_id)
                      )
                      const statusAtividade = ['pendente', 'em andamento', 'concluida'].includes(atividade.status)
                        ? atividade.status
                        : 'pendente'
                      const statusAtividadeClasse = statusAtividade.replace(' ', '-')
                      const statusAtividadeTexto = {
                        pendente: 'Pendente',
                        'em andamento': 'Em andamento',
                        concluida: 'Conclu\u00edda'
                      }[statusAtividade]

                      return (
                        <article className="card-atividade" key={atividade.id}>
                          <div className="card-atividade-cabecalho">
                            <h3>{atividade.titulo}</h3>
                            <span
                              className={`indicador-status-atividade status-atividade-${statusAtividadeClasse}`}
                              aria-label={`Status: ${statusAtividadeTexto}`}
                            >
                              {statusAtividadeTexto}
                            </span>
                          </div>

                          <div className="card-atividade-detalhes">
                            <p>
                              <strong>Matéria:</strong>{' '}
                              {materiaRelacionada?.nome || 'Matéria não encontrada'}
                            </p>
                            <p>
                              <strong>Conteúdo:</strong>{' '}
                              {atividade.conteudo || 'Não informado'}
                            </p>
                            <p>
                              <strong>Dificuldade:</strong> {atividade.dificuldade}
                            </p>
                          </div>

                          <div className="card-atividade-rodape">
                            <p>
                              <strong>Prazo:</strong>{' '}
                              {atividade.prazo
                                ? new Date(atividade.prazo).toLocaleDateString('pt-BR', {
                                    timeZone: 'UTC'
                                  })
                                : 'Sem prazo'}
                            </p>
                            <p>
                              <strong>Tempo estimado:</strong>{' '}
                              {atividade.tempo_estimado} minutos
                            </p>
                            <div className="card-atividade-acoes">
                              <button
                                type="button"
                                onClick={() => abrirMaterialEstudo(atividade)}
                              >
                                Material de estudo
                              </button>
                              <button
                                type="button"
                                onClick={() => abrirEdicaoAtividade(atividade)}
                              >
                                Editar
                              </button>
                              <button
                                type="button"
                                onClick={() => arquivarAtividade(
                                  atividade.id,
                                  localStorage.getItem('token')
                                )}
                              >
                                Arquivar
                              </button>
                            </div>
                          </div>
                        </article>
                      )
                    })}
                  </div>
                )}
              </section>

              <section className="cadastro-manual">
                <div className="cabecalho-bloco-atividades">
                  <div>
                    <h3>Cadastro manual</h3>
                    <p>
                      Prefere organizar por conta própria? Cadastre uma atividade
                      sem usar o planejamento com IA.
                    </p>
                  </div>
                  {!mostrarFormularioAtividade && (
                    <button
                      type="button"
                      className="botao-planejamento-secundario"
                      onClick={() => setMostrarFormularioAtividade(true)}
                    >
                      Cadastrar atividade manualmente
                    </button>
                  )}
                </div>

                {mostrarFormularioAtividade && (
                  <form
                    onSubmit={async (evento) => {
                      evento.preventDefault()
                      await salvarAtividade()
                    }}
                  >
                    <label htmlFor="titulo-atividade">Título da atividade</label>
                    <input
                      id="titulo-atividade"
                      type="text"
                      value={tituloAtividade}
                      aria-invalid={Boolean(errosAtividade.titulo)}
                      aria-describedby={errosAtividade.titulo ? 'erro-titulo-atividade' : undefined}
                      onChange={evento => { setTituloAtividade(evento.target.value); setErrosAtividade(atual => ({ ...atual, titulo: '' })) }}
                    />
                    {errosAtividade.titulo && <p id="erro-titulo-atividade" className="erro-campo-formulario" role="alert">{errosAtividade.titulo}</p>}

                    <label htmlFor="materia-atividade">Matéria</label>
                    <select
                      id="materia-atividade"
                      value={materiaAtividade}
                      aria-invalid={Boolean(errosAtividade.materia)}
                      aria-describedby={errosAtividade.materia ? 'erro-materia-atividade' : undefined}
                      onChange={evento => { setMateriaAtividade(evento.target.value); setErrosAtividade(atual => ({ ...atual, materia: '' })) }}
                    >
                      <option value="">Selecione uma matéria</option>
                      {materias.map(materia => (
                        <option key={materia.id} value={materia.id}>
                          {materia.nome}
                        </option>
                      ))}
                    </select>
                    {errosAtividade.materia && <p id="erro-materia-atividade" className="erro-campo-formulario" role="alert">{errosAtividade.materia}</p>}

                    <label htmlFor="conteudo-atividade">Conteúdo a estudar</label>
                    <textarea
                      id="conteudo-atividade"
                      value={conteudoAtividade}
                      onChange={evento => setConteudoAtividade(evento.target.value)}
                    />
                    <button
                      type="button"
                      onClick={sugerirConteudoAtividade}
                      disabled={carregandoSugestaoConteudo}
                    >
                      {carregandoSugestaoConteudo
                        ? 'Gerando sugestão...'
                        : 'Sugerir conteúdo com IA'}
                    </button>
                    {erroSugestaoConteudo && (
                      <p role="alert">{erroSugestaoConteudo}</p>
                    )}

                    <label htmlFor="prazo-atividade">Prazo</label>
                    <input
                      id="prazo-atividade"
                      type="date"
                      value={prazoAtividade}
                      onChange={evento => setPrazoAtividade(evento.target.value)}
                    />

                    <label htmlFor="dificuldade-atividade">Dificuldade</label>
                    <select
                      id="dificuldade-atividade"
                      value={dificuldadeAtividade}
                      onChange={evento => setDificuldadeAtividade(evento.target.value)}
                    >
                      <option value="baixa">Baixa</option>
                      <option value="media">Média</option>
                      <option value="alta">Alta</option>
                    </select>

                    <label htmlFor="tempo-atividade">Tempo estimado (minutos)</label>
                    <input
                      id="tempo-atividade"
                      type="number"
                      value={tempoAtividade}
                      aria-invalid={Boolean(errosAtividade.tempo)}
                      aria-describedby={errosAtividade.tempo ? 'erro-tempo-atividade' : undefined}
                      onChange={evento => { setTempoAtividade(evento.target.value); setErrosAtividade(atual => ({ ...atual, tempo: '' })) }}
                    />
                    {errosAtividade.tempo && <p id="erro-tempo-atividade" className="erro-campo-formulario" role="alert">{errosAtividade.tempo}</p>}

                    <button type="submit">
                      {atividadeEmEdicao ? 'Salvar alterações' : 'Cadastrar atividade'}
                    </button>

                    <button
                      type="button"
                      onClick={fecharFormularioAtividade}
                    >
                      Cancelar
                    </button>
                  </form>
                )}
              </section>
            </section>
          )}

          {paginaAtiva === 'estudos' && (
            <section className="dashboard-secao secao-estudos" aria-labelledby="titulo-espaco-estudos">
              <header className="cabecalho-estudos">
                <div>
                  <span className="etiqueta-estudos">SEU AMBIENTE DE APRENDIZAGEM</span>
                  <h2 id="titulo-espaco-estudos">Meu espaço de estudos</h2>
                  <p>Escolha um conteúdo do seu plano, estude no seu ritmo e registre o que aprendeu.</p>
                </div>
              </header>

              <div className="estudos-layout">
                <section className="lista-conteudos-estudo" aria-labelledby="titulo-conteudos-estudo">
                  <div className="titulo-lista-estudos">
                    <div>
                      <h3>Seus conteúdos</h3>
                      <p>Os materiais ficam vinculados às atividades do seu plano.</p>
                    </div>
                    <span className="contador-conteudos-estudo">{atividades.filter(item => !item.arquivada_em).length} conteúdos</span>
                  </div>

                  {atividades.filter(item => !item.arquivada_em).length > 0 ? (
                    <div className="grade-conteudos-estudo">
                      {atividades.filter(item => !item.arquivada_em).map(atividade => (
                        <article className={`cartao-conteudo-estudo ${atividadeMaterialSelecionada?.id === atividade.id ? 'selecionado' : ''}`} key={atividade.id}>
                          <div className="icone-conteudo-estudo" aria-hidden="true">▤</div>
                          <div className="dados-conteudo-estudo">
                            <span>{materias.find(materia => materia.id === atividade.materia_id)?.nome || 'Jornada de aprendizagem'}</span>
                            <h4>{atividade.titulo}</h4>
                            <p>{atividade.conteudo || 'Conteúdo de estudo organizado no seu plano.'}</p>
                          </div>
                          <button type="button" onClick={() => abrirMaterialEstudo(atividade)}>
                            {atividadeMaterialSelecionada?.id === atividade.id ? 'Conteúdo selecionado' : 'Abrir conteúdo'}
                          </button>
                        </article>
                      ))}
                    </div>
                  ) : (
                    <div className="estado-vazio-estudos">
                      <span aria-hidden="true">▤</span>
                      <h3>Seu espaço está pronto para começar</h3>
                      <p>Quando você adicionar atividades ao Plano de Estudos, elas aparecerão aqui para receber materiais de aprendizagem.</p>
                      <button type="button" onClick={() => navegarPagina('atividades')}>Ir para Plano de Estudos</button>
                    </div>
                  )}
                </section>

                <section className="painel-material-estudo" aria-labelledby="titulo-material-estudo">
                  {!atividadeMaterialSelecionada ? (
                    <div className="convite-material-estudo">
                      <span aria-hidden="true">✦</span>
                      <h3>Seu próximo aprendizado começa aqui</h3>
                      <p>Selecione um conteúdo ao lado para consultar o material salvo ou preparar uma aula com apoio da IA.</p>
                    </div>
                  ) : (
                    <>
                      <div className="cabecalho-material-estudo">
                        <div>
                          <span className="etiqueta-estudos">MATERIAL DE APRENDIZAGEM</span>
                          <h3 id="titulo-material-estudo">{atividadeMaterialSelecionada.titulo}</h3>
                          <p>{materias.find(materia => materia.id === atividadeMaterialSelecionada.materia_id)?.nome || 'Seu plano de estudos'}</p>
                        </div>
                        <button type="button" className="botao-fechar-material" onClick={() => {
                          setAtividadeMaterialSelecionada(null)
                          setMaterialEstudo(null)
                          setErroMaterial('')
                        }}>Fechar</button>
                      </div>

                      {carregandoMaterial && <p className="estado-carregamento-material">Consultando seu material salvo...</p>}
                      {erroMaterial && <p className="mensagem-erro-material" role="alert">{erroMaterial}</p>}

                      {!carregandoMaterial && !materialEstudo && (
                        <div className="estado-vazio-material">
                          <span aria-hidden="true">✧</span>
                          <h4>Vamos preparar este conteúdo?</h4>
                          <p>A IA vai organizar uma explicação, objetivos de aprendizagem, exemplos, resumo e referências para aprofundar.</p>
                          <button type="button" className="botao-gerar-material" onClick={gerarMaterialEstudo} disabled={gerandoMaterial}>
                            {gerandoMaterial ? 'Preparando sua aula...' : 'Gerar material de estudo'}
                          </button>
                        </div>
                      )}

                      {materialEstudo && (
                        <div className="conteudo-material-estudo">
                          <section className="secao-conteudo-aula">
                            <span className="rotulo-secao-material">01 · APRENDER</span>
                            <h4>Explicação</h4>
                            <div className="texto-material-estudo">{materialEstudo.explicacao}</div>
                          </section>

                          <section className="secao-conteudo-aula">
                            <span className="rotulo-secao-material">02 · OBJETIVOS</span>
                            <h4>O que você vai aprender</h4>
                            <ul className="lista-objetivos-material">
                              {(materialEstudo.objetivos || []).map((objetivo, indice) => <li key={indice}>{objetivo}</li>)}
                            </ul>
                          </section>

                          <section className="secao-conteudo-aula">
                            <span className="rotulo-secao-material">03 · NA PRÁTICA</span>
                            <h4>Exemplos</h4>
                            <div className="grade-exemplos-material">
                              {(materialEstudo.exemplos || []).map((exemplo, indice) => (
                                <article className="exemplo-material-estudo" key={indice}>
                                  <strong>{exemplo.titulo}</strong>
                                  <p>{exemplo.descricao}</p>
                                </article>
                              ))}
                            </div>
                          </section>

                          <section className="secao-conteudo-aula resumo-material-estudo">
                            <span className="rotulo-secao-material">04 · RELEMBRAR</span>
                            <h4>Resumo</h4>
                            <div className="texto-material-estudo">{materialEstudo.resumo}</div>
                          </section>

                          <section className="secao-conteudo-aula">
                            <span className="rotulo-secao-material">05 · APROFUNDAR</span>
                            <h4>Onde continuar estudando</h4>
                            <div className="referencias-material-estudo">
                              {(materialEstudo.referencias || []).map((referencia, indice) => (
                                <article key={indice}>
                                  <strong>{referencia.titulo}</strong>
                                  {referencia.instituicao && <p>{referencia.instituicao}</p>}
                                  {referencia.motivo && <p>{referencia.motivo}</p>}
                                  {referencia.url && <a href={referencia.url} target="_blank" rel="noopener noreferrer">Acessar referência ↗</a>}
                                  {referencia.como_encontrar && <p>Pesquise por: {referencia.como_encontrar}</p>}
                                </article>
                              ))}
                            </div>
                          </section>

                        </div>
                      )}
                    </>
                  )}
                </section>
              </div>
            </section>
          )}

          {paginaAtiva === 'exercicios' && (
            <section className="dashboard-secao secao-materias">
              <div className="secao-cabecalho">
                <div>
                  <h3>Práticas</h3>
                  <p>
                    Gere questões com base no conteúdo das atividades cadastradas.
                  </p>
                </div>
              </div>

              {atividades.length === 0 && (
                <p>Cadastre uma atividade antes de gerar exercícios.</p>
              )}

              <form
                onSubmit={async evento => {
                  evento.preventDefault()
                  await gerarExercicios()
                }}
              >
                <label htmlFor="atividade-exercicios">Atividade</label>
                <select
                  id="atividade-exercicios"
                  value={atividadeSelecionadaExercicios}
                  disabled={carregandoExercicios || atividades.length === 0}
                  onChange={evento => {
                    setAtividadeSelecionadaExercicios(evento.target.value)
                    setTentativaExercicios(null)
                    setRespostasExercicios({})
                    setResultadoExercicios(null)
                    setErroExercicios('')
                  }}
                >
                  <option value="">Selecione uma atividade</option>
                  {atividades.map(atividade => (
                    <option key={atividade.id} value={atividade.id}>
                      {atividade.titulo}
                    </option>
                  ))}
                </select>

                <button
                  type="submit"
                  disabled={
                    carregandoExercicios ||
                    atividades.length === 0 ||
                    !atividadeSelecionadaExercicios
                  }
                >
                  {carregandoExercicios ? 'Gerando exercícios...' : 'Gerar exercícios'}
                </button>
              </form>

              {erroExercicios && <p role="alert">{erroExercicios}</p>}

              {tentativaExercicios && (
                <div className="exercicios-tentativa">
                  <div className="progresso-respostas-exercicios" aria-live="polite">
                    <div className="progresso-respostas-cabecalho">
                      <strong>
                        {questoesRespondidasExercicios} de {tentativaExercicios.questoes.length} questões respondidas
                      </strong>
                      <span>Escolha uma alternativa em cada questão</span>
                    </div>
                    <div
                      className="trilho-progresso-respostas"
                      role="progressbar"
                      aria-label="Questões respondidas"
                      aria-valuemin={0}
                      aria-valuemax={tentativaExercicios.questoes.length}
                      aria-valuenow={questoesRespondidasExercicios}
                    >
                      <span
                        style={{
                          width: `${(questoesRespondidasExercicios / tentativaExercicios.questoes.length) * 100}%`
                        }}
                      />
                    </div>
                  </div>

                  {resultadoExercicios && (
                    <section
                      ref={resumoResultadoExerciciosRef}
                      className="resultado-tentativa-exercicios"
                      aria-live="polite"
                      style={{ scrollMarginTop: '20px' }}
                    >
                      <h3>Resultado da tentativa</h3>
                      <p>
                        <strong>{resultadoExercicios.pontuacao} / 100 pontos</strong>
                        {' • '}{resultadoExercicios.acertos} de {resultadoExercicios.total_questoes} acertos
                      </p>
                    </section>
                  )}

                  <div className="lista-materias">
                    {tentativaExercicios.questoes.map((questao, indice) => {
                      const resultadoQuestao = resultadoExercicios?.resultado.find(
                        item => Number(item.exercicio_id) === Number(questao.id)
                      )

                      return (
                        <article className="card-atividade cartao-questao-exercicio" key={questao.id}>
                          <div className="card-atividade-cabecalho">
                            <h3>Questão {indice + 1}</h3>
                            <span className={`estado-questao-exercicio ${respostasExercicios[questao.id] ? 'respondida' : ''}`}>
                              {respostasExercicios[questao.id] ? 'Respondida' : 'Pendente'}
                            </span>
                          </div>

                          <p className="enunciado-questao-exercicio">{questao.enunciado}</p>

                          <fieldset className="opcoes-resposta-exercicio" disabled={Boolean(resultadoExercicios) || enviandoRespostasExercicios}>
                            <legend>Escolha uma alternativa</legend>
                            {['A', 'B', 'C', 'D'].map(opcao => (
                              <label
                                className={`opcao-resposta-exercicio ${respostasExercicios[questao.id] === opcao ? 'selecionada' : ''}`}
                                key={opcao}
                              >
                                <input
                                  type="radio"
                                  name={`resposta-questao-${questao.id}`}
                                  value={opcao}
                                  checked={respostasExercicios[questao.id] === opcao}
                                  disabled={Boolean(resultadoExercicios) || enviandoRespostasExercicios}
                                  onChange={() => {
                                    setRespostasExercicios(atuais => ({ ...atuais, [questao.id]: opcao }))
                                    setErroExercicios('')
                                  }}
                                />
                                <span className="marcador-opcao-exercicio" aria-hidden="true">{opcao}</span>
                                <span>{questao.alternativas[opcao]}</span>
                              </label>
                            ))}
                          </fieldset>

                          {resultadoQuestao && (
                            <div className={`correcao-questao-exercicio ${resultadoQuestao.acertou ? 'resposta-correta' : 'resposta-incorreta'}`}>
                              <strong>{resultadoQuestao.acertou ? 'Resposta correta' : 'Resposta incorreta'}</strong>
                              <p>Sua resposta: {resultadoQuestao.resposta_selecionada} • Correta: {resultadoQuestao.resposta_correta}</p>
                              <p>{resultadoQuestao.explicacao}</p>
                            </div>
                          )}
                        </article>
                      )
                    })}
                  </div>

                  <button
                    type="button"
                    className="botao-enviar-respostas-exercicio"
                    disabled={
                      enviandoRespostasExercicios ||
                      Boolean(resultadoExercicios) ||
                      tentativaExercicios.questoes.length !== 5 ||
                      !tentativaExercicios.questoes.every(questao => ['A', 'B', 'C', 'D'].includes(respostasExercicios[questao.id]))
                    }
                    onClick={enviarRespostasExercicios}
                  >
                    {enviandoRespostasExercicios ? 'Enviando respostas...' : 'Enviar respostas'}
                  </button>
                </div>
              )}
            </section>
          )}

          {paginaAtiva === 'progresso' && (
            <section className="dashboard-secao secao-historico-praticas" id="progresso">
              <div className="secao-cabecalho">
                <div>
                  <h3>Minha evolução</h3>
                  <p>Acompanhe suas práticas e atividades concluídas.</p>
                </div>
              </div>

              {tentativasHistorico === null ? (
                <p className="mensagem-praticas-vazias">Seu histórico será exibido aqui.</p>
              ) : gruposPraticasPorMateria.length > 0 ? (
                <div className="lista-grupos-historico-praticas">
                  {gruposPraticasPorMateria.map((grupo, indiceGrupo) => (
                    <section className="grupo-historico-materia" key={grupo.materia} aria-labelledby={`titulo-materia-historico-${indiceGrupo}`}>
                      <h4 id={`titulo-materia-historico-${indiceGrupo}`}>{grupo.materia}</h4>
                      <div className="lista-historico-praticas">
                        {grupo.praticas.map(pratica => (
                          <article className="item-historico-pratica" key={pratica.id}>
                            <div className="identificacao-historico-pratica">
                              <h5>{pratica.atividade || 'Atividade sem título'}</h5>
                            </div>
                            <div className="detalhes-historico-pratica">
                              <span
                                className="resultado-historico-pratica"
                                aria-label={pratica.percentualAcertos === null
                                  ? 'Sem resultado'
                                  : `${pratica.percentualAcertos}% de acertos`}
                              >
                                {pratica.percentualAcertos === null
                                  ? 'Sem resultado'
                                  : `${pratica.percentualAcertos}%`}
                              </span>
                              <time dateTime={pratica.realizado_em}>
                                {new Intl.DateTimeFormat('pt-BR', {
                                  timeZone: 'America/Sao_Paulo',
                                  dateStyle: 'long',
                                  timeStyle: 'short'
                                }).format(new Date(pratica.realizado_em))}
                              </time>
                            </div>
                          </article>
                        ))}
                      </div>
                    </section>
                  ))}
                </div>
              ) : (
                <p className="mensagem-praticas-vazias">
                  Ainda não há práticas concluídas no seu histórico. Quando concluir uma atividade, ela aparecerá aqui.
                </p>
              )}
            </section>
          )}


          {paginaAtiva === 'manual' && (
            <section className="dashboard-secao pagina-manual-usuario">
              <div className="cabecalho-manual">
                <span>GUIA DE CONSULTA</span>
                <h2>Manual do usuário</h2>
                <p>Consulte as orientações de cada área do Se Planeja. Escolha uma área e siga o passo a passo. Cada imagem mostra a tela correspondente do aplicativo.</p>
              </div>
              <div className="lista-manual-usuario">
                <article><span>01</span><h3>Visão geral</h3><div className="conteudo-manual-pagina"><img className="imagem-manual-pagina" src="/manual/painel.png" alt="Tela Visão geral do Se Planeja" /><div className="passos-manual-pagina"><h4>Como fazer</h4><ol><li>Ao entrar, confira os cartões de resumo das jornadas, atividades pendentes, disponibilidade e progresso.</li><li>Em Seu plano de hoje, acompanhe os estudos previstos e os concluídos no dia.</li><li>Use o menu lateral para acessar as demais áreas.</li></ol></div></div></article>
                <article><span>02</span><h3>Jornadas de aprendizagem</h3><div className="conteudo-manual-pagina"><img className="imagem-manual-pagina" src="/manual/materias.png" alt="Tela Jornadas de aprendizagem do Se Planeja" /><div className="passos-manual-pagina"><h4>Como fazer</h4><ol><li>Abra o formulário de cadastro e dê um nome à jornada, como Desenvolvimento web.</li><li>Descreva o que deseja aprender, selecione seu nível e escolha entre receber sugestões ou montar sua própria jornada.</li><li>Clique em Criar jornada. Na lista, use Editar para atualizar os dados ou Excluir para solicitar a exclusão.</li><li>Em seguida, acesse Plano de estudos para organizar as atividades.</li></ol></div></div></article>
                <article><span>03</span><h3>Plano de estudos</h3><div className="conteudo-manual-pagina"><img className="imagem-manual-pagina" src="/manual/atividades.png" alt="Tela Plano de estudos do Se Planeja" /><div className="passos-manual-pagina"><h4>Como fazer</h4><ol><li>Escolha a jornada e informe seu objetivo para solicitar sugestões de atividades com IA, ou utilize o cadastro manual.</li><li>Nas sugestões, revise título, conteúdo, dificuldade, tempo e prazo antes de salvar as selecionadas.</li><li>No cadastro manual, informe o título, a matéria, o conteúdo, o prazo, a dificuldade e o tempo estimado em minutos. Clique em Cadastrar atividade.</li><li>Na lista de atividades, consulte os dados e use as ações disponíveis para editar ou arquivar.</li></ol></div></div></article>
                <article><span>04</span><h3>Agenda de estudos</h3><div className="conteudo-manual-pagina"><img className="imagem-manual-pagina" src="/manual/cronograma.png" alt="Tela Agenda de estudos do Se Planeja" /><div className="passos-manual-pagina"><h4>Como fazer</h4><ol><li>Em Minha disponibilidade, informe os intervalos em que pode estudar em cada dia da semana. Você pode adicionar mais de um intervalo por dia.</li><li>Salve a disponibilidade e gere o cronograma para distribuir as atividades conforme seus horários e prioridades.</li><li>Consulte as datas e durações na lista. Use Concluir quando terminar um estudo ou Reabrir para voltar a deixá-lo pendente.</li><li>Se sua rotina mudar, atualize a disponibilidade e gere novamente o cronograma.</li></ol></div></div></article>
                <article><span>05</span><h3>Meu espaço de estudos</h3><div className="conteudo-manual-pagina"><img className="imagem-manual-pagina" src="/manual/estudos.png" alt="Tela Meu espaço de estudos do Se Planeja" /><div className="passos-manual-pagina"><h4>Como fazer</h4><ol><li>Selecione uma atividade em Seus conteúdos.</li><li>Se ainda não houver material, solicite a geração. Consulte a explicação, os exemplos e o resumo.</li><li>O material fica vinculado à atividade para consulta posterior. Revise as referências sugeridas antes de utilizá-las.</li></ol></div></div></article>
                <article><span>06</span><h3>Práticas</h3><div className="conteudo-manual-pagina"><img className="imagem-manual-pagina" src="/manual/exercicios.png" alt="Tela Práticas do Se Planeja" /><div className="passos-manual-pagina"><h4>Como fazer</h4><ol><li>Selecione a atividade que deseja praticar e solicite a geração das questões.</li><li>Leia as questões e marque uma alternativa em cada uma.</li><li>Envie as respostas para ver o resultado, o gabarito e as explicações.</li></ol></div></div></article>
                <article><span>07</span><h3>Minha evolução</h3><div className="conteudo-manual-pagina"><img className="imagem-manual-pagina" src="/manual/progresso.png" alt="Tela Minha evolução do Se Planeja" /><div className="passos-manual-pagina"><h4>Como fazer</h4><ol><li>Acesse o histórico de práticas agrupado por matéria.</li><li>Confira a atividade, a data e o percentual de acertos de cada tentativa.</li><li>Use os resultados para escolher o que deseja revisar e volte a Práticas quando quiser tentar novamente.</li></ol></div></div></article>
              </div>
              <p className="nota-manual-usuario">Observação: a geração de materiais e questões depende da disponibilidade do serviço de inteligência artificial. Confira o conteúdo gerado e revise as referências antes de utilizá-las.</p>
            </section>
          )}

        </div>
      </section>
      )}
    </main>
  )
}

export default App

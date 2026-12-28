# Se Planeja

> **Seu caminho, seu ritmo, suas conquistas.**

O **Se Planeja** é uma plataforma de organização de estudos criada de mulher para mulher. Ela ajuda mulheres a transformar objetivos de aprendizagem em um planejamento possível de acompanhar, respeitando a rotina e a disponibilidade de cada estudante.

## Acesse o projeto

- **Aplicação:** https://143.95.4.115
- **Repositório:** https://github.com/CarolF15/Se-Planeja
- **Pitch:** vídeo de apresentação será disponibilizado neste espaço.

### Acesso para demonstração

Use a conta abaixo para conhecer as funcionalidades da plataforma:

| Campo | Acesso |
|---|---|
| E-mail | `carol.demo@seplaneja.com` |
| Senha | `123456` |

> Esta é uma conta destinada à avaliação e demonstração do projeto. Utilize somente os dados fictícios disponíveis nela. As credenciais poderão ser alteradas ou desativadas após o período de avaliação.

## O que é possível fazer

- **Organizar matérias:** cadastrar e gerenciar assuntos que deseja estudar.
- **Planejar atividades:** registrar tarefas, prazos, nível de dificuldade e tempo estimado.
- **Definir disponibilidade:** informar quanto tempo pode dedicar aos estudos em cada dia da semana.
- **Gerar cronogramas:** organizar atividades considerando disponibilidade, prazo, dificuldade e tempo estimado.
- **Praticar:** gerar exercícios com apoio de inteligência artificial, responder questões e consultar correção e explicações.
- **Acompanhar a evolução:** consultar resultados e histórico de tentativas.

## Tecnologias

| Camada | Tecnologias |
|---|---|
| Frontend | React, JavaScript, Vite e CSS |
| Backend | Node.js e Express |
| Banco de dados | PostgreSQL |
| Autenticação | JWT |
| Inteligência artificial | API Groq |
| Versionamento | Git e GitHub |

## Como executar localmente

### Pré-requisitos

- Node.js compatível com Vite 8
- PostgreSQL
- Chave de API da Groq para os recursos de inteligência artificial

### 1. Configure o backend

No terminal, acesse a pasta `Backend`:

```bash
npm install
```

Crie um arquivo `.env` nessa pasta:

```env
DB_HOST=localhost
DB_PORT=5432
DB_NAME=nome_do_banco
DB_USER=usuario_do_banco
DB_PASSWORD=sua_senha
GROQ_API_KEY=sua_chave_groq
JWT_SECRET=gere_um_segredo_forte
PORT=3001
```

Substitua os valores de exemplo pelos dados do seu ambiente. Não publique o arquivo `.env`, chaves de API ou senhas.

Crie um banco PostgreSQL e prepare a estrutura necessária. Execute, na ordem adequada ao banco, os scripts SQL disponíveis em `Backend/migrations/`. O repositório contém migrações incrementais; elas não substituem a criação de uma estrutura inicial de banco que já exista no ambiente de desenvolvimento do projeto.

Inicie o backend:

```bash
node server.js
```

Por padrão, a API utiliza a porta `3001`.

### 2. Configure o frontend

Em outro terminal, acesse `Frontend/Frontend`:

```bash
npm install
npm run dev
```

O Vite informará o endereço local para abrir no navegador.

Para gerar a versão de produção:

```bash
npm run build
```

> A URL da API deve corresponder ao ambiente em que o frontend será executado. A configuração utilizada para desenvolvimento local pode precisar ser ajustada em uma publicação própria.

## Documentação

- [Manual do usuário](MANUAL_DO_USUARIO.md): orientações para utilizar as funcionalidades.
- [Roteiro do pitch](docs/ROTEIRO_PITCH.md): estrutura da apresentação do projeto.

A própria aplicação também oferece tour guiado, ajuda contextual e manual do usuário.

## Sobre o desenvolvimento

O projeto nasceu da minha experiência pessoal ao tentar organizar os estudos durante uma transição de carreira. A dificuldade de lidar com muitos conteúdos, prioridades e pouco tempo disponível inspirou a criação de uma ferramenta que pudesse apoiar outras mulheres em diferentes jornadas de aprendizagem.

O desenvolvimento também foi uma oportunidade de aprender e aplicar conhecimentos de desenvolvimento web, banco de dados, autenticação e integração com inteligência artificial.

---

**Projeto desenvolvido para o Sisters Build.**

# Se Planeja

**Sistema de Organização de Estudos**

*Seu caminho, seu ritmo, suas conquistas.*

---

## Sobre o projeto

O Se Planeja é uma plataforma de organização de estudos criada de mulher para mulher. Seu objetivo é apoiar mulheres que desejam aprender, desenvolver novas habilidades e alcançar seus objetivos, independentemente da área de estudo.

A plataforma reúne recursos de organização, planejamento e acompanhamento para ajudar cada estudante a transformar seus objetivos em etapas possíveis de realizar, considerando sua rotina e disponibilidade.

O projeto nasceu da minha experiência pessoal ao tentar conciliar os estudos com outras responsabilidades durante uma transição de carreira. Essa vivência motivou a criação de uma solução que pudesse apoiar também outras mulheres em diferentes jornadas de aprendizagem.

## Acesso à aplicação

- **Aplicação:** https://143.95.4.115
- **Repositório:** https://github.com/CarolF15/Se-Planeja
- **Vídeo de apresentação:** link será incluído após a publicação do pitch.

### Conta para demonstração

As credenciais abaixo permitem acessar a aplicação para avaliação:

| Campo | Credencial |
|---|---|
| E-mail | `carol.demo@seplaneja.com` |
| Senha | `123456` |

Esta conta é destinada exclusivamente à demonstração do projeto. Os dados disponíveis nela são de teste. Recomenda-se não inserir informações pessoais.

## Funcionalidades

- **Cadastro e organização de matérias:** criação e gerenciamento dos assuntos que deseja estudar.
- **Gerenciamento de atividades:** registro de tarefas com prazo, dificuldade e tempo estimado.
- **Disponibilidade de estudo:** configuração dos dias e horários disponíveis durante a semana.
- **Geração de cronograma:** distribuição das atividades considerando disponibilidade, prazo, dificuldade e tempo estimado.
- **Exercícios com inteligência artificial:** geração de questões, envio de respostas, correção e explicações.
- **Acompanhamento da evolução:** consulta ao histórico de tentativas e resultados.

## Tecnologias utilizadas

| Camada | Tecnologias |
|---|---|
| Frontend | React, JavaScript, Vite e CSS |
| Backend | Node.js e Express |
| Banco de dados | PostgreSQL |
| Autenticação | JSON Web Token (JWT) |
| Inteligência artificial | API Groq |
| Versionamento | Git e GitHub |

## Executar localmente

### Pré-requisitos

- Node.js compatível com Vite 8;
- PostgreSQL;
- Chave de API da Groq para os recursos de inteligência artificial.

### Configuração do backend

No terminal, acesse a pasta `Backend` e instale as dependências:

```bash
npm install
```

Crie um arquivo `.env` dentro da pasta `Backend`, com as configurações do seu ambiente:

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

Crie o banco de dados PostgreSQL e configure sua estrutura. Os scripts disponíveis em `Backend/migrations/` correspondem a migrações incrementais e devem ser aplicados ao banco conforme a estrutura inicial utilizada no ambiente.

Inicie o servidor:

```bash
node server.js
```

Por padrão, o backend utiliza a porta `3001`.

### Configuração do frontend

Em outro terminal, acesse a pasta `Frontend/Frontend` e instale as dependências:

```bash
npm install
```

Inicie o ambiente de desenvolvimento:

```bash
npm run dev
```

O Vite informará o endereço local para acessar a aplicação pelo navegador.

Para gerar a versão de produção:

```bash
npm run build
```

A URL da API utilizada pelo frontend deve corresponder ao ambiente em que a aplicação será executada. A configuração de desenvolvimento local pode exigir ajustes para outros ambientes.

**Segurança:** não compartilhe nem envie ao repositório o arquivo `.env`, senhas de banco de dados, tokens ou chaves de API.

## Documentação

- [Manual do usuário](MANUAL_DO_USUARIO.md): orientações para utilizar as funcionalidades da plataforma.
- [Roteiro do pitch](docs/ROTEIRO_PITCH.md): estrutura e preparação da apresentação.

A aplicação também disponibiliza tour guiado, ajuda contextual e manual do usuário.

## Desenvolvimento do projeto

O Se Planeja foi desenvolvido como uma iniciativa para transformar uma dificuldade real de organização dos estudos em uma ferramenta prática. Durante o desenvolvimento, foram aplicados conhecimentos de desenvolvimento web, integração com banco de dados, autenticação e serviços de inteligência artificial.

---

**Projeto desenvolvido para o Sisters Build.**

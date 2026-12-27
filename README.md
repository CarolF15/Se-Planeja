# 🌿 Se Planeja — Sistema de Organização de Estudos

> Seu caminho, seu ritmo, suas conquistas.

---

## 💡 Sobre o Projeto

A Se Planeja é um sistema de organização de estudos para mulheres adultas que desejam aprender novos conteúdos e acompanhar sua evolução, independentemente da área de conhecimento. Psicologia, inglês, tecnologia, gestão, concursos e faculdade são alguns exemplos de jornadas que podem ser organizadas na plataforma.

O projeto surgiu da necessidade de organizar os estudos diante da grande quantidade de cursos, conteúdos e objetivos de aprendizagem, conciliando-os com a rotina.

A proposta é desenvolver uma ferramenta que ajude mulheres a planejarem sua rotina de aprendizagem, definirem prioridades e acompanharem seu desenvolvimento, considerando suas próprias necessidades e disponibilidade.

---

## 🎯 Problema Identificado

Mulheres adultas que estudam diferentes assuntos enfrentam o desafio de organizar e priorizar os estudos diante da grande quantidade de conteúdos e responsabilidades, o que pode gerar sobrecarga, insegurança e desânimo.

Entre os principais desafios estão:

- Dificuldade para identificar por onde começar.
- Excesso de conteúdos e materiais de aprendizagem.
- Dificuldade para conciliar os estudos com outras responsabilidades.
- Falta de organização e definição de prioridades.
- Dificuldade para acompanhar o progresso e reconhecer a própria evolução.

O desafio não está apenas em encontrar conteúdos para estudar, mas em conseguir transformar tantos materiais e objetivos em um planejamento possível de executar.

---

## 🛡️ Nossa Solução

A Se Planeja propõe um sistema que reúne organização, planejamento e acompanhamento dos estudos em um único ambiente.

Entre as principais funcionalidades estão:

- **Organização de estudos:** cadastro e gerenciamento de matérias e atividades.
- **Definição de prioridades:** organização das atividades considerando prazos, dificuldades e tempo estimado.
- **Planejamento da rotina:** geração de cronogramas considerando a disponibilidade diária da estudante.
- **Prática do aprendizado:** exercícios para testar e reforçar os conhecimentos adquiridos.
- **Acompanhamento da evolução:** consulta ao histórico de tentativas e resultados.
- **Reorganização dos estudos:** possibilidade de ajustar o planejamento conforme as necessidades da estudante.

A proposta é ajudar cada mulher a construir uma jornada de aprendizagem mais organizada, respeitando sua rotina e seu próprio ritmo.

---

## 🛠️ Tecnologias Utilizadas

### Frontend

![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=000000)
![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)

### Backend

![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express-000000?style=for-the-badge&logo=express&logoColor=white)

### Banco de Dados

![PostgreSQL](https://img.shields.io/badge/PostgreSQL-316192?style=for-the-badge&logo=postgresql&logoColor=white)

### Ferramentas

![Git](https://img.shields.io/badge/Git-F05032?style=for-the-badge&logo=git&logoColor=white)
![GitHub](https://img.shields.io/badge/GitHub-181717?style=for-the-badge&logo=github&logoColor=white)
![VS Code](https://img.shields.io/badge/VS_Code-007ACC?style=for-the-badge&logo=visualstudiocode&logoColor=white)

---

## 🌱 Objetivo do Projeto

A Se Planeja nasceu da percepção de que aprender qualquer novo conteúdo exige mais do que acesso a cursos e materiais: também é necessário ter organização, planejamento e clareza sobre os próximos passos.

O objetivo é oferecer uma ferramenta que torne diferentes jornadas de aprendizagem mais estruturadas e possíveis, ajudando mulheres a transformarem seus objetivos em pequenas etapas de estudo.

Mais do que organizar tarefas, a proposta é ajudar cada estudante a reconhecer seu progresso e continuar avançando na área de conhecimento que escolheu.

---

## 📘 Ajuda e documentação

A aplicação oferece três formas complementares de orientação:

- **Tour guiado:** botão **Como usar** no menu lateral. Percorre as áreas reais do sistema, destaca a aba correspondente e explica sua finalidade.
- **Ajuda contextual:** botão **Como usar esta área** no cabeçalho do ambiente autenticado, para abrir a orientação da seção atual.
- **Manual dentro do aplicativo:** opção **Manual do usuário** no menu lateral, com instruções organizadas por funcionalidade.

Documentação complementar:
- [Manual completo em Markdown](MANUAL_DO_USUARIO.md).
- [Roteiro do pitch](docs/ROTEIRO_PITCH.md): estrutura de apresentação e checklist de gravação.

O tour é uma orientação visual: a usuária continua responsável por executar as ações na plataforma.

## 🚀 Executar localmente

### Pré-requisitos

- Node.js compatível com Vite 8.
- PostgreSQL.
- Uma chave de API da Groq para os recursos de inteligência artificial.

### Backend

1. Abra o terminal na pasta `Backend`.
2. Instale as dependências:

```bash
npm install
```

3. Crie o arquivo `.env` dentro de `Backend`, usando as variáveis abaixo:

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

Use os valores do seu ambiente. Não publique o arquivo `.env` nem compartilhe chaves ou senhas.

4. Crie o banco PostgreSQL e execute os arquivos de migração necessários, incluindo `Backend/migrations/20261227_create_materiais_estudo.sql`, no banco utilizado pelo projeto.

> **Importante sobre o banco:** o GitHub versiona o código e os arquivos SQL de estrutura/migração, mas não sincroniza nem salva automaticamente os registros do PostgreSQL local. Faça backups periódicos do banco (por exemplo, com `pg_dump`) e guarde-os em local privado e seguro. Não publique dumps com dados pessoais, senhas, tokens ou informações de usuárias no repositório.
5. Inicie o servidor:

```bash
node server.js
```

O backend será iniciado na porta configurada (por padrão, 3001).

### Frontend

1. Em outro terminal, acesse `Frontend/Frontend`.
2. Instale as dependências:

```bash
npm install
```

3. Inicie o ambiente de desenvolvimento:

```bash
npm run dev
```

O Vite exibirá o endereço local para abrir no navegador. Para validar a compilação de produção:

```bash
npm run build
```

> O endereço da API está configurado no frontend para o ambiente local. Para publicar em outro domínio, configure a URL da API para o ambiente de produção antes do deploy.

## 🚧 Status do Projeto

Em fase de validação e preparação para demonstração. Consulte o manual e o roteiro do pitch antes de utilizar a aplicação.

---

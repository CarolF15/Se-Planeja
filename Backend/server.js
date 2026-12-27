// ==========================================
// CONFIGURAÇÕES E IMPORTAÇÕES
// ==========================================

// Carrega as variáveis de ambiente do arquivo .env.
require('dotenv').config({ path: require('path').join(__dirname, '.env') });

// Importa o Express.
const express = require('express');

// Importa a biblioteca CORS para permitir a comunicação com o frontend.
const cors = require('cors');

// Importa a conexão com o PostgreSQL.
const pool = require('./db');

// Importa o bcrypt para proteger as senhas.
const bcrypt = require('bcrypt');

// Importa a biblioteca JWT.
const jwt = require('jsonwebtoken');

// Importa o middleware de autenticação.
const autenticarToken = require('./auth');

// Importa a função de cálculo de prioridade.
const calcularPrioridade = require('./priorizacao');

// Importa a função de geração de questões com Gemini.
const gerarQuestoes = require('./questoes');
const {
    gerarConteudoEstudo,
    gerarAtividadesSugeridas
} = require('./questoes');
const { gerarMaterialEstudo } = require('./materiais_estudo');

// Cria a aplicação Express.
const app = express();

// Define a porta do servidor.
const PORT = 3001;

// Permite que o frontend acesse o backend.
app.use(cors({
    origin: 'http://localhost:5173'
}));

// Permite receber dados em JSON.
app.use(express.json());

// ==========================================
// ROTA INICIAL
// ==========================================

app.get('/', (req, res) => {
    res.send('Se Planeja está funcionando!');
});


// ==========================================
// ROTAS DE USUÁRIAS E LOGIN
// ==========================================

// Cadastra uma usuária.
app.post('/usuarios', async (req, res) => {
    try {
        const { nome, email, senha } = req.body;

        if (
            typeof nome !== 'string' || !nome.trim() ||
            typeof email !== 'string' || !email.trim() ||
            typeof senha !== 'string' || !senha
        ) {
            return res.status(400).send({
                mensagem: 'Preencha todos os campos corretamente.'
            });
        }

        const emailNormalizado = email.trim().toLowerCase();

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailNormalizado)) {
            return res.status(400).send({
                mensagem: 'Informe um e-mail válido.'
            });
        }

        const usuarioExistente = await pool.query(
            'SELECT id FROM usuarios WHERE email = $1',
            [emailNormalizado]
        );

        if (usuarioExistente.rows.length > 0) {
            return res.status(409).send({
                mensagem: 'Este e-mail já está cadastrado.'
            });
        }

        const senhaHash = await bcrypt.hash(senha, 10);

        const resultado = await pool.query(
            `INSERT INTO usuarios (nome, email, senha)
             VALUES ($1, $2, $3)
             RETURNING id, nome, email`,
            [nome.trim(), emailNormalizado, senhaHash]
        );

        res.status(201).send({
            mensagem: 'Usuária cadastrada com sucesso!',
            usuario: resultado.rows[0]
        });

    } catch (erro) {
        console.error('Erro ao cadastrar usuária:', erro);

        res.status(500).send({
            mensagem: 'Erro interno ao realizar o cadastro.'
        });
    }
});


// Realiza login.
app.post('/login', async (req, res) => {
    try {
        const { email, senha } = req.body;

        if (
            typeof email !== 'string' || !email.trim() ||
            typeof senha !== 'string' || !senha
        ) {
            return res.status(400).send({
                mensagem: 'Informe o e-mail e a senha.'
            });
        }

        const resultado = await pool.query(
            'SELECT * FROM usuarios WHERE email = $1',
            [email.trim().toLowerCase()]
        );

        if (resultado.rows.length === 0) {
            return res.status(401).send({
                mensagem: 'E-mail ou senha incorretos.'
            });
        }

        const usuario = resultado.rows[0];

        const senhaValida = await bcrypt.compare(senha, usuario.senha);

        if (!senhaValida) {
            return res.status(401).send({
                mensagem: 'E-mail ou senha incorretos.'
            });
        }

        const token = jwt.sign(
            { id: usuario.id },
            process.env.JWT_SECRET,
            { expiresIn: '2h' }
        );

        res.status(200).send({
            mensagem: 'Login realizado com sucesso!',
            token: token,
            usuario: {
                id: usuario.id,
                nome: usuario.nome,
                email: usuario.email
            }
        });

    } catch (erro) {
        console.error('Erro ao realizar login:', erro);

        res.status(500).send({
            mensagem: 'Erro interno ao realizar login.'
        });
    }
});

// ==========================================
// ROTA DE PERFIL
// ==========================================

app.get('/perfil', autenticarToken, (req, res) => {
    res.status(200).send({
        mensagem: 'Acesso autorizado!',
        usuario: {
            id: req.usuario.id
        }
    });
});


// ==========================================
// ROTAS DE MATÉRIAS
// ==========================================

app.post('/materias', autenticarToken, async (req, res) => {
    try {
        const { nome, objetivo, nivel, tipo_trilha } = req.body;

        if (typeof nome !== 'string' || !nome.trim()) {
            return res.status(400).send({
                mensagem: 'Informe o nome da matéria.'
            });
        }

        if (nome.trim().length > 100) {
            return res.status(400).send({
                mensagem: 'O nome da matéria deve ter até 100 caracteres.'
            });
        }

        if (objetivo != null &&
            (typeof objetivo !== 'string' || objetivo.trim().length > 200)) {
            return res.status(400).send({
                mensagem: 'O objetivo deve ter até 200 caracteres.'
            });
        }

        const niveisPermitidos = ['iniciante', 'intermediario', 'avancado'];
        const tiposPermitidos = ['sugerida', 'propria'];

        if (nivel != null && !niveisPermitidos.includes(nivel)) {
            return res.status(400).send({
                mensagem: 'Informe um nível válido.'
            });
        }

        if (tipo_trilha != null && !tiposPermitidos.includes(tipo_trilha)) {
            return res.status(400).send({
                mensagem: 'Informe um tipo de trilha válido.'
            });
        }

        const resultado = await pool.query(
            `INSERT INTO materias
                (nome, usuario_id, objetivo, nivel, tipo_trilha)
             VALUES ($1, $2, $3, $4, $5)
             RETURNING id, nome, objetivo, nivel, tipo_trilha`,
            [
                nome.trim(),
                req.usuario.id,
                objetivo?.trim() || null,
                nivel || null,
                tipo_trilha || null
            ]
        );

        res.status(201).send({
            mensagem: 'Matéria cadastrada com sucesso!',
            materia: resultado.rows[0]
        });

    } catch (erro) {
        console.error('Erro ao cadastrar matéria:', erro);
        res.status(500).send({
            mensagem: 'Erro interno ao cadastrar matéria.'
        });
    }
});

app.get('/materias', autenticarToken, async (req, res) => {
    try {
        const resultado = await pool.query(
            `SELECT id, nome, objetivo, nivel, tipo_trilha
             FROM materias
             WHERE usuario_id = $1
             ORDER BY nome ASC`,
            [req.usuario.id]
        );

        res.status(200).send({
            materias: resultado.rows
        });

    } catch (erro) {
        console.error('Erro ao listar matérias:', erro);
        res.status(500).send({
            mensagem: 'Erro interno ao listar matérias.'
        });
    }
});

app.put('/materias/:id', autenticarToken, async (req, res) => {
    try {
        const id = Number(req.params.id);
        const { nome, objetivo, nivel, tipo_trilha } = req.body;

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).send({
                mensagem: 'ID da matéria inválido.'
            });
        }

        if (typeof nome !== 'string' || !nome.trim()) {
            return res.status(400).send({
                mensagem: 'Informe o nome da matéria.'
            });
        }

        if (nome.trim().length > 100) {
            return res.status(400).send({
                mensagem: 'O nome deve ter até 100 caracteres.'
            });
        }

        if (objetivo != null &&
            (typeof objetivo !== 'string' || objetivo.trim().length > 200)) {
            return res.status(400).send({
                mensagem: 'O objetivo deve ter até 200 caracteres.'
            });
        }

        const niveisPermitidos = ['iniciante', 'intermediario', 'avancado'];
        const tiposPermitidos = ['sugerida', 'propria'];

        if (nivel != null && !niveisPermitidos.includes(nivel)) {
            return res.status(400).send({
                mensagem: 'Informe um nível válido.'
            });
        }

        if (tipo_trilha != null && !tiposPermitidos.includes(tipo_trilha)) {
            return res.status(400).send({
                mensagem: 'Informe um tipo de trilha válido.'
            });
        }

        const resultado = await pool.query(
            `UPDATE materias
             SET nome = $1,
                 objetivo = $2,
                 nivel = $3,
                 tipo_trilha = $4
             WHERE id = $5 AND usuario_id = $6
             RETURNING id, nome, objetivo, nivel, tipo_trilha`,
            [
                nome.trim(),
                objetivo?.trim() || null,
                nivel || null,
                tipo_trilha || null,
                id,
                req.usuario.id
            ]
        );

        if (resultado.rows.length === 0) {
            return res.status(404).send({
                mensagem: 'Matéria não encontrada.'
            });
        }

        res.status(200).send({
            mensagem: 'Matéria atualizada com sucesso!',
            materia: resultado.rows[0]
        });

    } catch (erro) {
        console.error('Erro ao editar matéria:', erro);
        res.status(500).send({
            mensagem: 'Erro interno ao editar matéria.'
        });
    }
});


// Exclui uma matéria.
app.delete('/materias/:id', autenticarToken, async (req, res) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).send({
                mensagem: 'ID da matéria inválido.'
            });
        }

        const resultado = await pool.query(
            `DELETE FROM materias
             WHERE id = $1 AND usuario_id = $2
             RETURNING id, nome`,
            [id, req.usuario.id]
        );

        if (resultado.rows.length === 0) {
            return res.status(404).send({
                mensagem: 'Matéria não encontrada.'
            });
        }

        res.status(200).send({
            mensagem: 'Matéria excluída com sucesso!',
            materia: resultado.rows[0]
        });

    } catch (erro) {
        console.error('Erro ao excluir matéria:', erro);

        if (erro.code === '23503') {
            return res.status(409).send({
                mensagem: 'Não é possível excluir esta matéria porque existem atividades vinculadas a ela.'
            });
        }

        res.status(500).send({
            mensagem: 'Erro interno ao excluir matéria.'
        });
    }
});


// ==========================================
// ROTAS DE ATIVIDADES
// ==========================================

// Cadastra uma atividade.
app.post('/atividades', autenticarToken, async (req, res) => {
    try {
        const {
            titulo,
            materia_id,
            conteudo,
            prazo,
            dificuldade,
            tempo_estimado
        } = req.body;

        if (
            typeof titulo !== 'string' || !titulo.trim() ||
            !Number.isInteger(materia_id) || materia_id <= 0 ||
            !dificuldade ||
            !Number.isInteger(tempo_estimado) || tempo_estimado <= 0
        ) {
            return res.status(400).send({
                mensagem: 'Preencha corretamente todos os campos obrigatórios.'
            });
        }

        const dificuldadesValidas = ['baixa', 'media', 'alta'];

        if (!dificuldadesValidas.includes(dificuldade)) {
            return res.status(400).send({
                mensagem: 'Dificuldade inválida.'
            });
        }

        const materia = await pool.query(
            `SELECT id
             FROM materias
             WHERE id = $1 AND usuario_id = $2`,
            [materia_id, req.usuario.id]
        );

        if (materia.rows.length === 0) {
            return res.status(404).send({
                mensagem: 'Matéria não encontrada.'
            });
        }

        const resultado = await pool.query(
            `INSERT INTO atividades
            (titulo, materia_id, conteudo, prazo, dificuldade, tempo_estimado, status)
            VALUES ($1, $2, $3, $4, $5, $6, $7)
            RETURNING *`,
            [
                titulo.trim(),
                materia_id,
                conteudo || null,
                prazo || null,
                dificuldade,
                tempo_estimado,
                'pendente'
            ]
        );

        res.status(201).send({
            mensagem: 'Atividade cadastrada com sucesso!',
            atividade: resultado.rows[0]
        });

    } catch (erro) {
        console.error('Erro ao cadastrar atividade:', erro);

        res.status(500).send({
            mensagem: 'Erro ao cadastrar atividade.'
        });
    }
});

// Cadastra até quatro atividades com idempotência por usuária.
app.post('/atividades/lote', autenticarToken, async (req, res) => {
    if (
        !req.body ||
        typeof req.body !== 'object' ||
        Array.isArray(req.body) ||
        !Array.isArray(req.body.atividades)
    ) {
        return res.status(400).json({
            mensagem: 'Envie uma lista de atividades válida.'
        });
    }

    const atividadesRecebidas = req.body.atividades;
    if (atividadesRecebidas.length < 1 || atividadesRecebidas.length > 4) {
        return res.status(400).json({
            mensagem: 'Envie entre uma e quatro atividades por requisição.'
        });
    }

    const dificuldadesValidas = ['baixa', 'media', 'alta'];
    const chavesDaRequisicao = new Set();
    const atividadesValidadas = [];

    for (let indice = 0; indice < atividadesRecebidas.length; indice += 1) {
        const atividade = atividadesRecebidas[indice];
        const numeroAtividade = indice + 1;

        if (!atividade || typeof atividade !== 'object' || Array.isArray(atividade)) {
            return res.status(400).json({
                mensagem: `A atividade ${numeroAtividade} é inválida.`
            });
        }

        const {
            chave_idempotencia,
            titulo,
            materia_id,
            conteudo,
            prazo,
            dificuldade,
            tempo_estimado
        } = atividade;

        if (
            typeof chave_idempotencia !== 'string' ||
            !/^[A-Za-z0-9._:-]{1,128}$/.test(chave_idempotencia)
        ) {
            return res.status(400).json({
                mensagem: `Informe uma chave de idempotência válida para a atividade ${numeroAtividade}.`
            });
        }

        // Mantém exatamente a chave recebida, sem modificações.
        const chaveIdempotencia = chave_idempotencia;

        if (chavesDaRequisicao.has(chaveIdempotencia)) {
            return res.status(400).json({
                mensagem: 'Cada atividade do lote deve ter uma chave de idempotência única.'
            });
        }
        chavesDaRequisicao.add(chaveIdempotencia);

        if (
            typeof titulo !== 'string' ||
            !titulo.trim() ||
            titulo.trim().length > 150
        ) {
            return res.status(400).json({
                mensagem: `Informe um título válido de até 150 caracteres para a atividade ${numeroAtividade}.`
            });
        }

        if (
            typeof conteudo !== 'string' ||
            !conteudo.trim() ||
            conteudo.trim().length > 10000
        ) {
            return res.status(400).json({
                mensagem: `Informe um conteúdo válido de até 10000 caracteres para a atividade ${numeroAtividade}.`
            });
        }

        if (!Number.isInteger(materia_id) || materia_id <= 0) {
            return res.status(400).json({
                mensagem: `Informe uma matéria válida para a atividade ${numeroAtividade}.`
            });
        }

        if (!dificuldadesValidas.includes(dificuldade)) {
            return res.status(400).json({
                mensagem: `Informe uma dificuldade válida para a atividade ${numeroAtividade}.`
            });
        }

        if (
            !Number.isInteger(tempo_estimado) ||
            tempo_estimado < 1 ||
            tempo_estimado > 1440
        ) {
            return res.status(400).json({
                mensagem: `O tempo estimado da atividade ${numeroAtividade} deve ser um inteiro entre 1 e 1440 minutos.`
            });
        }

        let prazoValidado = null;
        if (prazo !== undefined && prazo !== null && prazo !== '') {
            if (
                typeof prazo !== 'string' ||
                !/^\d{4}-\d{2}-\d{2}$/.test(prazo)
            ) {
                return res.status(400).json({
                    mensagem: `Informe um prazo válido no formato AAAA-MM-DD para a atividade ${numeroAtividade}.`
                });
            }

            const ano = Number(prazo.slice(0, 4));
            const dataPrazo = new Date(`${prazo}T00:00:00.000Z`);
            if (
                ano < 1 ||
                Number.isNaN(dataPrazo.getTime()) ||
                dataPrazo.toISOString().slice(0, 10) !== prazo
            ) {
                return res.status(400).json({
                    mensagem: `Informe uma data de prazo válida para a atividade ${numeroAtividade}.`
                });
            }

            prazoValidado = prazo;
        }

        atividadesValidadas.push({
            chave_idempotencia: chaveIdempotencia,
            titulo: titulo.trim(),
            materia_id,
            conteudo: conteudo.trim(),
            prazo: prazoValidado,
            dificuldade,
            tempo_estimado
        });
    }

    const usuarioId = Number(req.usuario.id);
    if (!Number.isInteger(usuarioId) || usuarioId <= 0) {
        return res.status(401).json({
            mensagem: 'Não foi possível identificar a usuária autenticada.'
        });
    }

    let conexao;
    try {
        conexao = await pool.connect();
        await conexao.query('BEGIN');

        const materiasSolicitadas = [...new Set(
            atividadesValidadas.map(atividade => atividade.materia_id)
        )];
        const materiasDaUsuaria = await conexao.query(
            `SELECT id
             FROM materias
             WHERE usuario_id = $1
               AND id = ANY($2::integer[])
             FOR SHARE`,
            [usuarioId, materiasSolicitadas]
        );

        if (materiasDaUsuaria.rows.length !== materiasSolicitadas.length) {
            await conexao.query('ROLLBACK');
            return res.status(404).json({
                mensagem: 'Uma ou mais matérias não foram encontradas.'
            });
        }

        const resultados = [];
        for (let indice = 0; indice < atividadesValidadas.length; indice += 1) {
            const atividade = atividadesValidadas[indice];
            const savepoint = `atividade_lote_${indice + 1}`;
            await conexao.query(`SAVEPOINT ${savepoint}`);

            try {
                let resultadoItem;
                const insercao = await conexao.query(
                    `INSERT INTO atividades
                     (usuario_id, chave_idempotencia, titulo, materia_id,
                      conteudo, prazo, dificuldade, tempo_estimado, status)
                     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 'pendente')
                     ON CONFLICT (usuario_id, chave_idempotencia) DO NOTHING
                     RETURNING *`,
                    [
                        usuarioId,
                        atividade.chave_idempotencia,
                        atividade.titulo,
                        atividade.materia_id,
                        atividade.conteudo,
                        atividade.prazo,
                        atividade.dificuldade,
                        atividade.tempo_estimado
                    ]
                );

                if (insercao.rows.length > 0) {
                    resultadoItem = {
                        chave_idempotencia: atividade.chave_idempotencia,
                        status: 'criada',
                        atividade: insercao.rows[0]
                    };
                } else {
                    const existente = await conexao.query(
                        `SELECT *
                         FROM atividades
                         WHERE usuario_id = $1
                           AND chave_idempotencia = $2`,
                        [usuarioId, atividade.chave_idempotencia]
                    );

                    if (existente.rows.length === 0) {
                        throw new Error('Registro idempotente não encontrado após conflito.');
                    }

                    resultadoItem = {
                        chave_idempotencia: atividade.chave_idempotencia,
                        status: 'ja_existente',
                        arquivada: Boolean(existente.rows[0].arquivada_em),
                        ...(existente.rows[0].arquivada_em
                            ? { mensagem: 'A atividade já existe, mas está arquivada.' }
                            : {}),
                        atividade: existente.rows[0]
                    };
                }

                await conexao.query(`RELEASE SAVEPOINT ${savepoint}`);
                resultados.push(resultadoItem);
            } catch (erroItem) {
                if (erroItem.code === '42P10' || erroItem.code === '42703') {
                    throw erroItem;
                }

                await conexao.query(`ROLLBACK TO SAVEPOINT ${savepoint}`);
                await conexao.query(`RELEASE SAVEPOINT ${savepoint}`);
                console.error(
                    'Falha ao cadastrar item do lote:',
                    erroItem.code || erroItem.message
                );
                resultados.push({
                    chave_idempotencia: atividade.chave_idempotencia,
                    status: 'erro',
                    mensagem: 'Não foi possível cadastrar esta atividade.'
                });
            }
        }

        await conexao.query('COMMIT');

        const resumo = {
            total: resultados.length,
            criadas: resultados.filter(item => item.status === 'criada').length,
            ja_existentes: resultados.filter(item => item.status === 'ja_existente').length,
            falhas: resultados.filter(item => item.status === 'erro').length
        };

        return res.status(resumo.falhas > 0 ? 207 : 200).json({
            mensagem: resumo.falhas > 0
                ? 'O lote foi processado com falhas em alguns itens.'
                : 'O lote foi processado com sucesso.',
            resumo,
            resultados
        });
    } catch (erro) {
        if (conexao) {
            try {
                await conexao.query('ROLLBACK');
            } catch (erroRollback) {
                console.error(
                    'Falha ao desfazer transação do lote:',
                    erroRollback.code || erroRollback.message
                );
            }
        }

        console.error(
            'Erro ao cadastrar atividades em lote:',
            erro.code || erro.message
        );
        return res.status(500).json({
            mensagem: erro.code === '42P10' || erro.code === '42703'
                ? 'O banco ainda não está preparado para cadastro idempotente. Execute a migração antes de usar esta rota.'
                : 'Não foi possível processar o lote de atividades.'
        });
    } finally {
        if (conexao) {
            conexao.release();
        }
    }
});


// Lista atividades e calcula suas prioridades.
app.get('/atividades', autenticarToken, async (req, res) => {
    try {
        const resultado = await pool.query(
            `SELECT atividades.*
             FROM atividades
             INNER JOIN materias
                ON atividades.materia_id = materias.id
             WHERE materias.usuario_id = $1
               AND atividades.arquivada_em IS NULL
             ORDER BY atividades.id`,
            [req.usuario.id]
        );

        const atividadesComPrioridade = resultado.rows.map(atividade => {
            const resultadoPrioridade = calcularPrioridade(atividade);

            return {
                ...atividade,
                pontuacao_prioridade: resultadoPrioridade.pontuacao,
                prioridade: resultadoPrioridade.prioridade
            };
        });

        res.status(200).send({
            atividades: atividadesComPrioridade
        });

    } catch (erro) {
        console.error('Erro ao listar atividades:', erro);

        res.status(500).send({
            mensagem: 'Erro ao listar atividades.'
        });
    }
});


// Atualiza uma atividade.
app.put('/atividades/:id', autenticarToken, async (req, res) => {
    let conexao;

    try {
        const id = Number(req.params.id);

        const {
            titulo,
            materia_id,
            conteudo,
            prazo,
            dificuldade,
            tempo_estimado,
            status
        } = req.body;

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).send({
                mensagem: 'ID da atividade inválido.'
            });
        }

        if (
            typeof titulo !== 'string' || !titulo.trim() ||
            !Number.isInteger(materia_id) || materia_id <= 0 ||
            !dificuldade ||
            !Number.isInteger(tempo_estimado) || tempo_estimado <= 0 ||
            !status
        ) {
            return res.status(400).send({
                mensagem: 'Preencha corretamente todos os campos obrigatórios.'
            });
        }

        const dificuldadesValidas = ['baixa', 'media', 'alta'];
        const statusValidos = ['pendente', 'em andamento', 'concluida'];

        if (!dificuldadesValidas.includes(dificuldade)) {
            return res.status(400).send({
                mensagem: 'Dificuldade inválida.'
            });
        }

        if (!statusValidos.includes(status)) {
            return res.status(400).send({
                mensagem: 'Status inválido.'
            });
        }

        const materia = await pool.query(
            `SELECT id
             FROM materias
             WHERE id = $1 AND usuario_id = $2`,
            [materia_id, req.usuario.id]
        );

        if (materia.rows.length === 0) {
            return res.status(404).send({
                mensagem: 'Matéria não encontrada.'
            });
        }

        conexao = await pool.connect();
        await conexao.query('BEGIN');

        const atividadeEncontrada = await conexao.query(
            `SELECT atividades.id
             FROM atividades
             INNER JOIN materias ON atividades.materia_id = materias.id
             WHERE atividades.id = $1
               AND materias.usuario_id = $2
               AND atividades.arquivada_em IS NULL
             FOR UPDATE OF atividades`,
            [id, req.usuario.id]
        );

        if (atividadeEncontrada.rows.length === 0) {
            await conexao.query('ROLLBACK');
            return res.status(404).send({
                mensagem: 'Atividade nÃ£o encontrada.'
            });
        }

        const resumoOcorrencias = await conexao.query(
            `SELECT
                COUNT(*)::INTEGER AS total,
                COUNT(*) FILTER (WHERE concluida IS TRUE)::INTEGER AS concluidas,
                COUNT(*) FILTER (WHERE concluida IS NOT TRUE)::INTEGER AS abertas
             FROM cronograma
             WHERE atividade_id = $1`,
            [id]
        );
        const totalOcorrencias = Number(resumoOcorrencias.rows[0].total);
        const ocorrenciasConcluidas = Number(resumoOcorrencias.rows[0].concluidas);
        const ocorrenciasAbertas = Number(resumoOcorrencias.rows[0].abertas);
        const statusFinal = totalOcorrencias === 0
            ? status
            : ocorrenciasAbertas === 0
                ? 'concluida'
                : ocorrenciasConcluidas > 0
                    ? 'em andamento'
                    : 'pendente';

        const resultado = await conexao.query(
            `UPDATE atividades
             SET titulo = $1,
                 materia_id = $2,
                 conteudo = $3,
                 prazo = $4,
                 dificuldade = $5,
                 tempo_estimado = $6,
                 status = $7
             WHERE id = $8
             AND materia_id IN (
                 SELECT id
                 FROM materias
                 WHERE usuario_id = $9
             )
             AND arquivada_em IS NULL
             RETURNING *`,
            [
                titulo.trim(),
                materia_id,
                conteudo || null,
                prazo || null,
                dificuldade,
                tempo_estimado,
                statusFinal,
                id,
                req.usuario.id
            ]
        );

        if (resultado.rows.length === 0) {
            await conexao.query('ROLLBACK');
            return res.status(404).send({
                mensagem: 'Atividade não encontrada.'
            });
        }

        await conexao.query('COMMIT');

        res.status(200).send({
            mensagem: 'Atividade atualizada com sucesso!',
            atividade: resultado.rows[0]
        });

    } catch (erro) {
        if (conexao) {
            try {
                await conexao.query('ROLLBACK');
            } catch (erroRollback) {
                console.error('Erro ao desfazer atualizaÃ§Ã£o da atividade:', erroRollback);
            }
        }
        console.error('Erro ao atualizar atividade:', erro);

        res.status(500).send({
            mensagem: 'Erro ao atualizar atividade.'
        });
    } finally {
        conexao?.release();
    }
});


// Arquiva uma atividade sem remover registros relacionados.
app.delete('/atividades/:id', autenticarToken, async (req, res) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).send({
                mensagem: 'ID da atividade inválido.'
            });
        }

        const resultado = await pool.query(
            `UPDATE atividades
             SET arquivada_em = CURRENT_TIMESTAMP
             WHERE id = $1
             AND materia_id IN (
                 SELECT id
                 FROM materias
                 WHERE usuario_id = $2
             )
             AND arquivada_em IS NULL
             RETURNING *`,
            [id, req.usuario.id]
        );

        if (resultado.rows.length === 0) {
            const atividadeArquivada = await pool.query(
                `SELECT atividades.id, atividades.arquivada_em
                 FROM atividades
                 INNER JOIN materias ON atividades.materia_id = materias.id
                 WHERE atividades.id = $1
                   AND materias.usuario_id = $2
                   AND atividades.arquivada_em IS NOT NULL`,
                [id, req.usuario.id]
            );

            if (atividadeArquivada.rows.length > 0) {
                return res.status(200).send({
                    mensagem: 'A atividade já estava arquivada. O histórico foi preservado.',
                    ja_arquivada: true,
                    atividade: atividadeArquivada.rows[0]
                });
            }

            return res.status(404).send({
                mensagem: 'Atividade não encontrada.'
            });
        }

        res.status(200).send({
            mensagem: 'Atividade arquivada com sucesso. O histórico foi preservado.',
            atividade: resultado.rows[0]
        });

    } catch (erro) {
        console.error('Erro ao arquivar atividade:', erro);

        res.status(500).send({
            mensagem: 'Erro ao arquivar atividade.'
        });
    }
});

// ==========================================
// ROTAS DE DISPONIBILIDADE
// ==========================================

const diasValidos = [
    'segunda', 'terca', 'quarta', 'quinta',
    'sexta', 'sabado', 'domingo'
];


// Cadastra disponibilidade.
app.post('/disponibilidade', autenticarToken, async (req, res) => {
    const client = await pool.connect();

    try {
        const {
            dia_semana,
            horas_disponiveis,
            intervalos
        } = req.body;

        if (!diasValidos.includes(dia_semana)) {
            return res.status(400).send({
                mensagem: 'Dia da semana inválido.'
            });
        }

        let totalHoras = horas_disponiveis;

        // Caso a usuária informe horários específicos.
        if (intervalos !== undefined) {
            if (!Array.isArray(intervalos)) {
                return res.status(400).send({
                    mensagem: 'Intervalos inválidos.'
                });
            }

            const horarios = [];
            let totalMinutos = 0;

            const horarioValido = /^([01]\d|2[0-3]):[0-5]\d$/;

            for (const intervalo of intervalos) {
                const inicio = intervalo?.hora_inicio;
                const fim = intervalo?.hora_fim;

                if (
                    typeof inicio !== 'string' ||
                    typeof fim !== 'string' ||
                    !horarioValido.test(inicio) ||
                    !horarioValido.test(fim)
                ) {
                    return res.status(400).send({
                        mensagem: 'Informe horários no formato HH:MM.'
                    });
                }

                const [hInicio, mInicio] = inicio.split(':').map(Number);
                const [hFim, mFim] = fim.split(':').map(Number);

                const inicioMin = hInicio * 60 + mInicio;
                const fimMin = hFim * 60 + mFim;

                if (fimMin <= inicioMin) {
                    return res.status(400).send({
                        mensagem: 'O horário final deve ser após o inicial.'
                    });
                }

                horarios.push({ inicioMin, fimMin });
                totalMinutos += fimMin - inicioMin;
            }

            horarios.sort((a, b) => a.inicioMin - b.inicioMin);

            for (let i = 1; i < horarios.length; i++) {
                if (horarios[i].inicioMin < horarios[i - 1].fimMin) {
                    return res.status(400).send({
                        mensagem: 'Existem horários sobrepostos.'
                    });
                }
            }

            totalHoras = Number((totalMinutos / 60).toFixed(2));
        }

        // Mantém a validação da disponibilidade antiga.
        if (
            typeof totalHoras !== 'number' ||
            !Number.isFinite(totalHoras) ||
            totalHoras < 0 ||
            totalHoras > 24
        ) {
            return res.status(400).send({
                mensagem: 'Informe uma quantidade de horas entre 0 e 24.'
            });
        }

        await client.query('BEGIN');

        const resultado = await client.query(
            `INSERT INTO disponibilidade
            (usuario_id, dia_semana, horas_disponiveis)
            VALUES ($1, $2, $3)
            RETURNING *`,
            [req.usuario.id, dia_semana, totalHoras]
        );

        const disponibilidade = resultado.rows[0];

        if (Array.isArray(intervalos)) {
            for (const intervalo of intervalos) {
                await client.query(
                    `INSERT INTO intervalos_disponibilidade
                    (disponibilidade_id, hora_inicio, hora_fim)
                    VALUES ($1, $2, $3)`,
                    [
                        disponibilidade.id,
                        intervalo.hora_inicio,
                        intervalo.hora_fim
                    ]
                );
            }
        }

        await client.query('COMMIT');

        res.status(201).send({
            mensagem: 'Disponibilidade cadastrada com sucesso!',
            disponibilidade
        });

    } catch (erro) {
        await client.query('ROLLBACK');

        console.error('Erro ao cadastrar disponibilidade:', erro);

        if (erro.code === '23505') {
            return res.status(409).send({
                mensagem: 'A disponibilidade deste dia já foi cadastrada.'
            });
        }

        res.status(500).send({
            mensagem: 'Erro ao cadastrar disponibilidade.'
        });

    } finally {
        client.release();
    }
});

// Consulta disponibilidade semanal.
// Consulta disponibilidade semanal.
app.get('/disponibilidade', autenticarToken, async (req, res) => {
    try {
        const resultado = await pool.query(
            `SELECT
                d.*,
                COALESCE(
                    (
                        SELECT json_agg(
                            json_build_object(
                                'id', i.id,
                                'hora_inicio', i.hora_inicio,
                                'hora_fim', i.hora_fim
                            )
                            ORDER BY i.hora_inicio
                        )
                        FROM intervalos_disponibilidade i
                        WHERE i.disponibilidade_id = d.id
                    ),
                    '[]'::json
                ) AS intervalos
             FROM disponibilidade d
             WHERE d.usuario_id = $1
             ORDER BY
                CASE d.dia_semana
                    WHEN 'segunda' THEN 1
                    WHEN 'terca' THEN 2
                    WHEN 'quarta' THEN 3
                    WHEN 'quinta' THEN 4
                    WHEN 'sexta' THEN 5
                    WHEN 'sabado' THEN 6
                    WHEN 'domingo' THEN 7
                END`,
            [req.usuario.id]
        );

        res.status(200).send({
            disponibilidade: resultado.rows
        });

    } catch (erro) {
        console.error('Erro ao consultar disponibilidade:', erro);

        res.status(500).send({
            mensagem: 'Erro ao consultar disponibilidade.'
        });
    }
});

// Atualiza disponibilidade.
app.put('/disponibilidade/:id', autenticarToken, async (req, res) => {
    let client;

    try {
        const id = Number(req.params.id);
        const { dia_semana, horas_disponiveis, intervalos } = req.body;

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).send({
                mensagem: 'ID da disponibilidade inválido.'
            });
        }

        if (!diasValidos.includes(dia_semana)) {
            return res.status(400).send({
                mensagem: 'Dia da semana inválido.'
            });
        }

        let totalHoras = horas_disponiveis;

        if (intervalos !== undefined) {
            if (!Array.isArray(intervalos)) {
                return res.status(400).send({
                    mensagem: 'Intervalos inválidos.'
                });
            }

            const horarios = [];
            let totalMinutos = 0;
            const horarioValido = /^([01]\d|2[0-3]):[0-5]\d$/;

            for (const intervalo of intervalos) {
                const inicio = intervalo?.hora_inicio;
                const fim = intervalo?.hora_fim;

                if (
                    typeof inicio !== 'string' ||
                    typeof fim !== 'string' ||
                    !horarioValido.test(inicio) ||
                    !horarioValido.test(fim)
                ) {
                    return res.status(400).send({
                        mensagem: 'Informe horários no formato HH:MM.'
                    });
                }

                const [hInicio, mInicio] = inicio.split(':').map(Number);
                const [hFim, mFim] = fim.split(':').map(Number);

                const inicioMin = hInicio * 60 + mInicio;
                const fimMin = hFim * 60 + mFim;

                if (fimMin <= inicioMin) {
                    return res.status(400).send({
                        mensagem: 'O horário final deve ser após o inicial.'
                    });
                }

                horarios.push({ inicioMin, fimMin });
                totalMinutos += fimMin - inicioMin;
            }

            horarios.sort((a, b) => a.inicioMin - b.inicioMin);

            for (let i = 1; i < horarios.length; i++) {
                if (horarios[i].inicioMin < horarios[i - 1].fimMin) {
                    return res.status(400).send({
                        mensagem: 'Existem horários sobrepostos.'
                    });
                }
            }

            totalHoras = Number((totalMinutos / 60).toFixed(2));
        }

        if (
            typeof totalHoras !== 'number' ||
            !Number.isFinite(totalHoras) ||
            totalHoras < 0 ||
            totalHoras > 24
        ) {
            return res.status(400).send({
                mensagem: 'Informe uma quantidade de horas entre 0 e 24.'
            });
        }

        client = await pool.connect();
        await client.query('BEGIN');

        const existente = await client.query(
            `SELECT id FROM disponibilidade
             WHERE id = $1 AND usuario_id = $2
             FOR UPDATE`,
            [id, req.usuario.id]
        );

        if (existente.rows.length === 0) {
            await client.query('ROLLBACK');

            return res.status(404).send({
                mensagem: 'Disponibilidade não encontrada.'
            });
        }

        // Evita alterar apenas o total quando já existem horários.
        if (intervalos === undefined) {
            const cadastrados = await client.query(
                `SELECT id FROM intervalos_disponibilidade
                 WHERE disponibilidade_id = $1
                 LIMIT 1`,
                [id]
            );

            if (cadastrados.rows.length > 0) {
                await client.query('ROLLBACK');

                return res.status(400).send({
                    mensagem: 'Envie os intervalos para atualizar este dia.'
                });
            }
        }

        const resultado = await client.query(
            `UPDATE disponibilidade
             SET dia_semana = $1,
                 horas_disponiveis = $2
             WHERE id = $3 AND usuario_id = $4
             RETURNING *`,
            [dia_semana, totalHoras, id, req.usuario.id]
        );

        if (Array.isArray(intervalos)) {
            await client.query(
                `DELETE FROM intervalos_disponibilidade
                 WHERE disponibilidade_id = $1`,
                [id]
            );

            for (const intervalo of intervalos) {
                await client.query(
                    `INSERT INTO intervalos_disponibilidade
                     (disponibilidade_id, hora_inicio, hora_fim)
                     VALUES ($1, $2, $3)`,
                    [id, intervalo.hora_inicio, intervalo.hora_fim]
                );
            }
        }

        await client.query('COMMIT');

        res.status(200).send({
            mensagem: 'Disponibilidade atualizada com sucesso!',
            disponibilidade: resultado.rows[0]
        });

    } catch (erro) {
        if (client) {
            await client.query('ROLLBACK');
        }

        console.error('Erro ao atualizar disponibilidade:', erro);

        if (erro.code === '23505') {
            return res.status(409).send({
                mensagem: 'A disponibilidade deste dia já foi cadastrada.'
            });
        }

        res.status(500).send({
            mensagem: 'Erro ao atualizar disponibilidade.'
        });

    } finally {
        if (client) {
            client.release();
        }
    }
});

// ==========================================
// CONSULTAR CRONOGRAMA
// ==========================================

app.get('/cronograma', autenticarToken, async (req, res) => {
    try {
        // Recupera o ID da usuária autenticada.
        const usuarioId = req.usuario.id;

        // Busca os estudos agendados que pertencem à usuária.
        const resultado = await pool.query(
            `SELECT
                c.id,
                c.atividade_id,
                a.titulo,
                a.status AS status_atividade,
                m.nome AS materia,
                c.data_estudo,
                c.duracao_minutos,
                c.concluida,
                c.concluida_em
             FROM cronograma c
             INNER JOIN atividades a ON c.atividade_id = a.id
             INNER JOIN materias m ON a.materia_id = m.id
             WHERE m.usuario_id = $1
             ORDER BY c.data_estudo, c.id`,
            [usuarioId]
        );

        return res.status(200).send({
            mensagem: 'Cronograma consultado com sucesso!',
            total: resultado.rows.length,
            cronograma: resultado.rows
        });

    } catch (erro) {
        console.error('Erro ao consultar cronograma:', erro);

        return res.status(500).send({
            mensagem: 'Erro ao consultar cronograma.'
        });
    }
});


// ==========================================
// MARCAR ESTUDO COMO CONCLUÍDO
// ==========================================

app.patch('/cronograma/:id/concluir', autenticarToken, async (req, res) => {
    let conexao;

    try {
        // Recupera o ID da usuária autenticada.
        const usuarioId = req.usuario.id;

        // Recupera o ID do registro do cronograma pela URL.
        const cronogramaId = Number(req.params.id);

        if (!Number.isInteger(cronogramaId) || cronogramaId <= 0) {
            return res.status(400).send({
                mensagem: 'ID do estudo inválido.'
            });
        }

        conexao = await pool.connect();
        await conexao.query('BEGIN');

        // Bloqueia somente a ocorrência solicitada e sua atividade, ambas
        // verificadas pela propriedade da matéria da usuária autenticada.
        const statusSolicitado = req.body?.status || 'concluida';
        const statusValidos = ['pendente', 'em andamento', 'concluida'];
        if (!statusValidos.includes(statusSolicitado)) {
            await conexao.query('ROLLBACK');
            return res.status(400).send({ mensagem: 'Status do estudo inválido.' });
        }

        const estudoEncontrado = await conexao.query(
            `SELECT c.id, c.atividade_id, c.concluida,
                    a.arquivada_em, a.status AS status_atividade
             FROM cronograma c
             INNER JOIN atividades a ON c.atividade_id = a.id
             INNER JOIN materias m ON a.materia_id = m.id
             WHERE c.id = $1 AND m.usuario_id = $2
             FOR UPDATE OF c, a`,
            [cronogramaId, usuarioId]
        );

        if (estudoEncontrado.rows.length === 0) {
            await conexao.query('ROLLBACK');
            return res.status(404).send({
                mensagem: 'Estudo não encontrado no seu cronograma.'
            });
        }

        const atividadeId = estudoEncontrado.rows[0].atividade_id;

        const concluida = statusSolicitado === 'concluida';
        const resultadoEstudo = await conexao.query(
            `UPDATE cronograma
             SET concluida = $3,
                 concluida_em = CASE
                     WHEN $3 THEN COALESCE(concluida_em, CURRENT_TIMESTAMP)
                     ELSE NULL
                 END
             WHERE id = $1 AND atividade_id = $2
             RETURNING id, atividade_id, data_estudo, duracao_minutos, concluida, concluida_em`,
            [cronogramaId, atividadeId, concluida]
        );

        // O status da atividade permanece separado do estado individual da
        // ocorrência, mas acompanha a escolha da usuária para esta ação.
        let atividadeAtualizada = null;
        if (estudoEncontrado.rows[0].arquivada_em === null) {
            const resumoOcorrencias = await conexao.query(
                `SELECT
                    COUNT(*)::INTEGER AS total,
                    COUNT(*) FILTER (WHERE concluida IS TRUE)::INTEGER AS concluidas,
                    COUNT(*) FILTER (WHERE concluida IS NOT TRUE)::INTEGER AS abertas
                 FROM cronograma
                 WHERE atividade_id = $1`,
                [atividadeId]
            );

            const totalOcorrencias = Number(resumoOcorrencias.rows[0].total);
            const ocorrenciasConcluidas = Number(resumoOcorrencias.rows[0].concluidas);
            const ocorrenciasAbertas = Number(resumoOcorrencias.rows[0].abertas);
            const statusGlobal = totalOcorrencias > 0 && ocorrenciasAbertas === 0
                ? 'concluida'
                : ocorrenciasConcluidas > 0
                    ? 'em andamento'
                    : 'pendente';

            const resultadoAtividade = await conexao.query(
                `UPDATE atividades
                 SET status = $3
                 WHERE id = $1
                   AND materia_id IN (
                       SELECT id FROM materias WHERE usuario_id = $2
                   )
                   AND arquivada_em IS NULL
                 RETURNING *`,
                [atividadeId, usuarioId, statusGlobal]
            );

            if (resultadoAtividade.rows.length === 0) {
                throw new Error('Não foi possível atualizar o status da atividade.');
            }

            atividadeAtualizada = resultadoAtividade.rows[0];
        }

        if (resultadoEstudo.rows.length === 0) {
            throw new Error('Não foi possível concluir o estudo e a atividade.');
        }

        await conexao.query('COMMIT');

        return res.status(200).send({
            mensagem: concluida ? 'Estudo marcado como concluído!' : 'Status do estudo atualizado!',
            estudo: resultadoEstudo.rows[0],
            atividade: atividadeAtualizada
        });

    } catch (erro) {
        if (conexao) {
            try {
                await conexao.query('ROLLBACK');
            } catch (erroRollback) {
                console.error('Erro ao desfazer conclusão do estudo:', erroRollback);
            }
        }

        console.error('Erro ao concluir estudo:', erro);

        return res.status(500).send({
            mensagem: 'Erro ao marcar estudo como concluído.'
        });
    } finally {
        conexao?.release();
    }
});


// ==========================================
// CONSULTAR HISTÓRICO DE EXERCÍCIOS
// ==========================================

app.get('/tentativas', autenticarToken, async (req, res) => {
    try {
        // Recupera o ID da usuária autenticada.
        const usuarioId = req.usuario.id;

        // Busca as tentativas e seus resultados.
        const resultado = await pool.query(
            `SELECT
                t.id,
                t.pontuacao,
                t.autoavaliacao,
                t.realizado_em,
                MAX(a.titulo) AS atividade,
                MAX(m.nome) AS materia,
                COUNT(DISTINCT e.id)::INTEGER AS total_questoes,
                COUNT(DISTINCT e.id)
                    FILTER (WHERE r.acertou = TRUE)::INTEGER AS acertos
             FROM tentativas t
             LEFT JOIN exercicios e
                ON e.tentativa_id = t.id
             LEFT JOIN atividades a
                ON a.id = e.atividade_id
             LEFT JOIN materias m
                ON m.id = a.materia_id
             LEFT JOIN respostas r
                ON r.exercicio_id = e.id
                AND r.usuario_id = t.usuario_id
             WHERE t.usuario_id = $1
             GROUP BY t.id
             ORDER BY t.realizado_em DESC`,
            [usuarioId]
        );

        return res.status(200).send({
            mensagem: 'Histórico consultado com sucesso!',
            total: resultado.rows.length,
            tentativas: resultado.rows
        });

    } catch (erro) {
        console.error('Erro ao consultar histórico:', erro);

        return res.status(500).send({
            mensagem: 'Erro ao consultar histórico de exercícios.'
        });
    }
});


// ==========================================
// GERAR CRONOGRAMA DE ESTUDOS
// ==========================================

// ==========================================
// GERAR CRONOGRAMA DE ESTUDOS
// ==========================================

app.post('/cronograma/gerar', autenticarToken, async (req, res) => {
    let conexao;

    try {
        const usuarioId = req.usuario.id;

        conexao = await pool.connect();
        await conexao.query('BEGIN');

        const atividades = await conexao.query(
            `SELECT a.*
             FROM atividades a
             INNER JOIN materias m ON a.materia_id = m.id
             WHERE m.usuario_id = $1
             AND a.arquivada_em IS NULL
             AND a.status IN ('pendente', 'em andamento')`,
            [usuarioId]
        );

        const disponibilidade = await conexao.query(
            `SELECT
                d.dia_semana,
                COALESCE(
                    json_agg(
                        json_build_object(
                            'hora_inicio',
                            TO_CHAR(i.hora_inicio, 'HH24:MI'),
                            'hora_fim',
                            TO_CHAR(i.hora_fim, 'HH24:MI')
                        )
                        ORDER BY i.hora_inicio
                    ) FILTER (WHERE i.id IS NOT NULL),
                    '[]'::json
                ) AS intervalos
             FROM disponibilidade d
             LEFT JOIN intervalos_disponibilidade i
                ON i.disponibilidade_id = d.id
             WHERE d.usuario_id = $1
             GROUP BY d.id, d.dia_semana`,
            [usuarioId]
        );

        if (atividades.rows.length === 0) {
            await conexao.query('ROLLBACK');

            return res.status(400).send({
                mensagem: 'Não existem atividades pendentes para organizar.'
            });
        }

        if (disponibilidade.rows.length === 0) {
            await conexao.query('ROLLBACK');

            return res.status(400).send({
                mensagem: 'Cadastre sua disponibilidade antes de gerar o cronograma.'
            });
        }

        const totalIntervalosCadastrados = disponibilidade.rows.reduce(
            (total, item) => total + (Array.isArray(item.intervalos) ? item.intervalos.length : 0),
            0
        );

        if (totalIntervalosCadastrados === 0) {
            await conexao.query('ROLLBACK');

            return res.status(400).send({
                mensagem: 'Adicione pelo menos um intervalo de horário na sua disponibilidade antes de gerar o cronograma.'
            });
        }

        const nomesDias = [
            'domingo',
            'segunda',
            'terca',
            'quarta',
            'quinta',
            'sexta',
            'sabado'
        ];

        const intervalosPorDia = {};

        disponibilidade.rows.forEach(item => {
            intervalosPorDia[item.dia_semana] = item.intervalos || [];
        });

        const paraMinutos = (horario) => {
            const [hora, minuto] = horario.split(':').map(Number);
            return hora * 60 + minuto;
        };

        const paraHorario = (minutos) => {
            const hora = Math.floor(minutos / 60);
            const minuto = minutos % 60;

            return `${String(hora).padStart(2, '0')}:${String(minuto).padStart(2, '0')}`;
        };

        const hojeTexto = new Intl.DateTimeFormat('en-CA', {
            timeZone: 'America/Sao_Paulo',
            year: 'numeric',
            month: '2-digit',
            day: '2-digit'
        }).format(new Date());

        const hoje = new Date(`${hojeTexto}T12:00:00Z`);

        const dias = [];

        // O plano é montado para os próximos sete dias, começando amanhã.
        // O dia atual fica reservado à seção "Seu plano de hoje".
        for (let i = 1; i <= 7; i++) {
            const data = new Date(hoje);
            data.setUTCDate(data.getUTCDate() + i);

            const diaSemana = nomesDias[data.getUTCDay()];
            const dataFormatada = data.toISOString().slice(0, 10);

            dias.push({
                data: dataFormatada,
                dia_semana: diaSemana,
                intervalos: intervalosPorDia[diaSemana] || []
            });
        }

        const inicio = dias[0].data;
        const fim = dias[6].data;

        // Remove somente os agendamentos ainda não concluídos
        // das atividades ativas dentro dos próximos sete dias.
        await conexao.query(
            `DELETE FROM cronograma c
             USING atividades a, materias m
             WHERE c.atividade_id = a.id
             AND a.materia_id = m.id
             AND m.usuario_id = $1
             AND a.arquivada_em IS NULL
             AND c.concluida IS NOT TRUE
             AND c.data_estudo BETWEEN $2 AND $3`,
            [usuarioId, inicio, fim]
        );

        // Preserva os horários que já estão ocupados.
        const ocupados = await conexao.query(
            `SELECT
                c.data_estudo::text AS data_estudo,
                TO_CHAR(c.hora_inicio, 'HH24:MI') AS hora_inicio,
                TO_CHAR(c.hora_fim, 'HH24:MI') AS hora_fim
             FROM cronograma c
             INNER JOIN atividades a ON c.atividade_id = a.id
             INNER JOIN materias m ON a.materia_id = m.id
             WHERE m.usuario_id = $1
             AND c.data_estudo BETWEEN $2 AND $3
             AND c.hora_inicio IS NOT NULL
             AND c.hora_fim IS NOT NULL`,
            [usuarioId, inicio, fim]
        );

        // Calcula quanto tempo de cada atividade já foi concluído.
        const concluidos = await conexao.query(
            `SELECT
                c.atividade_id,
                SUM(c.duracao_minutos)::INTEGER AS minutos
             FROM cronograma c
             INNER JOIN atividades a ON c.atividade_id = a.id
             INNER JOIN materias m ON a.materia_id = m.id
             WHERE m.usuario_id = $1
             AND c.concluida IS TRUE
             GROUP BY c.atividade_id`,
            [usuarioId]
        );

        const minutosConcluidos = new Map(
            concluidos.rows.map(item => [
                Number(item.atividade_id),
                Number(item.minutos)
            ])
        );

        // Ordena as atividades pela prioridade.
        const hojeData = new Date(`${inicio}T00:00:00Z`);

        const calcularPrioridade = (atividade) => {
            let pontos = 0;

            if (atividade.prazo) {
                const prazo = String(atividade.prazo).slice(0, 10);
                const dataPrazo = new Date(`${prazo}T00:00:00Z`);

                const diasRestantes = Math.ceil(
                    (dataPrazo - hojeData) / 86400000
                );

                if (diasRestantes <= 0) pontos += 50;
                else if (diasRestantes <= 2) pontos += 40;
                else if (diasRestantes <= 7) pontos += 30;
                else pontos += 10;
            }

            const dificuldade = String(
                atividade.dificuldade
            ).toLowerCase();

            if (dificuldade === 'alta' || dificuldade === 'dificil') {
                pontos += 30;
            } else if (
                dificuldade === 'media' ||
                dificuldade === 'média'
            ) {
                pontos += 20;
            } else {
                pontos += 10;
            }

            pontos += Math.min(
                20,
                Number(atividade.tempo_estimado) / 10
            );

            return pontos;
        };

        const fila = atividades.rows
            .map(atividade => ({
                ...atividade,
                restante: Math.max(
                    0,
                    Number(atividade.tempo_estimado) -
                    (minutosConcluidos.get(Number(atividade.id)) || 0)
                ),
                prioridade: calcularPrioridade(atividade)
            }))
            .filter(atividade => atividade.restante > 0)
            .sort((a, b) => b.prioridade - a.prioridade);

        const totalNecessario = fila.reduce(
            (total, atividade) => total + atividade.restante,
            0
        );

        const cronograma = [];
        let totalDisponivel = 0;
        let totalAlocado = 0;

        // Distribui os estudos em sessões de até 60 minutos.
        for (const dia of dias) {
            const horariosOcupados = ocupados.rows
                .filter(item => item.data_estudo === dia.data)
                .map(item => ({
                    inicio: paraMinutos(item.hora_inicio),
                    fim: paraMinutos(item.hora_fim)
                }))
                .sort((a, b) => a.inicio - b.inicio);

            for (const intervalo of dia.intervalos) {
                const inicioIntervalo = paraMinutos(
                    intervalo.hora_inicio
                );

                const fimIntervalo = paraMinutos(
                    intervalo.hora_fim
                );

                if (fimIntervalo <= inicioIntervalo) {
                    continue;
                }

                let cursor = inicioIntervalo;
                const faixasLivres = [];

                for (const ocupado of horariosOcupados) {
                    if (
                        ocupado.fim <= cursor ||
                        ocupado.inicio >= fimIntervalo
                    ) {
                        continue;
                    }

                    if (ocupado.inicio > cursor) {
                        faixasLivres.push({
                            inicio: cursor,
                            fim: Math.min(
                                ocupado.inicio,
                                fimIntervalo
                            )
                        });
                    }

                    cursor = Math.max(cursor, ocupado.fim);

                    if (cursor >= fimIntervalo) break;
                }

                if (cursor < fimIntervalo) {
                    faixasLivres.push({
                        inicio: cursor,
                        fim: fimIntervalo
                    });
                }

                for (const faixa of faixasLivres) {
                    let horario = faixa.inicio;

                    totalDisponivel += faixa.fim - faixa.inicio;

                    while (horario < faixa.fim) {
                        const atividade = fila.find(
                            item => item.restante > 0
                        );

                        if (!atividade) break;

                        const duracao = Math.min(
                            60,
                            atividade.restante,
                            faixa.fim - horario
                        );

                        const horaInicio = paraHorario(horario);
                        const horaFim = paraHorario(
                            horario + duracao
                        );

                        const resultado = await conexao.query(
                            `INSERT INTO cronograma (
                                atividade_id,
                                data_estudo,
                                duracao_minutos,
                                hora_inicio,
                                hora_fim,
                                concluida
                            )
                            VALUES ($1, $2, $3, $4, $5, FALSE)
                            RETURNING *`,
                            [
                                atividade.id,
                                dia.data,
                                duracao,
                                horaInicio,
                                horaFim
                            ]
                        );

                        cronograma.push(resultado.rows[0]);

                        atividade.restante -= duracao;
                        totalAlocado += duracao;
                        horario += duracao;
                    }
                }
            }
        }

        const minutosPendentes = Math.max(0, totalNecessario - totalAlocado);
        const atividadesNaoAlocadas = fila.filter(atividade => atividade.restante > 0).length;
        const existeSobrecarga = minutosPendentes > 0;

        await conexao.query('COMMIT');

        return res.status(200).send({
            mensagem: existeSobrecarga
                ? 'Cronograma gerado, mas nem todas as atividades couberam na disponibilidade.'
                : 'Cronograma gerado com sucesso!',
            cronograma,
            sobrecarga: {
                existe: existeSobrecarga,
                total_atividades: atividadesNaoAlocadas,
                minutos_necessarios: minutosPendentes,
                horas_necessarias: Number((minutosPendentes / 60).toFixed(2))
            },
            minutos_disponiveis: totalDisponivel,
            minutos_necessarios: totalNecessario,
            minutos_alocados: totalAlocado,
            minutos_pendentes: minutosPendentes
        });

    } catch (erro) {
        if (conexao) {
            try {
                await conexao.query('ROLLBACK');
            } catch (erroRollback) {
                console.error('Erro no rollback:', erroRollback);
            }
        }

        console.error('Erro ao gerar cronograma:', erro);

        return res.status(500).send({
            mensagem: 'Erro ao gerar cronograma.'
        });

    } finally {
        conexao?.release();
    }
});

// ==========================================
// ROTAS TEMPORÁRIAS PARA TESTES
// ==========================================

app.get('/teste-rota', (req, res) => {
    res.send('A rota de teste está funcionando!');
});


app.get('/teste-banco', async (req, res) => {
    try {
        const resultado = await pool.query('SELECT NOW()');

        res.status(200).send({
            mensagem: 'Conexão com o banco realizada com sucesso!',
            horario: resultado.rows[0].now
        });

    } catch (erro) {
        console.error('Erro ao conectar com o banco:', erro);

        res.status(500).send({
            mensagem: 'Erro ao conectar com o banco de dados.'
        });
    }
});


// ==========================================
// GERAR EXERCÍCIOS COM GEMINI
// ==========================================

app.post('/atividades/conteudo/sugerir', autenticarToken, async (req, res) => {
    try {
        const {
            titulo,
            materia_id,
            dificuldade,
            tempo_estimado
        } = req.body;

        if (
            typeof titulo !== 'string' || !titulo.trim() ||
            !Number.isInteger(materia_id) || materia_id <= 0 ||
            !Number.isInteger(tempo_estimado) || tempo_estimado <= 0
        ) {
            return res.status(400).json({
                mensagem: 'Preencha corretamente os dados da atividade.'
            });
        }

        const dificuldadesValidas = ['baixa', 'media', 'alta'];

        if (!dificuldadesValidas.includes(dificuldade)) {
            return res.status(400).json({
                mensagem: 'Dificuldade inválida.'
            });
        }

        const materia = await pool.query(
            `SELECT nome, objetivo, nivel
             FROM materias
             WHERE id = $1 AND usuario_id = $2`,
            [materia_id, req.usuario.id]
        );

        if (materia.rows.length === 0) {
            return res.status(404).json({
                mensagem: 'Matéria não encontrada.'
            });
        }

        const conteudoSugerido = await gerarConteudoEstudo(
            titulo.trim(),
            materia.rows[0].nome,
            materia.rows[0].objetivo,
            materia.rows[0].nivel,
            dificuldade,
            tempo_estimado
        );

        return res.status(200).json({
            conteudo_sugerido: conteudoSugerido
        });
    } catch (erro) {
        console.error('Erro ao sugerir conteúdo de estudo:', erro);

        const codigoErro = erro?.code || erro?.cause?.code;
        const erroDeTimeout =
            erro?.name === 'AbortError' ||
            erro?.name === 'TimeoutError' ||
            codigoErro === 'ETIMEDOUT' ||
            codigoErro === 'UND_ERR_CONNECT_TIMEOUT';
        const errosDeConexao = [
            'ECONNRESET',
            'ECONNREFUSED',
            'EHOSTUNREACH',
            'ENETUNREACH',
            'ENOTFOUND',
            'EAI_AGAIN'
        ];
        const erroDeConexao =
            errosDeConexao.includes(codigoErro) ||
            erro?.message === 'fetch failed';
        const status = erroDeTimeout ? 504 : erroDeConexao ? 502 : 500;

        return res.status(status).json({
            mensagem: 'Não foi possível gerar a sugestão agora. Tente novamente.'
        });
    }
});

app.post('/atividades/planejamento/sugerir', autenticarToken, async (req, res) => {
    try {
        if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) {
            return res.status(400).json({
                mensagem: 'Informe os dados para gerar as atividades sugeridas.'
            });
        }

        const {
            materia_id,
            nivel_conhecimento,
            objetivo_aprendizado,
            titulos_existentes
        } = req.body;

        if (!Number.isInteger(materia_id) || materia_id <= 0) {
            return res.status(400).json({
                mensagem: 'Selecione uma matéria válida.'
            });
        }

        const niveisValidos = ['iniciante', 'intermediario', 'avancado'];

        if (
            nivel_conhecimento != null &&
            !niveisValidos.includes(nivel_conhecimento)
        ) {
            return res.status(400).json({
                mensagem: 'Informe um nível de conhecimento válido.'
            });
        }

        if (
            objetivo_aprendizado != null &&
            (
                typeof objetivo_aprendizado !== 'string' ||
                objetivo_aprendizado.trim().length > 200
            )
        ) {
            return res.status(400).json({
                mensagem: 'O objetivo de aprendizagem deve ter até 200 caracteres.'
            });
        }

        if (
            titulos_existentes !== undefined &&
            (
                !Array.isArray(titulos_existentes) ||
                titulos_existentes.length > 100 ||
                titulos_existentes.some(titulo =>
                    typeof titulo !== 'string' ||
                    !titulo.trim() ||
                    titulo.trim().length > 120
                )
            )
        ) {
            return res.status(400).json({
                mensagem: 'A lista de títulos existentes é inválida.'
            });
        }

        const resultadoMateria = await pool.query(
            `SELECT nome, objetivo, nivel
             FROM materias
             WHERE id = $1 AND usuario_id = $2`,
            [materia_id, req.usuario.id]
        );

        if (resultadoMateria.rows.length === 0) {
            return res.status(404).json({
                mensagem: 'Matéria não encontrada.'
            });
        }

        const materia = resultadoMateria.rows[0];
        const nivelConhecimento = nivel_conhecimento || materia.nivel || 'iniciante';

        if (!niveisValidos.includes(nivelConhecimento)) {
            return res.status(500).json({
                mensagem: 'A matéria não possui um nível de conhecimento válido.'
            });
        }

        let sugestoes;

        try {
            sugestoes = await gerarAtividadesSugeridas({
                nomeMateria: materia.nome,
                objetivoMateria: materia.objetivo,
                nivelConhecimento,
                objetivoAprendizado: objetivo_aprendizado || '',
                titulosExistentes: titulos_existentes || []
            });
        } catch (erro) {
            const mensagemTecnica = String(erro?.message || erro);
            const chaveGroq = process.env.GROQ_API_KEY;
            const mensagemSegura = chaveGroq
                ? mensagemTecnica.split(chaveGroq).join('[REDACTED]')
                : mensagemTecnica;
            let detalheGroq = {};
            try {
                detalheGroq = JSON.parse(mensagemTecnica);
            } catch {
                // A mensagem do SDK pode não estar em formato JSON.
            }
            const statusGroq = Number(
                erro?.status ?? erro?.code ?? detalheGroq?.error?.code
            );
            const statusTextoGroq = detalheGroq?.error?.status;
            const codigoRede = String(erro?.code ?? erro?.cause?.code ?? '').toUpperCase();
            const erroDeTransporteTemporario =
                ['ETIMEDOUT', 'ECONNRESET', 'ECONNREFUSED', 'EAI_AGAIN', 'ENETUNREACH']
                    .includes(codigoRede) ||
                /fetch failed|timeout|aborted/i.test(mensagemTecnica);
            const temporariamenteIndisponivel =
                [408, 429, 500, 502, 503, 504].includes(statusGroq) ||
                ['UNAVAILABLE', 'DEADLINE_EXCEEDED', 'RESOURCE_EXHAUSTED'].includes(statusTextoGroq) ||
                erroDeTransporteTemporario;
            console.error('Falha ao gerar planejamento de atividades:', {
                codigo: erro?.status ?? erro?.code ?? null,
                mensagem: mensagemSegura
            });
            return res.status(502).json({
                ...(temporariamenteIndisponivel && {
                    codigo: 'GROQ_TEMPORARIAMENTE_INDISPONIVEL'
                }),
                mensagem: 'Não foi possível gerar as sugestões agora. Tente novamente.'
            });
        }

        return res.status(200).json({
            sugestoes
        });
    } catch (erro) {
        console.error('Erro ao preparar sugestões de atividades:', erro);
        return res.status(500).json({
            mensagem: 'Não foi possível preparar as sugestões de atividades.'
        });
    }
});

// ==========================================
// CONSULTAR, GERAR E SALVAR MATERIAL DE ESTUDO
// ==========================================

async function buscarAtividadeDaUsuaria(atividadeId, usuarioId) {
    return pool.query(
        `SELECT atividades.id, atividades.titulo, atividades.conteudo,
                materias.nome AS materia_nome,
                materias.objetivo AS materia_objetivo,
                materias.nivel AS materia_nivel
         FROM atividades
         INNER JOIN materias ON materias.id = atividades.materia_id
         WHERE atividades.id = $1
           AND materias.usuario_id = $2
           AND atividades.usuario_id = $2
           AND atividades.arquivada_em IS NULL`,
        [atividadeId, usuarioId]
    );
}

app.get('/atividades/:id/material', autenticarToken, async (req, res) => {
    try {
        const atividadeId = Number(req.params.id);
        if (!Number.isInteger(atividadeId) || atividadeId <= 0) {
            return res.status(400).json({ mensagem: 'ID da atividade inválido.' });
        }
        const atividade = await buscarAtividadeDaUsuaria(atividadeId, req.usuario.id);
        if (!atividade.rows.length) {
            return res.status(404).json({ mensagem: 'Atividade não encontrada.' });
        }
        const resultado = await pool.query(
            `SELECT id, atividade_id, explicacao, objetivos, exemplos,
                    resumo, referencias, anotacoes, gerado_em, atualizado_em
             FROM materiais_estudo
             WHERE atividade_id = $1 AND usuario_id = $2`,
            [atividadeId, req.usuario.id]
        );
        return res.status(200).json({ material: resultado.rows[0] || null });
    } catch (erro) {
        console.error('Erro ao consultar material de estudo:', erro);
        return res.status(500).json({ mensagem: 'Não foi possível consultar o material de estudo.' });
    }
});

app.post('/atividades/:id/material/gerar', autenticarToken, async (req, res) => {
    try {
        const atividadeId = Number(req.params.id);
        if (!Number.isInteger(atividadeId) || atividadeId <= 0) {
            return res.status(400).json({ mensagem: 'ID da atividade inválido.' });
        }
        const atividade = await buscarAtividadeDaUsuaria(atividadeId, req.usuario.id);
        if (!atividade.rows.length) {
            return res.status(404).json({ mensagem: 'Atividade não encontrada.' });
        }
        const dadosAtividade = atividade.rows[0];
        if (!dadosAtividade.conteudo || !dadosAtividade.conteudo.trim()) {
            return res.status(400).json({
                mensagem: 'Adicione o roteiro de estudo à atividade antes de gerar o material.'
            });
        }

        const material = await gerarMaterialEstudo({
            titulo: dadosAtividade.titulo,
            conteudo: dadosAtividade.conteudo,
            nomeMateria: dadosAtividade.materia_nome,
            objetivoMateria: dadosAtividade.materia_objetivo,
            nivelMateria: dadosAtividade.materia_nivel
        });

        const salvo = await pool.query(
            `INSERT INTO materiais_estudo
                (atividade_id, usuario_id, explicacao, objetivos, exemplos, resumo, referencias)
             VALUES ($1, $2, $3, $4::jsonb, $5::jsonb, $6, $7::jsonb)
             ON CONFLICT (atividade_id) DO UPDATE SET
                explicacao = EXCLUDED.explicacao,
                objetivos = EXCLUDED.objetivos,
                exemplos = EXCLUDED.exemplos,
                resumo = EXCLUDED.resumo,
                referencias = EXCLUDED.referencias,
                atualizado_em = NOW()
             WHERE materiais_estudo.usuario_id = EXCLUDED.usuario_id
             RETURNING id, atividade_id, explicacao, objetivos, exemplos,
                       resumo, referencias, anotacoes, gerado_em, atualizado_em`,
            [
                atividadeId, req.usuario.id, material.explicacao,
                JSON.stringify(material.objetivos), JSON.stringify(material.exemplos),
                material.resumo, JSON.stringify(material.referencias)
            ]
        );
        if (!salvo.rows.length) {
            return res.status(409).json({ mensagem: 'Não foi possível salvar o material desta atividade.' });
        }
        return res.status(201).json({
            mensagem: 'Material de estudo gerado e salvo com sucesso.',
            material: salvo.rows[0]
        });
    } catch (erro) {
        console.error('Erro ao gerar material de estudo:', erro);
        return res.status(502).json({
            mensagem: 'Não foi possível gerar o material agora. Tente novamente.'
        });
    }
});

app.put('/atividades/:id/material/anotacoes', autenticarToken, async (req, res) => {
    try {
        const atividadeId = Number(req.params.id);
        const anotacoes = req.body?.anotacoes;
        if (
            !Number.isInteger(atividadeId) || atividadeId <= 0 ||
            typeof anotacoes !== 'string' || anotacoes.length > 20000
        ) {
            return res.status(400).json({ mensagem: 'Informe anotações válidas (até 20.000 caracteres).' });
        }
        const atividade = await buscarAtividadeDaUsuaria(atividadeId, req.usuario.id);
        if (!atividade.rows.length) {
            return res.status(404).json({ mensagem: 'Atividade não encontrada.' });
        }
        const salvo = await pool.query(
            `UPDATE materiais_estudo
             SET anotacoes = $1, atualizado_em = NOW()
             WHERE atividade_id = $2 AND usuario_id = $3
             RETURNING anotacoes, atualizado_em`,
            [anotacoes, atividadeId, req.usuario.id]
        );
        if (!salvo.rows.length) {
            return res.status(404).json({ mensagem: 'Gere o material de estudo antes de salvar anotações.' });
        }
        return res.status(200).json({
            mensagem: 'Anotações salvas com sucesso.',
            ...salvo.rows[0]
        });
    } catch (erro) {
        console.error('Erro ao salvar anotações:', erro);
        return res.status(500).json({ mensagem: 'Não foi possível salvar as anotações.' });
    }
});

app.post('/atividades/:id/exercicios/gerar', autenticarToken, async (req, res) => {
    try {
        // Valida o ID da atividade.
        const atividadeId = Number(req.params.id);

        if (!Number.isInteger(atividadeId) || atividadeId <= 0) {
            return res.status(400).json({
                mensagem: 'ID da atividade inválido.'
            });
        }

        // Recupera o ID da usuária autenticada.
        const usuarioId = req.usuario.id;

        // Verifica se a atividade pertence à usuária.
        const atividade = await pool.query(
            `SELECT atividades.id, atividades.conteudo, materias.nome,
                    materiais_estudo.explicacao AS material_explicacao,
                    materiais_estudo.exemplos AS material_exemplos,
                    materiais_estudo.resumo AS material_resumo
             FROM atividades
             INNER JOIN materias
                ON atividades.materia_id = materias.id
             LEFT JOIN materiais_estudo
                ON materiais_estudo.atividade_id = atividades.id
               AND materiais_estudo.usuario_id = $2
             WHERE atividades.id = $1
             AND atividades.arquivada_em IS NULL
             AND atividades.usuario_id = $2
             AND materias.usuario_id = $2`,
            [atividadeId, usuarioId]
        );

        if (atividade.rows.length === 0) {
            return res.status(404).json({
                mensagem: 'Atividade não encontrada.'
            });
        }

        const dadosAtividade = atividade.rows[0];
        const materialEstudo = dadosAtividade.material_explicacao
            ? [
                dadosAtividade.material_explicacao,
                ...(Array.isArray(dadosAtividade.material_exemplos)
                    ? dadosAtividade.material_exemplos.map(exemplo =>
                        `${exemplo.titulo}: ${exemplo.descricao}`
                    )
                    : []),
                dadosAtividade.material_resumo || ''
            ].filter(Boolean).join('\n\n')
            : dadosAtividade.conteudo;

        if (!materialEstudo || !materialEstudo.trim()) {
            return res.status(400).json({
                mensagem: 'Cadastre o conteúdo da atividade ou gere seu material de estudo antes de criar as práticas.'
            });
        }

        // As questões são elaboradas com base no material salvo da atividade.
        const questoes = await gerarQuestoes(
            dadosAtividade.nome,
            materialEstudo
        );

        // Cria a tentativa.
        const tentativa = await pool.query(
            `INSERT INTO tentativas (usuario_id)
             VALUES ($1)
             RETURNING id`,
            [usuarioId]
        );

        const tentativaId = tentativa.rows[0].id;

        // Armazena as questões que serão retornadas.
        const questoesSalvas = [];

        // Salva cada questão no banco.
        for (const questao of questoes) {
            const resultado = await pool.query(
                `INSERT INTO exercicios
                (atividade_id, enunciado, alternativas,
                 resposta_correta, explicacao, tentativa_id)
                VALUES ($1, $2, $3, $4, $5, $6)
                RETURNING id, enunciado, alternativas`,
                [
                    atividadeId,
                    questao.enunciado,
                    JSON.stringify(questao.alternativas),
                    questao.resposta_correta,
                    questao.explicacao,
                    tentativaId
                ]
            );

            questoesSalvas.push(resultado.rows[0]);
        }

        // Retorna as questões sem revelar o gabarito.
        return res.status(201).json({
            mensagem: 'Exercícios gerados com sucesso!',
            tentativa_id: tentativaId,
            questoes: questoesSalvas
        });

    } catch (erro) {
        console.error('Erro ao gerar exercícios:', erro);

        return res.status(500).json({
            mensagem: 'Não foi possível gerar os exercícios.'
        });
    }
});


// ==========================================
// RESPONDER E CORRIGIR EXERCÍCIOS
// ==========================================

app.post('/tentativas/:id/responder', autenticarToken, async (req, res) => {
    const tentativaId = req.params.id;
    const usuarioId = req.usuario.id;
    const respostas = req.body.respostas;

    // Verifica se foram enviadas exatamente cinco respostas.
    if (!Array.isArray(respostas) || respostas.length !== 5) {
        return res.status(400).send({
            mensagem: 'Envie exatamente cinco respostas.'
        });
    }

    // Verifica se os IDs e as alternativas foram preenchidos corretamente.
    const ids = respostas.map(r => r.exercicio_id);

    if (
        respostas.some(r =>
            !Number.isInteger(r.exercicio_id) ||
            !['A', 'B', 'C', 'D'].includes(r.resposta)
        ) ||
        new Set(ids).size !== 5
    ) {
        return res.status(400).send({
            mensagem: 'Existem respostas inválidas ou exercícios repetidos.'
        });
    }

    const conexao = await pool.connect();

    try {
        await conexao.query('BEGIN');

        // Confere se a tentativa pertence ao usuário autenticado.
        const tentativa = await conexao.query(
            `SELECT id
             FROM tentativas
             WHERE id = $1 AND usuario_id = $2
             FOR UPDATE`,
            [tentativaId, usuarioId]
        );

        if (tentativa.rows.length === 0) {
            await conexao.query('ROLLBACK');
            return res.status(404).send({
                mensagem: 'Tentativa não encontrada.'
            });
        }

        // Busca os exercícios e seus gabaritos no banco.
        const exercicios = await conexao.query(
            `SELECT id, resposta_correta, explicacao
             FROM exercicios
             WHERE tentativa_id = $1
             ORDER BY id`,
            [tentativaId]
        );

        if (exercicios.rows.length !== 5) {
            await conexao.query('ROLLBACK');
            return res.status(400).send({
                mensagem: 'A tentativa não possui exatamente cinco exercícios.'
            });
        }

        const idsEsperados = exercicios.rows.map(e => e.id);

        if (!idsEsperados.every(id => ids.includes(id))) {
            await conexao.query('ROLLBACK');
            return res.status(400).send({
                mensagem: 'As respostas não correspondem aos exercícios desta tentativa.'
            });
        }

        // Impede que a mesma tentativa seja respondida mais de uma vez.
        const jaRespondida = await conexao.query(
            `SELECT id
             FROM respostas
             WHERE usuario_id = $1
             AND exercicio_id = ANY($2::integer[])`,
            [usuarioId, idsEsperados]
        );

        if (jaRespondida.rows.length > 0) {
            await conexao.query('ROLLBACK');
            return res.status(409).send({
                mensagem: 'Esta tentativa já possui respostas registradas.'
            });
        }

        let pontuacaoTotal = 0;
        const resultado = [];

        // Corrige cada questão e salva a resposta.
        for (const resposta of respostas) {
            const exercicio = exercicios.rows.find(
                e => e.id === resposta.exercicio_id
            );

            const acertou = resposta.resposta === exercicio.resposta_correta;
            const pontuacao = acertou ? 20 : 0;

            pontuacaoTotal += pontuacao;

            await conexao.query(
                `INSERT INTO respostas
                 (exercicio_id, usuario_id, resposta_selecionada,
                  acertou, pontuacao, respondido_em)
                 VALUES ($1, $2, $3, $4, $5, NOW())`,
                [
                    resposta.exercicio_id,
                    usuarioId,
                    resposta.resposta,
                    acertou,
                    pontuacao
                ]
            );

            resultado.push({
                exercicio_id: exercicio.id,
                resposta_selecionada: resposta.resposta,
                acertou,
                pontuacao,
                resposta_correta: exercicio.resposta_correta,
                explicacao: exercicio.explicacao
            });
        }

        // Atualiza a nota final da tentativa.
        await conexao.query(
            `UPDATE tentativas
             SET pontuacao = $1,
                 realizado_em = NOW()
             WHERE id = $2 AND usuario_id = $3`,
            [pontuacaoTotal, tentativaId, usuarioId]
        );

        await conexao.query('COMMIT');

        return res.status(200).send({
            mensagem: 'Exercícios corrigidos com sucesso!',
            tentativa_id: Number(tentativaId),
            pontuacao: pontuacaoTotal,
            total_questoes: 5,
            acertos: pontuacaoTotal / 20,
            resultado
        });

    } catch (erro) {
        await conexao.query('ROLLBACK');

        console.error('Erro ao corrigir exercícios:', erro);

        return res.status(500).send({
            mensagem: 'Erro ao corrigir os exercícios.'
        });

    } finally {
        conexao.release();
    }
});


// ==========================================
// INICIALIZAÇÃO DO SERVIDOR
// ==========================================

// Inicia o servidor.
app.listen(PORT, () => {
    console.log(`Servidor rodando na porta ${PORT}`);
});

// ==========================================
// CONFIGURAÇÕES E IMPORTAÇÕES
// ==========================================

// Carrega as variáveis de ambiente do arquivo .env.
require('dotenv').config();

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
    try {
        const { dia_semana, horas_disponiveis } = req.body;

        if (!diasValidos.includes(dia_semana)) {
            return res.status(400).send({
                mensagem: 'Dia da semana inválido.'
            });
        }

        if (
            typeof horas_disponiveis !== 'number' ||
            !Number.isFinite(horas_disponiveis) ||
            horas_disponiveis < 0 ||
            horas_disponiveis > 24
        ) {
            return res.status(400).send({
                mensagem: 'Informe uma quantidade de horas entre 0 e 24.'
            });
        }

        const resultado = await pool.query(
            `INSERT INTO disponibilidade
            (usuario_id, dia_semana, horas_disponiveis)
            VALUES ($1, $2, $3)
            RETURNING *`,
            [req.usuario.id, dia_semana, horas_disponiveis]
        );

        res.status(201).send({
            mensagem: 'Disponibilidade cadastrada com sucesso!',
            disponibilidade: resultado.rows[0]
        });

    } catch (erro) {
        console.error('Erro ao cadastrar disponibilidade:', erro);

        if (erro.code === '23505') {
            return res.status(409).send({
                mensagem: 'A disponibilidade deste dia já foi cadastrada.'
            });
        }

        res.status(500).send({
            mensagem: 'Erro ao cadastrar disponibilidade.'
        });
    }
});


// Consulta disponibilidade semanal.
app.get('/disponibilidade', autenticarToken, async (req, res) => {
    try {
        const resultado = await pool.query(
            `SELECT *
             FROM disponibilidade
             WHERE usuario_id = $1
             ORDER BY
                CASE dia_semana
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
    try {
        const id = Number(req.params.id);
        const { dia_semana, horas_disponiveis } = req.body;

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

        if (
            typeof horas_disponiveis !== 'number' ||
            !Number.isFinite(horas_disponiveis) ||
            horas_disponiveis < 0 ||
            horas_disponiveis > 24
        ) {
            return res.status(400).send({
                mensagem: 'Informe uma quantidade de horas entre 0 e 24.'
            });
        }

        const resultado = await pool.query(
            `UPDATE disponibilidade
             SET dia_semana = $1,
                 horas_disponiveis = $2
             WHERE id = $3 AND usuario_id = $4
             RETURNING *`,
            [dia_semana, horas_disponiveis, id, req.usuario.id]
        );

        if (resultado.rows.length === 0) {
            return res.status(404).send({
                mensagem: 'Disponibilidade não encontrada.'
            });
        }

        res.status(200).send({
            mensagem: 'Disponibilidade atualizada com sucesso!',
            disponibilidade: resultado.rows[0]
        });

    } catch (erro) {
        console.error('Erro ao atualizar disponibilidade:', erro);

        if (erro.code === '23505') {
            return res.status(409).send({
                mensagem: 'A disponibilidade deste dia já foi cadastrada.'
            });
        }

        res.status(500).send({
            mensagem: 'Erro ao atualizar disponibilidade.'
        });
    }
});


// Exclui disponibilidade.
app.delete('/disponibilidade/:id', autenticarToken, async (req, res) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).send({
                mensagem: 'ID da disponibilidade inválido.'
            });
        }

        const resultado = await pool.query(
            `DELETE FROM disponibilidade
             WHERE id = $1 AND usuario_id = $2
             RETURNING *`,
            [id, req.usuario.id]
        );

        if (resultado.rows.length === 0) {
            return res.status(404).send({
                mensagem: 'Disponibilidade não encontrada.'
            });
        }

        res.status(200).send({
            mensagem: 'Disponibilidade excluída com sucesso!',
            disponibilidade: resultado.rows[0]
        });

    } catch (erro) {
        console.error('Erro ao excluir disponibilidade:', erro);

        res.status(500).send({
            mensagem: 'Erro ao excluir disponibilidade.'
        });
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

app.post('/cronograma/gerar', autenticarToken, async (req, res) => {
    try {

        // Recupera o ID da usuária autenticada.
        const usuarioId = req.usuario.id;

        // Busca as atividades que ainda precisam ser estudadas.
        const atividades = await pool.query(
            `SELECT atividades.*
             FROM atividades
             INNER JOIN materias
                ON atividades.materia_id = materias.id
             WHERE materias.usuario_id = $1
             AND atividades.arquivada_em IS NULL
             AND atividades.status IN ('pendente', 'em andamento')`,
            [usuarioId]
        );

        // Busca a disponibilidade semanal da usuária.
        const disponibilidade = await pool.query(
            `SELECT dia_semana, horas_disponiveis
             FROM disponibilidade
             WHERE usuario_id = $1`,
            [usuarioId]
        );

        // Verifica se existem atividades para organizar.
        if (atividades.rows.length === 0) {
            return res.status(400).send({
                mensagem: 'Não existem atividades pendentes para organizar.'
            });
        }

        // Verifica se a usuária cadastrou sua disponibilidade.
        if (disponibilidade.rows.length === 0) {
            return res.status(400).send({
                mensagem: 'Cadastre sua disponibilidade antes de gerar o cronograma.'
            });
        }

        // Organiza os dias da semana conforme os nomes usados no banco.
        const nomesDias = [
            'domingo',
            'segunda',
            'terca',
            'quarta',
            'quinta',
            'sexta',
            'sabado'
        ];

        // Transforma a disponibilidade em uma estrutura fácil de consultar.
        const horasPorDia = {};

        disponibilidade.rows.forEach(item => {
            horasPorDia[item.dia_semana] = Number(item.horas_disponiveis) * 60;
        });

        // Cria os próximos sete dias, começando hoje.
        const dias = [];

        for (let i = 0; i < 7; i++) {
            const data = new Date();

            data.setHours(0, 0, 0, 0);
            data.setDate(data.getDate() + i);

            // Formata a data como ano-mês-dia.
            const ano = data.getFullYear();
            const mes = String(data.getMonth() + 1).padStart(2, '0');
            const dia = String(data.getDate()).padStart(2, '0');

            const dataFormatada = `${ano}-${mes}-${dia}`;
            const diaSemana = nomesDias[data.getDay()];

            dias.push({
                data: dataFormatada,
                dia_semana: diaSemana,
                minutos_disponiveis: horasPorDia[diaSemana] || 0,
                minutos_ocupados: 0
            });
        }

        // Mantém ocupados os horários já existentes de atividades arquivadas.
        const horariosArquivados = await pool.query(
            `SELECT c.data_estudo, COALESCE(SUM(c.duracao_minutos), 0)::integer AS minutos_reservados
             FROM cronograma c
             INNER JOIN atividades a ON c.atividade_id = a.id
             INNER JOIN materias m ON a.materia_id = m.id
             WHERE m.usuario_id = $1
               AND a.arquivada_em IS NOT NULL
               AND c.data_estudo BETWEEN $2 AND $3
             GROUP BY c.data_estudo`,
            [usuarioId, dias[0].data, dias[6].data]
        );

        const minutosReservadosPorData = new Map(
            horariosArquivados.rows.map(item => [
                String(item.data_estudo).slice(0, 10),
                Number(item.minutos_reservados)
            ])
        );
        dias.forEach(dia => {
            dia.minutos_ocupados = minutosReservadosPorData.get(dia.data) || 0;
        });

        // Calcula a prioridade de cada atividade e ordena da maior para a menor.
        const atividadesOrdenadas = atividades.rows
            .map(atividade => ({
                ...atividade,
                ...calcularPrioridade(atividade)
            }))
            .sort((a, b) => b.pontuacao - a.pontuacao);

        // Guarda as atividades que conseguiram entrar no cronograma.
        const cronogramaGerado = [];

        // Guarda as atividades que não couberam no período.
        const atividadesNaoAlocadas = [];

        // Distribui cada atividade nos dias disponíveis.
        for (const atividade of atividadesOrdenadas) {

            const tempoNecessario = Number(atividade.tempo_estimado);

            let atividadeAlocada = false;

            // Procura o primeiro dia em que a atividade consiga caber.
            for (const dia of dias) {

                const minutosRestantes =
                    dia.minutos_disponiveis - dia.minutos_ocupados;

                if (minutosRestantes >= tempoNecessario) {

                    // Reserva o tempo necessário naquele dia.
                    dia.minutos_ocupados += tempoNecessario;

                    // Converte o prazo para o formato ano-mês-dia.
                    const prazo = atividade.prazo
                        ? new Date(atividade.prazo).toISOString().slice(0, 10)
                        : null;

                    // Obtém a data atual no formato ano-mês-dia.
                    const hoje = new Date();
                    const hojeFormatado =
                        `${hoje.getFullYear()}-${String(hoje.getMonth() + 1).padStart(2, '0')}-${String(hoje.getDate()).padStart(2, '0')}`;

                    // Adiciona a atividade ao cronograma.
                    cronogramaGerado.push({
                        atividade_id: atividade.id,
                        titulo: atividade.titulo,
                        data_estudo: dia.data,
                        dia_semana: dia.dia_semana,
                        duracao_minutos: tempoNecessario,
                        pontuacao_prioridade: atividade.pontuacao,

                        // Indica se o prazo já venceu na data atual.
                        atrasada: prazo ? prazo < hojeFormatado : false,

                        // Indica se o estudo foi agendado para depois do prazo.
                        agendada_apos_prazo: prazo ? prazo < dia.data : false
                    });

                    atividadeAlocada = true;
                    break;
                }
            }

            // Se não encontrou espaço, sinaliza para reorganização.
            if (!atividadeAlocada) {
                atividadesNaoAlocadas.push({
                    atividade_id: atividade.id,
                    titulo: atividade.titulo,
                    tempo_estimado: tempoNecessario,
                    motivo: 'Não há tempo disponível suficiente nos próximos sete dias.'
                });
            }
        }

        // Calcula quantos minutos de estudo ficaram sem espaço.
        const minutosNaoAlocados = atividadesNaoAlocadas.reduce(
            (total, atividade) => total + atividade.tempo_estimado,
            0
        );

        // Converte o total de minutos em horas.
        const horasNaoAlocadas = Number(
            (minutosNaoAlocados / 60).toFixed(2)
        );

        // Abre uma conexão exclusiva para salvar o cronograma.
        const conexao = await pool.connect();

        try {
            // Inicia a transação no banco de dados.
            await conexao.query('BEGIN');

            // Remove os horários futuros ainda não concluídos
            // deste período, pertencentes à usuária.
            await conexao.query(
                `DELETE FROM cronograma c
                 USING atividades a, materias m
                 WHERE c.atividade_id = a.id
                 AND a.materia_id = m.id
                 AND m.usuario_id = $1
                 AND a.arquivada_em IS NULL
                 AND c.data_estudo BETWEEN $2 AND $3
                 AND c.concluida = false`,
                [usuarioId, dias[0].data, dias[6].data]
            );

            // Salva cada atividade que foi distribuída.
            for (const item of cronogramaGerado) {
                await conexao.query(
                    `INSERT INTO cronograma
                    (atividade_id, data_estudo, duracao_minutos, concluida)
                    VALUES ($1, $2, $3, false)`,
                    [
                        item.atividade_id,
                        item.data_estudo,
                        item.duracao_minutos
                    ]
                );
            }

            // Confirma as alterações no banco.
            await conexao.query('COMMIT');

        } catch (erroBanco) {
            // Desfaz as alterações caso ocorra algum erro.
            await conexao.query('ROLLBACK');
            throw erroBanco;

        } finally {
            // Libera a conexão.
            conexao.release();
        }

        // Retorna o resultado do cálculo e da gravação.
        return res.status(200).send({
            mensagem: 'Cronograma calculado e salvo com sucesso!',

            periodo: {
                inicio: dias[0].data,
                fim: dias[6].data
            },

            sobrecarga: {
                existe: atividadesNaoAlocadas.length > 0,
                total_atividades: atividadesNaoAlocadas.length,
                minutos_necessarios: minutosNaoAlocados,
                horas_necessarias: Number((minutosNaoAlocados / 60).toFixed(2))
            },

            cronograma: cronogramaGerado,
            dias: dias,
            atividades_nao_alocadas: atividadesNaoAlocadas
        });


    } catch (erro) {
        console.error('Erro ao preparar cronograma:', erro);

        return res.status(500).send({
            mensagem: 'Erro ao preparar o cronograma.'
        });
    }
});

// ==========================================
// ROTAS DE USUÁRIAS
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
            `SELECT atividades.id, atividades.conteudo, materias.nome
             FROM atividades
             INNER JOIN materias
                ON atividades.materia_id = materias.id
             WHERE atividades.id = $1
             AND atividades.arquivada_em IS NULL
             AND materias.usuario_id = $2`,
            [atividadeId, usuarioId]
        );

        if (atividade.rows.length === 0) {
            return res.status(404).json({
                mensagem: 'Atividade não encontrada.'
            });
        }

        if (!atividade.rows[0].conteudo) {
            return res.status(400).json({
                mensagem: 'Cadastre o conteúdo da atividade antes de gerar exercícios.'
            });
        }

        // Solicita cinco questões ao Gemini.
        const questoes = await gerarQuestoes(
            atividade.rows[0].nome,
            atividade.rows[0].conteudo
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

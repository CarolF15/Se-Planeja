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

// Cadastra uma matéria.
app.post('/materias', autenticarToken, async (req, res) => {
    try {
        const { nome } = req.body;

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

        const resultado = await pool.query(
            `INSERT INTO materias (nome, usuario_id)
             VALUES ($1, $2)
             RETURNING id, nome`,
            [nome.trim(), req.usuario.id]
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


// Lista as matérias da usuária.
app.get('/materias', autenticarToken, async (req, res) => {
    try {
        const resultado = await pool.query(
            `SELECT id, nome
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


// Atualiza uma matéria.
app.put('/materias/:id', autenticarToken, async (req, res) => {
    try {
        const id = Number(req.params.id);
        const { nome } = req.body;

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

        const resultado = await pool.query(
            `UPDATE materias
             SET nome = $1
             WHERE id = $2 AND usuario_id = $3
             RETURNING id, nome`,
            [nome.trim(), id, req.usuario.id]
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


// Lista atividades e calcula suas prioridades.
app.get('/atividades', autenticarToken, async (req, res) => {
    try {
        const resultado = await pool.query(
            `SELECT atividades.*
             FROM atividades
             INNER JOIN materias
                ON atividades.materia_id = materias.id
             WHERE materias.usuario_id = $1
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

        const resultado = await pool.query(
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
             RETURNING *`,
            [
                titulo.trim(),
                materia_id,
                conteudo || null,
                prazo || null,
                dificuldade,
                tempo_estimado,
                status,
                id,
                req.usuario.id
            ]
        );

        if (resultado.rows.length === 0) {
            return res.status(404).send({
                mensagem: 'Atividade não encontrada.'
            });
        }

        res.status(200).send({
            mensagem: 'Atividade atualizada com sucesso!',
            atividade: resultado.rows[0]
        });

    } catch (erro) {
        console.error('Erro ao atualizar atividade:', erro);

        res.status(500).send({
            mensagem: 'Erro ao atualizar atividade.'
        });
    }
});


// Exclui uma atividade.
app.delete('/atividades/:id', autenticarToken, async (req, res) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).send({
                mensagem: 'ID da atividade inválido.'
            });
        }

        const resultado = await pool.query(
            `DELETE FROM atividades
             WHERE id = $1
             AND materia_id IN (
                 SELECT id
                 FROM materias
                 WHERE usuario_id = $2
             )
             RETURNING *`,
            [id, req.usuario.id]
        );

        if (resultado.rows.length === 0) {
            return res.status(404).send({
                mensagem: 'Atividade não encontrada.'
            });
        }

        res.status(200).send({
            mensagem: 'Atividade excluída com sucesso!',
            atividade: resultado.rows[0]
        });

    } catch (erro) {
        console.error('Erro ao excluir atividade:', erro);

        res.status(500).send({
            mensagem: 'Erro ao excluir atividade.'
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
                m.nome AS materia,
                c.data_estudo,
                c.duracao_minutos,
                c.concluida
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
    try {
        // Recupera o ID da usuária autenticada.
        const usuarioId = req.usuario.id;

        // Recupera o ID do registro do cronograma pela URL.
        const cronogramaId = req.params.id;

        // Atualiza somente se o cronograma pertencer à usuária.
        const resultado = await pool.query(
            `UPDATE cronograma c
             SET concluida = true
             FROM atividades a
             INNER JOIN materias m ON a.materia_id = m.id
             WHERE c.atividade_id = a.id
               AND m.usuario_id = $1
               AND c.id = $2
             RETURNING
                c.id,
                c.atividade_id,
                c.data_estudo,
                c.duracao_minutos,
                c.concluida`,
            [usuarioId, cronogramaId]
        );

        // Verifica se o registro foi encontrado.
        if (resultado.rows.length === 0) {
            return res.status(404).send({
                mensagem: 'Estudo não encontrado no seu cronograma.'
            });
        }

        return res.status(200).send({
            mensagem: 'Estudo marcado como concluído!',
            estudo: resultado.rows[0]
        });

    } catch (erro) {
        console.error('Erro ao concluir estudo:', erro);

        return res.status(500).send({
            mensagem: 'Erro ao marcar estudo como concluído.'
        });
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

        // Cria os próximos sete dias, começando amanhã.
        const dias = [];

        for (let i = 1; i <= 7; i++) {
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
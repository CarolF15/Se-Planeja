// Função responsável por calcular a pontuação de prioridade de uma atividade.
function calcularPrioridade(atividade) {

    // Obtém a data atual.
    const hoje = new Date();

    // Inicializa a pontuação do prazo.
    let pontosPrazo = 0;

    // Verifica se a atividade possui um prazo cadastrado.
    if (atividade.prazo) {

        // Converte o prazo da atividade em uma data.
        const prazo = new Date(atividade.prazo);

        // Calcula a diferença entre o prazo e a data atual.
        const diferenca = prazo - hoje;

        // Converte a diferença de milissegundos em dias.
        const diasRestantes = Math.ceil(
            diferenca / (1000 * 60 * 60 * 24)
        );

        // Define a pontuação de acordo com a proximidade do prazo.
        if (diasRestantes <= 1) {
            pontosPrazo = 50;
        } else if (diasRestantes <= 3) {
            pontosPrazo = 30;
        } else if (diasRestantes <= 7) {
            pontosPrazo = 20;
        } else {
            pontosPrazo = 10;
        }
    }

    // Importa a função que calcula a prioridade das atividades.
    const calcularPrioridade = require('./priorizacao');

    // Inicializa a pontuação da dificuldade.
    let pontosDificuldade = 0;

    // Define a pontuação conforme a dificuldade da atividade.
    if (atividade.dificuldade === 'alta') {
        pontosDificuldade = 30;
    } else if (atividade.dificuldade === 'media') {
        pontosDificuldade = 20;
    } else if (atividade.dificuldade === 'baixa') {
        pontosDificuldade = 10;
    }

    // Inicializa a pontuação do tempo estimado.
    let pontosTempo = 0;

    // Define a pontuação conforme o tempo necessário para concluir a atividade.
    if (atividade.tempo_estimado > 120) {
        pontosTempo = 20;
    } else if (atividade.tempo_estimado > 60) {
        pontosTempo = 15;
    } else if (atividade.tempo_estimado > 30) {
        pontosTempo = 10;
    } else {
        pontosTempo = 5;
    }

    // Soma os pontos dos três critérios.
    const pontuacao = pontosPrazo + pontosDificuldade + pontosTempo;

    // Define a classificação da prioridade.
    let prioridade;

    if (pontuacao >= 70) {
        prioridade = 'alta';
    } else if (pontuacao >= 40) {
        prioridade = 'media';
    } else {
        prioridade = 'baixa';
    }

    // Retorna a pontuação e a classificação.
    return {
        pontuacao,
        prioridade
    };
}

// Exporta a função para que o servidor possa utilizá-la.
module.exports = calcularPrioridade;
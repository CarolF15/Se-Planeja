
// Carrega as variáveis do arquivo .env.
require('dotenv').config();

// Importa a função que gera as questões.
const gerarQuestoes = require('./questoes');

// Executa o teste.
async function executarTeste() {
    try {
        console.log('Solicitando questões ao Gemini...\n');

        // Solicita questões sobre JavaScript.
        const questoes = await gerarQuestoes(
            'Programação',
            'Variáveis, constantes e tipos de dados em JavaScript'
        );

        console.log('Questões geradas com sucesso!\n');

        // Exibe cada questão e suas alternativas.
        questoes.forEach((questao, indice) => {
            console.log(`QUESTÃO ${indice + 1}`);
            console.log(questao.enunciado);

            console.log('\nAlternativas:');

            for (const [letra, alternativa] of Object.entries(questao.alternativas)) {
                console.log(`${letra}) ${alternativa}`);
            }

            console.log('\nResposta correta:', questao.resposta_correta);
            console.log('Explicação:', questao.explicacao);
            console.log('\n-----------------------------------\n');
        });

    } catch (erro) {
        console.error('Não foi possível gerar as questões:');
        console.error(erro.message);
    }
}

executarTeste();

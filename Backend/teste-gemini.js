
require('dotenv').config();

console.log('1. Arquivo de teste iniciado.');

const testarGemini = require('./gemini');

console.log('2. Tipo da função importada:', typeof testarGemini);

async function executarTeste() {
    try {
        console.log('3. Iniciando chamada ao Gemini...');

        const resposta = await testarGemini();

        console.log('4. Resposta recebida!');
        console.log(resposta);

    } catch (erro) {
        console.error('5. Erro durante o teste:');
        console.error(erro);
    }
}

executarTeste();

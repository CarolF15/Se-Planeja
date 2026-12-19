
// ==========================================
// CONFIGURAÇÃO DO GEMINI
// ==========================================

// Carrega as variáveis de ambiente do arquivo .env.
require('dotenv').config();

// Importa a biblioteca oficial do Google.
const { GoogleGenAI } = require('@google/genai');

// Verifica se a chave da API foi configurada.
if (!process.env.GEMINI_API_KEY) {
    throw new Error('A chave GEMINI_API_KEY não foi encontrada no arquivo .env.');
}

// Inicializa a conexão com o Gemini.
const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY
});


// ==========================================
// FUNÇÃO PARA TESTAR A INTELIGÊNCIA ARTIFICIAL
// ==========================================

async function testarGemini() {
    try {
        // Envia uma mensagem para o Gemini.
        const resposta = await ai.models.generateContent({
            model: 'gemini-3.8-flash',
            contents: 'Olá! Apresente-se como assistente de estudos do Se Planeja.'
        });

        // Retorna o texto gerado pela inteligência artificial.
        return resposta.text;

    } catch (erro) {
        console.error('Erro ao consultar o Gemini:', erro.message);
        throw erro;
    }
}


// ==========================================
// EXPORTAÇÃO DA FUNÇÃO
// ==========================================

// Permite que outros arquivos utilizem a função.
module.exports = testarGemini;

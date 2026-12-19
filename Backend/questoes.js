
 // ==========================================
 // CONFIGURAÇÃO E IMPORTAÇÕES
 // ==========================================

require('dotenv').config();

const { GoogleGenAI } = require('@google/genai');

// Inicializa o Gemini usando a chave do arquivo .env.
const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY
});


// ==========================================
// FUNÇÃO PARA GERAR QUESTÕES
// ==========================================

async function gerarQuestoes(materia, conteudo) {

    // Verifica se os dados necessários foram informados.
    if (!materia || !conteudo) {
        throw new Error('Informe a matéria e o conteúdo para gerar as questões.');
    }

    // Monta as instruções que serão enviadas ao Gemini.
    const prompt = `
        Você é um assistente de estudos do sistema Se Planeja.

        Crie exatamente 5 questões de múltipla escolha para uma estudante.

        Matéria: ${materia}
        Conteúdo: ${conteudo}

        Regras:
        1. Cada questão deve ter quatro alternativas: A, B, C e D.
        2. Deve existir apenas uma resposta correta por questão.
        3. As questões devem avaliar a compreensão do conteúdo.
        4. A dificuldade deve ser adequada ao conteúdo informado.
        5. Inclua uma explicação clara para cada resposta correta.

        Retorne somente um JSON válido, neste formato:

        {
            "questoes": [
                {
                    "enunciado": "Texto da questão",
                    "alternativas": {
                        "A": "Alternativa A",
                        "B": "Alternativa B",
                        "C": "Alternativa C",
                        "D": "Alternativa D"
                    },
                    "resposta_correta": "A",
                    "explicacao": "Explicação da resposta"
                }
            ]
        }
    `;

    try {

        // Envia a solicitação ao Gemini.
        const resposta = await ai.models.generateContent({
            model: 'gemini-3.8-flash',
            contents: prompt,
            config: {
                responseMimeType: 'application/json'
            }
        });

        // Converte o texto JSON retornado em objeto JavaScript.
        const resultado = JSON.parse(resposta.text);

        // Confere se o Gemini retornou uma lista de questões.
        if (!Array.isArray(resultado.questoes) || resultado.questoes.length !== 5) {
            throw new Error('O Gemini não retornou exatamente 5 questões.');
        }

        return resultado.questoes;

    } catch (erro) {

        console.error('Erro ao gerar questões:', erro.message);

        throw erro;
    }
}


// ==========================================
// EXPORTAÇÃO
// ==========================================

module.exports = gerarQuestoes;

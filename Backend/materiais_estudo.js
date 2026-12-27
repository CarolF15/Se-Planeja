const URL_GROQ = 'https://api.groq.com/openai/v1/chat/completions';
const MODELO_GROQ = 'openai/gpt-oss-20b';

async function gerarMaterialEstudo({
    titulo,
    conteudo,
    nomeMateria,
    objetivoMateria,
    nivelMateria
}) {
    if (
        typeof titulo !== 'string' || !titulo.trim() ||
        typeof conteudo !== 'string' || !conteudo.trim() ||
        typeof nomeMateria !== 'string' || !nomeMateria.trim()
    ) {
        throw new Error('A atividade precisa ter título, matéria e conteúdo.');
    }

    const chave = process.env.GROQ_API_KEY;
    if (!chave) throw new Error('A chave GROQ_API_KEY não está configurada.');

    const prompt = `
Responda exclusivamente com JSON válido, sem markdown.
Você é uma professora e designer instrucional do Se Planeja.
Crie uma aula didática completa em português, clara, correta e adequada ao nível informado.
A matéria pode ser de qualquer área. Ensine somente os assuntos descritos no conteúdo da atividade.
A explicação NÃO pode ser uma frase genérica, instrução, resumo curto ou texto de preenchimento.
Escreva uma aula real, com pelo menos 5 parágrafos substanciais, explicando conceitos, contexto,
funcionamento, etapas ou fundamentos do assunto. Use subtítulos e listas quando ajudarem.
Defina termos importantes, conecte os conceitos e explique por que cada ponto importa.
Adapte a profundidade ao nível da estudante e ao tempo estimado, sem repetir o roteiro como se fosse aula.
Não invente fatos, referências bibliográficas, instituições ou URLs. Quando não souber uma URL oficial com segurança,
deixe "url" como string vazia e informe um termo de busca útil em "como_encontrar".
As referências devem priorizar documentação oficial, universidades, instituições reconhecidas e materiais educacionais confiáveis.
O material deve permitir que a estudante aprenda sem depender de outra explicação.

Matéria: ${nomeMateria}
Objetivo da matéria: ${objetivoMateria || 'Não informado'}
Nível: ${nivelMateria || 'Não informado'}
Atividade: ${titulo}
Conteúdo/roteiro a estudar:
${conteudo}

Retorne somente JSON com esta estrutura:
{
  "explicacao": "Escreva aqui a aula completa, com explicações desenvolvidas e exemplos contextualizados; nunca repita esta instrução.",
  "objetivos": ["objetivo de aprendizagem"],
  "exemplos": [{"titulo":"Exemplo","descricao":"Explicação do exemplo"}],
  "resumo": "Síntese dos pontos essenciais.",
  "referencias": [{"titulo":"Nome do material ou instituição","instituicao":"Instituição","url":"URL oficial ou vazio","como_encontrar":"Termo de busca quando não houver URL segura","motivo":"Por que esta fonte ajuda"}]
}
Inclua de 3 a 6 objetivos, 2 a 4 exemplos e 2 a 5 referências.
`;

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 60000);
    try {
        const resposta = await fetch(URL_GROQ, {
            method: 'POST',
            headers: {
                Authorization: `Bearer ${chave}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                model: MODELO_GROQ,
                messages: [
                    { role: 'user', content: prompt }
                ],
                response_format: { type: 'json_object' },
                reasoning_effort: 'low',
                reasoning_format: 'hidden',
                temperature: 0.4
            }),
            signal: controller.signal
        });

        if (!resposta.ok) {
            const corpoErro = await resposta.text();
            let detalhe = corpoErro;
            try {
                const erroJson = JSON.parse(corpoErro);
                detalhe = erroJson?.error?.message || erroJson?.message || corpoErro;
            } catch {
                // Mantém o texto original quando a API não retorna JSON.
            }
            const erro = new Error(`A API Groq respondeu com HTTP ${resposta.status}: ${detalhe || 'sem detalhes'}`);
            erro.status = resposta.status;
            throw erro;
        }

        const dados = await resposta.json();
        const texto = dados?.choices?.[0]?.message?.content;
        if (typeof texto !== 'string' || !texto.trim()) {
            throw new Error('A Groq retornou um material vazio.');
        }

        let material;
        try {
            material = JSON.parse(texto);
        } catch {
            throw new Error('A Groq retornou um material em formato inválido.');
        }

        const textoValido = (valor, max = 30000) =>
            typeof valor === 'string' && valor.trim().length > 0 && valor.length <= max;
        if (
            !material || typeof material !== 'object' || Array.isArray(material) ||
            !textoValido(material.explicacao) ||
            material.explicacao.trim().length < 500 ||
            /aula organizada em texto|escreva aqui a aula completa|subtítulos quando útil/i.test(material.explicacao) ||
            !textoValido(material.resumo, 10000) ||
            !Array.isArray(material.objetivos) || material.objetivos.length < 1 ||
            !Array.isArray(material.exemplos) || material.exemplos.length < 1 ||
            !Array.isArray(material.referencias)
        ) {
            throw new Error('A Groq não retornou todos os campos obrigatórios do material.');
        }

        const objetivos = material.objetivos
            .filter(item => typeof item === 'string' && item.trim())
            .slice(0, 10);
        const exemplos = material.exemplos
            .filter(item => item && typeof item.titulo === 'string' &&
                typeof item.descricao === 'string' && item.titulo.trim() && item.descricao.trim())
            .slice(0, 6)
            .map(item => ({ titulo: item.titulo.trim(), descricao: item.descricao.trim() }));
        const referencias = material.referencias
            .filter(item => item && typeof item.titulo === 'string' && item.titulo.trim())
            .slice(0, 8)
            .map(item => {
                const url = typeof item.url === 'string' &&
                    /^https:\/\/[a-z0-9.-]+\.[a-z]{2,}(\/[^\s]*)?$/i.test(item.url.trim())
                    ? item.url.trim()
                    : '';
                return {
                    titulo: item.titulo.trim(),
                    instituicao: typeof item.instituicao === 'string' ? item.instituicao.trim() : '',
                    url,
                    como_encontrar: typeof item.como_encontrar === 'string' ? item.como_encontrar.trim() : '',
                    motivo: typeof item.motivo === 'string' ? item.motivo.trim() : ''
                };
            });

        if (!objetivos.length || !exemplos.length || !referencias.length) {
            throw new Error('O material gerado está incompleto. Tente novamente.');
        }

        return {
            explicacao: material.explicacao.trim(),
            objetivos,
            exemplos,
            resumo: material.resumo.trim(),
            referencias
        };
    } finally {
        clearTimeout(timeout);
    }
}

module.exports = { gerarMaterialEstudo };

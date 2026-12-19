// Importa a biblioteca responsável por verificar tokens JWT.
const jwt = require('jsonwebtoken');

// Cria o middleware de autenticação.
function autenticarToken(req, res, next) {

    // Obtém o token enviado no cabeçalho da requisição.
    const authHeader = req.headers['authorization'];

    // Verifica se o cabeçalho foi enviado.
    if (!authHeader) {
        return res.status(401).send({
            mensagem: 'Acesso não autorizado. Token não informado.'
        });
    }

    // Separa a palavra Bearer do token.
    const token = authHeader.split(' ')[1];

    // Verifica se o token existe.
    if (!token) {
        return res.status(401).send({
            mensagem: 'Acesso não autorizado. Token não informado.'
        });
    }

    // Verifica se o token é válido.
    jwt.verify(token, process.env.JWT_SECRET, (erro, usuario) => {

        // Se houver erro, interrompe o acesso.
        if (erro) {
            return res.status(403).send({
                mensagem: 'Token inválido ou expirado.'
            });
        }

        // Guarda os dados da usuária na requisição.
        req.usuario = usuario;

        // Permite que a requisição continue para a rota.
        next();
    });
}

// Exporta o middleware para ser utilizado no servidor.
module.exports = autenticarToken;
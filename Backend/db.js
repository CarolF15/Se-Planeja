// Carrega as variáveis do arquivo .env localizado nesta pasta.
const path = require('path');
require('dotenv').config({
    path: path.join(__dirname, '.env'),
    override: true
});

// Importa o módulo pg.
const { Pool } = require('pg');

// Garante que a senha do PostgreSQL esteja disponível como texto.
const senhaBanco = process.env.DB_PASSWORD;

if (typeof senhaBanco !== 'string' || senhaBanco.length === 0) {
    throw new Error(
        'DB_PASSWORD não foi carregada. Verifique a variável no arquivo Backend/.env.'
    );
}

// Conjunto de conexões com o PostgreSQL.
const pool = new Pool({
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    database: process.env.DB_NAME,
    user: process.env.DB_USER,
    password: String(senhaBanco)
});

// Exporta a conexão.
module.exports = pool;

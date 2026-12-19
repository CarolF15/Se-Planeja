// Carrega as configurações do arquivo .env
require('dotenv').config();

// Importa o módulo pg
const { Pool } = require('pg');

// Conjunto de conexões com o PostgreSQL
const pool = new Pool({
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    database: process.env.DB_NAME,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD
});

// Exporta a conexão para ser utilizada em outros arquivos
module.exports = pool;
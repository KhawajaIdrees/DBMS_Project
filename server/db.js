require('dotenv').config();
const sql = require('mssql');

// All connection settings come from server/.env (never hardcode passwords).
const config = {
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    server: process.env.DB_SERVER || 'localhost',
    port: Number(process.env.DB_PORT) || 1433,
    database: process.env.DB_NAME || 'OrderBookDB',
    options: {
        encrypt: false,
        trustServerCertificate: true
    }
};

// If the connection fails, this promise rejects and server.js stops with a clear message.
const poolPromise = new sql.ConnectionPool(config)
    .connect()
    .then(pool => {
        console.log('Connected to SQL Server successfully.');
        return pool;
    });

module.exports = { sql, poolPromise };

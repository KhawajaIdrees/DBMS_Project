const sql = require('mssql');

const config = {
    user: 'orderbook_app',
    password: 'Orderbook2026',
    server: 'localhost', 
    port: 1433,
    database: 'OrderBookDB',
    options: {
        encrypt: false, 
        trustServerCertificate: true
    }
};

const poolPromise = new sql.ConnectionPool(config)
    .connect()
    .then(pool => {
        console.log('✅ Connected to SQL Server successfully!');
        return pool;
    })
    .catch(err => console.error('❌ Database Connection Failed: ', err));

module.exports = { sql, poolPromise };
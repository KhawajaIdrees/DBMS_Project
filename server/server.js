const express = require('express');
const cors = require('cors');
const { poolPromise, sql } = require('./db');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Test route
app.get('/api', (req, res) => {
    res.send('OrderBook API is running! 🚀');
});

// Test database connection
app.get('/api/test-db', async (req, res) => {
    try {
        const pool = await poolPromise;
        const result = await pool.request().query('SELECT COUNT(*) AS TotalCustomers FROM Customer');
        res.json({ message: 'Database connected!', data: result.recordset[0] });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Start the server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
});
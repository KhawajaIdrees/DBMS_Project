const express = require('express');
const router = express.Router();
const { poolPromise, sql } = require('../db');

// Report 1: Equi Join (Orders with customer names)
router.get('/equi-join', async (req, res) => {
    try {
        const pool = await poolPromise;
        const result = await pool.request().query(`
            SELECT o.order_id, c.name AS customer_name, o.order_date, o.status
            FROM Orders o
            JOIN Customer c ON o.customer_id = c.customer_id
        `);
        res.json({ sql: "SELECT o.order_id, c.name FROM Orders o JOIN Customer c ON o.customer_id = c.customer_id", rows: result.recordset });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Report 8: GROUP BY with HAVING (Unpaid balance > 5000)
router.get('/high-balance', async (req, res) => {
    try {
        const pool = await poolPromise;
        const result = await pool.request().query(`
            SELECT c.name AS customer_name,
                   SUM(ol.quantity * ol.unit_price) - ISNULL(SUM(p.amount), 0) AS balance_due
            FROM Customer c
            JOIN Orders o ON c.customer_id = o.customer_id
            JOIN OrderLine ol ON o.order_id = ol.order_id
            LEFT JOIN Payment p ON o.order_id = p.order_id
            GROUP BY c.customer_id, c.name
            HAVING (SUM(ol.quantity * ol.unit_price) - ISNULL(SUM(p.amount), 0)) > 1000
        `);
        res.json({ sql: "SELECT c.name, SUM(...) - SUM(...) AS balance_due FROM... GROUP BY... HAVING... > 1000", rows: result.recordset });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
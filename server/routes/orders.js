const express = require('express');
const router = express.Router();
const { poolPromise, sql } = require('../db');

// GET all orders
router.get('/', async (req, res) => {
    try {
        const pool = await poolPromise;
        const result = await pool.request().query(`
            SELECT o.order_id, o.order_date, o.status, c.name AS customer_name, s.name AS staff_name
            FROM Orders o
            JOIN Customer c ON o.customer_id = c.customer_id
            LEFT JOIN Staff s ON o.staff_id = s.staff_id
        `);
        res.json(result.recordset);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// POST a new order (Header only)
router.post('/', async (req, res) => {
    const { customer_id, staff_id, promised_date, status } = req.body;
    try {
        const pool = await poolPromise;
        const result = await pool.request()
            .input('customer_id', sql.Int, customer_id)
            .input('staff_id', sql.Int, staff_id)
            .input('promised_date', sql.Date, promised_date)
            .input('status', sql.VarChar, status || 'Placed')
            .query(`
                INSERT INTO Orders (customer_id, staff_id, promised_date, status) 
                OUTPUT INSERTED.order_id
                VALUES (@customer_id, @staff_id, @promised_date, @status)
            `);
        res.status(201).json({ message: 'Order created!', order_id: result.recordset[0].order_id });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
const express = require('express');
const router = express.Router();
const { poolPromise, sql } = require('../db');

// POST a new payment
router.post('/', async (req, res) => {
    const { order_id, amount, method } = req.body;
    try {
        const pool = await poolPromise;
        // Auto-generate payment_no based on the order_id
        const nextPaymentNoResult = await pool.request()
            .input('order_id', sql.Int, order_id)
            .query('SELECT ISNULL(MAX(payment_no), 0) + 1 AS next_no FROM Payment WHERE order_id = @order_id');
        
        const payment_no = nextPaymentNoResult.recordset[0].next_no;

        await pool.request()
            .input('order_id', sql.Int, order_id)
            .input('payment_no', sql.Int, payment_no)
            .input('amount', sql.Decimal(10,2), amount)
            .input('method', sql.VarChar, method)
            .query(`
                INSERT INTO Payment (order_id, payment_no, amount, method) 
                VALUES (@order_id, @payment_no, @amount, @method)
            `);
        res.status(201).json({ message: 'Payment recorded successfully!' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
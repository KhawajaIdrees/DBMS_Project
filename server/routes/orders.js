const express = require('express');
const router = express.Router();
const { poolPromise, sql } = require('../db');

// 1. GET all orders (for the table)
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

// 2. GET dropdown data (MUST be before /:id)
router.get('/dropdowns', async (req, res) => {
    try {
        const pool = await poolPromise;
        const customers = await pool.request().query('SELECT customer_id, name FROM Customer');
        const staff = await pool.request().query('SELECT staff_id, name FROM Staff');
        res.json({ customers: customers.recordset, staff: staff.recordset });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 3. POST a new order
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

// 4. GET single order details
router.get('/:id', async (req, res) => {
    try {
        const pool = await poolPromise;
        const orderId = req.params.id;

        const orderHeader = await pool.request()
            .input('id', sql.Int, orderId)
            .query('SELECT o.*, c.name AS customer_name FROM Orders o JOIN Customer c ON o.customer_id = c.customer_id WHERE order_id = @id');

        const orderLines = await pool.request()
            .input('id', sql.Int, orderId)
            .query(`
                SELECT ol.*, p.name AS product_name 
                FROM OrderLine ol 
                JOIN Product p ON ol.product_id = p.product_id 
                WHERE ol.order_id = @id
            `);

        res.json({ header: orderHeader.recordset[0], lines: orderLines.recordset });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 5. POST a new order line
router.post('/:id/lines', async (req, res) => {
    const orderId = req.params.id;
    const { product_id, quantity, unit_price } = req.body;
    const numericQuantity = Number(quantity);
    const numericUnitPrice = Number(unit_price);
    if (!Number.isInteger(numericQuantity) || numericQuantity <= 0) {
        return res.status(400).json({ error: 'Quantity must be a positive whole number.' });
    }
    if (!Number.isInteger(numericUnitPrice) || numericUnitPrice <= 0) {
        return res.status(400).json({ error: 'Unit price must be a positive whole number.' });
    }
    try {
        const pool = await poolPromise;
        await pool.request()
            .input('order_id', sql.Int, orderId)
            .input('product_id', sql.Int, product_id)
            .input('quantity', sql.Int, numericQuantity)
            .input('unit_price', sql.Int, numericUnitPrice)
            .query(`
                INSERT INTO OrderLine (order_id, product_id, quantity, unit_price) 
                VALUES (@order_id, @product_id, @quantity, @unit_price)
            `);
        res.status(201).json({ message: 'Item added to order!' });
    } catch (err) {
        if (err.number === 50001 || err.message.includes('Not enough stock')) {
            return res.status(409).json({ error: 'Not enough stock available for this product!' });
        }
        if (err.number === 2627) {
            return res.status(409).json({ error: 'This product is already in the order. Please update the existing line.' });
        }
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
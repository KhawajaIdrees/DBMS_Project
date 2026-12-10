const express = require('express');
const router = express.Router();
const { poolPromise, sql } = require('../db');

// GET all products
router.get('/', async (req, res) => {
    try {
        const pool = await poolPromise;
        const result = await pool.request().query(`
            SELECT p.product_id, p.name, p.price, p.description, c.name AS category_name
            FROM Product p
            JOIN Category c ON p.category_id = c.category_id
        `);
        res.json(result.recordset);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// POST a new product
router.post('/', async (req, res) => {
    const { name, price, description, category_id } = req.body;
    try {
        const pool = await poolPromise;
        await pool.request()
            .input('name', sql.VarChar, name)
            .input('price', sql.Decimal(10,2), price)
            .input('description', sql.VarChar, description)
            .input('category_id', sql.Int, category_id)
            .query(`
                INSERT INTO Product (name, price, description, category_id) 
                VALUES (@name, @price, @description, @category_id)
            `);
        res.status(201).json({ message: 'Product added successfully!' });
    } catch (err) {
        if (err.number === 2627) {
            return res.status(409).json({ error: 'A product with this name already exists.' });
        }
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
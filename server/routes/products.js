const express = require('express');
const router = express.Router();
const { poolPromise, sql } = require('../db');

// GET all products
router.get('/', async (req, res) => {
    try {
        const pool = await poolPromise;
        const result = await pool.request().query(`
            SELECT p.product_id, p.name, p.price, p.description, p.category_id, c.name AS category_name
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
    const numericPrice = Number(price);
    if (!Number.isInteger(numericPrice) || numericPrice <= 0) {
        return res.status(400).json({ error: 'Price must be greater than zero.' });
    }
    try {
        const pool = await poolPromise;
        await pool.request()
            .input('name', sql.VarChar, name)
            .input('price', sql.Int, numericPrice)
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

// PUT an existing product
router.put('/:id', async (req, res) => {
    const { name, price, description, category_id } = req.body;
    const numericId = Number(req.params.id);
    const numericPrice = Number(price);
    const numericCategoryId = Number(category_id);
    if (!Number.isInteger(numericId) || numericId <= 0) {
        return res.status(400).json({ error: 'Invalid product ID.' });
    }
    if (typeof name !== 'string' || name.trim().length === 0) {
        return res.status(400).json({ error: 'Product name is required.' });
    }
    if (!Number.isInteger(numericPrice) || numericPrice <= 0) {
        return res.status(400).json({ error: 'Price must be greater than zero.' });
    }
    if (!Number.isInteger(numericCategoryId) || numericCategoryId <= 0) {
        return res.status(400).json({ error: 'A valid category is required.' });
    }
    try {
        const pool = await poolPromise;
        const result = await pool.request()
            .input('id', sql.Int, numericId)
            .input('name', sql.VarChar, name.trim())
            .input('price', sql.Int, numericPrice)
            .input('description', sql.VarChar, description ? description.trim() : '')
            .input('category_id', sql.Int, numericCategoryId)
            .query(`
                UPDATE Product
                SET name = @name, price = @price, description = @description, category_id = @category_id
                WHERE product_id = @id
            `);
        if (result.rowsAffected[0] === 0) {
            return res.status(404).json({ error: 'Product not found.' });
        }
        res.json({ message: 'Product updated successfully!' });
    } catch (err) {
        if (err.number === 2627) {
            return res.status(409).json({ error: 'A product with this name already exists.' });
        }
        res.status(500).json({ error: err.message });
    }
});

// DELETE a product
router.delete('/:id', async (req, res) => {
    try {
        const pool = await poolPromise;
        const result = await pool.request()
            .input('id', sql.Int, req.params.id)
            .query('DELETE FROM Product WHERE product_id = @id');
        if (result.rowsAffected[0] === 0) {
            return res.status(404).json({ error: 'Product not found.' });
        }
        res.json({ message: 'Product deleted successfully!' });
    } catch (err) {
        if (err.number === 547) {
            return res.status(409).json({ error: 'This product cannot be deleted because it is used by an order or supply record.' });
        }
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
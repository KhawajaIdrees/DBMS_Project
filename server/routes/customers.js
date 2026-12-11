const express = require('express');
const router = express.Router();
const { poolPromise, sql } = require('../db');

// GET all customers with their phone numbers
router.get('/', async (req, res) => {
    try {
        const pool = await poolPromise;
        const result = await pool.request().query(`
            SELECT c.customer_id, c.name, c.area, c.street, c.city, c.credit_limit, c.referred_by,
                   (SELECT STRING_AGG(phone, ', ') FROM CustomerPhone WHERE customer_id = c.customer_id) AS phones
            FROM Customer c
        `);
        res.json(result.recordset);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

router.put('/:id', async (req, res) => {
    const { name, area, street, city, credit_limit, phone } = req.body;
    const numericCreditLimit = Number(credit_limit || 0);
    if (!Number.isFinite(numericCreditLimit) || numericCreditLimit < 0) {
        return res.status(400).json({ error: 'Credit limit cannot be negative.' });
    }
    try {
        const pool = await poolPromise;
        const result = await pool.request()
            .input('id', sql.Int, req.params.id)
            .input('name', sql.VarChar, name)
            .input('area', sql.VarChar, area)
            .input('street', sql.VarChar, street)
            .input('city', sql.VarChar, city)
            .input('credit_limit', sql.Decimal(10,2), numericCreditLimit)
            .query(`
                UPDATE Customer
                SET name = @name, area = @area, street = @street, city = @city, credit_limit = @credit_limit
                WHERE customer_id = @id
            `);
        if (result.rowsAffected[0] === 0) {
            return res.status(404).json({ error: 'Customer not found.' });
        }
        if (phone) {
            await pool.request()
                .input('id', sql.Int, req.params.id)
                .input('phone', sql.VarChar, phone)
                .query(`
                    DELETE FROM CustomerPhone WHERE customer_id = @id;
                    INSERT INTO CustomerPhone (customer_id, phone) VALUES (@id, @phone);
                `);
        }
        res.json({ message: 'Customer updated successfully!' });
    } catch (err) {
        if (err.number === 2627) {
            return res.status(409).json({ error: 'This phone number is already in use.' });
        }
        res.status(500).json({ error: err.message });
    }
});

router.delete('/:id', async (req, res) => {
    try {
        const pool = await poolPromise;
        const result = await pool.request()
            .input('id', sql.Int, req.params.id)
            .query('DELETE FROM Customer WHERE customer_id = @id');
        if (result.rowsAffected[0] === 0) {
            return res.status(404).json({ error: 'Customer not found.' });
        }
        res.json({ message: 'Customer deleted successfully!' });
    } catch (err) {
        if (err.number === 547) {
            return res.status(409).json({ error: 'This customer cannot be deleted because related records exist.' });
        }
        res.status(500).json({ error: err.message });
    }
});

// POST a new customer
router.post('/', async (req, res) => {
    const { name, area, street, city, credit_limit, phone } = req.body;
    const numericCreditLimit = Number(credit_limit || 0);
    if (!Number.isFinite(numericCreditLimit) || numericCreditLimit < 0) {
        return res.status(400).json({ error: 'Credit limit cannot be negative.' });
    }
    try {
        const pool = await poolPromise;
        
        const result = await pool.request()
            .input('name', sql.VarChar, name)
            .input('area', sql.VarChar, area)
            .input('street', sql.VarChar, street)
            .input('city', sql.VarChar, city)
            .input('credit_limit', sql.Decimal(10,2), numericCreditLimit)
            .query(`
                INSERT INTO Customer (name, area, street, city, credit_limit) 
                OUTPUT INSERTED.customer_id
                VALUES (@name, @area, @street, @city, @credit_limit)
            `);
            
        const newCustomerId = result.recordset[0].customer_id;

        if (phone) {
            await pool.request()
                .input('customer_id', sql.Int, newCustomerId)
                .input('phone', sql.VarChar, phone)
                .query('INSERT INTO CustomerPhone (customer_id, phone) VALUES (@customer_id, @phone)');
        }

        res.status(201).json({ message: 'Customer added successfully!', customer_id: newCustomerId });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
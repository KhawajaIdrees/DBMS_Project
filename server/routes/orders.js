const express = require('express');
const router = express.Router();
const { poolPromise, sql } = require('../db');

// 1. GET all orders (for the table)
router.get('/', async (req, res) => {
    try {
        const pool = await poolPromise;
        const result = await pool.request().query(`
            SELECT o.order_id, o.order_date, o.promised_date, o.status, o.customer_id, o.staff_id,
                   c.name AS customer_name, s.name AS staff_name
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

// PUT an existing order
router.put('/:id', async (req, res) => {
    const { customer_id, staff_id, promised_date, status } = req.body;
    try {
        const pool = await poolPromise;
        const result = await pool.request()
            .input('id', sql.Int, req.params.id)
            .input('customer_id', sql.Int, customer_id)
            .input('staff_id', sql.Int, staff_id || null)
            .input('promised_date', sql.Date, promised_date)
            .input('status', sql.VarChar, status)
            .query(`
                UPDATE Orders
                SET customer_id = @customer_id, staff_id = @staff_id, promised_date = @promised_date, status = @status
                WHERE order_id = @id
            `);
        if (result.rowsAffected[0] === 0) {
            return res.status(404).json({ error: 'Order not found.' });
        }
        res.json({ message: 'Order updated successfully!' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// DELETE an order and restore stock for stock-managed products
router.delete('/:id', async (req, res) => {
    const transaction = new sql.Transaction(await poolPromise);
    try {
        await transaction.begin();
        const request = transaction.request().input('id', sql.Int, req.params.id);
        const exists = await request.query('SELECT order_id FROM Orders WHERE order_id = @id');
        if (exists.recordset.length === 0) {
            await transaction.rollback();
            return res.status(404).json({ error: 'Order not found.' });
        }
        await transaction.request()
            .input('id', sql.Int, req.params.id)
            .query(`
                UPDATE sp
                SET sp.quantity_in_stock = sp.quantity_in_stock + ol.quantity
                FROM StockProduct sp
                JOIN OrderLine ol ON sp.product_id = ol.product_id
                WHERE ol.order_id = @id;
                DELETE FROM Orders WHERE order_id = @id;
            `);
        await transaction.commit();
        res.json({ message: 'Order deleted successfully!' });
    } catch (err) {
        await transaction.rollback();
        res.status(500).json({ error: err.message });
    }
});

// PUT an order line
router.put('/:id/lines/:productId', async (req, res) => {
    const { quantity, unit_price } = req.body;
    const numericQuantity = Number(quantity);
    const numericUnitPrice = Number(unit_price);
    if (!Number.isInteger(numericQuantity) || numericQuantity <= 0) {
        return res.status(400).json({ error: 'Quantity must be a positive whole number.' });
    }
    if (!Number.isInteger(numericUnitPrice) || numericUnitPrice <= 0) {
        return res.status(400).json({ error: 'Unit price must be a positive whole number.' });
    }

    const transaction = new sql.Transaction(await poolPromise);
    try {
        await transaction.begin();
        const oldResult = await transaction.request()
            .input('order_id', sql.Int, req.params.id)
            .input('product_id', sql.Int, req.params.productId)
            .query('SELECT quantity FROM OrderLine WHERE order_id = @order_id AND product_id = @product_id');
        if (oldResult.recordset.length === 0) {
            await transaction.rollback();
            return res.status(404).json({ error: 'Order item not found.' });
        }
        const oldQuantity = oldResult.recordset[0].quantity;
        const stockResult = await transaction.request()
            .input('product_id', sql.Int, req.params.productId)
            .query('SELECT quantity_in_stock FROM StockProduct WHERE product_id = @product_id');

        if (stockResult.recordset.length > 0) {
            const restoredStock = stockResult.recordset[0].quantity_in_stock + oldQuantity;
            if (restoredStock < numericQuantity) {
                await transaction.rollback();
                return res.status(409).json({ error: 'Not enough stock available for this product!' });
            }
        }

        await transaction.request()
            .input('order_id', sql.Int, req.params.id)
            .input('product_id', sql.Int, req.params.productId)
            .input('quantity', sql.Int, numericQuantity)
            .input('unit_price', sql.Int, numericUnitPrice)
            .query(`
                UPDATE OrderLine
                SET quantity = @quantity, unit_price = @unit_price
                WHERE order_id = @order_id AND product_id = @product_id
            `);
        await transaction.request()
            .input('product_id', sql.Int, req.params.productId)
            .input('old_quantity', sql.Int, oldQuantity)
            .input('new_quantity', sql.Int, numericQuantity)
            .query(`
                UPDATE StockProduct
                SET quantity_in_stock = quantity_in_stock + @old_quantity - @new_quantity
                WHERE product_id = @product_id
            `);
        await transaction.commit();
        res.json({ message: 'Order item updated successfully!' });
    } catch (err) {
        await transaction.rollback();
        res.status(500).json({ error: err.message });
    }
});

// DELETE an order line and restore stock
router.delete('/:id/lines/:productId', async (req, res) => {
    const transaction = new sql.Transaction(await poolPromise);
    try {
        await transaction.begin();
        const oldResult = await transaction.request()
            .input('order_id', sql.Int, req.params.id)
            .input('product_id', sql.Int, req.params.productId)
            .query('SELECT quantity FROM OrderLine WHERE order_id = @order_id AND product_id = @product_id');
        if (oldResult.recordset.length === 0) {
            await transaction.rollback();
            return res.status(404).json({ error: 'Order item not found.' });
        }
        const quantity = oldResult.recordset[0].quantity;
        await transaction.request()
            .input('order_id', sql.Int, req.params.id)
            .input('product_id', sql.Int, req.params.productId)
            .query('DELETE FROM OrderLine WHERE order_id = @order_id AND product_id = @product_id');
        await transaction.request()
            .input('product_id', sql.Int, req.params.productId)
            .input('quantity', sql.Int, quantity)
            .query('UPDATE StockProduct SET quantity_in_stock = quantity_in_stock + @quantity WHERE product_id = @product_id');
        await transaction.commit();
        res.json({ message: 'Order item deleted successfully!' });
    } catch (err) {
        await transaction.rollback();
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
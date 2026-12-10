const express = require('express');
const router = express.Router();
const { poolPromise, sql } = require('../db');

// 1. Equi Join (Orders with customer names)
router.get('/equi-join', async (req, res) => {
    const pool = await poolPromise;
    const result = await pool.request().query(`
        SELECT o.order_id, c.name AS customer_name, o.order_date, o.status
        FROM Orders o
        JOIN Customer c ON o.customer_id = c.customer_id
    `);
    res.json({ title: "Orders with Customer Names", sql: "SELECT o.order_id, c.name AS customer_name... FROM Orders o JOIN Customer c ON o.customer_id = c.customer_id", rows: result.recordset });
});

// 2. Theta Join (Label products by price band)
router.get('/theta-join', async (req, res) => {
    const pool = await poolPromise;
    const result = await pool.request().query(`
        SELECT p.name AS product_name, p.price, pb.band_name
        FROM Product p
        JOIN PriceBand pb ON p.price BETWEEN pb.min_price AND pb.max_price
        ORDER BY p.price
    `);
    res.json({ title: "Products by Price Band (Theta Join)", sql: "SELECT p.name, p.price, pb.band_name FROM Product p JOIN PriceBand pb ON p.price BETWEEN pb.min_price AND pb.max_price", rows: result.recordset });
});

// 3. Natural Inner Join (Products with categories)
router.get('/natural-join', async (req, res) => {
    const pool = await poolPromise;
    const result = await pool.request().query(`
        SELECT p.name AS product_name, c.name AS category_name
        FROM Product p
        JOIN Category c ON p.category_id = c.category_id
    `);
    res.json({ title: "Products with Categories (Natural Join)", sql: "SELECT p.name, c.name FROM Product p JOIN Category c ON p.category_id = c.category_id", rows: result.recordset });
});

// 4. Left Join (All customers, even with no orders)
router.get('/left-join', async (req, res) => {
    const pool = await poolPromise;
    const result = await pool.request().query(`
        SELECT c.name AS customer_name, o.order_id
        FROM Customer c
        LEFT JOIN Orders o ON c.customer_id = o.customer_id
    `);
    res.json({ title: "All Customers (Left Join)", sql: "SELECT c.name, o.order_id FROM Customer c LEFT JOIN Orders o ON c.customer_id = o.customer_id", rows: result.recordset });
});

// 5. Right Join (All products, even if never ordered)
router.get('/right-join', async (req, res) => {
    const pool = await poolPromise;
    const result = await pool.request().query(`
        SELECT p.name AS product_name, ol.order_id
        FROM OrderLine ol
        RIGHT JOIN Product p ON ol.product_id = p.product_id
    `);
    res.json({ title: "All Products (Right Join)", sql: "SELECT p.name, ol.order_id FROM OrderLine ol RIGHT JOIN Product p ON ol.product_id = p.product_id", rows: result.recordset });
});

// 6. Full Outer Join (All products and all suppliers)
router.get('/full-join', async (req, res) => {
    const pool = await poolPromise;
    const result = await pool.request().query(`
        SELECT p.name AS product_name, s.name AS supplier_name
        FROM Product p
        FULL OUTER JOIN Supply sp ON p.product_id = sp.product_id
        FULL OUTER JOIN Supplier s ON sp.supplier_id = s.supplier_id
    `);
    res.json({ title: "Products and Suppliers (Full Outer Join)", sql: "SELECT p.name, s.name FROM Product p FULL OUTER JOIN Supply sp ON p.product_id = sp.product_id FULL OUTER JOIN Supplier s ON sp.supplier_id = s.supplier_id", rows: result.recordset });
});

// 7. Self Join (Which customers referred others)
router.get('/self-join', async (req, res) => {
    const pool = await poolPromise;
    const result = await pool.request().query(`
        SELECT referrer.name AS referrer_name, referred.name AS referred_name
        FROM Customer referrer
        JOIN Customer referred ON referrer.customer_id = referred.referred_by
    `);
    res.json({ title: "Customer Referrals (Self Join)", sql: "SELECT referrer.name, referred.name FROM Customer referrer JOIN Customer referred ON referrer.customer_id = referred.referred_by", rows: result.recordset });
});

// 8. GROUP BY with HAVING (Unpaid balance > 1000)
router.get('/high-balance', async (req, res) => {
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
    res.json({ title: "High Unpaid Balances (GROUP BY with HAVING)", sql: "SELECT c.name, SUM(ol.quantity * ol.unit_price) - ISNULL(SUM(p.amount), 0) AS balance_due FROM Customer c JOIN Orders o ... GROUP BY c.customer_id, c.name HAVING ... > 1000", rows: result.recordset });
});

// 9. Subquery (Customers with no orders in last 30 days)
router.get('/subquery', async (req, res) => {
    const pool = await poolPromise;
    const result = await pool.request().query(`
        SELECT c.name 
        FROM Customer c
        WHERE NOT EXISTS (
            SELECT 1 FROM Orders o 
            WHERE o.customer_id = c.customer_id 
            AND o.order_date >= DATEADD(day, -30, GETDATE())
        )
    `);
    res.json({ title: "Customers with No Recent Orders (Subquery)", sql: "SELECT c.name FROM Customer c WHERE NOT EXISTS (SELECT 1 FROM Orders o WHERE o.customer_id = c.customer_id AND o.order_date >= DATEADD(day, -30, GETDATE()))", rows: result.recordset });
});

// 10. Best Sellers and Low-Stock Alerts
router.get('/best-sellers', async (req, res) => {
    const pool = await poolPromise;
    const result = await pool.request().query(`
        SELECT TOP 5 p.name AS product_name, SUM(ol.quantity) AS total_sold
        FROM Product p
        JOIN OrderLine ol ON p.product_id = ol.product_id
        GROUP BY p.product_id, p.name
        ORDER BY total_sold DESC
    `);
    res.json({ title: "Top 5 Best Sellers", sql: "SELECT TOP 5 p.name, SUM(ol.quantity) AS total_sold FROM Product p JOIN OrderLine ol ON p.product_id = ol.product_id GROUP BY p.product_id, p.name ORDER BY total_sold DESC", rows: result.recordset });
});

module.exports = router;
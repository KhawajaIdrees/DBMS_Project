USE OrderBookDB;
GO

-- 1. Category
INSERT INTO Category (name) VALUES 
('Cakes'), ('Clothes'), ('Pickles'), ('Crafts'), ('Cookies'), ('Breads'), ('Jams'), ('Toys'), ('Soaps'), ('Candles');
GO

-- 2. Supplier
INSERT INTO Supplier (name, phone, city) VALUES 
('Flour Mill', '03001234567', 'Lahore'), ('Fabric House', '03111234567', 'Karachi'), ('Spice Bazaar', '03221234567', 'Islamabad'), ('Craft Store', '03331234567', 'Multan'), ('Dairy Farm', '03441234567', 'Faisalabad'), ('Sugar Co', '03551234567', 'Sialkot'), ('Fruit Market', '03661234567', 'Peshawar'), ('Wax Supplies', '03771234567', 'Quetta'), ('Bottle Depot', '03881234567', 'Hyderabad'), ('Toy Wholesale', '03991234567', 'Rawalpindi');
GO

-- 3. Staff
INSERT INTO Staff (name, role, username) VALUES 
('Ali Admin', 'Admin', 'ali_admin'), ('Sara Helper', 'Helper', 'sara_h'), ('Usman Helper', 'Helper', 'usman_h'), ('Zara Admin', 'Admin', 'zara_a'), ('Bilal Helper', 'Helper', 'bilal_h'), ('Ayesha Helper', 'Helper', 'ayesha_h'), ('Hamza Helper', 'Helper', 'hamza_h'), ('Fatima Admin', 'Admin', 'fatima_a'), ('Omar Helper', 'Helper', 'omar_h'), ('Hina Helper', 'Helper', 'hina_h');
GO

-- 4. PriceBand
INSERT INTO PriceBand (band_name, min_price, max_price) VALUES 
('Budget', 0.00, 500.00), ('Standard', 500.01, 2000.00), ('Premium', 2000.01, 99999.00);
GO

-- 5. Customer
SET IDENTITY_INSERT Customer ON;
INSERT INTO Customer (customer_id, name, area, street, city, credit_limit, referred_by) VALUES 
(1, 'John Doe', 'Gulberg', 'Main Blvd', 'Lahore', 5000, NULL),
(2, 'Jane Smith', 'DHA', 'Phase 5', 'Karachi', 10000, 1),
(3, 'Mike Johnson', 'F-7', 'Jinnah Road', 'Islamabad', 0, 1),
(4, 'Sarah Lee', 'Model Town', 'Block C', 'Lahore', 2000, 2),
(5, 'David Brown', 'Clifton', 'Block 2', 'Karachi', 15000, NULL),
(6, 'Emma Wilson', 'Satellite Town', 'Street 4', 'Rawalpindi', 5000, 5),
(7, 'Chris Davis', 'Cantt', 'Mall Road', 'Peshawar', 0, NULL),
(8, 'Lisa Taylor', 'Gulshan', 'Block 6', 'Karachi', 8000, 2),
(9, 'Tom Harris', 'Johar Town', 'Block G', 'Lahore', 3000, 1),
(10, 'Anna White', 'Blue Area', 'Jinnah Ave', 'Islamabad', 12000, NULL);
SET IDENTITY_INSERT Customer OFF;
GO

-- 6. CustomerPhone
INSERT INTO CustomerPhone (customer_id, phone) VALUES 
(1, '03001112222'), (1, '04235556666'), (2, '03211112222'), (3, '03331112222'), (4, '03441112222'), (5, '03551112222'), (6, '03661112222'), (7, '03771112222'), (8, '03881112222'), (9, '03991112222'), (10, '03009998888');
GO

-- 7. Product
SET IDENTITY_INSERT Product ON;
INSERT INTO Product (product_id, name, price, description, category_id) VALUES 
(1, 'Chocolate Cake', 1500.00, 'Rich chocolate', 1),
(2, 'Vanilla Cake', 1200.00, 'Classic vanilla', 1),
(3, 'Cotton Shirt', 800.00, 'Casual wear', 2),
(4, 'Mango Pickle', 350.00, 'Spicy and tangy', 3),
(5, 'Handmade Candle', 250.00, 'Lavender scent', 10),
(6, 'Oatmeal Cookies', 400.00, 'Pack of 12', 5),
(7, 'Whole Wheat Bread', 150.00, 'Freshly baked', 6),
(8, 'Strawberry Jam', 450.00, 'Homemade', 7),
(9, 'Teddy Bear', 900.00, 'Soft toy', 8),
(10, 'Custom Dress', 3000.00, 'Stitched to order', 2);
SET IDENTITY_INSERT Product OFF;
GO

-- 8. StockProduct
INSERT INTO StockProduct (product_id, quantity_in_stock, reorder_level) VALUES 
(1, 10, 3), (2, 15, 5), (3, 20, 5), (4, 50, 10), (5, 30, 10), (6, 40, 10), (7, 25, 5), (8, 35, 10), (9, 12, 4);
GO

-- 9. MadeToOrderProduct
INSERT INTO MadeToOrderProduct (product_id, prep_days) VALUES 
(10, 3);
GO

-- 10. Orders
SET IDENTITY_INSERT Orders ON;
INSERT INTO Orders (order_id, order_date, promised_date, status, customer_id, staff_id) VALUES 
(1, '2026-12-01', '2026-12-05', 'Delivered', 1, 1),
(2, '2026-12-02', '2026-12-06', 'Delivered', 2, 2),
(3, '2026-12-03', '2026-12-07', 'Ready', 3, 1),
(4, '2026-12-04', '2026-12-08', 'Confirmed', 4, 3),
(5, '2026-12-05', '2026-12-09', 'Placed', 5, 2),
(6, '2026-12-05', '2026-12-10', 'Placed', 6, 1),
(7, '2026-12-06', '2026-12-10', 'Cancelled', 7, 4),
(8, '2026-12-06', '2026-12-12', 'Confirmed', 8, 2),
(9, '2026-12-07', '2026-12-15', 'Placed', 9, 1),
(10, '2026-12-07', '2026-12-20', 'Placed', 10, 3);
SET IDENTITY_INSERT Orders OFF;
GO

-- 11. Delivery
SET IDENTITY_INSERT Delivery ON;
INSERT INTO Delivery (delivery_id, order_id, address, courier, delivered_date, status) VALUES 
(1, 1, 'Main Blvd, Lahore', 'TCS', '2026-12-04', 'Delivered'),
(2, 2, 'Phase 5, Karachi', 'Leopard', '2026-12-05', 'Delivered'),
(3, 3, 'Jinnah Road, Islamabad', 'TCS', NULL, 'In Transit'),
(4, 4, 'Block C, Lahore', 'M&P', NULL, 'Pending'),
(5, 5, 'Block 2, Karachi', 'TCS', NULL, 'Pending');
SET IDENTITY_INSERT Delivery OFF;
GO

-- 12. Supply
INSERT INTO Supply (supplier_id, product_id, cost_price) VALUES 
(1, 1, 800.00), (1, 2, 600.00), (2, 3, 400.00), (3, 4, 150.00), 
(8, 5, 100.00), (2, 6, 200.00), (1, 7, 70.00), (7, 8, 250.00), (10, 9, 500.00);
GO

-- 13. OrderLine (Trigger fires here!)
INSERT INTO OrderLine (order_id, product_id, quantity, unit_price) VALUES 
(1, 1, 1, 1500.00), (1, 6, 2, 400.00),
(2, 3, 3, 800.00), (2, 4, 1, 350.00),
(3, 2, 2, 1200.00), (3, 5, 4, 250.00),
(4, 8, 1, 450.00), (4, 9, 1, 900.00),
(5, 10, 1, 3000.00), 
(6, 7, 5, 150.00),
(8, 1, 2, 1500.00),
(9, 4, 3, 350.00);
GO

-- 14. Payment
INSERT INTO Payment (order_id, payment_no, amount, payment_date, method) VALUES 
(1, 1, 1000.00, '2026-12-01', 'Cash'),
(1, 2, 1300.00, '2026-12-03', 'Bank Transfer'),
(2, 1, 2750.00, '2026-12-02', 'Card'),
(3, 1, 1000.00, '2026-12-03', 'Cash'),
(5, 1, 1500.00, '2026-12-05', 'Bank Transfer'),
(8, 1, 2000.00, '2026-12-06', 'Cash');
GO
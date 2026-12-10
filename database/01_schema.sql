USE OrderBookDB;
GO

-- Drop tables safely if they exist (for re-running)
DROP TABLE IF EXISTS Payment;
DROP TABLE IF EXISTS OrderLine;
DROP TABLE IF EXISTS Supply;
DROP TABLE IF EXISTS Delivery;
DROP TABLE IF EXISTS Orders;
DROP TABLE IF EXISTS MadeToOrderProduct;
DROP TABLE IF EXISTS StockProduct;
DROP TABLE IF EXISTS Product;
DROP TABLE IF EXISTS CustomerPhone;
DROP TABLE IF EXISTS Customer;
DROP TABLE IF EXISTS PriceBand;
DROP TABLE IF EXISTS Staff;
DROP TABLE IF EXISTS Supplier;
DROP TABLE IF EXISTS Category;
GO

CREATE TABLE Category (
    category_id INT IDENTITY(1,1) PRIMARY KEY,
    name VARCHAR(100) UNIQUE NOT NULL
);

CREATE TABLE Supplier (
    supplier_id INT IDENTITY(1,1) PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    phone VARCHAR(20),
    city VARCHAR(50)
);

CREATE TABLE Staff (
    staff_id INT IDENTITY(1,1) PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    role VARCHAR(50) CHECK (role IN ('Admin', 'Helper')),
    username VARCHAR(50) UNIQUE NOT NULL
);

CREATE TABLE PriceBand (
    band_name VARCHAR(50) PRIMARY KEY,
    min_price INT NOT NULL CHECK (min_price >= 0),
    max_price INT NOT NULL CHECK (max_price >= 0),
    CHECK (max_price >= min_price)
);

CREATE TABLE Customer (
    customer_id INT IDENTITY(1,1) PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    area VARCHAR(50),
    street VARCHAR(50),
    city VARCHAR(50),
    credit_limit DECIMAL(10,2) CHECK (credit_limit >= 0) DEFAULT 0,
    referred_by INT,
    FOREIGN KEY (referred_by) REFERENCES Customer(customer_id) ON DELETE NO ACTION 
);

CREATE TABLE CustomerPhone (
    customer_id INT,
    phone VARCHAR(20) UNIQUE NOT NULL,
    PRIMARY KEY (customer_id, phone),
    FOREIGN KEY (customer_id) REFERENCES Customer(customer_id) ON DELETE CASCADE
);

CREATE TABLE Product (
    product_id INT IDENTITY(1,1) PRIMARY KEY,
    name VARCHAR(100) UNIQUE NOT NULL,
    price INT CHECK (price > 0),
    description VARCHAR(255),
    category_id INT NOT NULL,
    FOREIGN KEY (category_id) REFERENCES Category(category_id) ON DELETE NO ACTION
);

CREATE TABLE StockProduct (
    product_id INT PRIMARY KEY,
    quantity_in_stock INT CHECK (quantity_in_stock >= 0) DEFAULT 0,
    reorder_level INT CHECK (reorder_level >= 0) DEFAULT 5,
    FOREIGN KEY (product_id) REFERENCES Product(product_id) ON DELETE CASCADE
);

CREATE TABLE MadeToOrderProduct (
    product_id INT PRIMARY KEY,
    prep_days INT CHECK (prep_days > 0),
    FOREIGN KEY (product_id) REFERENCES Product(product_id) ON DELETE CASCADE
);

CREATE TABLE Orders (
    order_id INT IDENTITY(1,1) PRIMARY KEY,
    order_date DATE DEFAULT CAST(GETDATE() AS DATE),
    promised_date DATE,
    status VARCHAR(20) CHECK (status IN ('Placed', 'Confirmed', 'Ready', 'Delivered', 'Cancelled')),
    customer_id INT NOT NULL,
    staff_id INT,
    FOREIGN KEY (customer_id) REFERENCES Customer(customer_id) ON DELETE NO ACTION, 
    FOREIGN KEY (staff_id) REFERENCES Staff(staff_id) ON DELETE SET NULL
);

CREATE TABLE Delivery (
    delivery_id INT IDENTITY(1,1) PRIMARY KEY,
    order_id INT UNIQUE NOT NULL, 
    address VARCHAR(255) NOT NULL,
    courier VARCHAR(50),
    delivered_date DATE,
    status VARCHAR(50),
    FOREIGN KEY (order_id) REFERENCES Orders(order_id) ON DELETE CASCADE
);

CREATE TABLE Supply (
    supplier_id INT,
    product_id INT,
    cost_price INT CHECK (cost_price > 0),
    PRIMARY KEY (supplier_id, product_id),
    FOREIGN KEY (supplier_id) REFERENCES Supplier(supplier_id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES Product(product_id) ON DELETE CASCADE
);

CREATE TABLE OrderLine (
    order_id INT,
    product_id INT,
    quantity INT CHECK (quantity > 0),
    unit_price INT CHECK (unit_price > 0),
    PRIMARY KEY (order_id, product_id),
    FOREIGN KEY (order_id) REFERENCES Orders(order_id) ON DELETE CASCADE, 
    FOREIGN KEY (product_id) REFERENCES Product(product_id) ON DELETE NO ACTION
);

CREATE TABLE Payment (
    order_id INT,
    payment_no INT,
    amount DECIMAL(10,2) CHECK (amount > 0),
    payment_date DATE DEFAULT CAST(GETDATE() AS DATE),
    method VARCHAR(50),
    PRIMARY KEY (order_id, payment_no),
    FOREIGN KEY (order_id) REFERENCES Orders(order_id) ON DELETE CASCADE 
);
GO
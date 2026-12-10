# DBMS Project

## Project Summary
OrderBook is an order and payment manager for home-based sellers who take orders on WhatsApp and track them in a notebook. It keeps customers, products, orders, part-payments, and deliveries in one SQL Server database and answers four questions: who owes me money, what is running low, who are my best customers, and which orders are late. It is presented as the Online Shop scenario from the course list.

**Stack:** React (Vite), Node.js (Express), Microsoft SQL Server.

## Setup Instructions

### 1. Database Setup
1. Open SQL Server Management Studio (SSMS).
2. Connect to your `SQLEXPRESS` instance.
3. Run the following scripts in order inside the `database/` folder:
   - `01_schema.sql` (Creates all 14 tables, constraints, and foreign keys)
   - `02_trigger.sql` (Creates the stock reduction trigger)
   - `03_seed.sql` (Inserts 10+ rows into every main table)
   - `04_reports.sql` (Contains the 10 report queries)

### 2. Backend Setup
1. Open a terminal and navigate to the `server` folder: `cd server`
2. Install dependencies: `npm install`
3. Create a `.env` file in the `server` folder with the following variables:
   ```env
   DB_USER=orderbook_app
   DB_PASSWORD=Orderbook2026
   DB_SERVER=localhost
   DB_PORT=1433
   DB_NAME=OrderBookDB
   PORT=5000
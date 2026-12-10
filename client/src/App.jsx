import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import Products from './pages/Products';
import Customers from './pages/Customers';
import Orders from './pages/Orders';
import OrderDetails from './pages/OrderDetails'; 

function App() {
  return (
    <Router>
      <div>
        {/* Navigation Bar */}
        <nav className="navbar navbar-expand-lg navbar-dark bg-dark mb-4">
          <div className="container">
            <Link className="navbar-brand" to="/">OrderBook</Link>
            <div className="navbar-nav">
              <Link className="nav-link" to="/products">Products</Link>
              <Link className="nav-link" to="/customers">Customers</Link>
              <Link className="nav-link" to="/orders">Orders</Link>
              <Link className="nav-link" to="/payments">Payments</Link>
            </div>
          </div>
        </nav>

        {/* Page Content */}
        <div className="container">
          <Routes>
            <Route path="/" element={<h1>Welcome to OrderBook</h1>} />
            <Route path="/products" element={<Products />} />
            <Route path="/customers" element={<Customers />} />
            <Route path="/orders" element={<Orders />} />
            <Route path="/orders/:id" element={<OrderDetails />} />
          </Routes>
        </div>
      </div>
    </Router>
  );
}

export default App;
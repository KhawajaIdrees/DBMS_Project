import { BrowserRouter as Router, Routes, Route, NavLink, Link } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faBookOpen,
  faBoxOpen,
  faChartColumn,
  faClipboardList,
  faCreditCard,
  faUsers
} from '@fortawesome/free-solid-svg-icons';
import Products from './pages/Products';
import Customers from './pages/Customers';
import Orders from './pages/Orders';
import OrderDetails from './pages/OrderDetails';
import Payments from './pages/Payments';
import Reports from './pages/Reports';
import './App.css';

const navigation = [
  { to: '/products', label: 'Products', icon: faBoxOpen },
  { to: '/customers', label: 'Customers', icon: faUsers },
  { to: '/orders', label: 'Orders', icon: faClipboardList },
  { to: '/payments', label: 'Payments', icon: faCreditCard },
  { to: '/reports', label: 'Reports', icon: faChartColumn }
];

function Home() {
  return (
    <section className="home-page">
      <div className="home-hero">
        <div className="home-hero-content">
          <span className="eyebrow">YOUR BUSINESS, IN ONE PLACE</span>
          <h1>Good things start with a clear view.</h1>
          <p>Manage your products, customers, orders and payments without losing track of the details.</p>
        </div>
        <div className="home-hero-decoration" aria-hidden="true">
          <div className="hero-orbit hero-orbit-one" />
          <div className="hero-orbit hero-orbit-two" />
          <FontAwesomeIcon icon={faBookOpen} />
        </div>
      </div>

      <div className="home-section-heading">
        <div>
          <span className="eyebrow">WORKSPACE</span>
          <h2>Where would you like to go?</h2>
        </div>
      </div>

      <div className="workspace-grid">
        {navigation.map((item, index) => (
          <Link className="workspace-card" to={item.to} key={item.to}>
            <span className={`workspace-icon workspace-icon-${index}`}>
              <FontAwesomeIcon icon={item.icon} />
            </span>
            <span className="workspace-card-copy">
              <strong>{item.label}</strong>
              <span>Open {item.label.toLowerCase()}</span>
            </span>
            <span className="workspace-arrow" aria-hidden="true">↗</span>
          </Link>
        ))}
      </div>
    </section>
  );
}

function App() {
  return (
    <Router>
      <div className="app-shell">
        <header className="app-header">
          <div className="app-header-inner">
            <Link className="app-brand" to="/" aria-label="OrderBook home">
              <span className="app-brand-icon"><FontAwesomeIcon icon={faBookOpen} /></span>
              <span className="app-brand-name">orderbook<span>.</span></span>
            </Link>

            <nav className="app-navigation" aria-label="Main navigation">
              {navigation.map(item => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) => `app-nav-link${isActive ? ' is-active' : ''}`}
                >
                  <FontAwesomeIcon icon={item.icon} aria-hidden="true" />
                  <span>{item.label}</span>
                </NavLink>
              ))}
            </nav>
          </div>
        </header>

        <main className="app-main">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/products" element={<Products />} />
            <Route path="/customers" element={<Customers />} />
            <Route path="/orders" element={<Orders />} />
            <Route path="/orders/:id" element={<OrderDetails />} />
            <Route path="/payments" element={<Payments />} />
            <Route path="/reports" element={<Reports />} />
          </Routes>
        </main>

        <footer className="app-footer">
          <span><FontAwesomeIcon icon={faBookOpen} aria-hidden="true" /> OrderBook</span>
          <span>Thoughtful tools for your everyday business.</span>
        </footer>
      </div>
    </Router>
  );
}

export default App;

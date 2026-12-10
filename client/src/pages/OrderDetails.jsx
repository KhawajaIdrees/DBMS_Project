import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import ReusableTable from '../components/ReusableTable';

function OrderDetails() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [lines, setLines] = useState([]);
  const [products, setProducts] = useState([]);
  
  const [formData, setFormData] = useState({ product_id: '', quantity: 1, unit_price: '' });
  const [message, setMessage] = useState(null);

  const fetchData = async () => {
    try {
      const res = await axios.get(`/api/orders/${id}`);
      setOrder(res.data.header);
      setLines(res.data.lines);

      const prodRes = await axios.get('/api/products');
      setProducts(prodRes.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchData();
  }, [id]);

  // Auto-fill unit price when a product is selected
  const handleProductChange = (e) => {
    const selectedId = e.target.value;
    const selectedProd = products.find(p => p.product_id === parseInt(selectedId));
    setFormData({
      ...formData,
      product_id: selectedId,
      unit_price: selectedProd ? selectedProd.price : ''
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`/api/orders/${id}/lines`, formData);
      setMessage({ type: 'success', text: 'Item added to order successfully!' });
      setFormData({ product_id: '', quantity: 1, unit_price: '' });
      fetchData(); // Refresh lines
    } catch (err) {
      // Show friendly error from backend (e.g., stock trigger)
      setMessage({ type: 'danger', text: err.response?.data?.error || 'Error adding item' });
    }
  };

  if (!order) return <div>Loading...</div>;

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h2>Order #{order.order_id} Details</h2>
        <Link to="/orders" className="btn btn-secondary">Back to Orders</Link>
      </div>

      <div className="alert alert-info">
        <strong>Customer:</strong> {order.customer_name} | 
        <strong> Status:</strong> {order.status} | 
        <strong> Date:</strong> {new Date(order.order_date).toLocaleDateString()}
      </div>

      {message && <div className={`alert alert-${message.type}`}>{message.text}</div>}

      <div className="card mb-4">
        <div className="card-body">
          <h5 className="card-title">Add Product to Order</h5>
          <form onSubmit={handleSubmit} className="row g-3">
            <div className="col-md-5">
              <select className="form-select" required
                value={formData.product_id} onChange={handleProductChange}>
                <option value="">Select Product...</option>
                {products.map(p => (
                  <option key={p.product_id} value={p.product_id}>{p.name}</option>
                ))}
              </select>
            </div>

            <div className="col-md-2">
              <input type="number" className="form-control" placeholder="Quantity" required min="1"
                value={formData.quantity} onChange={(e) => setFormData({...formData, quantity: parseInt(e.target.value)})} />
            </div>

            <div className="col-md-2">
              <input type="number" step="0.01" className="form-control" placeholder="Unit Price" required
                value={formData.unit_price} onChange={(e) => setFormData({...formData, unit_price: parseFloat(e.target.value)})} />
            </div>

            <div className="col-md-3">
              <button type="submit" className="btn btn-primary w-100">Add Item</button>
            </div>
          </form>
        </div>
      </div>

      <h4>Items in this Order</h4>
      <ReusableTable data={lines} />
    </div>
  );
}

export default OrderDetails;
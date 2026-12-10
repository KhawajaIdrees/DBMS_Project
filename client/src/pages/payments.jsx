import React, { useState, useEffect } from 'react';
import axios from 'axios';
import ReusableTable from '../components/ReusableTable';

function Payments() {
  const [payments, setPayments] = useState([]);
  const [orders, setOrders] = useState([]);
  const [formData, setFormData] = useState({ order_id: '', amount: '', method: 'Cash' });
  const [message, setMessage] = useState(null);

  const fetchData = async () => {
    try {
      const payRes = await axios.get('/api/payments');
      setPayments(payRes.data);

      const ordersRes = await axios.get('/api/orders');
      setOrders(ordersRes.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post('/api/payments', formData);
      setMessage({ type: 'success', text: 'Payment recorded successfully!' });
      setFormData({ order_id: '', amount: '', method: 'Cash' });
      fetchData();
    } catch (err) {
      setMessage({ type: 'danger', text: 'Error recording payment' });
    }
  };

  return (
    <div>
      <h2>Payments</h2>
      
      {message && <div className={`alert alert-${message.type}`}>{message.text}</div>}

      <div className="card mb-4">
        <div className="card-body">
          <h5 className="card-title">Record New Payment</h5>
          <form onSubmit={handleSubmit} className="row g-3">
            <div className="col-md-4">
              <select className="form-select" required
                value={formData.order_id} onChange={(e) => setFormData({...formData, order_id: e.target.value})}>
                <option value="">Select Order...</option>
                {orders.map(o => (
                  <option key={o.order_id} value={o.order_id}>
                    Order #{o.order_id} - {o.customer_name}
                  </option>
                ))}
              </select>
            </div>
            
            <div className="col-md-3">
              <input type="number" step="0.01" min="0.01" className="form-control" placeholder="Amount" required
                value={formData.amount} onChange={(e) => setFormData({...formData, amount: e.target.value})} />
            </div>

            <div className="col-md-3">
              <select className="form-select" 
                value={formData.method} onChange={(e) => setFormData({...formData, method: e.target.value})}>
                <option value="Cash">Cash</option>
                <option value="Bank Transfer">Bank Transfer</option>
                <option value="Card">Card</option>
              </select>
            </div>

            <div className="col-md-2">
              <button type="submit" className="btn btn-primary w-100">Pay</button>
            </div>
          </form>
        </div>
      </div>

      <ReusableTable data={payments} />
    </div>
  );
}

export default Payments;
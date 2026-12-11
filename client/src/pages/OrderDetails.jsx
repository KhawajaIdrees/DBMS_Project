import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import ConfirmDialog from '../components/ConfirmDialog';
function OrderDetails() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [lines, setLines] = useState([]);
  const [products, setProducts] = useState([]);
  
  const [formData, setFormData] = useState({ product_id: '', quantity: 1, unit_price: '' });
  const [message, setMessage] = useState(null);
  const [editingLine, setEditingLine] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleteBusy, setDeleteBusy] = useState(false);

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

  const startEditLine = (line) => {
    setEditingLine(line.product_id);
    setFormData({ product_id: line.product_id, quantity: line.quantity, unit_price: line.unit_price });
  };

  const saveLine = async (e) => {
    e.preventDefault();
    try {
      await axios.put(`/api/orders/${id}/lines/${editingLine}`, {
        quantity: formData.quantity,
        unit_price: formData.unit_price
      });
      setMessage({ type: 'success', text: 'Order item updated successfully!' });
      setEditingLine(null);
      setFormData({ product_id: '', quantity: 1, unit_price: '' });
      fetchData();
    } catch (err) {
      setMessage({ type: 'danger', text: err.response?.data?.error || 'Error updating item' });
    }
  };

  const deleteLine = async (line) => {
    setDeleteTarget(line);
  };

  const confirmDeleteLine = async () => {
    if (!deleteTarget) return;
    setDeleteBusy(true);
    try {
      await axios.delete(`/api/orders/${id}/lines/${deleteTarget.product_id}`);
      setMessage({ type: 'success', text: 'Order item deleted successfully!' });
      setDeleteTarget(null);
      fetchData();
    } catch (err) {
      setMessage({ type: 'danger', text: err.response?.data?.error || 'Error deleting item' });
    } finally {
      setDeleteBusy(false);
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
          <h5 className="card-title">{editingLine ? 'Update Order Item' : 'Add Product to Order'}</h5>
          <form onSubmit={editingLine ? saveLine : handleSubmit} className="row g-3">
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
              <input type="number" className="form-control" placeholder="Quantity" required min="1" step="1"
                value={formData.quantity} onChange={(e) => setFormData({...formData, quantity: e.target.value})} />
            </div>

            <div className="col-md-2">
              <input type="number" step="1" min="1" className="form-control" placeholder="Unit Price" required
                value={formData.unit_price} onChange={(e) => setFormData({...formData, unit_price: e.target.value})} />
            </div>

            <div className="col-md-3">
              <button type="submit" className={`btn w-100 ${editingLine ? 'btn-success' : 'btn-primary'}`}>{editingLine ? 'Save' : 'Add Item'}</button>
            </div>
          </form>
        </div>
      </div>

      <h4>Items in this Order</h4>
      {lines.length === 0 ? (
        <div className="alert alert-info">No items in this order.</div>
      ) : (
        <div className="table-responsive">
          <table className="table table-striped table-bordered">
            <thead className="table-dark"><tr><th>Product</th><th>Quantity</th><th>Unit Price</th><th>Actions</th></tr></thead>
            <tbody>{lines.map(line => (
              <tr key={line.product_id}>
                <td>{line.product_name}</td><td>{line.quantity}</td><td>{line.unit_price}</td>
                <td><button className="btn btn-sm btn-warning me-2" onClick={() => startEditLine(line)}>Edit</button><button className="btn btn-sm btn-danger" onClick={() => deleteLine(line)}>Delete</button></td>
              </tr>
            ))}</tbody>
          </table>
        </div>
      )}
      <ConfirmDialog
        open={Boolean(deleteTarget)}
        message={deleteTarget ? `Are you sure you want to delete "${deleteTarget.product_name}" from this order?` : ''}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={confirmDeleteLine}
        busy={deleteBusy}
      />
    </div>
  );
}

export default OrderDetails;
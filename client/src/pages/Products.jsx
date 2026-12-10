import React, { useState, useEffect } from 'react';
import axios from 'axios';
import ReusableTable from '../components/ReusableTable';

function Products() {
  const [products, setProducts] = useState([]);
  const [formData, setFormData] = useState({ name: '', price: '', description: '', category_id: 1 });
  const [message, setMessage] = useState(null);

  // Fetch products from the backend
  const fetchProducts = async () => {
    try {
      const res = await axios.get('/api/products');
      setProducts(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post('/api/products', formData);
      setMessage({ type: 'success', text: 'Product added successfully!' });
      setFormData({ name: '', price: '', description: '', category_id: 1 }); // Clear form
      fetchProducts(); // Refresh table
    } catch (err) {
      setMessage({ type: 'danger', text: err.response?.data?.error || 'Error adding product' });
    }
  };

  return (
    <div>
      <h2>Products</h2>
      
      {message && <div className={`alert alert-${message.type}`}>{message.text}</div>}

      {/* Form */}
      <div className="card mb-4">
        <div className="card-body">
          <h5 className="card-title">Add New Product</h5>
          <form onSubmit={handleSubmit} className="row g-3">
            <div className="col-md-3">
              <input type="text" className="form-control" placeholder="Product Name" required
                value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} />
            </div>
            <div className="col-md-2">
              <input type="number" step="1" min="1" className="form-control" placeholder="Price" required
                value={formData.price} onChange={(e) => setFormData({...formData, price: e.target.value})} />
            </div>
            <div className="col-md-4">
              <input type="text" className="form-control" placeholder="Description"
                value={formData.description} onChange={(e) => setFormData({...formData, description: e.target.value})} />
            </div>
            <div className="col-md-2">
              <select className="form-select" value={formData.category_id} 
                onChange={(e) => setFormData({...formData, category_id: parseInt(e.target.value)})}>
                <option value={1}>Cakes</option>
                <option value={2}>Clothes</option>
                <option value={3}>Pickles</option>
                <option value={4}>Crafts</option>
              </select>
            </div>
            <div className="col-md-1">
              <button type="submit" className="btn btn-primary w-100">Add</button>
            </div>
          </form>
        </div>
      </div>

      {/* Reusable Table */}
      <ReusableTable data={products} />
    </div>
  );
}

export default Products;
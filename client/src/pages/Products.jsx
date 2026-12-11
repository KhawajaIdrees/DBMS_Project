import React, { useState, useEffect } from 'react';
import axios from 'axios';
import ConfirmDialog from '../components/ConfirmDialog';
function Products() {
  const [products, setProducts] = useState([]);
  const [formData, setFormData] = useState({ name: '', price: '', description: '', category_id: 1 });
  const [message, setMessage] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleteBusy, setDeleteBusy] = useState(false);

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

  const startEdit = (product) => {
    setEditingId(product.product_id);
    setFormData({
      name: product.name,
      price: product.price,
      description: product.description || '',
      category_id: product.category_id
    });
  };

  const saveProduct = async (e) => {
    e.preventDefault();
    try {
      await axios.put(`/api/products/${editingId}`, formData);
      setMessage({ type: 'success', text: 'Product updated successfully!' });
      setEditingId(null);
      setFormData({ name: '', price: '', description: '', category_id: 1 });
      fetchProducts();
    } catch (err) {
      setMessage({ type: 'danger', text: err.response?.data?.error || 'Error updating product' });
    }
  };

  const deleteProduct = async (product) => {
    setDeleteTarget(product);
  };

  const confirmDeleteProduct = async () => {
    if (!deleteTarget) return;
    setDeleteBusy(true);
    try {
      await axios.delete(`/api/products/${deleteTarget.product_id}`);
      setMessage({ type: 'success', text: 'Product deleted successfully!' });
      setDeleteTarget(null);
      fetchProducts();
    } catch (err) {
      setMessage({ type: 'danger', text: err.response?.data?.error || 'Error deleting product' });
    } finally {
      setDeleteBusy(false);
    }
  };

  return (
    <div>
      <h2>Products</h2>
      
      {message && <div className={`alert alert-${message.type}`}>{message.text}</div>}

      {/* Form */}
      <div className="card mb-4">
        <div className="card-body">
          <h5 className="card-title">{editingId ? 'Update Product' : 'Add New Product'}</h5>
          <form onSubmit={editingId ? saveProduct : handleSubmit} className="row g-3">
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
              {editingId ? (
                <button type="submit" className="btn btn-success w-100">Save</button>
              ) : (
                <button type="submit" className="btn btn-primary w-100">Add</button>
              )}
            </div>
          </form>
        </div>
      </div>

      {/* Reusable Table */}
      <div className="table-responsive">
        <table className="table table-striped table-bordered">
          <thead className="table-dark">
            <tr><th>ID</th><th>Name</th><th>Price</th><th>Description</th><th>Category</th><th>Actions</th></tr>
          </thead>
          <tbody>
            {products.map(p => (
              <tr key={p.product_id}>
                <td>{p.product_id}</td><td>{p.name}</td><td>{p.price}</td><td>{p.description}</td><td>{p.category_name}</td>
                <td>
                  <button className="btn btn-sm btn-warning me-2" onClick={() => startEdit(p)}>Edit</button>
                  <button type="button" className="btn btn-sm btn-danger" onClick={() => deleteProduct(p)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <ConfirmDialog
        open={Boolean(deleteTarget)}
        message={deleteTarget ? `Are you sure you want to delete "${deleteTarget.name}"?` : ''}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={confirmDeleteProduct}
        busy={deleteBusy}
      />
    </div>
  );
}

export default Products;
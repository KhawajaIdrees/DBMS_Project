import React, { useState, useEffect } from 'react';
import axios from 'axios';
import ReusableTable from '../components/ReusableTable';

function Customers() {
  const [customers, setCustomers] = useState([]);

  useEffect(() => {
    axios.get('/api/customers')
      .then(res => setCustomers(res.data))
      .catch(err => console.error(err));
  }, []);

  return (
    <div>
      <h2>Customers</h2>
      <ReusableTable data={customers} />
    </div>
  );
}

export default Customers;
import React from 'react';

function ReusableTable({ data }) {
  if (!data || data.length === 0) {
    return <div className="alert alert-info">No data available.</div>;
  }

  // Read columns dynamically from the keys of the first object
  const columns = Object.keys(data[0]);

  return (
    <div className="table-responsive">
      <table className="table table-striped table-bordered table-hover">
        <thead className="table-dark">
          <tr>
            {columns.map((col) => (
              <th key={col} style={{ textTransform: 'capitalize' }}>
                {col.replace('_', ' ')}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((row, index) => (
            <tr key={index}>
              {columns.map((col) => (
                <td key={col}>{row[col]}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default ReusableTable;
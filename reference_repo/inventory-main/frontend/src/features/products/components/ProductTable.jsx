const ProductTable = ({ products, onEdit, onDelete }) => {
  if (!products.length) {
    return <p>No products found.</p>;
  }

  return (
    <div className="table-wrapper">
      <table>
        <thead>
          <tr>
            <th>Name</th>
            <th>Category</th>
            <th>Price</th>
            <th>Cost</th>
            <th>Stock</th>
            <th>Threshold</th>
            <th>Status</th>
            <th>Barcode</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {products.map((product) => (
            <tr key={product._id}>
              <td>{product.name}</td>
              <td>{product.category}</td>
              <td>{product.price}</td>
              <td>{product.cost}</td>
              <td>{product.stock}</td>
              <td>{product.threshold}</td>
              <td>
                <span className={product.stock <= product.threshold ? "status-badge low" : "status-badge ok"}>
                  {product.stock <= product.threshold ? "Low Stock" : "Healthy"}
                </span>
              </td>
              <td>{product.barcode}</td>
              <td className="action-cell">
                <button type="button" className="table-button" onClick={() => onEdit(product)}>
                  Edit
                </button>
                <button type="button" className="table-button danger" onClick={() => onDelete(product._id)}>
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default ProductTable;

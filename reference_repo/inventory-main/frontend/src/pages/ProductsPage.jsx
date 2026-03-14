import { useState } from "react";
import ProductFilters from "../features/products/components/ProductFilters.jsx";
import ProductForm from "../features/products/components/ProductForm.jsx";
import ProductTable from "../features/products/components/ProductTable.jsx";
import { useProducts } from "../features/products/hooks/useProducts.js";

const ProductsPage = () => {
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [showStockUpdateForm, setShowStockUpdateForm] = useState(false);
  const [stockBarcode, setStockBarcode] = useState("");
  const [newStockCount, setNewStockCount] = useState("");
  const [stockUpdateError, setStockUpdateError] = useState("");
  const [stockUpdateSuccess, setStockUpdateSuccess] = useState("");
  const [isUpdatingStock, setIsUpdatingStock] = useState(false);
  const { products, filters, isLoading, error, applyFilters, saveProduct, removeProduct, addStockByBarcode } = useProducts();

  const handleSave = async (product) => {
    const result = await saveProduct(product);

    if (result.success) {
      setSelectedProduct(null);
    }

    return result;
  };

  const handleDelete = async (id) => {
    const confirmed = window.confirm("Delete this product?");

    if (!confirmed) {
      return;
    }
 
    await removeProduct(id);
  };

  const handleStockUpdate = async (event) => {
    event.preventDefault();
    setStockUpdateError("");
    setStockUpdateSuccess("");
    setIsUpdatingStock(true);

    const result = await addStockByBarcode({
      barcode: stockBarcode,
      count: newStockCount
    });

    if (result.success) {
      setStockUpdateSuccess(`Stock updated successfully for ${result.productName}.`);
      setStockBarcode("");
      setNewStockCount("");
    } else {
      setStockUpdateError(result.message);
    }

    setIsUpdatingStock(false);
  };

  return (
    <section className="dashboard-panel">
      <div className="page-header">
        <h2>Products</h2>
        <button
          type="button"
          className="btn-secondary"
          onClick={() => setShowStockUpdateForm((current) => !current)}
        >
          {showStockUpdateForm ? "Close Stock Update" : "Update Stock"}
        </button>
      </div>

      {showStockUpdateForm ? (
        <div className="panel-card">
          <h3>Update Stock</h3>
          <form className="grid-form" onSubmit={handleStockUpdate}>
            <input
              type="text"
              placeholder="Stock barcode"
              value={stockBarcode}
              onChange={(event) => setStockBarcode(event.target.value)}
              required
            />
            <input
              type="number"
              min="1"
              step="1"
              placeholder="New stock count"
              value={newStockCount}
              onChange={(event) => setNewStockCount(event.target.value)}
              required
            />
            {stockUpdateError ? <p className="error-text">{stockUpdateError}</p> : null}
            {stockUpdateSuccess ? <p className="success-text">{stockUpdateSuccess}</p> : null}
            <div className="action-row">
              <button type="submit" className="btn-primary" disabled={isUpdatingStock}>
                {isUpdatingStock ? "Updating..." : "Add to Existing Stock"}
              </button>
            </div>
          </form>
        </div>
      ) : null}

      <div className="product-grid">
        <ProductForm
          selectedProduct={selectedProduct}
          onSubmit={handleSave}
          onCancel={() => setSelectedProduct(null)}
        />
        <ProductFilters currentFilters={filters} onApply={applyFilters} />
      </div>
      {error ? <p className="error-text">{error}</p> : null}
      {isLoading ? (
        <p>Loading products...</p>
      ) : (
        <ProductTable products={products} onEdit={setSelectedProduct} onDelete={handleDelete} />
      )}
    </section>
  );
};

export default ProductsPage;

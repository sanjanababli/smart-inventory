import { useEffect, useState } from "react";

const emptyForm = {
  name: "",
  category: "",
  price: "",
  cost: "",
  stock: "",
  threshold: 10,
  barcode: ""
};

const ProductForm = ({ selectedProduct, onSubmit, onCancel }) => {
  const [formData, setFormData] = useState(emptyForm);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (selectedProduct) {
      setFormData({
        _id: selectedProduct._id,
        name: selectedProduct.name,
        category: selectedProduct.category,
        price: selectedProduct.price,
        cost: selectedProduct.cost,
        stock: selectedProduct.stock,
        threshold: selectedProduct.threshold,
        barcode: selectedProduct.barcode
      });
      return;
    }

    setFormData(emptyForm);
  }, [selectedProduct]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((current) => ({ ...current, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setIsSubmitting(true);

    const result = await onSubmit({
      ...formData,
      price: Number(formData.price),
      cost: Number(formData.cost),
      stock: Number(formData.stock),
      threshold: Number(formData.threshold)
    });

    if (result.success) {
      setFormData(emptyForm);
    } else {
      setError(result.message);
    }

    setIsSubmitting(false);
  };

  return (
    <div className="panel-card">
      <h3>{selectedProduct ? "Edit Product" : "Add Product"}</h3>
      <form className="grid-form" onSubmit={handleSubmit}>
        <input name="name" placeholder="Product name" value={formData.name} onChange={handleChange} required />
        <input
          name="category"
          placeholder="Category"
          value={formData.category}
          onChange={handleChange}
          required
        />
        <input
          name="price"
          type="number"
          min="0"
          step="0.01"
          placeholder="Price"
          value={formData.price}
          onChange={handleChange}
          required
        />
        <input
          name="cost"
          type="number"
          min="0"
          step="0.01"
          placeholder="Cost"
          value={formData.cost}
          onChange={handleChange}
          required
        />
        <input
          name="stock"
          type="number"
          min="0"
          placeholder="Stock"
          value={formData.stock}
          onChange={handleChange}
          required
        />
        <input
          name="threshold"
          type="number"
          min="0"
          placeholder="Low stock threshold"
          value={formData.threshold}
          onChange={handleChange}
          required
        />
        <input
          name="barcode"
          placeholder="Barcode"
          value={formData.barcode}
          onChange={handleChange}
          required
        />
        {error ? <p className="error-text">{error}</p> : null}
        <div className="action-row">
          <button type="submit" className="btn-primary" disabled={isSubmitting}>
            {isSubmitting ? "Saving..." : selectedProduct ? "Update Product" : "Create Product"}
          </button>
          {selectedProduct ? (
            <button type="button" className="btn-secondary" onClick={onCancel}>
              Cancel
            </button>
          ) : null}
        </div>
      </form>
    </div>
  );
};

export default ProductForm;

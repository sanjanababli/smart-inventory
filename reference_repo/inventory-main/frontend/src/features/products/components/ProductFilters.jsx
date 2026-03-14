import { useState } from "react";

const ProductFilters = ({ currentFilters, onApply }) => {
  const [formData, setFormData] = useState(currentFilters);

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target;
    setFormData((current) => ({
      ...current,
      [name]: type === "checkbox" ? checked : value
    }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    onApply(formData);
  };

  return (
    <div className="panel-card">
      <h3>Filters</h3>
      <form className="grid-form" onSubmit={handleSubmit}>
        <input name="search" placeholder="Search" value={formData.search} onChange={handleChange} />
        <input name="category" placeholder="Category" value={formData.category} onChange={handleChange} />
        <input
          name="minPrice"
          type="number"
          min="0"
          step="0.01"
          placeholder="Min price"
          value={formData.minPrice}
          onChange={handleChange}
        />
        <input
          name="maxPrice"
          type="number"
          min="0"
          step="0.01"
          placeholder="Max price"
          value={formData.maxPrice}
          onChange={handleChange}
        />
        <label className="checkbox-row">
          <input name="inStock" type="checkbox" checked={formData.inStock} onChange={handleChange} />
          In stock only
        </label>
        <button type="submit" className="btn-secondary">
          Apply Filters
        </button>
      </form>
    </div>
  );
};

export default ProductFilters;

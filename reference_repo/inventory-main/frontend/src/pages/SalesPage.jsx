import { useEffect, useState } from "react";
import { fetchSaleRecord, fetchSalesRecords } from "../features/sales/services/salesApi.js";

const SalesPage = () => {
  const [sales, setSales] = useState([]);
  const [selectedSale, setSelectedSale] = useState(null);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  const loadSales = async () => {
    try {
      setIsLoading(true);
      setError("");
      const data = await fetchSalesRecords();
      setSales(data);
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Failed to load sales records");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadSales();
  }, []);

  const handleSelect = async (billNumber) => {
    try {
      setError("");
      const data = await fetchSaleRecord(billNumber);
      setSelectedSale(data);
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Failed to load bill details");
    }
  };

  return (
    <section className="dashboard-panel">
      <h2>Sales Records</h2>
      <p>Each completed checkout updates the sales records. Use this page to verify bill totals, profit, and sold items.</p>
      {error ? <p className="error-text">{error}</p> : null}
      {isLoading ? (
        <p>Loading sales records...</p>
      ) : (
        <div className="billing-layout">
          <div className="panel-card">
            <h3>Recent Bills</h3>
            {sales.length ? (
              <div className="table-wrapper">
                <table>
                  <thead>
                    <tr>
                      <th>Bill Number</th>
                      <th>Date</th>
                      <th>Total</th>
                      <th>Profit</th>
                      <th>Items</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {sales.map((sale) => (
                      <tr key={sale.billNumber}>
                        <td>{sale.billNumber}</td>
                        <td>{new Date(sale.checkoutAt).toLocaleString()}</td>
                        <td>{sale.totalAmount}</td>
                        <td>{sale.totalProfit}</td>
                        <td>{sale.totalItems}</td>
                        <td>
                          <button type="button" className="table-button" onClick={() => handleSelect(sale.billNumber)}>
                            View
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p>No sales records yet.</p>
            )}
          </div>
          <div className="panel-card">
            <h3>Bill Details</h3>
            {selectedSale ? (
              <>
                <p>Bill Number: {selectedSale.billNumber}</p>
                <p>Checkout Time: {new Date(selectedSale.checkoutAt).toLocaleString()}</p>
                <p>Total Amount: {selectedSale.totalAmount}</p>
                <p>Total Profit: {selectedSale.totalProfit}</p>
                <div className="table-wrapper">
                  <table>
                    <thead>
                      <tr>
                        <th>Product</th>
                        <th>Barcode</th>
                        <th>Qty</th>
                        <th>Unit Price</th>
                        <th>Total</th>
                      </tr>
                    </thead>
                    <tbody>
                      {selectedSale.products.map((product) => (
                        <tr key={`${selectedSale.billNumber}-${product.productId}`}>
                          <td>{product.productName}</td>
                          <td>{product.barcode}</td>
                          <td>{product.quantity}</td>
                          <td>{product.unitPrice}</td>
                          <td>{product.totalPrice}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            ) : (
              <p>Select a bill to inspect its sales record.</p>
            )}
          </div>
        </div>
      )}
    </section>
  );
};

export default SalesPage;

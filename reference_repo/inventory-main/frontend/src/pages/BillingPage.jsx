import { useState } from "react";
import { checkoutCart, scanProductByBarcode } from "../features/billing/services/billingApi.js";

const BillingPage = () => {
  const [barcode, setBarcode] = useState("");
  const [cart, setCart] = useState([]);
  const [error, setError] = useState("");
  const [isScanning, setIsScanning] = useState(false);
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [billData, setBillData] = useState(null);

  const handleScan = async (event) => {
    event.preventDefault();

    if (!barcode.trim()) {
      return;
    }

    try {
      setIsScanning(true);
      setError("");
      const product = await scanProductByBarcode(barcode.trim());

      setCart((currentCart) => {
        const existingItem = currentCart.find((item) => item.productId === product._id);

        if (existingItem) {
          return currentCart.map((item) =>
            item.productId === product._id ? { ...item, quantity: item.quantity + 1 } : item
          );
        }

        return [
          ...currentCart,
          {
            productId: product._id,
            name: product.name,
            barcode: product.barcode,
            price: product.price,
            cost: product.cost,
            stock: product.stock,
            quantity: 1
          }
        ];
      });

      setBarcode("");
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Scan failed");
    } finally {
      setIsScanning(false);
    }
  };

  const updateQuantity = (productId, nextQuantity) => {
    if (nextQuantity <= 0) {
      setCart((currentCart) => currentCart.filter((item) => item.productId !== productId));
      return;
    }

    setCart((currentCart) =>
      currentCart.map((item) => (item.productId === productId ? { ...item, quantity: nextQuantity } : item))
    );
  };

  const handleCheckout = async () => {
    if (!cart.length) {
      return;
    }

    try {
      setIsCheckingOut(true);
      setError("");
      const result = await checkoutCart(
        cart.map((item) => ({
          productId: item.productId,
          quantity: item.quantity
        }))
      );
      setBillData(result);
      setCart([]);
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Checkout failed");
    } finally {
      setIsCheckingOut(false);
    }
  };

  const totalBill = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const totalProfit = cart.reduce((sum, item) => sum + (item.price - item.cost) * item.quantity, 0);

  return (
    <section className="dashboard-panel">
      <h2>Billing Counter</h2>
      <p>Scan a barcode or type it manually, add items to the cart, then complete checkout like a supermarket biller.</p>
      <form className="billing-scan" onSubmit={handleScan}>
        <input
          value={barcode}
          onChange={(event) => setBarcode(event.target.value)}
          placeholder="Scan or type barcode"
        />
        <button type="submit" className="btn-primary" disabled={isScanning}>
          {isScanning ? "Scanning..." : "Add To Cart"}
        </button>
      </form>
      {error ? <p className="error-text">{error}</p> : null}
      <div className="billing-layout">
        <div className="panel-card">
          <h3>Current Cart</h3>
          {cart.length ? (
            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Barcode</th>
                    <th>Price</th>
                    <th>Qty</th>
                    <th>Total</th>
                  </tr>
                </thead>
                <tbody>
                  {cart.map((item) => (
                    <tr key={item.productId}>
                      <td>{item.name}</td>
                      <td>{item.barcode}</td>
                      <td>{item.price}</td>
                      <td>
                        <div className="action-row">
                          <button
                            type="button"
                            className="table-button"
                            onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                          >
                            -
                          </button>
                          <span>{item.quantity}</span>
                          <button
                            type="button"
                            className="table-button"
                            onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                          >
                            +
                          </button>
                        </div>
                      </td>
                      <td>{item.price * item.quantity}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p>No products in the cart yet.</p>
          )}
        </div>
        <div className="panel-card">
          <h3>Checkout Summary</h3>
          <p>Total Bill: {totalBill}</p>
          <p>Items Count: {cart.reduce((sum, item) => sum + item.quantity, 0)}</p>
          <button
            type="button"
            className="btn-primary"
            disabled={!cart.length || isCheckingOut}
            onClick={handleCheckout}
          >
            {isCheckingOut ? "Checking Out..." : "Checkout"}
          </button>
        </div>
      </div>
      {billData ? (
        <div className="panel-card bill-card">
          <h3>Generated Bill</h3>
          <p>Bill Number: {billData.billNumber}</p>
          <p>Checkout Time: {billData.checkoutAt}</p>
          <p>Total Amount: {billData.totalAmount}</p>
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Qty</th>
                  <th>Unit Price</th>
                  <th>Line Total</th>
                  <th>Remaining Stock</th>
                </tr>
              </thead>
              <tbody>
                {billData.items.map((item) => (
                  <tr key={`${billData.billNumber}-${item.productId}`}>
                    <td>{item.name}</td>
                    <td>{item.quantity}</td>
                    <td>{item.unitPrice}</td>
                    <td>{item.lineTotal}</td>
                    <td>{item.remainingStock}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : null}
    </section>
  );
};

export default BillingPage;

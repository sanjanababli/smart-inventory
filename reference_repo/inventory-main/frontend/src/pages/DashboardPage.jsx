import { useEffect, useState } from "react";
import { Bar, Line } from "react-chartjs-2";
import {
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Legend,
  LineElement,
  LinearScale,
  PointElement,
  Title,
  Tooltip
} from "chart.js";
import { useAuth } from "../context/AuthContext.jsx";
import {
  fetchDailySalesReport,
  fetchTopProductsReport,
  fetchTotalProfitReport
} from "../features/reports/services/reportsApi.js";

ChartJS.register(CategoryScale, LinearScale, BarElement, PointElement, LineElement, Title, Tooltip, Legend);

const DashboardPage = ({ setCurrentPage }) => {
  const { user } = useAuth();
  const [summary, setSummary] = useState(null);
  const [dailySales, setDailySales] = useState([]);
  const [topProducts, setTopProducts] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        setError("");
        const [summaryData, dailyData, topProductsData] = await Promise.all([
          fetchTotalProfitReport(),
          fetchDailySalesReport(),
          fetchTopProductsReport()
        ]);
        setSummary(summaryData);
        setDailySales(dailyData.slice(-7));
        setTopProducts(topProductsData.slice(0, 5));
      } catch (requestError) {
        setError(requestError.response?.data?.message || "Failed to load dashboard data");
      }
    };

    loadDashboard();
  }, []);

  const salesTrendData = {
    labels: dailySales.map((item) => `${item._id.day}/${item._id.month}`),
    datasets: [
      {
        label: "Sales Trend",
        data: dailySales.map((item) => item.totalSales),
        borderColor: "#fca311",
        backgroundColor: "rgba(252, 163, 17, 0.2)",
        tension: 0.35
      }
    ]
  };

  const topProductsData = {
    labels: topProducts.map((item) => item.productName),
    datasets: [
      {
        label: "Top Products",
        data: topProducts.map((item) => item.totalQuantitySold),
        backgroundColor: ["#14213d", "#fca311", "#e76f51", "#2a9d8f", "#8d99ae"]
      }
    ]
  };

  return (
    <section className="dashboard-panel">
      <h2>Dashboard</h2>
      <div className="info-card">
        <p>Name: {user?.name}</p>
        <p>Email: {user?.email}</p>
        <p>Role: {user?.role}</p>
      </div>
      {error ? <p className="error-text">{error}</p> : null}
      {summary ? (
        <>
          <div className="stats-grid">
            <div className="stats-card">
              <span>Total Products</span>
              <strong>{summary.totalProducts}</strong>
            </div>
            <div className="stats-card">
              <span>Total Sales</span>
              <strong>{summary.totalSales}</strong>
            </div>
            <div className="stats-card">
              <span>Total Profit</span>
              <strong>{summary.totalProfit}</strong>
            </div>
            <div className="stats-card">
              <span>Low Stock Alerts</span>
              <strong>{summary.lowStockAlertsCount}</strong>
            </div>
          </div>
          <div className="charts-grid">
            <div className="panel-card">
              <h3>Sales Trend</h3>
              <Line data={salesTrendData} />
            </div>
            <div className="panel-card">
              <h3>Top Products</h3>
              <Bar data={topProductsData} />
            </div>
          </div>
          <div className="panel-card">
            <h3>Low Stock Alerts</h3>
            {summary.lowStockAlerts.length ? (
              <div className="table-wrapper">
                <table>
                  <thead>
                    <tr>
                      <th>Product</th>
                      <th>Barcode</th>
                      <th>Stock</th>
                      <th>Threshold</th>
                    </tr>
                  </thead>
                  <tbody>
                    {summary.lowStockAlerts.map((alert) => (
                      <tr key={alert._id}>
                        <td>{alert.productName}</td>
                        <td>{alert.barcode}</td>
                        <td>{alert.currentStock}</td>
                        <td>{alert.threshold}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p>No low stock alerts right now.</p>
            )}
          </div>
        </>
      ) : (
        <p>Loading dashboard...</p>
      )}
      <button type="button" className="btn-primary" onClick={() => setCurrentPage("inventory")}>
        Open Inventory
      </button>
      <button type="button" className="btn-secondary" onClick={() => setCurrentPage("products")}>
        Manage Products
      </button>
      <button type="button" className="btn-secondary" onClick={() => setCurrentPage("billing")}>
        Open Billing Counter
      </button>
      <button type="button" className="btn-secondary" onClick={() => setCurrentPage("sales")}>
        View Sales Records
      </button>
      <button type="button" className="btn-secondary" onClick={() => setCurrentPage("reports")}>
        Open Reports
      </button>
    </section>
  );
};

export default DashboardPage;

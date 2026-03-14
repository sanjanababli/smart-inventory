import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext.jsx";
import { Bar } from "react-chartjs-2";
import {
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Legend,
  LinearScale,
  LineElement,
  PointElement,
  Title,
  Tooltip
} from "chart.js";
import {
  fetchDailySalesReport,
  fetchMonthlySalesReport,
  fetchTopProductsReport,
  fetchTotalProfitReport
} from "../features/reports/services/reportsApi.js";
import { exportReportsToExcel, exportReportsToPdf } from "../features/reports/utils/exportReports.js";

ChartJS.register(CategoryScale, LinearScale, BarElement, PointElement, LineElement, Title, Tooltip, Legend);

const ReportsPage = ({ setCurrentPage }) => {
  const { user, logout } = useAuth();
  const [summary, setSummary] = useState(null);
  const [dailySales, setDailySales] = useState([]);
  const [monthlySales, setMonthlySales] = useState([]);
  const [topProducts, setTopProducts] = useState([]);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadReports = async () => {
      try {
        setIsLoading(true);
        setError("");
        const [summaryData, dailyData, monthlyData, topProductsData] = await Promise.all([
          fetchTotalProfitReport(),
          fetchDailySalesReport(),
          fetchMonthlySalesReport(),
          fetchTopProductsReport()
        ]);

        setSummary(summaryData);
        setDailySales(dailyData);
        setMonthlySales(monthlyData);
        setTopProducts(topProductsData);
      } catch (requestError) {
        setError(requestError.response?.data?.message || "Failed to load reports");
      } finally {
        setIsLoading(false);
      }
    };

    loadReports();
  }, []);

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { labels: { color: "rgba(255, 255, 255, 0.7)" } },
    },
    scales: {
      x: { ticks: { color: "rgba(255, 255, 255, 0.5)" }, grid: { color: "rgba(255, 255, 255, 0.05)" } },
      y: { ticks: { color: "rgba(255, 255, 255, 0.5)" }, grid: { color: "rgba(255, 255, 255, 0.05)" } }
    }
  };

  const dailyChartData = {
    labels: dailySales.map((item) => `${item._id.day}/${item._id.month}`),
    datasets: [
      {
        label: "Daily Sales",
        data: dailySales.map((item) => item.totalSales),
        backgroundColor: "#a78bfa"
      }
    ]
  };

  const monthlyChartData = {
    labels: monthlySales.map((item) => `${item._id.month}/${item._id.year}`),
    datasets: [
      {
        label: "Monthly Profit",
        data: monthlySales.map((item) => item.totalProfit),
        backgroundColor: "#34d399"
      }
    ]
  };

  return (
    <div className="db-root">
      {/* SIDEBAR */}
      <aside className="db-sidebar">
        <div className="db-logo">
          <div className="db-logo-icon">S</div>
          <span>StockSense</span>
        </div>
        <nav className="db-nav">
          <button className="db-nav-item" onClick={() => setCurrentPage(null)}>
            <span className="db-nav-icon">⊞</span><span>Dashboard</span>
          </button>
          <button className="db-nav-item" onClick={() => setCurrentPage("products")}>
            <span className="db-nav-icon">🏷️</span><span>Products</span>
          </button>
          <button className="db-nav-item" onClick={() => setCurrentPage("billing")}>
            <span className="db-nav-icon">🧾</span><span>Billing</span>
          </button>
          <button className="db-nav-item" onClick={() => setCurrentPage("sales")}>
            <span className="db-nav-icon">📊</span><span>Sales</span>
          </button>
          <button className="db-nav-item active" onClick={() => setCurrentPage("reports")}>
            <span className="db-nav-icon">📋</span><span>Reports</span>
          </button>
          {(user?.role === "owner" || user?.role === "admin") && (
            <button className="db-nav-item" onClick={() => setCurrentPage("staff")}>
              <span className="db-nav-icon">👥</span><span>Staff</span>
            </button>
          )}
          <button 
            className="db-nav-item" 
            onClick={logout} 
            style={{ marginTop: "auto", color: "rgba(248,113,113,0.8)" }}
          >
            <span className="db-nav-icon">🚪</span><span>Logout</span>
          </button>
        </nav>
        <div className="db-user-pill">
          <div className="db-avatar">{user?.name?.[0]?.toUpperCase() || "U"}</div>
          <div>
            <div className="db-user-name">{user?.name || "User"}</div>
            <div className="db-user-role">{user?.role || "staff"}</div>
          </div>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="db-main">
        <div className="pp-header">
          <h1 className="pp-title">Reports</h1>
          <div className="pp-header-actions">
            <button
              type="button"
              className="pp-btn-secondary"
              onClick={() => exportReportsToPdf({ summary, dailySales, topProducts })}
              disabled={!summary || isLoading}
            >
              📄 Export PDF
            </button>
            <button
              type="button"
              className="pp-btn-primary"
              onClick={() => exportReportsToExcel({ dailySales, monthlySales, topProducts })}
              disabled={!summary || isLoading}
            >
              📊 Export Excel
            </button>
          </div>
        </div>

        {error && <div className="pp-form-error" style={{ marginBottom: "1rem" }}>{error}</div>}

        {isLoading || !summary ? (
          <div className="pp-loading">
            <div className="pp-spinner" />
            Loading reports...
          </div>
        ) : (
          <>
            <div className="db-stats-row">
              <div className="db-stat-card">
                <div className="db-stat-icon" style={{ background: "rgba(167,139,250,0.2)" }}>💰</div>
                <div>
                  <div className="db-stat-label">Total Sales</div>
                  <div className="db-stat-value">₹{summary.totalSales?.toLocaleString("en-IN") || 0}</div>
                </div>
              </div>
              <div className="db-stat-card">
                <div className="db-stat-icon" style={{ background: "rgba(52,211,153,0.2)" }}>📈</div>
                <div>
                  <div className="db-stat-label">Total Profit</div>
                  <div className="db-stat-value">₹{summary.totalProfit?.toLocaleString("en-IN") || 0}</div>
                </div>
              </div>
              <div className="db-stat-card">
                <div className="db-stat-icon" style={{ background: "rgba(96,165,250,0.2)" }}>🏷️</div>
                <div>
                  <div className="db-stat-label">Total Items Sold</div>
                  <div className="db-stat-value">{summary.totalItemsSold?.toLocaleString() || 0}</div>
                </div>
              </div>
              <div className="db-stat-card">
                <div className="db-stat-icon" style={{ background: "rgba(244,114,182,0.2)" }}>⚠️</div>
                <div>
                  <div className="db-stat-label">Low Stock Alerts</div>
                  <div className="db-stat-value">{summary.lowStockAlertsCount || 0}</div>
                </div>
              </div>
            </div>

            <div className="db-charts-row" style={{ marginTop: "1.5rem" }}>
              <div className="db-glass-panel" style={{ flex: 1, height: "300px" }}>
                <div className="db-panel-header">
                  <div className="db-panel-title">Daily Sales</div>
                </div>
                <div style={{ height: "230px" }}>
                  <Bar data={dailyChartData} options={chartOptions} />
                </div>
              </div>
              <div className="db-glass-panel" style={{ flex: 1, height: "300px" }}>
                <div className="db-panel-header">
                  <div className="db-panel-title">Monthly Profit</div>
                </div>
                <div style={{ height: "230px" }}>
                  <Bar data={monthlyChartData} options={chartOptions} />
                </div>
              </div>
            </div>
          </>
        )}
      </main>
    </div>
  );
};

export default ReportsPage;

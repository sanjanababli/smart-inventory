import { useEffect, useState } from "react";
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

const ReportsPage = () => {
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

  const dailyChartData = {
    labels: dailySales.map((item) => `${item._id.day}/${item._id.month}`),
    datasets: [
      {
        label: "Daily Sales",
        data: dailySales.map((item) => item.totalSales),
        backgroundColor: "#fca311"
      }
    ]
  };

  const monthlyChartData = {
    labels: monthlySales.map((item) => `${item._id.month}/${item._id.year}`),
    datasets: [
      {
        label: "Monthly Profit",
        data: monthlySales.map((item) => item.totalProfit),
        backgroundColor: "#14213d"
      }
    ]
  };

  return (
    <section className="dashboard-panel">
      <div className="page-header">
        <div>
          <h2>Reports</h2>
          <p>Export sales data and review sales/profit trends for the inventory system.</p>
        </div>
        <div className="action-row">
          <button
            type="button"
            className="btn-secondary"
            onClick={() => exportReportsToPdf({ summary, dailySales, topProducts })}
            disabled={!summary}
          >
            Export PDF
          </button>
          <button
            type="button"
            className="btn-primary"
            onClick={() => exportReportsToExcel({ dailySales, monthlySales, topProducts })}
            disabled={!summary}
          >
            Export Excel
          </button>
        </div>
      </div>
      {error ? <p className="error-text">{error}</p> : null}
      {isLoading || !summary ? (
        <p>Loading reports...</p>
      ) : (
        <>
          <div className="stats-grid">
            <div className="stats-card">
              <span>Total Sales</span>
              <strong>{summary.totalSales}</strong>
            </div>
            <div className="stats-card">
              <span>Total Profit</span>
              <strong>{summary.totalProfit}</strong>
            </div>
            <div className="stats-card">
              <span>Total Items Sold</span>
              <strong>{summary.totalItemsSold}</strong>
            </div>
            <div className="stats-card">
              <span>Low Stock Alerts</span>
              <strong>{summary.lowStockAlertsCount}</strong>
            </div>
          </div>
          <div className="charts-grid">
            <div className="panel-card">
              <h3>Daily Sales</h3>
              <Bar data={dailyChartData} />
            </div>
            <div className="panel-card">
              <h3>Monthly Profit</h3>
              <Bar data={monthlyChartData} />
            </div>
          </div>
        </>
      )}
    </section>
  );
};

export default ReportsPage;

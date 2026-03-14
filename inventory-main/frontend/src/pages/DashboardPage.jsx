import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext.jsx";
import { API } from "../services/api.js";
import {
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell
} from "recharts";

// ── helpers ────────────────────────────────────────────────────────────────

const groupByDay = (sales) => {
  const map = {};
  sales.forEach((s) => {
    // Graceful check in case date is missing/invalid
    if (!s.date) return;
    const dateObj = new Date(s.date);
    if (isNaN(dateObj.getTime())) return;

    const day = dateObj.toLocaleDateString("en-IN", { weekday: "short" });
    if (!map[day]) map[day] = { day, revenue: 0, profit: 0 };
    map[day].revenue += (s.totalAmount || 0);
    map[day].profit  += (s.totalProfit || 0);
  });
  return Object.values(map).slice(-7);
};
 
const groupByCategory = (products) => {
  const map = {};
  products.forEach((p) => {
    if (!map[p.category]) map[p.category] = 0;
    map[p.category] += p.price * p.stock;
  });
  const colors = ["#a78bfa", "#34d399", "#60a5fa", "#f472b6", "#fbbf24"];
  const total = Object.values(map).reduce((a, b) => a + b, 0) || 1;
  return Object.entries(map).map(([name, val], i) => ({
    name,
    value: Math.round((val / total) * 100),
    color: colors[i % colors.length],
  }));
};
 
const getLowStock = (products) =>
  products
    .filter((p) => p.stock <= p.threshold)
    .sort((a, b) => a.stock - b.stock)
    .slice(0, 4)
    .map((p) => ({
      name: p.name,
      sku: p.barcode,
      stock: p.stock,
      max: p.threshold * 4 || 100,
      urgency: p.stock === 0 ? "critical" : p.stock <= p.threshold / 2 ? "warning" : "low",
    }));
 
const getRecentSales = (sales) =>
  [...sales]
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, 5)
    .map((s) => ({
      id: s.billNumber,
      item: `${s.totalItems || 0} items`,
      amount: `₹${(s.totalAmount || 0).toLocaleString("en-IN")}`,
      profit: `₹${(s.totalProfit || 0).toLocaleString("en-IN")}`,
    }));
 
// ── sub-components ─────────────────────────────────────────────────────────
const StatCard = ({ label, value, sub, color, icon }) => (
  <div className="db-stat-card">
    <div className="db-stat-icon" style={{ background: color }}>{icon}</div>
    <div>
      <div className="db-stat-label">{label}</div>
      <div className="db-stat-value">{value}</div>
      {sub && <div className="db-stat-sub">{sub}</div>}
    </div>
  </div>
);
 
const Spinner = () => (
  <div style={{ display:"flex", alignItems:"center", justifyContent:"center", height:120, color:"rgba(255,255,255,0.3)", fontSize:"0.85rem" }}>
    Loading...
  </div>
);
 
// ── main ───────────────────────────────────────────────────────────────────
const DashboardPage = ({ setCurrentPage }) => {
  const { user, logout } = useAuth();
  const [sales,    setSales]    = useState([]);
  const [products, setProducts] = useState([]);
  const [loading,  setLoading]  = useState(true);
 
  const isPrivileged = user?.role === "owner" || user?.role === "admin";
 
  useEffect(() => {
    const load = async () => {
      try {
        const [salesRes, productsRes] = await Promise.all([
          API.get("/sales"),
          API.get("/products"),
        ]);
        
        // Backend returns { data: [...] }
        setSales(salesRes.data?.data || []);
        setProducts(productsRes.data?.data || []);
      } catch (e) {
        console.error("Dashboard fetch error details:", {
          message: e.message,
          response: e.response?.data
        });
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);
 
  // computed
  const today        = new Date().toDateString();
  const todaySales   = sales.filter((s) => {
    if (!s.date) return false;
    const d = new Date(s.date);
    return !isNaN(d.getTime()) && d.toDateString() === today;
  });
  const todayRevenue = todaySales.reduce((a, s) => a + (s.totalAmount || 0), 0);
  const todayProfit  = todaySales.reduce((a, s) => a + (s.totalProfit || 0), 0);
  const totalOrders  = todaySales.length;
  const lowStockCount = products.filter((p) => (p.stock || 0) <= (p.threshold || 0)).length;
 
  const chartData    = groupByDay(sales);
  const categoryData = groupByCategory(products);
  const lowStock     = getLowStock(products);
  const recentSales  = getRecentSales(sales);
 
  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
 
  return (
    <div className="db-root">
 
      {/* SIDEBAR */}
      <aside className="db-sidebar">
        <div className="db-logo">
          <div className="db-logo-icon">S</div>
          <span>StockSense</span>
        </div>
        <nav className="db-nav">
          {[
            { icon: "⊞", label: "Dashboard",  page: null        },
            // { icon: "📦", label: "Inventory",  page: "inventory" },
            { icon: "🏷️", label: "Products",   page: "products"  },
            { icon: "🧾", label: "Billing",    page: "billing"   },
            { icon: "📊", label: "Sales",      page: "sales"     },
          ].map(({ icon, label, page }) => (
            <button
              key={label}
              className={`db-nav-item ${page === null ? "active" : ""}`}
              onClick={() => page && setCurrentPage(page) || (!page && setCurrentPage(null))}
            >
              <span className="db-nav-icon">{icon}</span>
              <span>{label}</span>
            </button>
          ))}
          <button className="db-nav-item" onClick={() => setCurrentPage("reports")}>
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
 
      {/* MAIN */}
      <main className="db-main">
 
        <div className="db-topbar">
          <div>
            <div className="db-greeting">{greeting}, {user?.name?.split(" ")[0] || "there"} 👋</div>
            <div className="db-subgreeting">Here's what's happening in your store today.</div>
          </div>
          <button className="db-action-btn" onClick={() => setCurrentPage("billing")}>
            + New Sale
          </button>
        </div>
 
        {loading ? <Spinner /> : (
          <>
            {/* STAT CARDS */}
            <div className="db-stats-row">
              <StatCard
                label="Today's Revenue"
                value={`₹${(todayRevenue || 0).toLocaleString("en-IN")}`}
                sub={`${totalOrders} orders today`}
                color="rgba(167,139,250,0.2)"
                icon="💰"
              />
              <StatCard
                label="Today's Orders"
                value={totalOrders}
                sub="from sales records"
                color="rgba(52,211,153,0.2)"
                icon="🛒"
              />
              <StatCard
                label="Today's Profit"
                value={`₹${(todayProfit || 0).toLocaleString("en-IN")}`}
                sub={todayRevenue > 0 ? `${Math.round((todayProfit / todayRevenue) * 100)}% margin` : "no sales yet"}
                color="rgba(96,165,250,0.2)"
                icon="📈"
              />
              <StatCard
                label="Low Stock Items"
                value={lowStockCount}
                sub={lowStockCount > 0 ? "needs attention" : "all stocked up"}
                color="rgba(244,114,182,0.2)"
                icon="⚠️"
              />
            </div>
 
            {/* CHARTS */}
            <div className="db-charts-row">
              <div className="db-glass-panel db-chart-main">
                <div className="db-panel-header">
                  <div>
                    <div className="db-panel-title">Revenue & Profit</div>
                    <div className="db-panel-sub">Last 7 days</div>
                  </div>
                </div>
                {chartData.length === 0 ? (
                  <div className="db-empty">No sales data yet — make your first sale!</div>
                ) : (
                  <ResponsiveContainer width="100%" height={180}>
                    <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                      <defs>
                        <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%"  stopColor="#a78bfa" stopOpacity={0.3} />
                          <stop offset="95%" stopColor="#a78bfa" stopOpacity={0} />
                        </linearGradient>
                        <linearGradient id="profGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%"  stopColor="#34d399" stopOpacity={0.3} />
                          <stop offset="95%" stopColor="#34d399" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <XAxis dataKey="day" tick={{ fill:"rgba(255,255,255,0.4)", fontSize:11 }} axisLine={false} tickLine={false} />
                      <YAxis tick={{ fill:"rgba(255,255,255,0.4)", fontSize:11 }} axisLine={false} tickLine={false} />
                      <Tooltip
                        contentStyle={{ background:"rgba(20,25,35,0.95)", border:"1px solid rgba(255,255,255,0.1)", borderRadius:10, color:"#fff", fontSize:12 }}
                        formatter={(val) => `₹${(val || 0).toLocaleString("en-IN")}`}
                      />
                      <Area type="monotone" dataKey="revenue" stroke="#a78bfa" strokeWidth={2} fill="url(#revGrad)" />
                      <Area type="monotone" dataKey="profit"  stroke="#34d399" strokeWidth={2} fill="url(#profGrad)" />
                    </AreaChart>
                  </ResponsiveContainer>
                )}
                <div className="db-chart-legend">
                  <span><span style={{background:"#a78bfa"}} className="db-legend-dot"/>Revenue</span>
                  <span><span style={{background:"#34d399"}} className="db-legend-dot"/>Profit</span>
                </div>
              </div>
 
              <div className="db-glass-panel db-chart-side">
                <div className="db-panel-title">Categories</div>
                <div className="db-panel-sub" style={{marginBottom:"1rem"}}>Stock value split</div>
                {categoryData.length === 0 ? (
                  <div className="db-empty">No products yet</div>
                ) : (
                  <>
                    <PieChart width={140} height={140}>
                      <Pie data={categoryData} cx={65} cy={65} innerRadius={42} outerRadius={65} dataKey="value" strokeWidth={0}>
                        {categoryData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                      </Pie>
                    </PieChart>
                    <div className="db-donut-legend">
                      {categoryData.map((c) => (
                        <div key={c.name} className="db-donut-row">
                          <span className="db-legend-dot" style={{background: c.color}} />
                          <span className="db-donut-label">{c.name}</span>
                          <span className="db-donut-val">{c.value}%</span>
                        </div>
                      ))}
                    </div>
                  </>
                )}
              </div>
            </div>
 
            {/* BOTTOM ROW */}
            <div className="db-bottom-row">
              <div className="db-glass-panel">
                <div className="db-panel-header">
                  <div className="db-panel-title">Low Stock Alerts</div>
                  {/* <button className="db-view-all" onClick={() => setCurrentPage("")}>View All →</button> */}
                </div>
                {lowStock.length === 0 ? (
                  <div className="db-empty">✅ All products are well stocked</div>
                ) : lowStock.map((item) => (
                  <div key={item.sku} className="db-stock-row">
                    <div>
                      <div className="db-stock-name">{item.name}</div>
                      <div className="db-stock-sku">{item.sku}</div>
                    </div>
                    <div className="db-stock-right">
                      <span className={`db-urgency db-urgency--${item.urgency}`}>{item.stock} left</span>
                      <div className="db-stock-bar">
                        <div
                          className={`db-stock-fill db-stock-fill--${item.urgency}`}
                          style={{ width: `${Math.min((item.stock / item.max) * 100, 100)}%` }}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
 
              <div className="db-glass-panel">
                <div className="db-panel-header">
                  <div className="db-panel-title">Recent Sales</div>
                  <button className="db-view-all" onClick={() => setCurrentPage("sales")}>View All →</button>
                </div>
                {recentSales.length === 0 ? (
                  <div className="db-empty">No sales recorded yet</div>
                ) : (
                  <table className="db-table">
                    <thead>
                      <tr>
                        <th>Bill No.</th>
                        <th>Item</th>
                        <th>Amount</th>
                        <th>Profit</th>
                      </tr>
                    </thead>
                    <tbody>
                      {recentSales.map((s) => (
                        <tr key={s.id}>
                          <td className="db-order-id">{s.id}</td>
                          <td>{s.item}</td>
                          <td>{s.amount}</td>
                          <td style={{color:"#34d399"}}>{s.profit}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </div>
 
            {/* REPORTS HINT — owner/admin only */}
            {isPrivileged && (
              <div className="db-reports-hint">
                <span>📋 You have access to detailed reports — daily sales, monthly trends, top products & profit analysis</span>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
};
 
export default DashboardPage;
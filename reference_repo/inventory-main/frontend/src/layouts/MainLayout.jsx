import { useAuth } from "../context/AuthContext.jsx";

const MainLayout = ({ children, currentPage, isAuthenticated, setCurrentPage }) => {
  const { logout, user } = useAuth();

  const handleLogout = () => {
    logout();
    setCurrentPage("login");
  };

  return (
    <div className="app-shell">
      <header className="topbar">
        <h1>Smart Inventory</h1>
        <nav>
          {isAuthenticated ? (
            <>
              <button
                type="button"
                className={currentPage === "dashboard" ? "nav-link active" : "nav-link"}
                onClick={() => setCurrentPage("dashboard")}
              >
                Dashboard
              </button>
              {user?.role !== "staff" && (
                <>
                  <button
                    type="button"
                    className={currentPage === "inventory" ? "nav-link active" : "nav-link"}
                    onClick={() => setCurrentPage("inventory")}
                  >
                    Inventory
                  </button>
                  <button
                    type="button"
                    className={currentPage === "products" ? "nav-link active" : "nav-link"}
                    onClick={() => setCurrentPage("products")}
                  >
                    Products
                  </button>
                </>
              )}
              <button
                type="button"
                className={currentPage === "billing" ? "nav-link active" : "nav-link"}
                onClick={() => setCurrentPage("billing")}
              >
                Billing
              </button>
              <button
                type="button"
                className={currentPage === "sales" ? "nav-link active" : "nav-link"}
                onClick={() => setCurrentPage("sales")}
              >
                Sales
              </button>
              {user?.role !== "staff" && (
                <button
                  type="button"
                  className={currentPage === "reports" ? "nav-link active" : "nav-link"}
                  onClick={() => setCurrentPage("reports")}
                >
                  Reports
                </button>
              )}
              {(user?.role === "owner" || user?.role === "admin") && (
                <button
                  type="button"
                  className={currentPage === "staff-registration" ? "nav-link active" : "nav-link"}
                  onClick={() => setCurrentPage("staff-registration")}
                >
                  Manage Staff
                </button>
              )}
              <button type="button" className="nav-button" onClick={handleLogout}>
                Logout
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                className={currentPage === "login" ? "nav-link active" : "nav-link"}
                onClick={() => setCurrentPage("login")}
              >
                Login
              </button>
              <button
                type="button"
                className={currentPage === "register" ? "nav-link active" : "nav-link"}
                onClick={() => setCurrentPage("register")}
              >
                Register
              </button>
            </>
          )}
        </nav>
      </header>
      <main>{children}</main>
    </div>
  );
};

export default MainLayout;

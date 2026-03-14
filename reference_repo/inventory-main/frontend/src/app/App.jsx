import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext.jsx";
import MainLayout from "../layouts/MainLayout.jsx";
import BillingPage from "../pages/BillingPage.jsx";
import DashboardPage from "../pages/DashboardPage.jsx";
import InventoryPage from "../pages/InventoryPage.jsx";
import LoginPage from "../pages/LoginPage.jsx";
import ProductsPage from "../pages/ProductsPage.jsx";
import ReportsPage from "../pages/ReportsPage.jsx";
import RegisterPage from "../pages/RegisterPage.jsx";
import SalesPage from "../pages/SalesPage.jsx";
import StaffRegistrationPage from "../pages/StaffRegistrationPage.jsx";

const App = () => {
  const { isAuthenticated, user } = useAuth();
  const isStaff = user?.role === "staff";
  
  const [currentPage, setCurrentPage] = useState(() => {
    if (!isAuthenticated) return "login";
    return isStaff ? "sales" : "dashboard";
  });

  useEffect(() => {
    if (!isAuthenticated && currentPage !== "register") {
      setCurrentPage("login");
    }

    if (isAuthenticated) {
      if (currentPage === "login" || currentPage === "register" || (isStaff && currentPage === "dashboard")) {
        setCurrentPage(isStaff ? "sales" : "dashboard");
      }
    }
  }, [currentPage, isAuthenticated, isStaff]);

  const renderPage = () => {
    if (!isAuthenticated && currentPage === "register") {
      return <RegisterPage setCurrentPage={setCurrentPage} />;
    }

    if (!isAuthenticated) {
      return <LoginPage setCurrentPage={setCurrentPage} />;
    }

    if (currentPage === "inventory" && !isStaff) {
      return <InventoryPage />;
    }

    if (currentPage === "products" && !isStaff) {
      return <ProductsPage />;
    }

    if (currentPage === "billing") {
      return <BillingPage />;
    }

    if (currentPage === "sales") {
      return <SalesPage />;
    }

    if (currentPage === "reports" && !isStaff) {
      return <ReportsPage />;
    }

    if (currentPage === "staff-registration" && (user?.role === "owner" || user?.role === "admin")) {
      return <StaffRegistrationPage />;
    }

    return <DashboardPage setCurrentPage={setCurrentPage} />;
  };

  return (
    <MainLayout currentPage={currentPage} isAuthenticated={isAuthenticated} setCurrentPage={setCurrentPage}>
      {renderPage()}
    </MainLayout>
  );
};

export default App;

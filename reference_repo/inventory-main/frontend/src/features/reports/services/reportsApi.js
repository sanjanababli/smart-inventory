import { API } from "../../../services/api.js";

export const fetchDailySalesReport = async () => {
  const response = await API.get("/reports/daily-sales");
  return response.data.data;
};

export const fetchMonthlySalesReport = async () => {
  const response = await API.get("/reports/monthly-sales");
  return response.data.data;
};

export const fetchTopProductsReport = async () => {
  const response = await API.get("/reports/top-products");
  return response.data.data;
};

export const fetchTotalProfitReport = async () => {
  const response = await API.get("/reports/total-profit");
  return response.data.data;
};

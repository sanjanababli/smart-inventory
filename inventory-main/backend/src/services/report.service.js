import { Product } from "../models/Product.js";
import { SoldProduct } from "../models/SoldProduct.js";
import { StockAlert } from "../models/StockAlert.js";
import { Bill } from "../models/Bill.js";

export const getDailySalesReport = async () => {
  return SoldProduct.aggregate([
    {
      $group: {
        _id: {
          year: { $year: "$date" },
          month: { $month: "$date" },
          day: { $dayOfMonth: "$date" }
        },
        totalSales: { $sum: "$totalPrice" },
        totalProfit: { $sum: "$profit" },
        totalItems: { $sum: "$quantity" }
      }
    },
    {
      $sort: {
        "_id.year": 1,
        "_id.month": 1,
        "_id.day": 1
      }
    }
  ]);
};

export const getMonthlySalesReport = async () => {
  return SoldProduct.aggregate([
    {
      $group: {
        _id: {
          year: { $year: "$date" },
          month: { $month: "$date" }
        },
        totalSales: { $sum: "$totalPrice" },
        totalProfit: { $sum: "$profit" },
        totalItems: { $sum: "$quantity" }
      }
    },
    {
      $sort: {
        "_id.year": 1,
        "_id.month": 1
      }
    }
  ]);
};

export const getTopProductsReport = async () => {
  return SoldProduct.aggregate([
    {
      $group: {
        _id: "$productId",
        productName: { $first: "$productName" },
        barcode: { $first: "$barcode" },
        totalQuantitySold: { $sum: "$quantity" },
        totalSales: { $sum: "$totalPrice" },
        totalProfit: { $sum: "$profit" }
      }
    },
    {
      $sort: {
        totalQuantitySold: -1
      }
    },
    {
      $limit: 10
    }
  ]);
};

export const getTotalProfitReport = async () => {
  const [salesSummary] = await SoldProduct.aggregate([
    {
      $group: {
        _id: null,
        totalSales: { $sum: "$totalPrice" },
        totalProfit: { $sum: "$profit" },
        totalItemsSold: { $sum: "$quantity" }
      }
    }
  ]);

  const [totalProducts, lowStockAlertsCount, lowStockAlerts] = await Promise.all([
    Product.countDocuments(),
    StockAlert.countDocuments({ status: "active" }),
    StockAlert.find({ status: "active" }).sort({ currentStock: 1, lastTriggeredAt: -1 }).limit(10)
  ]);

  return {
    totalProducts,
    totalSales: salesSummary?.totalSales ?? 0,
    totalProfit: salesSummary?.totalProfit ?? 0,
    totalItemsSold: salesSummary?.totalItemsSold ?? 0,
    lowStockAlertsCount,
    lowStockAlerts
  };
};

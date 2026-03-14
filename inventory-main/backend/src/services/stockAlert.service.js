import { StockAlert } from "../models/StockAlert.js";

export const syncStockAlert = async (product) => {
  const existingAlert = await StockAlert.findOne({ productId: product._id });
  const payload = {
    productId: product._id,
    productName: product.name,
    barcode: product.barcode,
    currentStock: product.stock,
    threshold: product.threshold
  };

  if (product.stock <= product.threshold) {
    await StockAlert.findOneAndUpdate(
      { productId: product._id },
      {
        ...payload,
        status: "active",
        lastTriggeredAt: new Date(),
        resolvedAt: null
      },
      { upsert: true, new: true, runValidators: true }
    );

    return;
  }

  if (existingAlert) {
    await StockAlert.findOneAndUpdate(
      { productId: product._id },
      {
        ...payload,
        status: "resolved",
        resolvedAt: new Date()
      },
      { new: true, runValidators: true }
    );
  }
};

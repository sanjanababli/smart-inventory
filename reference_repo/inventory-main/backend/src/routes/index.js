import { Router } from "express";
import authRoutes from "./auth.routes.js";
import healthRoutes from "./health.routes.js";
import inventoryRoutes from "./inventory.routes.js";
import productRoutes from "./product.routes.js";
import reportRoutes from "./report.routes.js";
import saleRoutes from "./sale.routes.js";

const router = Router();

router.use("/auth", authRoutes);
router.use("/health", healthRoutes);
router.use("/inventory", inventoryRoutes);
router.use("/products", productRoutes);
router.use("/reports", reportRoutes);
router.use("/sales", saleRoutes);

export default router;

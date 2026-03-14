import { Router } from "express";
import { login, register, registerStaff, deregisterStaff } from "../controllers/auth.controller.js";
import { protect } from "../middleware/protect.js";
import { authorize } from "../middleware/authorize.js";

const router = Router();

router.post("/register", register);
router.post("/login", login);
router.post("/register-staff", protect, authorize("owner", "admin"), registerStaff);
router.delete("/deregister-staff", protect, authorize("owner", "admin"), deregisterStaff);

export default router;

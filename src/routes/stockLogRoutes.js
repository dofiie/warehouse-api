import express from "express";
import auth from "../middleware/auth.js";
import role from "../middleware/role.js";
import { getStockLogs } from "../controllers/stockLogController.js";

const router = express.Router();

router.get("/", auth, role(["admin", "staff"]), getStockLogs);

export default router;

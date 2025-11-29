import express from "express";
import auth from "../middleware/auth.js";
import role from "../middleware/role.js";
import { resetDatabase, seedDatabase } from "../controllers/adminController.js";

const router = express.Router();

router.delete("/reset", auth, role(["admin"]), resetDatabase);
router.post("/seed", auth, role(["admin"]), seedDatabase);

export default router;

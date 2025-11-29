import express from "express";
import auth from "../middleware/auth.js";
import role from "../middleware/role.js";
import {
  createItem,
  getItems,
  getItemById,
  updateItem,
  deleteItem,
  updateStock,
  getStock
} from "../controllers/itemController.js";

const router = express.Router();

// Item management
router.post("/", auth, role(["admin", "staff"]), createItem);
router.get("/", auth, getItems);
router.get("/:id", auth, getItemById);
router.put("/:id", auth, role(["admin", "staff"]), updateItem);
router.delete("/:id", auth, role(["admin"]), deleteItem);

// Stock management
router.post("/:id/stock", auth, role(["admin", "staff"]), updateStock);
router.get("/:id/stock", auth, getStock);


export default router;


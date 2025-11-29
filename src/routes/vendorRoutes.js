import express from "express";
import auth from "../middleware/auth.js";
import role from "../middleware/role.js";
import {
    createVendor,
    getVendors,
    getVendorById,
    updateVendor,
    deleteVendor
} from "../controllers/vendorController.js";

const router = express.Router();

router.post("/", auth, role(["admin"]), createVendor);
router.get("/", auth, getVendors);
router.get("/:id", auth, getVendorById);
router.put("/:id", auth, role(["admin"]), updateVendor);
router.delete("/:id", auth, role(["admin"]), deleteVendor);

export default router;

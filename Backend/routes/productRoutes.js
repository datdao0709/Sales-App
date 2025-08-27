import express from "express";
import {
    getProducts,
    addProduct,
    updateProduct,
    deleteProduct,
    getProductById, updateProductStock
} from "../controllers/productController.js";
import {authenticate, authorize} from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/", getProducts);
router.get("/:id", getProductById);
router.post("/", authenticate, authorize(["admin"]), addProduct);
router.put("/:id", authenticate, authorize(["admin"]), updateProduct);
router.patch("/:id/stock", authenticate, updateProductStock);
router.delete("/:id", authenticate, authorize(["admin"]), deleteProduct);

export default router;

import express from "express";
import {
    getOrders,
    updateOrderStatus,
    deleteOrder,
    addToCart,
    getCart,
    createOrder,
    removeFromCart,
    updateCartItem
} from "../controllers/orderController.js";
import {authenticate} from "../middleware/authMiddleware.js";

const router = express.Router();

// Orders
router.get("/", authenticate, getOrders);
router.post("/", authenticate, createOrder);
router.put("/:id", authenticate, updateOrderStatus);
router.delete("/:id", authenticate, deleteOrder);

// Cart
router.get("/cart", authenticate, getCart);
router.post("/add", authenticate, addToCart);
router.delete("/cart/:productId", authenticate, removeFromCart);
router.put("/cart/:productId", authenticate, updateCartItem);

export default router;

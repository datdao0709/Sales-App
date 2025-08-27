import express from "express";
import {register, login, updateProfile} from "../controllers/userController.js";
import {authenticate} from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/register", register);
router.post("/login", login);
router.put("/profile", authenticate, updateProfile);

router.use((err, req, res, next) => {
    console.error("Error middleware:", err.stack);
    res.status(500).json({message: "Server error", error: err.message});
});


export default router;

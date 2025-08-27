import express from "express";
import cors from "cors";
import bodyParser from "body-parser";
import userRoutes from "./routes/userRoutes.js";
import productRoutes from "./routes/productRoutes.js";
import orderRoutes from "./routes/orderRoutes.js";
import helmet from "helmet";
import rateLimit from "express-rate-limit";

const app = express();
const PORT = 8888;

const corsOptions = {
    origin: ["http://localhost:3000", "http://localhost:3002"],
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
};
app.use(cors(corsOptions));
app.options("*", cors(corsOptions));

app.use(helmet());
app.use(bodyParser.json());
app.use(
    rateLimit({
        windowMs: 15 * 60 * 1000,
        max: 100,
    })
);

app.use("/api/auth", userRoutes);
app.use("/api/products", productRoutes);
app.use("/api/orders", orderRoutes);

app.use((err, req, res, next) => {
    console.error("Global error:", err.stack);
    res.status(500).json({message: "Server error", error: err.message});
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});

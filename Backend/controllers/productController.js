import {readDB, writeDB} from "../utils/dbHandler.js";
import {v4 as uuidv4} from "uuid";

export const getProducts = async (req, res) => {
    try {
        const db = await readDB();
        return res.json(db.products);
    } catch (err) {
        res.status(500).json({message: "Error getting products"});
    }
};

export const getProductById = async (req, res) => {
    try {
        const {id} = req.params;
        const db = await readDB();
        const product = db.products.find((p) => p.id === id);
        if (!product) return res.status(404).json({message: "Không tìm thấy sản phẩm"});
        res.json(product);
    } catch (error) {
        console.error("getProductById error:", error);
        res.status(500).json({message: "Lỗi server khi lấy sản phẩm"});
    }
};

export const updateProductStock = async (req, res) => {
    try {
        if (!req.user) return res.status(401).json({message: "Unauthorized"});
        const {id} = req.params;
        const {quantity} = req.body;
        const db = await readDB();
        const product = db.products.find((p) => p.id === id);
        if (!product) return res.status(404).json({message: "Không tìm thấy sản phẩm"});

        const numQuantity = Number(quantity);
        if (isNaN(numQuantity)) return res.status(400).json({message: "Số lượng không hợp lệ"});

        product.stock += numQuantity;
        if (product.stock < 0) return res.status(400).json({message: "Tồn kho không đủ"});

        await writeDB(db);
        res.json(product);
    } catch (error) {
        console.error("updateProductStock error:", error);
        res.status(500).json({message: "Lỗi server khi cập nhật tồn kho"});
    }
};

export const addProduct = async (req, res) => {
    try {
        if (!req.user || req.user.role !== "admin")
            return res.status(403).json({message: "Forbidden"});

        const {name, description, price, stock, thumbnail, image} = req.body;
        if (!name || price === undefined || stock === undefined) {
            return res.status(400).json({message: "Thiếu dữ liệu bắt buộc"});
        }

        const numPrice = Number(price);
        const numStock = Number(stock);
        if (isNaN(numPrice) || isNaN(numStock) || numPrice < 0 || numStock < 0) {
            return res.status(400).json({message: "Giá hoặc tồn kho không hợp lệ"});
        }

        const db = await readDB();
        const newProduct = {
            id: uuidv4(),
            name,
            description: description || "",
            price: numPrice,
            stock: numStock,
            createdBy: req.user.id,
            createdAt: new Date().toISOString(),
            thumbnail: thumbnail || "",
            image: image || "",
        };

        db.products.push(newProduct);
        await writeDB(db);
        res.status(201).json(newProduct);
    } catch (error) {
        console.error("addProduct error:", error);
        res.status(500).json({message: "Lỗi server khi thêm sản phẩm"});
    }
};

export const updateProduct = async (req, res) => {
    try {
        if (!req.user || req.user.role !== "admin")
            return res.status(403).json({message: "Forbidden"});

        const {id} = req.params;
        const {name, description, price, stock, thumbnail, image} = req.body;

        const db = await readDB();
        const product = db.products.find((p) => p.id === id);
        if (!product) return res.status(404).json({message: "Không tìm thấy sản phẩm"});

        if (name !== undefined) product.name = name;
        if (description !== undefined) product.description = description;
        if (price !== undefined) {
            const numPrice = Number(price);
            if (!isNaN(numPrice) && numPrice >= 0) product.price = numPrice;
        }
        if (stock !== undefined) {
            const numStock = Number(stock);
            if (!isNaN(numStock) && numStock >= 0) product.stock = numStock;
        }
        if (thumbnail !== undefined) product.thumbnail = thumbnail;
        if (image !== undefined) product.image = image;

        await writeDB(db);
        res.json(product);
    } catch (error) {
        console.error("updateProduct error:", error);
        res.status(500).json({message: "Lỗi server khi cập nhật sản phẩm"});
    }
};

export const deleteProduct = async (req, res) => {
    try {
        if (!req.user || req.user.role !== "admin")
            return res.status(403).json({message: "Forbidden"});

        const {id} = req.params;
        const db = await readDB();
        const product = db.products.find((p) => p.id === id);
        if (!product) return res.status(404).json({message: "Không tìm thấy sản phẩm"});

        db.products = db.products.filter((p) => p.id !== id);
        await writeDB(db);
        res.json({message: "Đã xóa sản phẩm"});
    } catch (error) {
        console.error("deleteProduct error:", error);
        res.status(500).json({message: "Lỗi server khi xóa sản phẩm"});
    }
};


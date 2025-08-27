import {readDB, writeDB} from "../utils/dbHandler.js";
import {v4 as uuidv4} from "uuid";

export const getOrders = async (req, res) => {
    try {
        if (!req.user) return res.status(401).json({message: "Unauthorized"});
        const db = await readDB();
        let orders = db.orders || [];

        if (req.user.role !== "admin") {
            orders = orders.filter(o => o.userId === req.user.id);
        }

        const ordersWithDetails = orders.map(order => {
            const user = db.users.find(u => u.id === order.userId);
            const itemsWithProduct = order.items.map(item => {
                const product = db.products.find(p => p.id === item.productId);
                return {...item, productName: product ? product.name : "Sản phẩm không tồn tại"};
            });
            return {...order, userName: user ? user.name : "Người dùng không tồn tại", items: itemsWithProduct};
        });

        res.json(ordersWithDetails);
    } catch (error) {
        console.error("Get orders error:", error);
        res.status(500).json({message: "Server error"});
    }
};

export const getCart = async (req, res) => {
    try {
        if (!req.user) return res.status(401).json({message: "Unauthorized"});
        const db = await readDB();
        const cart = db.orders.find(o => o.userId === req.user.id && o.status === "cart");

        if (!cart) return res.json({items: [], count: 0});

        const itemsWithName = cart.items.map(item => {
            const product = db.products.find(p => p.id === item.productId);
            return {...item, productName: product ? product.name : "Sản phẩm không tồn tại"};
        });

        const count = itemsWithName.reduce((sum, i) => sum + i.quantity, 0);
        res.json({...cart, items: itemsWithName, count});
    } catch (err) {
        console.error("Get cart error:", err);
        res.status(500).json({message: "Server error"});
    }
};

export const addToCart = async (req, res) => {
    try {
        if (!req.user) return res.status(401).json({message: "Unauthorized"});
        const {productId, quantity} = req.body;
        const db = await readDB();

        db.orders = db.orders || [];
        db.products = db.products || [];

        const product = db.products.find(p => p.id === productId);
        if (!product) return res.status(404).json({message: "Product not found"});
        if (product.stock < quantity) return res.status(400).json({message: "Out of stock"});

        let order = db.orders.find(o => o.userId === req.user.id && o.status === "cart");
        if (!order) {
            order = {id: uuidv4(), userId: req.user.id, status: "cart", items: [], createdAt: new Date().toISOString()};
            db.orders.push(order);
        }

        const existItem = order.items.find(i => i.productId === productId);
        if (existItem) {
            existItem.quantity += quantity;
        } else {
            order.items.push({productId, quantity, price: product.price});
        }

        await writeDB(db);

        const itemsWithName = order.items.map(item => {
            const p = db.products.find(pr => pr.id === item.productId);
            return {...item, productName: p ? p.name : "Sản phẩm không tồn tại"};
        });
        const count = itemsWithName.reduce((sum, i) => sum + i.quantity, 0);

        res.json({...order, items: itemsWithName, count});
    } catch (error) {
        console.error("Add to cart error:", error);
        res.status(500).json({message: "Server error"});
    }
};

export const removeFromCart = async (req, res) => {
    try {
        if (!req.user) return res.status(401).json({message: "Unauthorized"});
        const {productId} = req.params;
        const db = await readDB();

        const order = db.orders.find(o => o.userId === req.user.id && o.status === "cart");
        if (!order) return res.status(404).json({message: "Cart not found"});

        const itemIndex = order.items.findIndex(i => i.productId === productId);
        if (itemIndex === -1) return res.status(404).json({message: "Product not in cart"});

        order.items.splice(itemIndex, 1);
        await writeDB(db);

        const itemsWithName = order.items.map(item => {
            const p = db.products.find(pr => pr.id === item.productId);
            return {...item, productName: p ? p.name : "Sản phẩm không tồn tại"};
        });
        const count = itemsWithName.reduce((sum, i) => sum + i.quantity, 0);

        res.json({...order, items: itemsWithName, count});
    } catch (err) {
        console.error("Remove from cart error:", err);
        res.status(500).json({message: "Server error"});
    }
};

export const updateCartItem = async (req, res) => {
    try {
        if (!req.user) return res.status(401).json({message: "Unauthorized"});
        const {productId} = req.params;
        const {quantity} = req.body;
        const db = await readDB();

        const order = db.orders.find(o => o.userId === req.user.id && o.status === "cart");
        if (!order) return res.status(404).json({message: "Cart not found"});

        const item = order.items.find(i => i.productId === productId);
        if (!item) return res.status(404).json({message: "Product not in cart"});

        const product = db.products.find(p => p.id === productId);
        if (!product) return res.status(404).json({message: "Product not found"});

        if (quantity > product.stock) return res.status(400).json({message: "Out of stock"});

        item.quantity = quantity;
        await writeDB(db);

        const itemsWithName = order.items.map(item => {
            const p = db.products.find(pr => pr.id === item.productId);
            return {...item, productName: p ? p.name : "Sản phẩm không tồn tại"};
        });
        const count = itemsWithName.reduce((sum, i) => sum + i.quantity, 0);

        res.json({...order, items: itemsWithName, count});
    } catch (err) {
        console.error("Update cart error:", err);
        res.status(500).json({message: "Server error"});
    }
};

export const createOrder = async (req, res) => {
    try {
        if (!req.user) return res.status(401).json({message: "Unauthorized"});
        const db = await readDB();

        const cart = db.orders.find(o => o.userId === req.user.id && o.status === "cart");
        if (!cart || cart.items.length === 0) return res.status(400).json({message: "Giỏ hàng trống"});

        for (const item of cart.items) {
            const product = db.products.find(p => p.id === item.productId);
            if (!product) return res.status(404).json({message: `Sản phẩm ${item.productId} không tồn tại`});
            if (item.quantity > product.stock) return res.status(400).json({message: `Sản phẩm ${product.name} không đủ stock`});
        }

        cart.items.forEach(item => {
            const product = db.products.find(p => p.id === item.productId);
            product.stock -= item.quantity;
        });

        cart.status = "pending";
        await writeDB(db);

        const itemsWithName = cart.items.map(item => {
            const product = db.products.find(p => p.id === item.productId);
            return {...item, productName: product ? product.name : "Sản phẩm không tồn tại"};
        });
        const count = itemsWithName.reduce((sum, i) => sum + i.quantity, 0);

        res.status(201).json({...cart, items: itemsWithName, count});
    } catch (err) {
        console.error("Checkout error:", err);
        res.status(500).json({message: "Server error"});
    }
};

export const updateOrderStatus = async (req, res) => {
    try {
        if (!req.user || req.user.role !== "admin") return res.status(403).json({message: "Forbidden"});
        const {id} = req.params;
        const {status} = req.body;
        const db = await readDB();

        const order = db.orders.find(o => o.id === id);
        if (!order) return res.status(404).json({message: "Order not found"});

        if (order.status === "delivered" || order.status === "cancelled") {
            return res.status(400).json({message: "Cannot update delivered or cancelled order"});
        }

        if (status === "cancelled" && order.status === "pending") {
            order.items.forEach(({productId, quantity}) => {
                const product = db.products.find(p => p.id === productId);
                if (product) product.stock += Number(quantity);
            });
        }

        order.status = status;
        await writeDB(db);
        res.json(order);
    } catch (err) {
        console.error("Update order status error:", err);
        res.status(500).json({message: "Server error"});
    }
};

export const deleteOrder = async (req, res) => {
    try {
        if (!req.user) return res.status(401).json({message: "Unauthorized"});
        const {id} = req.params;
        const db = await readDB();

        const order = db.orders.find(o => o.id === id);
        if (!order) return res.status(404).json({message: "Đơn hàng không tồn tại"});
        if (req.user.role !== "admin" && order.userId !== req.user.id) {
            return res.status(403).json({message: "Không có quyền xóa đơn hàng này"});
        }

        if (order.status === "pending") {
            order.items.forEach(({productId, quantity}) => {
                const product = db.products.find(p => p.id === productId);
                if (product) product.stock += Number(quantity);
            });
        }

        db.orders = db.orders.filter(o => o.id !== id);
        await writeDB(db);

        res.status(200).json({message: "Đơn hàng đã được xóa"});
    } catch (err) {
        console.error("Delete order error:", err);
        res.status(500).json({message: "Lỗi server khi xóa đơn hàng"});
    }
};

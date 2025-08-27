import {readDB, writeDB} from "../utils/dbHandler.js";
import {v4 as uuidv4} from "uuid";
import {generateToken} from "../middleware/authMiddleware.js";

export const register = async (req, res) => {
    try {
        const {name, username, password} = req.body;
        if (!name || !username || !password) {
            return res.status(400).json({message: "Thiếu thông tin"});
        }

        const db = await readDB();
        if (!db.users) db.users = [];

        const existingUser = db.users.find((u) => u.username === username);
        if (existingUser) return res.status(400).json({message: "Username đã tồn tại"});

        const newUser = {
            id: uuidv4(),
            name,
            username,
            password,
            role: "user",
        };

        db.users.push(newUser);
        await writeDB(db);

        const token = generateToken(newUser);
        res.status(201).json({
            message: "Đăng ký thành công",
            user: {id: newUser.id, name: newUser.name, username: newUser.username, role: newUser.role},
            token,
        });
    } catch (error) {
        console.error("Register error:", error);
        res.status(500).json({message: "Internal server error", error: error.message});
    }
};

export const login = async (req, res) => {
    try {
        const {username, password} = req.body;
        if (!username || !password) return res.status(400).json({message: "Thiếu thông tin"});

        const db = await readDB();
        if (!db.users) db.users = [];

        const user = db.users.find((u) => u.username === username && u.password === password);
        if (!user) {
            return res.status(401).json({message: "Sai username hoặc password"});
        }

        const token = generateToken(user);
        res.json({
            message: "Đăng nhập thành công",
            user: {id: user.id, name: user.name, username: user.username, role: user.role},
            token,
        });
    } catch (error) {
        console.error("Login error:", error);
        res.status(500).json({message: "Internal server error", error: error.message});
    }
};

export const updateProfile = async (req, res) => {
    try {
        if (!req.user) return res.status(401).json({message: "Unauthorized"});
        const {id, name, password} = req.body;

        if (!id || id !== req.user.id) return res.status(403).json({message: "Forbidden"});

        const db = await readDB();
        if (!db.users) db.users = [];

        const userIndex = db.users.findIndex((u) => u.id === id);
        if (userIndex === -1) return res.status(404).json({message: "Người dùng không tồn tại"});

        if (name) db.users[userIndex].name = name;
        if (password) db.users[userIndex].password = password;

        await writeDB(db);

        res.json({
            message: "Cập nhật thành công",
            user: {
                id: db.users[userIndex].id,
                name: db.users[userIndex].name,
                username: db.users[userIndex].username,
                role: db.users[userIndex].role,
            },
        });
    } catch (error) {
        console.error("Update profile error:", error);
        res.status(500).json({message: "Internal server error", error: error.message});
    }
};
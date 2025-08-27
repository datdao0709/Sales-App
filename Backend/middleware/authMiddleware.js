import jwt from "jsonwebtoken";

export const JWT_SECRET = process.env.JWT_SECRET || "secret123";

export const authenticate = (req, res, next) => {
    const authHeader = req.headers["authorization"];
    if (!authHeader) return res.status(401).json({message: "No token provided"});

    const [scheme, token] = authHeader.split(" ");
    if (!/^Bearer$/i.test(scheme) || !token) {
        return res.status(400).json({message: "Invalid token format"});
    }

    try {
        req.user = jwt.verify(token, JWT_SECRET);
        return next();
    } catch (error) {
        console.error("JWT verify error:", error.message);
        return res.status(403).json({message: "Invalid or expired token"});
    }
};

export const authorize = (roles) => (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
        return res.status(403).json({message: "Forbidden"});
    }
    next();
};

export const generateToken = (user) => {
    if (!user || !user.id) {
        throw new Error("Invalid user object for token generation");
    }
    const payload = {
        id: user.id,
        role: user.role,
        name: user.name,
    };
    return jwt.sign(payload, JWT_SECRET, {expiresIn: "1h"});
};


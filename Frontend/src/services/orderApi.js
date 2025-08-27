import axios from "axios";

const api = axios.create({
    baseURL: "http://localhost:8888/api",
});

export const getOrders = async (token) => {
    const res = await api.get("/orders", {
        headers: { Authorization: `Bearer ${token}` },
    });
    return res.data;
};

export const createOrder = async (payload, token) => {
    const res = await api.post("/orders", payload, {
        headers: { Authorization: `Bearer ${token}` },
    });
    return res.data;
};

export const updateOrderStatus = async (id, status, token) => {
    const res = await api.put(
        `/orders/${id}`,
        { status },
        {
            headers: { Authorization: `Bearer ${token}` },
        }
    );
    return res.data;
};

export const deleteOrder = async (id, token) => {
    const res = await api.delete(`/orders/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
    });
    return res.data;
};


export const addToCart = async (productId, quantity, token) => {
    const res = await api.post(
        "/orders/add",
        { productId, quantity },
        {
            headers: { Authorization: `Bearer ${token}` },
        }
    );
    return res.data;
};

export const getCart = async (token) => {
    const res = await api.get("/orders/cart", {
        headers: { Authorization: `Bearer ${token}` },
    });
    return res.data;
};

export const removeFromCart = async (productId, token) => {
    const res = await api.delete(`/orders/cart/${productId}`, {
        headers: { Authorization: `Bearer ${token}` },
    });
    return res.data;
};

export const updateCartQuantity = async (productId, quantity, token) => {
    const res = await api.put(
        `/orders/cart/${productId}`,
        { quantity },
        {
            headers: { Authorization: `Bearer ${token}` },
        }
    );
    return res.data;
};

import axios from "axios";

const api = axios.create({baseURL: "http://localhost:8888/api"});

export const getProducts = async () => {
    const res = await api.get("/products");
    return res.data;
};

export const getProductById = async (id) => {
    const res = await api.get(`/products/${id}`);
    return res.data;
};


export const createProduct = async (payload, token) => {
    const res = await api.post("/products", payload, {
        headers: {Authorization: `Bearer ${token}`},
    });
    return res.data;
};

export const updateProduct = async (id, payload, token) => {
    const res = await api.put(`/products/${id}`, payload, {
        headers: {Authorization: `Bearer ${token}`},
    });
    return res.data;
};

export const deleteProduct = async (id, token) => {
    const res = await api.delete(`/products/${id}`, {
        headers: {Authorization: `Bearer ${token}`},
    });
    return res.data;
};
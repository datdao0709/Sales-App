import axios from "axios";

const api = axios.create({baseURL: "http://localhost:8888/api"});

export const login = async ({username, password}) => {
    const res = await api.post("/auth/login", {username, password});
    return res.data;
};

export const register = async (payload) => {
    const res = await api.post("/auth/register", payload);
    return res.data;
};

export const updateProfile = async (payload, token) => {
    const res = await api.put("/auth/profile", payload, {
        headers: {Authorization: `Bearer ${token}`},
    });
    return res.data;
};

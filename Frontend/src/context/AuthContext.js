import React, {createContext, useEffect, useState} from "react";
import {getItem, setItem, removeItem} from "../utils/localStorage";
import PropTypes from "prop-types";
import {message} from "antd";
import * as userApi from "../services/userApi";
import * as orderApi from "../services/orderApi";

export const AuthContext = createContext(null);

export function AuthProvider({children}) {
    const [user, setUser] = useState(getItem("user") || null);
    const [token, setToken] = useState(getItem("token") || null);
    const [cartCount, setCartCount] = useState(user?.cart?.count || 0);
    const [loading, setLoading] = useState(false);
    const [refreshOrdersCallbacks, setRefreshOrdersCallbacks] = useState([]);

    useEffect(() => {
        if (user) {
            setItem("user", user);
            setCartCount(user?.cart?.count || 0);
        } else {
            removeItem("user");
            setCartCount(0);
        }
        token ? setItem("token", token) : removeItem("token");
    }, [user, token]);

    const registerRefreshOrders = (callback) => {
        setRefreshOrdersCallbacks((prev) => [...prev, callback]);
        return () => {
            setRefreshOrdersCallbacks((prev) => prev.filter((cb) => cb !== callback));
        };
    };

    const triggerRefreshOrders = () => {
        refreshOrdersCallbacks.forEach((callback) => callback());
    };

    const login = async (username, password) => {
        setLoading(true);
        try {
            const res = await userApi.login({username, password});
            if (!res || !res.token) {
                message.error(res?.message || "Đăng nhập thất bại");
                return false;
            }
            setUser(res.user);
            setToken(res.token);
            setCartCount(res.user?.cart?.count || 0);
            message.success("Đăng nhập thành công");
            return true;
        } catch (e) {
            message.error(e?.response?.data?.message || "Đăng nhập thất bại");
            return false;
        } finally {
            setLoading(false);
        }
    };

    const register = async (payload) => {
        setLoading(true);
        try {
            await userApi.register(payload);
            message.success("Đăng ký thành công, vui lòng đăng nhập");
            return true;
        } catch (e) {
            message.error(e?.response?.data?.message || "Đăng ký thất bại");
            return false;
        } finally {
            setLoading(false);
        }
    };

    const logout = () => {
        setUser(null);
        setToken(null);
        setCartCount(0);
        removeItem("user");
        removeItem("token");
        message.success("Đã đăng xuất");
    };

    const updateProfile = async (payload) => {
        setLoading(true);
        try {
            const updated = await userApi.updateProfile(payload, token);
            if (updated?.user) {
                setUser(updated.user);
                setCartCount(updated.user?.cart?.count || 0);
            }
            message.success("Cập nhật hồ sơ thành công");
        } catch (e) {
            message.error(e?.response?.data?.message || "Cập nhật thất bại");
        } finally {
            setLoading(false);
        }
    };

    const addToCart = async (productId, quantity = 1) => {
        if (!user) {
            message.error("Vui lòng đăng nhập để thêm vào giỏ hàng");
            return;
        }
        try {
            const updatedCart = await orderApi.addToCart(productId, quantity, token);
            const updatedUser = {...user, cart: updatedCart};
            setUser(updatedUser);
            setCartCount(updatedCart.count);
            triggerRefreshOrders(); // Làm mới danh sách đơn hàng
        } catch (error) {
            console.error("Lỗi addToCart:", error.response || error.message);
            message.error(error.response?.data?.message || "Lỗi khi thêm vào giỏ hàng");
        }
    };

    const removeFromCart = async (productId, orderId) => {
        if (!user) return;
        try {
            const updatedCart = await orderApi.removeFromCart(productId, token);
            const updatedUser = {...user, cart: updatedCart};
            setUser(updatedUser);
            setCartCount(updatedCart.count);

            if (updatedCart.items.length === 0 && orderId) {
                await orderApi.deleteOrder(orderId, token);
                setUser({...user, cart: {count: 0, items: []}});
                setCartCount(0);
                triggerRefreshOrders(); // Làm mới danh sách đơn hàng
            }
            message.success("Đã xoá sản phẩm khỏi giỏ hàng");
        } catch (error) {
            console.error("Lỗi removeFromCart:", error.response || error.message);
            message.error(error.response?.data?.message || "Lỗi khi xoá sản phẩm");
        }
    };

    const updateCartQuantity = async (productId, quantity) => {
        if (!user) return;
        try {
            const updatedCart = await orderApi.updateCartQuantity(productId, quantity, token);
            const updatedUser = {...user, cart: updatedCart};
            setUser(updatedUser);
            setCartCount(updatedCart.count);
            triggerRefreshOrders(); // Làm mới danh sách đơn hàng
            message.success("Cập nhật số lượng thành công");
        } catch (error) {
            console.error("Lỗi updateCartQuantity:", error.response || error.message);
            message.error(error.response?.data?.message || "Lỗi khi cập nhật giỏ hàng");
        }
    };

    const decreaseCartCount = (amount) => {
        setCartCount((prev) => Math.max(prev - amount, 0));
    };

    const checkout = async () => {
        if (!user || !user.cart?.items?.length) {
            message.error("Giỏ hàng trống");
            return false;
        }
        try {
            await orderApi.createOrder({}, token);
            message.success("Đặt hàng thành công");
            const clearedUser = {...user, cart: {count: 0, items: []}};
            setUser(clearedUser);
            setCartCount(0);
            triggerRefreshOrders(); // Làm mới danh sách đơn hàng
            return true;
        } catch (error) {
            console.error("Lỗi checkout:", error.response || error.message);
            message.error(error.response?.data?.message || "Lỗi khi đặt hàng");
            return false;
        }
    };

    return (
        <AuthContext.Provider
            value={{
                user,
                token,
                cartCount,
                loading,
                login,
                register,
                logout,
                updateProfile,
                addToCart,
                removeFromCart,
                updateCartQuantity,
                checkout,
                decreaseCartCount,
                registerRefreshOrders,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}

AuthProvider.propTypes = {
    children: PropTypes.node.isRequired,
};
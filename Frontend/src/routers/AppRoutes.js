import React, { useContext } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import PropTypes from "prop-types";

import AdminLayout from "../layouts/AdminLayout";
import UserLayout from "../layouts/UserLayout";

import Home from "../pages/Home";
import Login from "../pages/Login";
import Register from "../pages/Register";
import ProductDetail from "../pages/ProductDetail";
import ProductForm from "../pages/ProductForm";
import OrderManagement from "../pages/OrderManagement";
import OrderDetail from "../pages/OrderDetail";
import Profile from "../pages/Profile";
import Cart from "../pages/Cart";

const PrivateRoute = ({ children }) => {
    const { user } = useContext(AuthContext);
    return user ? children : <Navigate to="/login" replace />;
};

const AdminRoute = ({ children }) => {
    const { user } = useContext(AuthContext);
    if (!user) return <Navigate to="/login" replace />;
    return user.role === "admin" ? children : <Navigate to="/" replace />;
};

PrivateRoute.propTypes = { children: PropTypes.node.isRequired };
AdminRoute.propTypes = { children: PropTypes.node.isRequired };

export default function AppRoutes() {
    return (
        <Routes>
            {/* Public */}
            <Route element={<UserLayout />}>
                <Route index element={<Home />} />
                <Route path="product/:id" element={<ProductDetail />} />
                <Route path="login" element={<Login />} />
                <Route path="register" element={<Register />} />
            </Route>

            {/* User logged in */}
            <Route element={<UserLayout />}>
                <Route path="orders" element={<PrivateRoute><OrderManagement /></PrivateRoute>} />
                <Route path="profile" element={<PrivateRoute><Profile /></PrivateRoute>} />
            </Route>

            {/* Admin */}
            <Route
                element={
                    <AdminRoute>
                        <AdminLayout />
                    </AdminRoute>
                }
            >
                <Route path="admin/products/new" element={<ProductForm />} />
                <Route path="admin/products/edit/:id" element={<ProductForm />} />
                <Route path="admin/orders" element={<OrderManagement />} />
                <Route path="admin/orders/:id" element={<OrderDetail />} />
            </Route>
            <Route path="/cart" element={<Cart />} />

            <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
    );
}

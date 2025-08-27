import React, {useEffect, useState, useContext, useCallback} from "react";
import {Table, Button, Tag, message, Spin} from "antd";
import {Link} from "react-router-dom";
import {getOrders, updateOrderStatus, deleteOrder} from "../services/orderApi";
import {AuthContext} from "../context/AuthContext";
import {jwtDecode} from "jwt-decode";

const OrderManagement = () => {
    const {user, token, logout, decreaseCartCount} = useContext(AuthContext);
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(false);
    const [pagination, setPagination] = useState({current: 1, pageSize: 5, total: 0});
    const [messageApi, contextHolder] = message.useMessage();

    const isTokenExpired = (token) => {
        if (!token) return true;
        const decoded = jwtDecode(token);
        return decoded.exp < Date.now() / 1000;
    };

    const formatOrders = (data) =>
        data.map(order => ({
            ...order,
            username: order.userName || "Không xác định",
            productName: order.items.map(i => `${i.productName || "Không xác định"} (x${i.quantity})`).join(", "),
            quantity: order.items.reduce((sum, i) => sum + i.quantity, 0),
        }));


    const fetchOrders = useCallback(async () => {
        setLoading(true);
        try {
            if (isTokenExpired(token)) {
                messageApi.error("Phiên làm việc đã hết hạn, vui lòng đăng nhập lại");
                logout();
                return;
            }
            const data = await getOrders(token);
            setOrders(formatOrders(data));
            setPagination(prev => ({...prev, total: data.length}));
        } catch (error) {
            console.error("Lỗi fetchOrders:", error);
            messageApi.error("Không thể tải danh sách đơn hàng");
        } finally {
            setLoading(false);
        }
    }, [token, logout, messageApi]);

    useEffect(() => {
        if (user) fetchOrders();
    }, []);


    const handleUpdateStatus = async (orderId, status) => {
        setLoading(true);
        try {
            if (isTokenExpired(token)) {
                messageApi.error("Phiên làm việc đã hết hạn, vui lòng đăng nhập lại");
                logout();
                return;
            }
            const updatedOrder = await updateOrderStatus(orderId, status, token);
            setOrders(prev => prev.map(o => (o.id === orderId ? formatOrders([updatedOrder])[0] : o)));
            messageApi.success("Cập nhật trạng thái thành công");
        } catch (error) {
            console.error("Lỗi handleUpdateStatus:", error);
            messageApi.error("Không thể cập nhật trạng thái");
        } finally {
            setLoading(false);
        }
    };

    const handleDeleteOrder = async (orderId) => {
        setLoading(true);
        try {
            if (isTokenExpired(token)) {
                messageApi.error("Phiên làm việc đã hết hạn, vui lòng đăng nhập lại");
                logout();
                return;
            }
            const order = orders.find(o => o.id === orderId);
            await deleteOrder(orderId, token);
            setOrders(prev => prev.filter(o => o.id !== orderId));

            if (user?.role === "user" && order?.status === "cart") {
                decreaseCartCount(order.quantity);
            }
            messageApi.success("Đơn hàng đã được xóa");
        } catch (error) {
            console.error("Lỗi handleDeleteOrder:", error);
            messageApi.error("Không thể xóa đơn hàng");
        } finally {
            setLoading(false);
        }
    };

    const handleTableChange = (pagination) => setPagination(pagination);

    const columns = [
        {title: "ID", dataIndex: "id", key: "id"},
        {title: "Người dùng", dataIndex: "username", key: "username"},
        {title: "Sản phẩm", dataIndex: "productName", key: "productName"},
        {title: "Số lượng", dataIndex: "quantity", key: "quantity"},
        {
            title: "Trạng thái",
            dataIndex: "status",
            key: "status",
            render: status => {
                const color = status === "pending" ? "orange" :
                    status === "delivered" ? "green" :
                        status === "cart" ? "blue" : "red";
                return <Tag color={color}>{status.toUpperCase()}</Tag>;
            },
        },
        {
            title: "Hành động",
            key: "action",
            width: 260,
            render: (_, record) => (
                <div style={{display: "flex", gap: 8, alignItems: "center"}}>
                    {(user?.role === "admin" || record.userId === user?.id) && (
                        <Button danger size="small" onClick={() => handleDeleteOrder(record.id)}>Xóa</Button>
                    )}
                    {user?.role === "admin" && record.status !== "cart" && (
                        <>
                            <Button type="primary" size="small"
                                    onClick={() => handleUpdateStatus(record.id, "delivered")}>Hoàn thành</Button>
                            <Button danger size="small"
                                    onClick={() => handleUpdateStatus(record.id, "cancelled")}>Hủy</Button>
                        </>
                    )}
                    {record.status === "cart" && record.userId === user?.id && (
                        <Button type="primary" size="small"><Link to="/cart">Xem giỏ hàng</Link></Button>
                    )}
                </div>
            ),
        },
    ];

    return (
        <div>
            {contextHolder}
            <h2>Quản lý đơn hàng</h2>
            {loading ? (
                <Spin size="large" style={{display: "block", margin: "20px auto"}}/>
            ) : (
                <Table
                    dataSource={orders}
                    columns={columns}
                    rowKey="id"
                    pagination={{...pagination, onChange: handleTableChange, showSizeChanger: false}}
                />
            )}
        </div>
    );
};

export default OrderManagement;

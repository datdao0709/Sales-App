import React, {useContext, useEffect, useMemo, useState, useCallback} from "react";
import {useNavigate, useParams} from "react-router-dom";
import {Card, Table, Tag, Select, Space, Button, Typography, Divider, message, Spin} from "antd";
import {AuthContext} from "../context/AuthContext";
import * as orderApi from "../services/orderApi";
import * as productApi from "../services/productApi";

const {Title, Text} = Typography;
const fmt = (n) => new Intl.NumberFormat("vi-VN").format(n);
const statusColors = {pending: "gold", delivered: "green", cancelled: "red"};

export default function OrderDetail() {
    const {id} = useParams();
    const {user, token} = useContext(AuthContext);
    const [order, setOrder] = useState(null);
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    const isAdmin = useMemo(() => user?.role === "admin", [user]);

    const load = useCallback(async () => {
        if (!token) {
            message.error("Vui lòng đăng nhập");
            navigate("/login");
            return;
        }
        setLoading(true);
        try {
            const [orders, prods] = await Promise.all([
                orderApi.getOrders(token),
                productApi.getProducts(),
            ]);
            setProducts(prods);
            const found = orders.find((o) => o.id === id);
            if (!found) {
                message.error("Không tìm thấy đơn hàng");
                navigate(isAdmin ? "/admin/orders" : "/orders", {replace: true});
                return;
            }
            if (!isAdmin && found.userId !== user.id) {
                message.error("Bạn không có quyền xem đơn này");
                navigate("/orders", {replace: true});
                return;
            }
            setOrder(found);
        } catch (e) {
            message.error("Tải dữ liệu thất bại: " + (e.message || "Thử lại"));
        } finally {
            setLoading(false);
        }
    }, [id, isAdmin, navigate, token, user]);

    useEffect(() => {
        if (!user) {
            navigate("/login");
            return;
        }
        load();
    }, [user, load, navigate]);

    const productMap = useMemo(() => {
        const m = {};
        products.forEach((p) => (m[p.id] = p));
        return m;
    }, [products]);

    const columns = [
        {title: "Sản phẩm", dataIndex: "name", key: "name", render: (name) => name || "Không xác định"},
        {title: "Số lượng", dataIndex: "quantity", key: "quantity", width: 110},
        {
            title: "Đơn giá",
            dataIndex: "price",
            key: "price",
            width: 140,
            render: (v) => `${fmt(v || 0)} đ`,
        },
        {
            title: "Thành tiền",
            key: "amount",
            width: 160,
            render: (_, r) => <b>{fmt((r.quantity || 0) * (r.price || 0))} đ</b>,
        },
    ];

    const data = order?.items?.map((it) => ({
        key: it.productId,
        name: productMap[it.productId]?.name || "Không xác định",
        quantity: it.quantity,
        price: productMap[it.productId]?.price || 0,
    })) || [];

    const total = data.reduce((s, x) => s + (x.quantity || 0) * (x.price || 0), 0);

    const changeStatus = async (status) => {
        if (!token) return;
        try {
            await orderApi.updateOrderStatus(order.id, status, token);
            if (status === "delivered") {
                for (const item of order.items) {
                    const product = products.find((p) => p.id === item.productId);
                    if (product && product.stock >= item.quantity) {
                        await productApi.updateProduct(product.id, {stock: product.stock - item.quantity}, token);
                    }
                }
            } else if (status === "cancelled" && order.status === "delivered") {
                for (const item of order.items) {
                    const product = products.find((p) => p.id === item.productId);
                    if (product) {
                        await productApi.updateProduct(product.id, {stock: product.stock + item.quantity}, token);
                    }
                }
            }
            message.success("Đã cập nhật trạng thái");
            setOrder((o) => ({...o, status}));
        } catch (e) {
            message.error("Cập nhật thất bại: " + (e.message || "Thử lại"));
        }
    };

    if (loading) return <Spin size="large" style={{display: "block", margin: "20px auto"}}/>;
    if (!order) return null;

    return (
        <Card
            title={
                <Space align="center">
                    <Title level={4} style={{margin: 0}}>
                        Chi tiết đơn hàng #{order.id}
                    </Title>
                    {isAdmin ? (
                        <Select
                            value={order.status}
                            onChange={changeStatus}
                            options={[
                                {value: "pending", label: "pending"},
                                {value: "delivered", label: "delivered"},
                                {value: "cancelled", label: "cancelled"},
                            ]}
                            style={{width: 160}}
                        />
                    ) : (
                        <Tag color={statusColors[order.status] || "default"}>{order.status}</Tag>
                    )}
                </Space>
            }
            extra={
                <Button onClick={() => navigate(isAdmin ? "/admin/orders" : "/orders")}>
                    Quay lại
                </Button>
            }
        >
            <Space direction="vertical" size={8}>
                <Text>Mã đơn: <b>{order.id}</b></Text>
                <Text>Người đặt: <b>{order.userId}</b></Text>
                <Text>Ngày tạo: <b>{order.createdAt}</b></Text>
            </Space>

            <Divider/>

            <Table
                rowKey="key"
                dataSource={data}
                columns={columns}
                pagination={false}
                bordered
                rowHoverable
                style={{marginTop: 16}}
            />

            <div style={{textAlign: "right", marginTop: 16, background: "#fafafa", padding: 8, borderRadius: 4}}>
                <Text strong>Tổng tiền: </Text>
                <Title level={4} style={{display: "inline-block", margin: 0, color: "#1677ff"}}>
                    {fmt(total)} đ
                </Title>
            </div>
        </Card>
    );
}
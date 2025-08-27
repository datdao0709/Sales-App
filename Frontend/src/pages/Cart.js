import React, {useContext, useEffect, useState, useCallback} from "react";
import {AuthContext} from "../context/AuthContext";
import {
    Button,
    message,
    Table,
    Typography,
    InputNumber,
    Space,
    Card,
    Badge,
} from "antd";
import {getCart, updateCartQuantity} from "../services/orderApi";
import {DeleteOutlined, ShoppingCartOutlined} from "@ant-design/icons";

const {Title, Text} = Typography;

const Cart = () => {
    const {token, checkout, removeFromCart: removeFromCartContext} = useContext(AuthContext);
    const [cart, setCart] = useState(null);
    const [loading, setLoading] = useState(false);

    // Fetch cart khi token thay đổi
    useEffect(() => {
        if (token) fetchCart();
    }, [token]);

    const fetchCart = useCallback(async () => {
        try {
            setLoading(true);
            const data = await getCart(token);
            const sanitizedData = {
                ...data,
                items: data.items.map((item) => ({
                    ...item,
                    quantity: Number(item.quantity) || 0,
                    price: Number(item.price) || 0,
                })),
            };
            setCart(sanitizedData);
        } catch (error) {
            message.error("Không tải được giỏ hàng");
        } finally {
            setLoading(false);
        }
    }, [token]);

    useEffect(() => {
        if (token) fetchCart();
    }, [token, fetchCart]);


    const handleRemoveFromCart = async (productId) => {
        try {
            // Gọi removeFromCart từ AuthContext để đồng bộ
            await removeFromCartContext(productId, cart?.orderId);
            // Làm mới giỏ hàng
            await fetchCart();
            message.success("Đã xóa sản phẩm khỏi giỏ hàng");
        } catch (error) {
            message.error(
                "Không thể xóa sản phẩm: " +
                (error.response?.data?.message || error.message)
            );
        }
    };

    const handleUpdateQuantity = async (productId, quantity) => {
        if (quantity < 1) return;
        try {
            const updatedCart = await updateCartQuantity(productId, quantity, token);
            const sanitizedCart = {
                ...updatedCart,
                items: updatedCart.items.map((item) => ({
                    ...item,
                    quantity: Number(item.quantity) || 0,
                    price: Number(item.price) || 0,
                })),
            };
            setCart(sanitizedCart);
            message.success("Cập nhật số lượng thành công");
        } catch (error) {
            message.error(
                "Không thể cập nhật số lượng: " +
                (error.response?.data?.message || error.message)
            );
        }
    };

    const handleCheckout = async () => {
        const success = await checkout();
        if (success) {
            message.success(
                "Đơn hàng đã được tạo, kiểm tra trong Quản lý đơn hàng"
            );
            fetchCart();
        }
    };

    if (!cart || !cart.items?.length) {
        return (
            <Card
                style={{maxWidth: 800, margin: "50px auto", textAlign: "center"}}
                loading={loading}
            >
                <Title level={3}>
                    <ShoppingCartOutlined/> Giỏ hàng
                </Title>
                <Text>Giỏ hàng của bạn đang trống.</Text>
            </Card>
        );
    }

    const totalAmount = cart.items.reduce(
        (sum, item) => sum + Number(item.price) * Number(item.quantity),
        0
    );

    const columns = [
        {
            title: "Sản phẩm",
            dataIndex: "productName",
            key: "productName",
            render: (text) => <Text strong>{text}</Text>,
        },
        {
            title: "Số lượng",
            dataIndex: "quantity",
            key: "quantity",
            render: (quantity, record) => (
                <InputNumber
                    min={1}
                    value={quantity}
                    onChange={(value) => handleUpdateQuantity(record.productId, value)}
                />
            ),
        },
        {
            title: "Đơn giá",
            dataIndex: "price",
            key: "price",
            render: (price) =>
                Number(price).toLocaleString("vi-VN", {
                    style: "currency",
                    currency: "VND",
                }),
        },
        {
            title: "Thành tiền",
            key: "total",
            render: (_, record) => {
                const total = Number(record.price) * Number(record.quantity);
                return total.toLocaleString("vi-VN", {
                    style: "currency",
                    currency: "VND",
                });
            },
        },
        {
            title: "Hành động",
            key: "action",
            render: (_, record) => (
                <Button
                    danger
                    icon={<DeleteOutlined/>}
                    onClick={() => handleRemoveFromCart(record.productId)}
                />
            ),
        },
    ];

    return (
        <Card style={{maxWidth: 900, margin: "30px auto"}} loading={loading}>
            <Title level={3}>
                <ShoppingCartOutlined/> Giỏ hàng
                <Badge
                    count={cart.count}
                    style={{backgroundColor: "#52c41a", marginLeft: 16}}
                />
            </Title>

            <Table
                dataSource={cart.items}
                columns={columns}
                rowKey="productId"
                pagination={false}
                footer={() => (
                    <Space
                        style={{display: "flex", justifyContent: "space-between", width: "100%"}}
                    >
                        <Text strong>
                            Tổng:{" "}
                            {totalAmount.toLocaleString("vi-VN", {
                                style: "currency",
                                currency: "VND",
                            })}
                        </Text>
                        <Button type="primary" onClick={handleCheckout}>
                            Đặt hàng
                        </Button>
                    </Space>
                )}
            />
        </Card>
    );
};
export default Cart;

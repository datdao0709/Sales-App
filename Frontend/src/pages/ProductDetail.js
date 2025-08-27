import React, {useEffect, useState, useContext} from "react";
import {useParams} from "react-router-dom";
import {getProductById} from "../services/productApi";
import {AuthContext} from "../context/AuthContext";
import {Button, Card, message, Spin} from "antd";
import {ShoppingCartOutlined} from "@ant-design/icons";

const ProductDetail = () => {
    const {id} = useParams();
    const [product, setProduct] = useState(null);
    const [loading, setLoading] = useState(true);

    const {token, addToCart} = useContext(AuthContext);

    useEffect(() => {
        const fetchProduct = async () => {
            try {
                const data = await getProductById(id);
                setProduct(data);
            } catch (error) {
                message.error("Không tải được chi tiết sản phẩm!");
            } finally {
                setLoading(false);
            }
        };
        fetchProduct();
    }, [id]);

    const handleAddToCart = async () => {
        if (!token) {
            message.warning("Vui lòng đăng nhập để mua hàng!");
            return;
        }

        if (product.stock <= 0) {
            message.warning("Sản phẩm đã hết hàng!");
            return;
        }

        try {
            await addToCart(product.id, 1);
            message.success("Đã thêm vào giỏ hàng!");
        } catch (error) {
            console.error("Lỗi khi thêm giỏ:", error);
            message.error("Không thể thêm vào giỏ hàng!");
        }
    };

    if (loading) return <Spin size="large" style={{display: "block", margin: "100px auto"}}/>;

    if (!product) return <p style={{textAlign: "center", marginTop: 50}}>Sản phẩm không tồn tại</p>;

    return (
        <Card title={product.name} style={{maxWidth: 600, margin: "24px auto"}}>
            <img
                src={product.image}
                alt={product.name}
                style={{
                    width: "100%",
                    height: "auto",
                    maxHeight: 700,
                    objectFit: "contain",
                    marginBottom: 16,
                }}
            />

            <p style={{fontSize: 18}}><strong>Mô tả:</strong> {product.description}</p>

            {product.longDescription && (
                <p style={{fontSize: 18}}><strong>Chi tiết:</strong> {product.longDescription}</p>
            )}

            <p style={{fontSize: 18}}><strong>Giá:</strong> {product.price.toLocaleString("vi-VN", {
                style: "currency",
                currency: "VND"
            })}</p>

            <p style={{fontSize: 18, color: product.stock > 0 ? "green" : "red"}}>
                {product.stock > 0 ? `Còn ${product.stock} sản phẩm` : "Hết hàng"}
            </p>


            <Button
                type="primary"
                icon={<ShoppingCartOutlined/>}
                onClick={handleAddToCart}
                disabled={product.stock <= 0}
            >
                Thêm vào giỏ hàng
            </Button>
        </Card>
    );
};

export default ProductDetail;

import React from "react";
import PropTypes from "prop-types";
import {Card, Typography, Button, message} from "antd";
import {Link} from "react-router-dom";

const {Title, Text} = Typography;

export default function ProductCard({product, onDelete}) {
    const handleDelete = async () => {
        if (!onDelete) return;
        try {
            await onDelete(product.id);
            message.success("Xóa sản phẩm thành công");
        } catch (error) {
            message.error("Xóa sản phẩm thất bại");
        }
    };

    return (
        <Card
            hoverable
            cover={
                <Link to={`/product/${product.id}`}>
                    <img
                        alt={product.name}
                        src={product.thumbnail}
                        style={{
                            width: "100%",
                            height: "200px",
                            objectFit: "cover",
                            borderRadius: 8,
                        }}
                    />
                </Link>
            }
            style={{borderRadius: 8}}
        >
            <Title level={5}>
                <Link to={`/product/${product.id}`} style={{color: "inherit"}}>
                    {product.name}
                </Link>
            </Title>
            <Text strong style={{display: "block", marginBottom: 8}}>
                {product.price.toLocaleString("vi-VN", {style: "currency", currency: "VND"})}
            </Text>
            <div style={{display: "flex", gap: "8px"}}>
                {onDelete && (
                    <div style={{display: "flex", gap: "8px"}}>
                        <Link to={`/admin/products/edit/${product.id}`} style={{flex: 1}}>
                            <Button type="default" block>
                                Sửa
                            </Button>
                        </Link>

                        <Button type="primary" danger block onClick={handleDelete}>
                            Xóa
                        </Button>
                    </div>
                )}
            </div>
        </Card>

    );
}

ProductCard.propTypes = {
    product: PropTypes.shape({
        id: PropTypes.string.isRequired,
        name: PropTypes.string.isRequired,
        thumbnail: PropTypes.string,
        image: PropTypes.string,
        price: PropTypes.number.isRequired,
    }).isRequired,
    onDelete: PropTypes.func,
};

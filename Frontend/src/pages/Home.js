import React, {useContext, useEffect, useState, useCallback, useMemo} from "react";
import {Row, Col, Typography, Skeleton, message, Button, Pagination, Select, Carousel, Card, BackTop} from "antd";
import {Link} from "react-router-dom";
import {AuthContext} from "../context/AuthContext";
import * as productApi from "../services/productApi";
import ProductCard from "../components/ProductCard";

const {Title, Paragraph} = Typography;
const {Option} = Select;

const bannerImages = [
    "https://i.pinimg.com/1200x/41/b9/f2/41b9f2399733d84250881adcee8d4c08.jpg",
    "https://i.pinimg.com/1200x/3b/8f/a9/3b8fa96d5439328b32527068f246dc0b.jpg",
    "https://i.pinimg.com/1200x/40/ac/3b/40ac3b92b34d7eb257aa2cbe32cebedf.jpg",
    "https://i.pinimg.com/1200x/57/e1/e6/57e1e681dbe970538c627164b301a540.jpg",
    "https://i.pinimg.com/1200x/d3/59/50/d35950982a93c22dde8e8c3781a055b8.jpg",
];

export default function Home() {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState(8);
    const [filterPrice, setFilterPrice] = useState("all");
    const [sortOption, setSortOption] = useState("newest");

    const {user, token, removeFromCart} = useContext(AuthContext);

    const fetchProducts = useCallback(async () => {
        setLoading(true);
        try {
            const data = await productApi.getProducts(token);
            setProducts(data);
        } catch (error) {
            const errorMsg =
                error.response?.status === 401
                    ? "Vui lòng đăng nhập lại"
                    : error.response?.status === 403
                        ? "Thiếu quyền truy cập"
                        : error.message || "Kiểm tra kết nối";
            message.error("Lỗi khi tải sản phẩm: " + errorMsg);
        } finally {
            setLoading(false);
        }
    }, [token]);

    useEffect(() => {
        fetchProducts();
    }, [fetchProducts]);

    const onDelete = useCallback(
        async (id) => {
            if (!token) {
                message.error("Vui lòng đăng nhập với quyền admin");
                return;
            }
            try {
                await productApi.deleteProduct(id, token);
                message.success("Đã xóa sản phẩm");
                removeFromCart(id);
                await fetchProducts();
            } catch (error) {
                message.error("Xóa thất bại: " + (error.message || "Thử lại"));
            }
        },
        [token, removeFromCart, fetchProducts]
    );

    const isAdmin = useMemo(() => user?.role === "admin", [user]);

    const filteredAndSortedProducts = useMemo(() => {
        let data = [...products];
        if (filterPrice === "under500") data = data.filter((p) => p.price < 500000);
        else if (filterPrice === "500to1m") data = data.filter((p) => p.price >= 500000 && p.price <= 1000000);
        else if (filterPrice === "above1m") data = data.filter((p) => p.price > 1000000);

        if (sortOption === "newest") data.sort((a, b) => b.id - a.id);
        else if (sortOption === "priceAsc") data.sort((a, b) => a.price - b.price);
        else if (sortOption === "priceDesc") data.sort((a, b) => b.price - a.price);

        return data;
    }, [products, filterPrice, sortOption]);

    const paginatedProducts = useMemo(() => {
        const start = (currentPage - 1) * pageSize;
        return filteredAndSortedProducts.slice(start, start + pageSize);
    }, [filteredAndSortedProducts, currentPage, pageSize]);

    const handleResetFilters = useCallback(() => {
        setFilterPrice("all");
        setSortOption("newest");
        setCurrentPage(1);
    }, []);

    return (
        <div style={{padding: "24px", background: "#f5f5f5"}}>
            {/* Banner Carousel */}
            <div style={{
                width: "100%",
                maxWidth: 1200,
                margin: "0 auto 24px auto",
                borderRadius: 12,
                overflow: "hidden",
                boxShadow: "0 4px 12px rgba(0,0,0,0.15)"
            }}>
                <Carousel autoplay effect="fade">
                    {bannerImages.map((img, index) => (
                        <div key={index}>
                            <img
                                src={img}
                                alt={`Banner ${index + 1}`}
                                loading="lazy"
                                style={{
                                    width: "100%",
                                    aspectRatio: "16/6",
                                    objectFit: "cover",
                                    objectPosition: "center",
                                    display: "block",
                                }}
                            />
                        </div>
                    ))}
                </Carousel>
            </div>

            {/* Title */}
            <Title level={3} style={{textAlign: "center", margin: "24px 0"}}>
                Danh sách sản phẩm
            </Title>

            {/* Filter & Sort */}
            <Card style={{marginBottom: 24, padding: "16px", maxWidth: 1200, margin: "0 auto 24px auto"}}>
                <Row gutter={[16, 16]} align="middle" wrap>
                    <Col xs={24} sm={12} md={6}>
                        <Select
                            value={filterPrice}
                            onChange={(value) => {
                                setFilterPrice(value);
                                setCurrentPage(1);
                            }}
                            style={{width: "100%"}}
                            placeholder="Lọc theo giá"
                        >
                            <Option value="all">Tất cả giá</Option>
                            <Option value="under500">Dưới 500K</Option>
                            <Option value="500to1m">500K - 1 triệu</Option>
                            <Option value="above1m">Trên 1 triệu</Option>
                        </Select>
                    </Col>
                    <Col xs={24} sm={12} md={6}>
                        <Select
                            value={sortOption}
                            onChange={(value) => {
                                setSortOption(value);
                                setCurrentPage(1);
                            }}
                            style={{width: "100%"}}
                            placeholder="Sắp xếp"
                        >
                            <Option value="newest">Mới nhất</Option>
                            <Option value="priceAsc">Giá tăng dần</Option>
                            <Option value="priceDesc">Giá giảm dần</Option>
                        </Select>
                    </Col>
                    <Col xs={24} sm={12} md={6}>
                        <Button type="default" onClick={handleResetFilters} style={{width: "100%"}}>
                            Đặt lại bộ lọc
                        </Button>
                    </Col>
                </Row>
            </Card>

            {/* Product List */}
            <div style={{maxWidth: 1200, margin: "0 auto", minHeight: 400}}>
                {loading ? (
                    <Row gutter={[16, 16]}>
                        {[...Array(8)].map((_, index) => (
                            <Col xs={24} sm={12} md={8} lg={6} key={index}>
                                <Skeleton active avatar paragraph={{rows: 4}}/>
                            </Col>
                        ))}
                    </Row>
                ) : paginatedProducts.length === 0 ? (
                    <Paragraph style={{textAlign: "center", fontSize: 16}}>
                        Không có sản phẩm nào để hiển thị.
                    </Paragraph>
                ) : (
                    <Row gutter={[16, 16]}>
                        {paginatedProducts.map((p) => (
                            <Col xs={24} sm={12} md={8} lg={6} key={p.id}>
                                <div style={{overflow: "hidden", transition: "transform 0.3s, box-shadow 0.3s"}}
                                     className="product-card">
                                    <ProductCard product={p} onDelete={isAdmin ? onDelete : undefined}/>
                                </div>
                            </Col>
                        ))}
                    </Row>
                )}
            </div>

            {/* Pagination */}
            {paginatedProducts.length > 0 && (
                <div style={{textAlign: "center", marginTop: 24}}>
                    <Pagination
                        current={currentPage}
                        pageSize={pageSize}
                        total={filteredAndSortedProducts.length}
                        onChange={(page, size) => {
                            setCurrentPage(page);
                            setPageSize(size);
                        }}
                        showSizeChanger
                        pageSizeOptions={["4", "8", "12", "16"]}
                        showQuickJumper
                        showTotal={(total) => `Tổng ${total} sản phẩm`}
                    />
                </div>
            )}

            {/* Admin add product */}
            {isAdmin && (
                <div style={{textAlign: "center", marginTop: 24}}>
                    <Link to="/admin/products/new">
                        <Button type="primary" size="large">
                            + Thêm sản phẩm
                        </Button>
                    </Link>
                </div>
            )}

            {/* Back to Top */}
            <BackTop/>

            <style>
                {`
                    .product-card:hover {
                        transform: scale(1.03);
                        box-shadow: 0 4px 20px rgba(0,0,0,0.15);
                    }
                `}
            </style>
        </div>
    );
}

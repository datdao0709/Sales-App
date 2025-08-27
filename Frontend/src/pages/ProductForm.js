import React, {useContext, useEffect, useState} from "react";
import {Button, Card, Form, Input, InputNumber, message, Spin} from "antd";
import {useNavigate, useParams} from "react-router-dom";
import * as productApi from "../services/productApi";
import {AuthContext} from "../context/AuthContext";

export default function ProductForm() {
    const [form] = Form.useForm();
    const {token} = useContext(AuthContext);
    const {id} = useParams();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(!!id);

    useEffect(() => {
        if (!id) return;
        setLoading(true);
        productApi.getProductById(id).then((product) => {
            if (product) {
                form.setFieldsValue({
                    name: product.name,
                    description: product.description,
                    price: product.price,
                    stock: product.stock,
                    thumbnail: product.thumbnail,
                    image: product.image,
                });
            }
            setLoading(false);
        }).catch(() => {
            message.error("Lỗi khi tải sản phẩm");
            setLoading(false);
        });
    }, [id, form]);

    const onFinish = async (values) => {
        try {
            if (id) {
                await productApi.updateProduct(id, values, token);
                message.success("Cập nhật sản phẩm thành công");
            } else {
                await productApi.createProduct(values, token);
                message.success("Thêm sản phẩm thành công");
            }
            navigate("/admin/products");
        } catch (e) {
            message.error("Lưu thất bại: " + (e.response?.data?.message || e.message));
        }
    };

    if (loading) return <Spin size="large" style={{display: "block", margin: "20px auto"}}/>;

    return (
        <Card title={id ? "Sửa sản phẩm" : "Thêm sản phẩm"} style={{maxWidth: 600, margin: "0 auto"}}>
            <Form form={form} layout="vertical" onFinish={onFinish}>
                <Form.Item
                    name="name"
                    label="Tên sản phẩm"
                    rules={[{required: true, message: "Vui lòng nhập tên sản phẩm"}]}
                >
                    <Input placeholder="Nhập tên sản phẩm" size="large"/>
                </Form.Item>
                <Form.Item
                    name="description"
                    label="Mô tả"
                    rules={[{required: true, message: "Vui lòng nhập mô tả sản phẩm"}]}
                >
                    <Input.TextArea rows={4} placeholder="Nhập mô tả" size="large"/>
                </Form.Item>
                <Form.Item
                    name="price"
                    label="Giá (VND)"
                    rules={[{required: true, type: "number", min: 0, message: "Vui lòng nhập giá sản phẩm"}]}
                >
                    <InputNumber style={{width: "100%"}}/>
                </Form.Item>
                <Form.Item
                    name="stock"
                    label="Tồn kho"
                    rules={[{required: true, type: "number", min: 0, message: "Vui lòng nhập số lượng tồn kho"}]}
                >
                    <InputNumber style={{width: "100%"}}/>
                </Form.Item>
                <Form.Item
                    name="thumbnail"
                    label="Thumbnail URL"
                    rules={[{required: false, type: "url", message: "Vui lòng nhập URL hợp lệ"}]}
                >
                    <Input placeholder="Nhập URL thumbnail" size="large"/>
                </Form.Item>
                <Form.Item
                    name="image"
                    label="Hình ảnh URL"
                    rules={[{required: false, type: "url", message: "Vui lòng nhập URL hợp lệ"}]}
                >
                    <Input placeholder="Nhập URL hình ảnh" size="large"/>
                </Form.Item>
                <Form.Item>
                    <Button type="primary" htmlType="submit">
                        Lưu
                    </Button>
                    <Button style={{marginLeft: 8}} onClick={() => navigate("/admin/products")}>
                        Hủy
                    </Button>
                </Form.Item>
            </Form>
        </Card>
    );
}
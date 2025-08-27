import React, {useContext} from "react";
import {Button, Card, Form, Input, Typography} from "antd";
import {useNavigate, Link} from "react-router-dom";
import {AuthContext} from "../context/AuthContext";

const {Title} = Typography;

export default function Login() {
    const {login, loading} = useContext(AuthContext);
    const [form] = Form.useForm();
    const navigate = useNavigate();

    const onFinish = async (values) => {
        const ok = await login(values.username, values.password);
        if (ok) navigate("/");
        else form.setFields([{name: "password", errors: ["Đăng nhập thất bại"]}]);
    };

    return (
        <Card
            title={<Title level={2}>Đăng nhập</Title>}
            style={{
                maxWidth: 480,
                margin: "0 auto",
                boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
                padding: 16,
                textAlign: "center"
            }}
        >
            <Form form={form} layout="vertical" onFinish={onFinish}>
                <Form.Item name="username" label="Tài khoản" rules={[{required: true}]}>
                    <Input placeholder="Nhập tài khoản" size="large"/>
                </Form.Item>
                <Form.Item name="password" label="Mật khẩu" rules={[{required: true}]}>
                    <Input.Password placeholder="Nhập mật khẩu" size="large"/>
                </Form.Item>
                <Button type="primary" htmlType="submit" block loading={loading} size="large">
                    Đăng nhập
                </Button>
                <div style={{marginTop: 12, textAlign: "center"}}>
                    Chưa có tài khoản? <Link to="/register">Đăng ký</Link>
                </div>
            </Form>
        </Card>
    );
}
import React, {useContext, useState} from "react";
import {Card, Form, Input, Button, message, Typography} from "antd";
import {AuthContext} from "../context/AuthContext";

const {Title} = Typography;

export default function Profile() {
    const {user, updateProfile} = useContext(AuthContext);
    const [form] = Form.useForm();
    const [loading, setLoading] = useState(false);

    const onFinish = async (values) => {
        setLoading(true);
        try {
            await updateProfile(values);
            message.success("Cập nhật thành công");
        } catch (error) {
            message.error("Cập nhật thất bại: " + (error.message || "Thử lại"));
        } finally {
            setLoading(false);
        }
    };

    return (
        <Card
            title={<Title level={2}>Thông tin cá nhân</Title>}
            style={{
                maxWidth: 560,
                margin: "0 auto",
                boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
                padding: 16,
                textAlign: "center"
            }}
        >
            <Form
                form={form}
                layout="vertical"
                onFinish={onFinish}
                initialValues={{name: user?.name}}
                style={{display: "flex", flexDirection: "column", alignItems: "center"}}
            >
                <Form.Item label="Tên" name="name" rules={[{required: true}]}>
                    <Input style={{width: 300}}/>
                </Form.Item>
                <Form.Item label="Mật khẩu mới" name="password">
                    <Input.Password style={{width: 300}}/>
                </Form.Item>
                <Form.Item
                    label="Xác nhận mật khẩu mới"
                    name="confirmPassword"
                    dependencies={["password"]}
                    rules={[
                        ({getFieldValue}) => ({
                            validator(_, value) {
                                if (!value || getFieldValue("password") === value) return Promise.resolve();
                                return Promise.reject(new Error("Mật khẩu không khớp"));
                            },
                        }),
                    ]}
                >
                    <Input.Password style={{width: 300}}/>
                </Form.Item>
                <Button type="primary" htmlType="submit" loading={loading} style={{width: 300}}>
                    Lưu thay đổi
                </Button>
            </Form>
        </Card>
    );
}
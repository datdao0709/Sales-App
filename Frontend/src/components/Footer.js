import React, {useState} from "react";
import {Layout, Row, Col, Space, Input, Button, message, Typography} from "antd";
import {
    FacebookOutlined,
    TwitterOutlined,
    InstagramOutlined,
    MailOutlined,
    PhoneOutlined,
    EnvironmentOutlined
} from "@ant-design/icons";

const {Footer: AntFooter} = Layout;
const {Text, Link} = Typography;

export default function Footer() {
    const [email, setEmail] = useState("");

    const handleSubscribe = () => {
        if (!email) {
            message.warning("Vui lòng nhập email!");
            return;
        }
        message.success(`Đã đăng ký thành công với email: ${email}`);
        setEmail("");
    };

    return (
        <AntFooter style={{background: "#001529", color: "#fff", padding: "40px 20px"}}>
            <Row gutter={[24, 24]} justify="center">
                {/* Thông tin liên hệ */}
                <Col xs={24} sm={12} md={8}>
                    <h3 style={{color: "#fff", marginBottom: 16}}>Liên hệ</h3>
                    <Text style={{color: "#ccc"}}><EnvironmentOutlined/> Như Quỳnh, Văn Lâm, Hưng Yên</Text><br/>
                    <Text style={{color: "#ccc"}}><PhoneOutlined/> 0328491281</Text><br/>
                    <Text style={{color: "#ccc"}}><MailOutlined/> daodat100277@gmail.com</Text>
                </Col>

                <Col xs={24} sm={12} md={8}>
                    <h3 style={{color: "#fff", marginBottom: 16}}>Kết nối với chúng tôi</h3>
                    <Space size="middle">
                        <a href="https://www.facebook.com/datdao2003/" target="_blank" rel="noreferrer"
                           aria-label="Facebook">
                            <FacebookOutlined style={{fontSize: 28, color: "#3b5998"}}/>
                        </a>
                        <a href="https://twitter.com" target="_blank" rel="noreferrer" aria-label="Twitter">
                            <TwitterOutlined style={{fontSize: 28, color: "#1da1f2"}}/>
                        </a>
                        <a href="https://www.instagram.com/datdao_0709/" target="_blank" rel="noreferrer"
                           aria-label="Instagram">
                            <InstagramOutlined style={{fontSize: 28, color: "#c13584"}}/>
                        </a>
                    </Space>
                </Col>

                {/* Đăng ký email */}
                <Col xs={24} sm={24} md={8}>
                    <h3 style={{color: "#fff", marginBottom: 16}}>Đăng ký nhận thông tin</h3>
                    <div style={{display: "flex", flexWrap: "wrap", gap: 8, flexDirection: "row"}}>
                        <Input
                            placeholder="Nhập email của bạn"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            style={{flex: 1, minWidth: 200, height: 40, fontSize: 16}}
                        />
                        <Button type="primary" onClick={handleSubscribe} style={{height: 40}}>
                            Đăng ký
                        </Button>

                    </div>
                </Col>
            </Row>

            <div style={{marginTop: 30, fontSize: 16, color: "#aaa", textAlign: "center"}}>
                © {new Date().getFullYear()} <b>DD Sneaker</b>. All Rights Reserved. | Designed with by <Link
                href="https://ddsneaker.com" target="_blank" style={{color: "#1890ff", fontSize: 16}}>Đạt Đào</Link>
            </div>

            <style>
                {`
                    a:hover { opacity: 0.8; transition: 0.3s; }
                    h3 { font-weight: 600; }
                `}
            </style>
        </AntFooter>
    );
}

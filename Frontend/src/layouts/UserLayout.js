import React from "react";
import { Layout } from "antd";
import { Outlet } from "react-router-dom";
import Header from "../components/Header";
import Footer from "../components/Footer";
import Sidebar from "../components/Sidebar";

const { Content, Sider } = Layout;

export default function UserLayout() {
    return (
        <Layout style={{ minHeight: "100vh" }}>
            <Header />
            <Layout>
                <Sider
                    width={260}
                    style={{
                        background: "#001529",
                        color: "#fff",
                        height: "100vh",
                        position: "sticky",
                        top: 64,
                        overflow: "auto",
                    }}
                >
                    <Sidebar />
                </Sider>

                <Content
                    style={{
                        padding: 24,
                        maxWidth: 1200,
                        margin: "0 auto",
                        width: "100%",
                        background: "#fff",
                    }}
                >
                    <Outlet />
                </Content>
            </Layout>
            <Footer />
        </Layout>
    );
}

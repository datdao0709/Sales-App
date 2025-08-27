import React, {useContext, useState} from "react";
import {Layout, Menu, Button, Dropdown, Avatar, Badge, AutoComplete, Input, Drawer} from "antd";
import {ShoppingCartOutlined, MenuOutlined} from "@ant-design/icons";
import {useLocation, useNavigate} from "react-router-dom";
import {AuthContext} from "../context/AuthContext";
import logo from "../assets/img/logo.png";
import avatarImg from "../assets/img/userAvt.jpg";
import adminAvatarImg from "../assets/img/adminAvt.jpg";
import axios from "axios";

const {Header: AntHeader} = Layout;
const {Search} = Input;

export default function Header() {
    const {user, logout, cartCount} = useContext(AuthContext);
    const location = useLocation();
    const navigate = useNavigate();
    const [options, setOptions] = useState([]);
    const [drawerVisible, setDrawerVisible] = useState(false);

    const handleSearch = async (value) => {
        if (!value) return setOptions([]);
        try {
            const res = await axios.get(`http://localhost:8888/api/products`);
            const filtered = res.data.filter((p) =>
                p.name.toLowerCase().includes(value.toLowerCase())
            );
            setOptions(
                filtered.map((p) => ({
                    value: p.name,
                    label: p.name,
                    productId: p.id,
                }))
            );
        } catch (error) {
            console.error("Lỗi khi tìm kiếm sản phẩm:", error);
        }
    };

    const onSelect = (value, option) => {
        navigate(`/product/${option.productId}`);
        setOptions([]);
    };

    const items = [
        {key: "/", label: "Trang chủ"},
        ...(user?.role === "admin"
            ? [
                {key: "/admin/orders", label: "Quản lý đơn"},
                {key: "/admin/products/new", label: "Thêm sản phẩm"},
            ]
            : []),
        ...(user?.role === "user"
            ? [
                {key: "/orders", label: "Đơn của tôi"},
                {key: "/profile", label: "Cá nhân"},
            ]
            : []),
    ];

    const userMenu = [
        {key: "edit", label: "Sửa thông tin", onClick: () => navigate("/profile")},
        {key: "logout", label: "Đăng xuất", onClick: logout},
    ];

    const getUserAvatar = () => (user?.role === "admin" ? adminAvatarImg : avatarImg);
    const cartBadge = user?.role === "user" ? cartCount : 0;

    return (
        <AntHeader
            style={{
                display: "flex",
                alignItems: "center",
                padding: "0 20px",
                background: "#001529",
                height: 90,
                position: "sticky",
                top: 0,
                zIndex: 1000,
            }}
        >
            {/* Logo */}
            <div
                style={{cursor: "pointer", flexShrink: 0}}
                onClick={() => navigate("/")}
            >
                <img src={logo} alt="Logo" style={{height: 80, maxWidth: "100%"}}/>
            </div>

            {/* Desktop Menu + Search */}
            <div className="header-desktop" style={{display: "flex", alignItems: "center", flex: 1, marginLeft: 20}}>
                <AutoComplete
                    style={{width: 300, maxWidth: "100%"}}
                    options={options}
                    onSearch={handleSearch}
                    onSelect={onSelect}
                >
                    <Search
                        placeholder="Tìm sản phẩm..."
                        enterButton
                        style={{height: 48, fontSize: 16}}
                        enterButtonProps={{style: {height: 48, fontSize: 16}}}
                    />
                </AutoComplete>

                <Menu
                    theme="dark"
                    mode="horizontal"
                    selectedKeys={[location.pathname]}
                    onClick={({key}) => navigate(key)}
                    items={items}
                    style={{flex: 1, marginLeft: 40, fontSize: 16}}
                />
            </div>

            <Button
                className="header-mobile"
                type="text"
                icon={<MenuOutlined style={{color: "#fff", fontSize: 24}}/>}
                onClick={() => setDrawerVisible(true)}
                style={{display: "none"}}
            />

            <div style={{display: "flex", alignItems: "center", gap: 16}}>
                {user?.role === "user" && (
                    <Badge count={cartBadge} showZero>
                        <ShoppingCartOutlined
                            style={{fontSize: 28, color: "#fff", cursor: "pointer"}}
                            onClick={() => navigate("/orders")}
                        />
                    </Badge>
                )}
                {user ? (
                    <Dropdown menu={{items: userMenu}} trigger={["click"]}>
                        <Avatar
                            style={{backgroundColor: "transparent", cursor: "pointer"}}
                            size={50}
                            icon={<img src={getUserAvatar()} alt="Avatar" style={{width: "100%", height: "100%"}}/>}
                        />
                    </Dropdown>
                ) : (
                    <>
                        <Button type="primary" onClick={() => navigate("/login")}>
                            Đăng nhập
                        </Button>
                        <Button onClick={() => navigate("/register")}>Đăng ký</Button>
                    </>
                )}
            </div>

            <Drawer
                title="Menu"
                placement="right"
                onClose={() => setDrawerVisible(false)}
                open={drawerVisible}
                bodyStyle={{padding: 0}}
            >
                <Menu
                    mode="inline"
                    selectedKeys={[location.pathname]}
                    onClick={({key}) => {
                        navigate(key);
                        setDrawerVisible(false);
                    }}
                    items={items}
                />
            </Drawer>

            <style>
                {`
                    @media(max-width: 768px){
                        .header-desktop { display: none; }
                        .header-mobile { display: block !important; }
                    }
                `}
            </style>
        </AntHeader>
    );
}

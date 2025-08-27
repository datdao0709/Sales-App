import React, {useContext} from "react";
import {Menu} from "antd";
import {Link, useLocation} from "react-router-dom";
import {
    AppstoreOutlined,
    ShoppingCartOutlined,
    UserOutlined,
    BarChartOutlined,
    SettingOutlined,
    HeartOutlined,
    PictureOutlined,
    FileTextOutlined,
    QuestionCircleOutlined,
    WalletOutlined
} from "@ant-design/icons";
import {AuthContext} from "../context/AuthContext";
import PropTypes from "prop-types";

const {SubMenu} = Menu;

export default function Sidebar({theme = "dark"}) {
    const location = useLocation();
    const {user} = useContext(AuthContext);

    if (!user) return null;

    const adminMenu = [
        {
            key: "products",
            icon: <AppstoreOutlined/>,
            title: "Quản lý sản phẩm",
            children: [
                {key: "/admin/products", label: "Danh sách sản phẩm"},
                {key: "/admin/products/new", label: "Thêm sản phẩm"},
                {key: "/admin/categories", label: "Quản lý danh mục"},
                {key: "/admin/products/images", label: "Quản lý hình ảnh", icon: <PictureOutlined/>},
            ],
        },
        {
            key: "orders",
            icon: <ShoppingCartOutlined/>,
            title: "Quản lý đơn hàng",
            children: [
                {key: "/admin/orders", label: "Tất cả đơn hàng"},
                {key: "/admin/orders/pending", label: "Đang xử lý"},
                {key: "/admin/orders/completed", label: "Đã hoàn thành"},
                {key: "/admin/orders/canceled", label: "Đơn bị hủy / trả lại"},
            ],
        },
        {
            key: "users",
            icon: <UserOutlined/>,
            title: "Người dùng",
            children: [
                {key: "/admin/users", label: "Danh sách người dùng"},
                {key: "/admin/users/vip", label: "Khách VIP"},
            ],
        },
        {
            key: "reports",
            icon: <BarChartOutlined/>,
            title: "Báo cáo & Thống kê",
            children: [
                {key: "/admin/reports/sales", label: "Doanh thu"},
                {key: "/admin/reports/products", label: "Sản phẩm bán chạy"},
            ],
        },
        {
            key: "settings",
            icon: <SettingOutlined/>,
            title: "Cài đặt",
            children: [
                {key: "/admin/settings/banner", label: "Banner & Slider"},
                {key: "/admin/settings/discounts", label: "Giảm giá"},
                {key: "/admin/settings/siteinfo", label: "Thông tin website"},
            ],
        },
    ];

    const userMenu = [
        {
            key: "shop",
            icon: <AppstoreOutlined/>,
            title: "Cửa hàng",
            children: [
                {key: "/shop", label: "Tất cả sản phẩm"},
                {key: "/shop/favorites", label: "Sản phẩm yêu thích", icon: <HeartOutlined/>},
                {key: "/shop/cart", label: "Giỏ hàng", icon: <ShoppingCartOutlined/>},
            ],
        },
        {
            key: "orders",
            icon: <FileTextOutlined/>,
            title: "Đơn hàng",
            children: [
                {key: "/profile/orders", label: "Đơn hàng của tôi"},
                {key: "/profile/orders/status", label: "Trạng thái đơn"},
            ],
        },
        {
            key: "profile",
            icon: <UserOutlined/>,
            title: "Cá nhân",
            children: [
                {key: "/profile", label: "Thông tin cá nhân"},
                {key: "/profile/wallet", label: "Lịch sử giao dịch", icon: <WalletOutlined/>},
            ],
        },
        {
            key: "support",
            icon: <QuestionCircleOutlined/>,
            title: "Hỗ trợ",
            children: [
                {key: "/faq", label: "FAQ"},
                {key: "/contact", label: "Liên hệ / Chat hỗ trợ"},
            ],
        },
    ];

    const menuData = user.role === "admin" ? adminMenu : userMenu;

    return (
        <Menu
            mode="inline"
            selectedKeys={[location.pathname]}
            defaultOpenKeys={menuData.map((m) => m.key)}
            style={{
                height: "100%",
                background: "#001529",
                color: "#fff",
                fontSize: 16,
            }}
            theme="dark"
        >

            {menuData.map((menu) => (
                <SubMenu key={menu.key} icon={menu.icon} title={menu.title}>
                    {menu.children.map((child) => (
                        <Menu.Item key={child.key} icon={child.icon || null}>
                            <Link to={child.key}>{child.label}</Link>
                        </Menu.Item>
                    ))}
                </SubMenu>
            ))}
        </Menu>
    );
}
Sidebar.propTypes = {
    theme: PropTypes.string,
};

Sidebar.defaultProps = {
    theme: "dark",
};
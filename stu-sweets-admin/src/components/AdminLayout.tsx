import { useState } from "react";
import { Layout, Menu, Typography, Button, Space, Drawer } from "antd";
import {
  DashboardOutlined,
  ShoppingOutlined,
  ShoppingCartOutlined,
  GiftOutlined,
  TagsOutlined,
  UserOutlined,
  TeamOutlined,
  LogoutOutlined,
  StarOutlined,
  ClusterOutlined,
  CalendarOutlined,
  UploadOutlined,
  MenuOutlined,
} from "@ant-design/icons";
import { Outlet, useNavigate, useLocation } from "react-router-dom";
import { useAuthStore } from "../auth/auth.store";
import { useResponsive } from "../shared/responsive";

const { Sider, Header, Content } = Layout;
const { Title, Text } = Typography;

const AdminLayout = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const { isMobile } = useResponsive();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const { user, logout } = useAuthStore();

  const menuItems = [
    {
      key: "/",
      icon: <DashboardOutlined />,
      label: "Dashboard",
    },
    {
      key: "/orders",
      icon: <ShoppingOutlined />,
      label: "Orders",
    },
    {
      key: "/products",
      icon: <GiftOutlined />,
      label: "Products",
    },
    {
      key: "/categories",
      icon: <TagsOutlined />,
      label: "Categories",
    },
    {
      key: "/subcategories",
      icon: <ClusterOutlined />,
      label: "Sub-Categories",
    },
    {
      key: "/calendar",
      icon: <CalendarOutlined />,
      label: "Calendar",
    },
    {
      key: "/bestsellers",
      icon: <StarOutlined />,
      label: "Bestsellers",
    },
    {
      key: "/cart-recommendations",
      icon: <ShoppingCartOutlined />,
      label: "Don't forget to buy",
    },
    {
      key: "/carousel",
      icon: <UploadOutlined />,
      label: "Carousel",
    },
    {
      key: "/clients",
      icon: <TeamOutlined />,
      label: "Clients",
    },
    user?.role === "SUPER_ADMIN"
      ? {
          key: "/users",
          icon: <UserOutlined />,
          label: "Users",
        }
      : null,
  ].filter(Boolean);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const brand = (
    <div
      style={{
        color: "#fff",
        padding: 16,
        fontWeight: 600,
        fontSize: 18,
        whiteSpace: "nowrap",
        overflow: "hidden",
      }}
    >
      🍰 STU Sweets
    </div>
  );

  const nav = (
    <Menu
      theme="dark"
      mode="inline"
      selectedKeys={[location.pathname]}
      items={menuItems}
      onClick={({ key }) => {
        navigate(key);
        setMobileNavOpen(false);
      }}
    />
  );

  return (
    <Layout style={{ minHeight: "100vh" }}>
      {/* Sidebar (desktop/tablet) */}
      {!isMobile && (
        <Sider breakpoint="lg" collapsedWidth="80">
          {brand}
          {nav}
        </Sider>
      )}

      {/* Sidebar (mobile, as a slide-in drawer) */}
      {isMobile && (
        <Drawer
          placement="left"
          closable={false}
          onClose={() => setMobileNavOpen(false)}
          open={mobileNavOpen}
          width={240}
          styles={{ body: { padding: 0, background: "#001529" } }}
        >
          {brand}
          {nav}
        </Drawer>
      )}

      {/* Main */}
      <Layout>
        {/* Header */}
        <Header
          style={{
            background: "#fff",
            padding: isMobile ? "0 16px" : "0 24px",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 8,
            borderBottom: "1px solid #f0f0f0",
          }}
        >
          <Space size="small" style={{ minWidth: 0 }}>
            {isMobile && (
              <Button
                icon={<MenuOutlined />}
                onClick={() => setMobileNavOpen(true)}
              />
            )}

            <Title
              level={4}
              style={{
                margin: 0,
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
            >
              Admin Panel
            </Title>
          </Space>

          <Space size={isMobile ? 4 : "small"}>
            {!isMobile && <Text>{user?.email}</Text>}

            <Button
              icon={<LogoutOutlined />}
              onClick={handleLogout}
            >
              {!isMobile && "Logout"}
            </Button>
          </Space>
        </Header>

        {/* Content */}
        <Content style={{ margin: isMobile ? 12 : 24 }}>
          <div
            style={{
              padding: isMobile ? 12 : 24,
              background: "#fff",
              borderRadius: 12,
              minHeight: 360,
              overflowX: "auto",
            }}
          >
            <Outlet />
          </div>
        </Content>
      </Layout>
    </Layout>
  );
};

export default AdminLayout;
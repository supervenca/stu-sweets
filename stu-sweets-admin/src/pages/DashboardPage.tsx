import { Row, Col, Card, Typography } from "antd";
import {
  DashboardOutlined,
  ShoppingOutlined,
  ShoppingCartOutlined,
  GiftOutlined,
  TagsOutlined,
  UserOutlined,
  TeamOutlined,
  StarOutlined,
  ClusterOutlined,
  CalendarOutlined,
  UploadOutlined,
} from "@ant-design/icons";
import { useNavigate } from "react-router-dom";
import { useAuthStore } from "../auth/auth.store";
import { useResponsive } from "../shared/responsive";
import dashboardCake from "../assets/dashboard_cake.jpg";

const { Title, Text } = Typography;

const services = [
  {
    key: "/orders",
    icon: <ShoppingOutlined />,
    title: "Orders",
    description: "Manage customer orders",
  },
  {
    key: "/products",
    icon: <GiftOutlined />,
    title: "Products",
    description: "Manage your catalog",
  },
  {
    key: "/categories",
    icon: <TagsOutlined />,
    title: "Categories",
    description: "Organize product categories",
  },
  {
    key: "/subcategories",
    icon: <ClusterOutlined />,
    title: "Sub-Categories",
    description: "Manage subcategories",
  },
  {
    key: "/calendar",
    icon: <CalendarOutlined />,
    title: "Calendar",
    description: "Pickup slots & scheduling",
  },
  {
    key: "/bestsellers",
    icon: <StarOutlined />,
    title: "Bestsellers",
    description: "Highlight top-selling products",
  },
  {
    key: "/cart-recommendations",
    icon: <ShoppingCartOutlined />,
    title: "Don't forget to buy",
    description: "Suggested add-ons at checkout",
  },
  {
    key: "/carousel",
    icon: <UploadOutlined />,
    title: "Carousel",
    description: "Homepage banner images",
  },
  {
    key: "/clients",
    icon: <TeamOutlined />,
    title: "Clients",
    description: "Customer records",
  },
];

const DashboardPage = () => {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const { isMobile } = useResponsive();

  const tiles = [
    ...services,
    ...(user?.role === "SUPER_ADMIN"
      ? [
          {
            key: "/users",
            icon: <UserOutlined />,
            title: "Users",
            description: "Admin access control",
          },
        ]
      : []),
  ];

  return (
    <div style={{ padding: isMobile ? 12 : 24 }}>
      {/* Header */}
      <Title level={2}>
        <DashboardOutlined /> Dashboard
      </Title>
      <Text type="secondary">Welcome back 👋</Text>

      {/* Hero block */}
      {!isMobile && (
        <Card
          style={{ marginTop: 24 }}
          styles={{
            body: {
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 20,
            },
          }}
        >
          <div>
            <Title level={3}>🍰 STU Sweets Admin</Title>
            <Text>
              Manage orders, products, categories and users in one place.
            </Text>
          </div>

          <img
            src={dashboardCake}
            alt=""
            style={{
              width: 160,
              borderRadius: 12,
              objectFit: "cover",
            }}
          />
        </Card>
      )}

      {/* Service tiles */}
      <Row gutter={[16, 16]} style={{ marginTop: 24 }}>
        {tiles.map((tile) => (
          <Col key={tile.key} xs={12} sm={12} md={8} lg={6}>
            <Card
              hoverable
              onClick={() => navigate(tile.key)}
              style={{ height: "100%" }}
            >
              <div style={{ fontSize: 22, marginBottom: 8 }}>{tile.icon}</div>

              <Title level={5} style={{ margin: 0 }}>
                {tile.title}
              </Title>

              <Text type="secondary" style={{ fontSize: 12 }}>
                {tile.description}
              </Text>
            </Card>
          </Col>
        ))}
      </Row>
    </div>
  );
};

export default DashboardPage;

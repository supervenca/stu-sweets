import { useEffect, useState } from "react";
import { Row, Col, Table, Select, Button, Typography, Tag, message } from "antd";
import type { ColumnsType } from "antd/es/table";
import { useProductsStore } from "../stores/products.store";
import type { Product } from "../stores/products.store";
import { TABLE_CONFIG, tableCellStyle, useResponsive } from "../shared/responsive";
import { getApiErrorMessage } from "../shared/utils/apiError";
import { displayName } from "../shared/utils/translations";

const { Title, Text } = Typography;

const CartRecommendationPage = () => {

    const { isMobile, isTablet } = useResponsive();
    
      const tableConfig = isMobile
        ? TABLE_CONFIG.mobile
        : isTablet
        ? TABLE_CONFIG.tablet
        : TABLE_CONFIG.desktop;
        
  const {
    products,
    fetchProducts,
    toggleRecommendation,
    loading,
  } = useProductsStore();

  const [selectedId, setSelectedId] = useState<number | null>(null);

  useEffect(() => {
    fetchProducts();
  }, []);

  const recommended = products.filter((p) => p.isCartRecommendation);

  const availableProducts = products.filter(
    (p) => !p.isCartRecommendation
  );

  const handleToggleRecommendation = async (id: number, value: boolean) => {
    try {
      await toggleRecommendation(id, value);
    } catch (err) {
      message.error(getApiErrorMessage(err, "Failed to update recommendation"));
    }
  };

  const columns: ColumnsType<Product> = [
    {
      title: "Name",
      render: (_, record) => displayName(record),
      onCell: () => ({
        style: tableCellStyle,
      })
    },
    {
      title: "Price (€)",
      dataIndex: "price",
      width: 100
    },
    {
      title: "Category",
      render: (_, record) => displayName(record.category),
    },
    {
      title: "Status",
      render: () => <Tag color="blue">Recommended</Tag>,
    },
    {
      title: "Action",
      render: (_, record) => (
        <Button
          danger
          onClick={() => handleToggleRecommendation(record.id, false)}
          loading={loading}
        >
          Remove
        </Button>
      ),
    },
  ];

  return (
    <div style={{ padding: 20 }}>
        <Title level={3}>Cart Recommendations <Text type="secondary">({recommended.length})</Text></Title>

        {/* ADD SECTION */}
       <Row gutter={[8, 8]} wrap={isMobile} style={{ marginBottom: 16, alignItems: "center" }}>
        <Col flex={isMobile ? "100%" : "320px"}>
            <Select
            placeholder="Select product"
            style={{ width: "100%" }}
            value={selectedId}
            onChange={(value) => setSelectedId(value)}
            options={availableProducts.map((p) => ({
                value: p.id,
                label: `${displayName(p)} - €${p.price}`,
            }))}
            />
        </Col>
        <Col flex={isMobile ? "100%" : "none"}>
            <Button
            type="primary"
            block={isMobile}
            disabled={!selectedId}
            onClick={() => {
                if (selectedId) {
                handleToggleRecommendation(selectedId, true);
                setSelectedId(null);
                }
            }}
            >Add to Recommended
            </Button>
        </Col>
      </Row>
    {/* TABLE */}
        <Table
          rowKey="id"
          columns={columns}
          dataSource={recommended}
          loading={loading}
          scroll={isMobile ? { x: 800 } : undefined}
          size={tableConfig.size}
          pagination={{ pageSize: tableConfig.pageSize }}
        />
    </div>
  );
};

export default CartRecommendationPage;
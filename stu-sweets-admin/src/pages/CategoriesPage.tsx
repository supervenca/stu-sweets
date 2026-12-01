import { useEffect, useState } from "react";
import { useCategoriesStore, type Category } from "../stores/categories.store";

import { Row, Col, Table, Button, Space, Popconfirm, Typography, message, Select, Tag } from "antd";
import type { ColumnsType } from "antd/es/table";

import { TABLE_CONFIG, tableCellStyle, useResponsive } from "../shared/responsive";
import { getApiErrorMessage } from "../shared/utils/apiError";
import { emptyName, hasAllNames, pickName, trimName } from "../shared/utils/translations";
import { LocalizedInputs, LocalizedText } from "../components/LocalizedInputs";
import type { LocalizedName } from "../types/translations.types";

const { Title, Text } = Typography;

const CategoriesPage = () => {
  const {
    categories,
    loading,
    error,
    fetchCategories,
    createCategory,
    updateCategory,
    deleteCategory
  } = useCategoriesStore();

  const [name, setName] = useState<LocalizedName>(emptyName());
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editingName, setEditingName] = useState<LocalizedName>(emptyName());
  const [pendingId, setPendingId] = useState<number | null>(null);
  const [requiresPickupSlot, setRequiresPickupSlot] = useState(false);
  const [requiresCakeOptions, setRequiresCakeOptions] = useState(false);
  const [editingRequiresPickupSlot, setEditingRequiresPickupSlot] =
  useState<boolean>(false);
  const [editingRequiresCakeOptions, setEditingRequiresCakeOptions] =
  useState<boolean>(false);

  // BG / EN / RU names are all required
  const isAddDisabled = !hasAllNames(name);
  const isSaveDisabled = !hasAllNames(editingName);

  const { isMobile, isTablet } = useResponsive();

  const tableConfig = isMobile
    ? TABLE_CONFIG.mobile
    : isTablet
    ? TABLE_CONFIG.tablet
    : TABLE_CONFIG.desktop;

  useEffect(() => {
    fetchCategories();
  }, []);

  useEffect(() => {
    if (error) {
      message.error(error);
    }
  }, [error]);

  const handleCreate = async () => {
    if (!hasAllNames(name)) return;

    const key = "create-category";

    message.loading({ content: "Creating...", key });

    try {
      await createCategory(trimName(name), requiresPickupSlot, requiresCakeOptions);
      message.success({ content: "Category created", key });
      setName(emptyName());
      setRequiresPickupSlot(false);
      setRequiresCakeOptions(false);
    } catch (err) {
      message.error({
        content: getApiErrorMessage(err, "Failed to create category"),
        key,
      });
    }
  };

  const handleSave = async (id: number) => {
  if (!hasAllNames(editingName)) return;

  setPendingId(id);

  const key = "update-category";

  message.loading({ content: "Saving...", key });

  try {
    await updateCategory(id, {
      ...trimName(editingName),
      requiresPickupSlot: editingRequiresPickupSlot,
      requiresCakeOptions: editingRequiresCakeOptions,
    });

    message.success({ content: "Category updated", key });

    setEditingId(null);
  } catch (err) {
    message.error({
      content: getApiErrorMessage(err, "Failed to update category"),
      key,
    });
  }

  setPendingId(null);
};

  const handleDelete = async (id: number) => {
    const key = "delete-category";

    message.loading({ content: "Deleting...", key });

    try {
      await deleteCategory(id);
      message.success({ content: "Category deleted", key });
    } catch (err) {
      message.error({
        content: getApiErrorMessage(err, "Failed to delete category"),
        key,
      });
    }
  };

  const columns: ColumnsType<Category> = [
    {
      title: "ID",
      dataIndex: "id"
    },
    {
      title: "Name",
      onCell: () => ({
        style: tableCellStyle,
      }),
      render: (_, record) =>
        editingId === record.id ? (
          <LocalizedInputs
            prefix="name"
            size="small"
            value={editingName}
            onChange={setEditingName}
          />
        ) : (
          <LocalizedText prefix="name" value={record} />
        ),
    },
    {
      title: "Pick-up Calendar",
      dataIndex: "requiresPickupSlot",
      render: (value, record) =>
        editingId === record.id ? (
          <Select
            value={editingRequiresPickupSlot}
            onChange={setEditingRequiresPickupSlot}
            style={{ width: 160 }}
          >
            <Select.Option value={true}>
              Required
            </Select.Option>

            <Select.Option value={false}>
              Not Required
            </Select.Option>
          </Select>
        ) : value ? (
          <Tag color="green">Required</Tag>
        ) : (
          <Tag color="red">Not Required</Tag>
        ),
    },
    {
      title: "Product Configuration",
        dataIndex: "requiresCakeOptions",
        render: (value, record) =>
          editingId === record.id ? (
            <Select
              value={editingRequiresCakeOptions}
              onChange={setEditingRequiresCakeOptions}
              style={{ width: 160 }}
            >
              <Select.Option value={true}>
                Required
              </Select.Option>

              <Select.Option value={false}>
                Not Required
              </Select.Option>
            </Select>
          ) : value ? (
            <Tag color="green">Required</Tag>
          ) : (
            <Tag color="red">Not Required</Tag>
          ),
    },    
    {
      title: "Actions",
      render: (_, record) =>
        editingId === record.id ? (
          <Space direction={isMobile ? "vertical" : "horizontal"}>
            <Button
              type="primary"
              onClick={() => handleSave(record.id)}
              loading={pendingId === record.id}
              disabled={isSaveDisabled}
            >
              Save
            </Button>
            <Button
              onClick={() => {
                setEditingId(null);
                setEditingName(emptyName());
                setEditingRequiresPickupSlot(false);
                setEditingRequiresCakeOptions(false);
              }}
            >
              Cancel
            </Button>
          </Space>
        ) : (
          <Space direction={isMobile ? "vertical" : "horizontal"}>
            <Button
              onClick={() => {
                setEditingId(record.id);
                setEditingName(pickName(record));
                setEditingRequiresPickupSlot(record.requiresPickupSlot);
                setEditingRequiresCakeOptions(record.requiresCakeOptions);
              }}
            >
              Edit
            </Button>

            <Popconfirm
              title="Delete category?"
              description="This action cannot be undone"
              onConfirm={() => handleDelete(record.id)}
              okText="Yes"
              cancelText="No"
            >
              <Button danger>Delete</Button>
            </Popconfirm>
          </Space>
        ),
    },
  ];

  return (
    <div style={{ padding: 20 }}>
      <Title level={3}>
        Categories <Text type="secondary">({categories.length})</Text>
      </Title>

      {/* CREATE */}
      <Row gutter={[8, 8]} wrap={isMobile} style={{ marginBottom: 16, alignItems: "flex-start" }}>
        <Col flex={isMobile ? "100%" : "320px"}>
          <LocalizedInputs
            prefix="name"
            placeholder="Category name"
            value={name}
            onChange={setName}
          />
        </Col>
        <Col flex={isMobile ? "100%" : "320px"}>
          <Select
            value={requiresPickupSlot}
            onChange={setRequiresPickupSlot}
            style={{ width: "100%" }}
          >
            <Select.Option value={true}>
              Pick-up Calendar: Required
            </Select.Option>

            <Select.Option value={false}>
              Pick-up Calendar: Not Required
            </Select.Option>
          </Select>
        </Col>
        <Col flex={isMobile ? "100%" : "320px"}>
          <Select
            value={requiresCakeOptions}
            onChange={setRequiresCakeOptions}
            style={{ width: "100%" }}
          >
            <Select.Option value={true}>
              Product Configuration: Required
            </Select.Option>

            <Select.Option value={false}>
              Product Configuration: Not Required
            </Select.Option>
          </Select>
        </Col>
        <Col flex={isMobile ? "100%" : "none"}>
          <Button
            type="primary"
            block={isMobile}
            onClick={handleCreate}
            disabled={isAddDisabled}
          >
            Add
          </Button>
        </Col>
      </Row>

      {/* TABLE */}
      <Table
        rowKey="id"
        dataSource={categories}
        columns={columns}
        loading={loading}
        scroll={isMobile ? { x: 300 } : undefined}
        size={tableConfig.size}
        pagination={{ pageSize: tableConfig.pageSize }}
        tableLayout="auto"
      />
    </div>
  );
};

export default CategoriesPage;
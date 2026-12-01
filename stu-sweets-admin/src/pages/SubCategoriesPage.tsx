import { useEffect, useState } from "react";
import { useSubCategoriesStore, type SubCategory } from "../stores/subCategories.store";
import { useCategoriesStore } from "../stores/categories.store";

import {
  Row,
  Col,
  Table,
  Button,
  Space,
  Popconfirm,
  Typography,
  message,
  Select,
} from "antd";
import type { ColumnsType } from "antd/es/table";

import {
  TABLE_CONFIG,
  tableCellStyle,
  useResponsive,
} from "../shared/responsive";
import { getApiErrorMessage } from "../shared/utils/apiError";
import { displayName, emptyName, hasAllNames, pickName, trimName } from "../shared/utils/translations";
import { LocalizedInputs, LocalizedText } from "../components/LocalizedInputs";
import type { LocalizedName } from "../types/translations.types";

const { Title, Text } = Typography;

const SubCategoriesPage = () => {
  const {
    subCategories,
    loading,
    error,
    fetchSubCategories,
    createSubCategory,
    updateSubCategory,
    deleteSubCategory,
  } = useSubCategoriesStore();

  const { categories, fetchCategories } = useCategoriesStore();

  const [name, setName] = useState<LocalizedName>(emptyName());

  const [categoryId, setCategoryId] = useState<number | null>(null);

  const [editingId, setEditingId] = useState<number | null>(null);
  const [editingName, setEditingName] = useState<LocalizedName>(emptyName());
  const [editingCategoryId, setEditingCategoryId] = useState<number | null>(
    null
  );

  const [pendingId, setPendingId] = useState<number | null>(null);

  // BG / EN / RU names are all required
  const isAddDisabled = !hasAllNames(name) || categoryId === null;
  const isSaveDisabled =
    !hasAllNames(editingName) || editingCategoryId === null;

  const { isMobile, isTablet } = useResponsive();

  const tableConfig = isMobile
    ? TABLE_CONFIG.mobile
    : isTablet
    ? TABLE_CONFIG.tablet
    : TABLE_CONFIG.desktop;

  useEffect(() => {
    fetchSubCategories();
    fetchCategories();
  }, [fetchSubCategories, fetchCategories]);

  useEffect(() => {
    if (error) {
      message.error(error);
    }
  }, [error]);

  // CREATE
  const handleCreate = async () => {
    if (isAddDisabled) return;

    const key = "create-subcategory";

    message.loading({ content: "Creating...", key });

    try {
      await createSubCategory(trimName(name), categoryId!);

      message.success({ content: "Sub-category created", key });

      setName(emptyName());
      setCategoryId(null);
    } catch (err) {
      message.error({
        content: getApiErrorMessage(err, "Failed to create sub-category"),
        key,
      });
    }
  };

  // UPDATE
  const handleSave = async (id: number) => {
    if (isSaveDisabled) return;

    setPendingId(id);

    const key = `update-subcategory-${id}`;

    message.loading({ content: "Saving...", key });

    try {
      await updateSubCategory(id, {
        ...trimName(editingName),
        categoryId: editingCategoryId!,
      });

      message.success({ content: "Sub-category updated", key });

      setEditingId(null);
      setEditingName(emptyName());
      setEditingCategoryId(null);
    } catch (err) {
      message.error({
        content: getApiErrorMessage(err, "Failed to update sub-category"),
        key,
      });
    } finally {
      setPendingId(null);
    }
  };

  // DELETE
  const handleDelete = async (id: number) => {
    const key = "delete-subcategory";

    message.loading({ content: "Deleting...", key });

    try {
      await deleteSubCategory(id);

      message.success({ content: "Sub-category deleted", key });
    } catch (err) {
      message.error({
        content: getApiErrorMessage(err, "Failed to delete sub-category"),
        key,
      });
    }
  };

  const columns: ColumnsType<SubCategory> = [
    {
      title: "ID",
      dataIndex: "id",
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
      title: "Category",
      onCell: () => ({
        style: tableCellStyle,
      }),
      render: (_, record) =>
        editingId === record.id ? (
          <Select
            placeholder="Select category"
            value={editingCategoryId ?? undefined}
            onChange={(value) => setEditingCategoryId(value)}
            style={{ width: "100%" }}
          >
            {categories.map((cat) => (
              <Select.Option key={cat.id} value={cat.id}>
                {displayName(cat)}
              </Select.Option>
            ))}
          </Select>
        ) : (
          displayName(record.category, "Unassigned")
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
                setEditingCategoryId(null);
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
                setEditingCategoryId(record.categoryId);
              }}
            >
              Edit
            </Button>

            <Popconfirm
              title="Delete sub-category?"
              onConfirm={() => handleDelete(record.id)}
            >
              <Button danger>Delete</Button>
            </Popconfirm>
          </Space>
        ),
    },
  ];

  return (
    <div style={{ padding: 20 }}>
        <Title level={3}>Sub-Categories <Text type="secondary">({subCategories.length})</Text></Title>
        
        {/* CREATE */}
        <Row gutter={[8, 8]} wrap={isMobile} style={{ marginBottom: 16, alignItems: "flex-start" }}>
            <Col flex={isMobile ? "100%" : "320px"}>
                <LocalizedInputs
                    prefix="name"
                    placeholder="Sub-category name"
                    value={name}
                    onChange={setName}
                />
            </Col>
            <Col flex={isMobile ? "100%" : "none"}>
                <Select
                    placeholder="Select category"
                    value={categoryId ?? undefined}
                    onChange={(value) => setCategoryId(value)}
                    style={{ width: 200 }}
                >
                    {categories.map((cat) => (
                    <Select.Option key={cat.id} value={cat.id}>
                        {displayName(cat)}
                    </Select.Option>
                    ))}
                </Select>
            </Col>
            <Col flex={isMobile ? "100%" : "none"}>
                <Button
                    type="primary"
                    onClick={handleCreate}
                    disabled={isAddDisabled}
                >
                    Add Sub-Category
                </Button>
            </Col>
        </Row>

        {/* TABLE */}
            <Table
            rowKey="id"
            dataSource={subCategories}
            columns={columns}
            loading={loading}
            scroll={isMobile ? { x: 500 } : undefined}
            size={tableConfig.size}
            pagination={{ pageSize: tableConfig.pageSize }}
            tableLayout="auto"
            />
    </div>
  );
};

export default SubCategoriesPage;
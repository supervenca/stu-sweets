import { useEffect, useState } from "react";
import { Row, Col, Table, Input, Button, Space, Select, Popconfirm, Typography, InputNumber, message, Modal } from "antd";
import type { ColumnsType } from "antd/es/table";
import { Upload } from "antd";

import { productsApi } from "../api/products.api";

import type { Product } from "../stores/products.store";
import { useProductsStore } from "../stores/products.store";
import { useCategoriesStore } from "../stores/categories.store";
import { useSubCategoriesStore } from "../stores/subCategories.store";
import { useCakeConfigStore } from "../stores/cakeConfig.store";

import { useResponsive, TABLE_CONFIG } from "../shared/responsive";
import { getImageUrl } from "../shared/utils/getImageUrl";
import { getApiErrorMessage } from "../shared/utils/apiError";
import { MAX_IMAGE_SIZE_BYTES } from "../shared/utils/fileValidation";

import type { CakeConfigPayload } from "../types/cakeConfig.types";
import { getCakeConfig } from "../api/cakeConfig.api";


const { Title, Text } = Typography;
const { TextArea } = Input;

const parseNumericInput = (value: string | undefined): number => {
  if (!value || !/^-?\d*\.?\d*$/.test(value)) {
    message.error({ content: "Please enter a valid number", key: "invalid-number-input" });
    return NaN;
  }
  return Number(value);
};

const ProductsPage = () => {
  const { isMobile, isTablet } = useResponsive();

  const tableConfig = isMobile
    ? TABLE_CONFIG.mobile
    : isTablet
    ? TABLE_CONFIG.tablet
    : TABLE_CONFIG.desktop;

  const {
    products,
    loading,
    error,
    fetchProducts,
    createProduct,
    updateProduct,
    deleteProduct,
  } = useProductsStore();

  const { categories, fetchCategories } = useCategoriesStore();
  const { subCategories, fetchSubCategories } = useSubCategoriesStore();
  const {
      loading: cakeConfigLoading,
      saveCakeConfig,
      removeCakeConfig,
  } = useCakeConfigStore();

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState<number | null>(null);
  const [categoryId, setCategoryId] = useState<number | null>(null);
  const [subCategoryId, setSubCategoryId] = useState<number | null>(null);

  const [editingId, setEditingId] = useState<number | null>(null);
  const [editingData, setEditingData] = useState({
    name: "",
    price: 0,
    description: "",
    categoryId: null as number | null,
    subCategoryId: null as number | null,
  });

  const [pendingId, setPendingId] = useState<number | null>(null);

  const [cakeConfigOpen, setCakeConfigOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  const [configForm, setConfigForm] = useState<CakeConfigPayload>({
    color: [],
    flavor: [],
    messageColor: [],

    smallMultiplier: 1,
    mediumMultiplier: 1,
    largeMultiplier: 1,
  });

  useEffect(() => {
    fetchProducts();
    fetchCategories();
    fetchSubCategories();
  }, [fetchProducts, fetchCategories, fetchSubCategories]);

  useEffect(() => {
    if (error) {
      message.error(error);
    }
  }, [error]);

  // CREATE
  const handleCreate = async () => {
    if (!name.trim()) {
      message.error("Product name is required");
      return;
    }

    if (!price || price <= 0) {
      message.error("Price must be greater than 0");
      return;
    }

    const key = "create-product";

    message.loading({ content: "Adding product...", key });

    try {
      await createProduct({
        name: name.trim(),
        price,
        categoryId,
        subCategoryId,
        description: description.trim()
      });

      message.success({ content: "Product added!", key });

      setName("");
      setDescription("");
      setPrice(null);
      setCategoryId(null);
      setSubCategoryId(null);
    } catch (err) {
      message.error({
        content: getApiErrorMessage(err, "Failed to add product"),
        key,
      });
    }
  };

  // SAVE
  const handleSave = async (id: number) => {
    if (!editingData.price || editingData.price <= 0) {
      message.error("Price must be greater than 0");
      return;
    }

    setPendingId(id);

    const key = "update-product";

    message.loading({ content: "Saving...", key });

    try {
      await updateProduct(id, {
        ...editingData,
        name: editingData.name.trim(),
        description: editingData.description.trim(),
        price: Number(editingData.price)
      });

      message.success({ content: "Updated!", key });

      setEditingId(null);
    } catch (err) {
      message.error({
        content: getApiErrorMessage(err, "Failed to update product"),
        key,
      });
    }

    setPendingId(null);
  };

  // DELETE
  const handleDelete = async (id: number) => {
    const key = "delete-product";

    message.loading({ content: "Deleting...", key });

    try {
      await deleteProduct(id);
      message.success({ content: "Deleted", key });
    } catch (err) {
      message.error({
        content: getApiErrorMessage(err, "Failed to delete product"),
        key,
      });
    }
  };

  // IMAGES
  const handleUploadImages = async (
  productId: number,
  files: File[]
) => {
  try {
    await productsApi.uploadImages(productId, files);

    message.success("Images uploaded");

    await fetchProducts();
  } catch (err) {
    message.error(getApiErrorMessage(err, "Failed to upload images"));
  }
};

const handleDeleteImage = async (
  productId: number,
  imageId: number
) => {
  try {
    await productsApi.deleteImage(productId, imageId);

    message.success("Image deleted");

    await fetchProducts();
  } catch (err) {
    message.error(getApiErrorMessage(err, "Failed to delete image"));
  }
};

const handleMoveImageUp = async (
  productId: number,
  imageId: number
) => {
  try {
    await productsApi.moveImageUp(productId, imageId);
    await fetchProducts();
  } catch (err) {
    message.error(getApiErrorMessage(err, "Failed to move image"));
  }
};

const handleMoveImageDown = async (
  productId: number,
  imageId: number
) => {
  try {
    await productsApi.moveImageDown(productId, imageId);
    await fetchProducts();
  } catch (err) {
    message.error(getApiErrorMessage(err, "Failed to move image"));
  }
};

// CAKE CONFIG
const openCakeConfig = async (product: Product) => {
  setSelectedProduct(product);

  const config = await getCakeConfig(product.id);

  if (config) {
    setConfigForm({
      color: config.color,
      flavor: config.flavor,
      messageColor: config.messageColor,

      smallMultiplier: config.smallMultiplier ?? 1,
      mediumMultiplier: config.mediumMultiplier ?? 1,
      largeMultiplier: config.largeMultiplier ?? 1,
    });
  } else {
    setConfigForm({
      color: [],
      flavor: [],
      messageColor: [],
      smallMultiplier: 1,
      mediumMultiplier: 1,
      largeMultiplier: 1,
    });
  }

  setCakeConfigOpen(true);
};

const handleSaveCakeConfig = async () => {
  if (!selectedProduct) return;

  if (
    !configForm.smallMultiplier ||
    configForm.smallMultiplier <= 0 ||
    !configForm.mediumMultiplier ||
    configForm.mediumMultiplier <= 0 ||
    !configForm.largeMultiplier ||
    configForm.largeMultiplier <= 0
  ) {
    message.error("Multipliers must be greater than 0");
    return;
  }

  try {
    await saveCakeConfig(
      selectedProduct.id,
      configForm
    );

    message.success("Cake config saved");

    setCakeConfigOpen(false);
  } catch (err) {
    message.error(getApiErrorMessage(err, "Failed to save cake config"));
  }
};

  // TABLE
  const columns: ColumnsType<Product> = [
    {
      title: "ID",
      dataIndex: "id"
    },
    {
      title: "Name",
      render: (_, record) =>
        editingId === record.id ? (
          <Input
            value={editingData.name}
            onChange={(e) =>
              setEditingData((prev) => ({
                ...prev,
                name: e.target.value,
              }))
            }
          />
        ) : (
          record.name
        ),
    },
    {
      title: "Description",
      render: (_, record) =>
        editingId === record.id ? (
          <TextArea
            value={editingData.description}
            rows={2}
            maxLength={500}
            onChange={(e) =>
              setEditingData((prev) => ({
                ...prev,
                description: e.target.value,
              }))
            }
          />
        ) : (
          record.description
        ),
    },
    {
      title: "Price (€)",
      render: (_, record) =>
        editingId === record.id ? (
          <InputNumber
            value={editingData.price}
            parser={parseNumericInput}
            onChange={(value) =>
              setEditingData((prev) => ({
                ...prev,
                price: typeof value === "number" ? value : 0,
              }))
            }
          />
        ) : (
          record.price
        ),
    },
    {
      title: "Category",
      render: (_, record) =>
        editingId === record.id ? (
          <Select
            value={editingData.categoryId ?? undefined}
            style={{ width: 150 }}
            onChange={(value) =>
              setEditingData((prev) => ({
                ...prev,
                categoryId: value ?? null,
                subCategoryId: null,
              }))
            }
            allowClear
          >
            {categories.map((cat) => (
              <Select.Option key={cat.id} value={cat.id}>
                {cat.name}
              </Select.Option>
            ))}
          </Select>
        ) : (
          record.category?.name ?? "—"
        ),
    },
    {
      title: "Sub-Category",
      render: (_, record) =>
        editingId === record.id ? (
          <Select
            value={editingData.subCategoryId ?? undefined}
            style={{ width: 150 }}
            onChange={(value) =>
              setEditingData((prev) => ({
                ...prev,
                subCategoryId: value ?? null,
              }))
            }
            allowClear
            disabled={!editingData.categoryId}
          >
            {subCategories
              .filter((sc) => sc.categoryId === editingData.categoryId)
              .map((sc) => (
                <Select.Option key={sc.id} value={sc.id}>
                  {sc.name}
                </Select.Option>
            ))}
        </Select>
        ) : (
          record.subCategory?.name ?? "—"
        ),
    },
    {
      title: "Images",
        render: (_, record) => (
          <Space direction="vertical">

            {(record.images ?? []).length > 0 ? (
              <Space wrap>
                {(record.images ?? []).map((image, index) => (
                  <Space
                    key={image.id}
                    direction="vertical"
                    align="center"
                    size={2}
                  >
                    <img
                      src={getImageUrl(image.imageUrl)}
                      alt={record.name}
                      style={{
                        width: 80,
                        height: 80,
                        objectFit: "cover",
                        borderRadius: 8,
                      }}
                    />

                    <Space size={2}>
                      <Button
                        size="small"
                        disabled={index === 0}
                        onClick={() =>
                          handleMoveImageUp(record.id, image.id)
                        }
                      >
                        ↑
                      </Button>
                      <Button
                        size="small"
                        disabled={index === (record.images ?? []).length - 1}
                        onClick={() =>
                          handleMoveImageDown(record.id, image.id)
                        }
                      >
                        ↓
                      </Button>
                      <Button
                        danger
                        size="small"
                        onClick={() =>
                          handleDeleteImage(record.id, image.id)
                        }
                      >
                        ✕
                      </Button>
                    </Space>
                  </Space>
                ))}
              </Space>
            ) : (
              <Text type="secondary">
                No images
              </Text>
            )}

            <Upload
              multiple
              showUploadList={false}
              beforeUpload={(file, fileList) => {
                if (file.size > MAX_IMAGE_SIZE_BYTES) {
                  message.error(`${file.name} exceeds 5MB limit`);
                  return Upload.LIST_IGNORE;
                }

                const isLastFile =
                  fileList.indexOf(file) === fileList.length - 1;

                if (isLastFile) {
                  const validFiles = fileList.filter(
                    (f) => f.size <= MAX_IMAGE_SIZE_BYTES
                  );

                  if (validFiles.length > 0) {
                    handleUploadImages(record.id, validFiles);
                  }
                }

                return false;
              }}
            >
            <Button size="small">
              Upload
            </Button>
          </Upload>

        </Space>
      ),
    },
    {
      title: "Cake Config",
      render: (_, record) =>
        record.category?.requiresCakeOptions ? (
          <Button
            size="small"
            onClick={() => openCakeConfig(record)}
          >
            Configure
          </Button>
        ) : (
          "—"
        ),
    },
    {
      title: "Actions",
      render: (_, record) =>
        editingId === record.id ? (
          <Space direction={isMobile ? "vertical" : "horizontal"}>
            <Button
              type="primary"
              loading={pendingId === record.id}
              onClick={() => handleSave(record.id)}
            >
              Save
            </Button>
            <Button onClick={() => setEditingId(null)}>Cancel</Button>
          </Space>
        ) : (
          <Space direction={isMobile ? "vertical" : "horizontal"}>
            <Button
              onClick={() => {
                setEditingId(record.id);
                setEditingData({
                  name: record.name,
                  price: record.price,
                  description: record.description ?? "",
                  categoryId: record.categoryId,
                  subCategoryId: record.subCategoryId ?? null,
                });
              }}
            >
              Edit
            </Button>

            <Popconfirm
              title="Delete product?"
              onConfirm={() => handleDelete(record.id)}
            >
              <Button danger loading={pendingId === record.id}>
                Delete
              </Button>
            </Popconfirm>
          </Space>
        ),
    },
  ];


  return (
    <div style={{ padding: 20 }}>
      <Title level={3}>
        Products <Text type="secondary">({products.length})</Text>
      </Title>

      {/* CREATE */}
      <Row gutter={[8, 8]} wrap style={{ marginBottom: 16 }}>
        <Col xs={24} sm={24} md={12} lg={5}>
          <Input
            placeholder="Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </Col>

        <Col xs={24} sm={24} md={12} lg={3}>
          <InputNumber
            style={{ width: "100%" }}
            placeholder="Price (€)"
            value={price ?? undefined}
            parser={parseNumericInput}
            onChange={(v) => setPrice(v ?? null)}
          />
        </Col>

        <Col xs={24} sm={24} md={12} lg={5}>
          <TextArea
            placeholder="Description"
            value={description}
            maxLength={500}
            rows={2}
            onChange={(e) => setDescription(e.target.value)}
            showCount
            style={{ marginBottom: 20 }}
          />
        </Col>

        <Col xs={24} sm={24} md={12} lg={5}>
          <Select
            placeholder="Category"
            value={categoryId ?? undefined}
            onChange={(v) => {
              setCategoryId(v ?? null);
              setSubCategoryId(null);
            }}
            allowClear
            style={{ width: "100%" }}
          >
            {categories.map((c) => (
              <Select.Option key={c.id} value={c.id}>
                {c.name}
              </Select.Option>
            ))}
          </Select>
        </Col>

        <Col xs={24} sm={24} md={12} lg={5}>
          <Select
            placeholder="Subcategory"
            value={subCategoryId ?? undefined}
            onChange={(v) => setSubCategoryId(v ?? null)}
            allowClear
            style={{ width: "100%" }}
            disabled={!categoryId}
          >
            {subCategories
              .filter((sc) => sc.categoryId === categoryId)
              .map((sc) => (
                <Select.Option key={sc.id} value={sc.id}>
                  {sc.name}
                </Select.Option>
            ))}
          </Select>
        </Col>

        <Col xs={24} sm={24} md={12} lg={3}>
          <Button
            type="primary"
            block
            onClick={handleCreate}
            style={{ width: 200 }}
          >
            Add
          </Button>
        </Col>
      </Row>

      <Table
        rowKey="id"
        dataSource={products}
        columns={columns}
        loading={loading}
        scroll={isMobile ? { x: 800 } : undefined}
        size={tableConfig.size}
        pagination={{ pageSize: tableConfig.pageSize }}
      />

      <Modal
        open={cakeConfigOpen}
        confirmLoading={cakeConfigLoading}
        title={`Cake config: ${selectedProduct?.name}`}
        onCancel={() => setCakeConfigOpen(false)}
        onOk={handleSaveCakeConfig}
      >
        <div style={{ marginBottom: 16 }}>
          <Text>Colors</Text>

          <Select
            mode="tags"
            style={{ width: "100%" }}
            value={configForm.color}
            onChange={(value) =>
              setConfigForm({
                ...configForm,
                color: value,
              })
            }
          />
        </div>

        <div style={{ marginBottom: 16 }}>
          <Text>Flavors</Text>

          <Select
            mode="tags"
            style={{ width: "100%" }}
            value={configForm.flavor}
            onChange={(value) =>
              setConfigForm({
                ...configForm,
                flavor: value,
              })
            }
          />
        </div>

        <div style={{ marginBottom: 16 }}>
          <Text>Message Colors</Text>

          <Select
            mode="tags"
            style={{ width: "100%" }}
            value={configForm.messageColor}
            onChange={(value) =>
              setConfigForm({
                ...configForm,
                messageColor: value,
              })
            }
          />
        </div>

        <div style={{ marginBottom: 16 }}>
          <Text>Small Multiplier</Text>

          <InputNumber
            style={{ width: "100%" }}
            value={configForm.smallMultiplier}
            parser={parseNumericInput}
            onChange={(v) =>
              setConfigForm({
                ...configForm,
                smallMultiplier: Number(v),
              })
            }
          />
        </div>

        <div style={{ marginBottom: 16 }}>
          <Text>Medium Multiplier</Text>

          <InputNumber
            style={{ width: "100%" }}
            value={configForm.mediumMultiplier}
            parser={parseNumericInput}
            onChange={(v) =>
              setConfigForm({
                ...configForm,
                mediumMultiplier: Number(v),
              })
            }
          />
        </div>

        <div>
          <Text>Large Multiplier</Text>

          <InputNumber
            style={{ width: "100%" }}
            value={configForm.largeMultiplier}
            parser={parseNumericInput}
            onChange={(v) =>
              setConfigForm({
                ...configForm,
                largeMultiplier: Number(v),
              })
            }
          />
        </div>
        <Button
          danger
          onClick={async () => {
            if (!selectedProduct) return;

            try {
              await removeCakeConfig(selectedProduct.id);
              message.success("Cake config removed");
              setCakeConfigOpen(false);
            } catch (err) {
              message.error(getApiErrorMessage(err, "Failed to remove cake config"));
            }
          }}
        >
          Delete config
        </Button>
      </Modal>
    </div>
  );
};

export default ProductsPage;
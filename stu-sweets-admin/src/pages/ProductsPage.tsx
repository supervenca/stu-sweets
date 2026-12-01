import { useEffect, useState } from "react";
import { Row, Col, Table, Button, Space, Select, Popconfirm, Typography, InputNumber, message, Modal, Segmented } from "antd";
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
import type { LocalizedDescription, LocalizedName } from "../types/translations.types";
import { getCakeConfig } from "../api/cakeConfig.api";
import {
  displayName,
  emptyDescription,
  emptyName,
  hasAllNames,
  pickDescription,
  optionsHaveAllNames,
  pickName,
  trimDescription,
  trimName,
  trimOptions,
} from "../shared/utils/translations";
import { LocalizedInputs, LocalizedText } from "../components/LocalizedInputs";
import { CakeOptionsEditor } from "../components/CakeOptionsEditor";


const { Title, Text } = Typography;

type EditingData = LocalizedName & LocalizedDescription & {
  price: number;
  categoryId: number | null;
  subCategoryId: number | null;
};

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
    archivedProducts,
    archivedLoading,
    fetchArchivedProducts,
    restoreProduct,
    archiveProduct,
  } = useProductsStore();

  const [view, setView] = useState<"active" | "archived">("active");

  const { categories, fetchCategories } = useCategoriesStore();
  const { subCategories, fetchSubCategories } = useSubCategoriesStore();
  const {
      loading: cakeConfigLoading,
      saveCakeConfig,
      removeCakeConfig,
  } = useCakeConfigStore();

  const [name, setName] = useState<LocalizedName>(emptyName());
  const [description, setDescription] = useState<LocalizedDescription>(emptyDescription());
  const [price, setPrice] = useState<number | null>(null);
  const [categoryId, setCategoryId] = useState<number | null>(null);
  const [subCategoryId, setSubCategoryId] = useState<number | null>(null);

  const [editingId, setEditingId] = useState<number | null>(null);
  const [editingData, setEditingData] = useState<EditingData>({
    ...emptyName(),
    ...emptyDescription(),
    price: 0,
    categoryId: null,
    subCategoryId: null,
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
    if (view === "archived") {
      fetchArchivedProducts();
    }
  }, [view, fetchArchivedProducts]);

  useEffect(() => {
    if (error) {
      message.error(error);
    }
  }, [error]);

  // CREATE
  const handleCreate = async () => {
    if (!hasAllNames(name)) {
      message.error("Product name is required in BG, EN and RU");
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
        ...trimName(name),
        ...trimDescription(description),
        price,
        categoryId,
        subCategoryId,
      });

      message.success({ content: "Product added!", key });

      setName(emptyName());
      setDescription(emptyDescription());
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
    if (!hasAllNames(editingData)) {
      message.error("Product name is required in BG, EN and RU");
      return;
    }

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
        ...trimName(editingData),
        ...trimDescription(editingData),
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
      // an ordered product can't be deleted — the backend message suggests archiving it
      message.error({
        content: getApiErrorMessage(err, "Failed to delete product"),
        key,
        duration: 6,
      });
    }
  };

  // ARCHIVE
  const handleArchive = async (id: number) => {
    const key = "archive-product";

    message.loading({ content: "Archiving...", key });

    try {
      await archiveProduct(id);
      message.success({ content: "Archived — hidden from the site (see Archived)", key });
    } catch (err) {
      message.error({
        content: getApiErrorMessage(err, "Failed to archive product"),
        key,
      });
    }
  };

  // RESTORE (archived view)
  const handleRestore = async (id: number) => {
    const key = "restore-product";

    message.loading({ content: "Restoring...", key });

    try {
      await restoreProduct(id);
      message.success({ content: "Restored — the product is back on the site", key });
    } catch (err) {
      message.error({
        content: getApiErrorMessage(err, "Failed to restore product"),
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

  if (
    !optionsHaveAllNames(configForm.flavor) ||
    !optionsHaveAllNames(configForm.color) ||
    !optionsHaveAllNames(configForm.messageColor)
  ) {
    message.error("Every flavor and color needs a name in BG, EN and RU");
    return;
  }

  try {
    await saveCakeConfig(selectedProduct.id, {
      ...configForm,
      flavor: trimOptions(configForm.flavor),
      color: trimOptions(configForm.color),
      messageColor: trimOptions(configForm.messageColor),
    });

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
          <LocalizedInputs
            prefix="name"
            size="small"
            maxLength={100}
            value={editingData}
            onChange={setEditingData}
          />
        ) : (
          <LocalizedText prefix="name" value={record} />
        ),
    },
    {
      title: "Description",
      render: (_, record) =>
        editingId === record.id ? (
          <LocalizedInputs
            prefix="description"
            multiline
            maxLength={500}
            value={editingData}
            onChange={setEditingData}
          />
        ) : (
          <LocalizedText prefix="description" value={record} />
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
                {displayName(cat)}
              </Select.Option>
            ))}
          </Select>
        ) : (
          displayName(record.category)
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
                  {displayName(sc)}
                </Select.Option>
            ))}
        </Select>
        ) : (
          displayName(record.subCategory)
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
                      alt={displayName(record)}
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
                  ...pickName(record),
                  ...pickDescription(record),
                  price: record.price,
                  categoryId: record.categoryId,
                  subCategoryId: record.subCategoryId ?? null,
                });
              }}
            >
              Edit
            </Button>

            <Popconfirm
              title="Archive product?"
              description="It will be hidden from the site but kept in existing orders. You can restore it later."
              onConfirm={() => handleArchive(record.id)}
            >
              <Button>Archive</Button>
            </Popconfirm>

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

  // Archived products: read-only, the only action is restoring them to the site
  const archivedColumns: ColumnsType<Product> = [
    { title: "ID", dataIndex: "id" },
    {
      title: "Name",
      render: (_, record) => <LocalizedText prefix="name" value={record} />,
    },
    {
      title: "Image",
      render: (_, record) =>
        record.images?.[0] ? (
          <img
            src={getImageUrl(record.images[0].imageUrl)}
            alt={displayName(record)}
            style={{ width: 60, height: 60, objectFit: "cover", borderRadius: 8 }}
          />
        ) : (
          <Text type="secondary">No images</Text>
        ),
    },
    { title: "Price (€)", dataIndex: "price" },
    {
      title: "Category",
      render: (_, record) => displayName(record.category),
    },
    {
      title: "Archived",
      render: (_, record) =>
        record.archivedAt ? new Date(record.archivedAt).toLocaleDateString() : "—",
    },
    {
      title: "Actions",
      render: (_, record) => (
        <Popconfirm
          title="Restore product?"
          description="It will be visible on the site again."
          onConfirm={() => handleRestore(record.id)}
        >
          <Button>Restore</Button>
        </Popconfirm>
      ),
    },
  ];

  const isArchivedView = view === "archived";

  return (
    <div style={{ padding: 20 }}>
      <Title level={3}>
        Products{" "}
        <Text type="secondary">
          ({isArchivedView ? archivedProducts.length : products.length})
        </Text>
      </Title>

      <Segmented
        style={{ marginBottom: 16 }}
        value={view}
        onChange={(v) => setView(v as "active" | "archived")}
        options={[
          { label: "Active", value: "active" },
          { label: "Archived", value: "archived" },
        ]}
      />

      {isArchivedView ? (
        <Table
          rowKey="id"
          dataSource={archivedProducts}
          columns={archivedColumns}
          loading={archivedLoading}
          scroll={isMobile ? { x: 700 } : undefined}
          size={tableConfig.size}
          pagination={{ pageSize: tableConfig.pageSize }}
        />
      ) : (
      <>
      {/* CREATE */}
      <Row gutter={[8, 8]} wrap style={{ marginBottom: 16 }}>
        <Col xs={24} sm={24} md={12} lg={5}>
          <LocalizedInputs
            prefix="name"
            placeholder="Name"
            maxLength={100}
            value={name}
            onChange={setName}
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
          <LocalizedInputs
            prefix="description"
            placeholder="Description"
            multiline
            maxLength={500}
            value={description}
            onChange={setDescription}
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
                {displayName(c)}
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
                  {displayName(sc)}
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
      </>
      )}

      <Modal
        open={cakeConfigOpen}
        confirmLoading={cakeConfigLoading}
        title={`Cake config: ${displayName(selectedProduct)}`}
        width={isMobile ? undefined : 760}
        onCancel={() => setCakeConfigOpen(false)}
        onOk={handleSaveCakeConfig}
      >
        <CakeOptionsEditor
          title="Colors"
          withColor
          options={configForm.color}
          onChange={(color) => setConfigForm({ ...configForm, color })}
        />

        <CakeOptionsEditor
          title="Flavors"
          options={configForm.flavor}
          onChange={(flavor) => setConfigForm({ ...configForm, flavor })}
        />

        <CakeOptionsEditor
          title="Message Colors"
          withColor
          options={configForm.messageColor}
          onChange={(messageColor) => setConfigForm({ ...configForm, messageColor })}
        />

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
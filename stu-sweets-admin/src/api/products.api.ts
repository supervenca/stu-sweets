import api from "./httpClient";

export const productsApi = {
  uploadImages: (id: number, files: File[]) => {
    const formData = new FormData();
    files.forEach((file) => formData.append("files", file));

    return api.post(`/internal/products/${id}/images`, formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
  },

  deleteImage: (id: number, imageId: number) => {
    return api.delete(`/internal/products/${id}/images/${imageId}`);
  },

  moveImageUp: (id: number, imageId: number) => {
    return api.post(`/internal/products/${id}/images/${imageId}/move-up`);
  },

  moveImageDown: (id: number, imageId: number) => {
    return api.post(`/internal/products/${id}/images/${imageId}/move-down`);
  },
};
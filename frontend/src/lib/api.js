import axios from "axios";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
export const API = axios.create({
  baseURL: `${BACKEND_URL}/api`,
  withCredentials: true,
});

// Auth
export const authAPI = {
  createSession: (sessionId) => API.post("/auth/session", { session_id: sessionId }),
  getMe: () => API.get("/auth/me"),
  logout: () => API.post("/auth/logout"),
};

// Categories
export const categoriesAPI = {
  list: () => API.get("/categories"),
  get: (id) => API.get(`/categories/${id}`),
  create: (data) => API.post("/categories", data),
  update: (id, data) => API.put(`/categories/${id}`, data),
  delete: (id) => API.delete(`/categories/${id}`),
};

// Products
export const productsAPI = {
  list: (params) => API.get("/products", { params }),
  featured: () => API.get("/products/featured"),
  get: (id) => API.get(`/products/${id}`),
  create: (data) => API.post("/products", data),
  update: (id, data) => API.put(`/products/${id}`, data),
  delete: (id) => API.delete(`/products/${id}`),
  bulkPublish: (productIds) => API.post("/products/bulk-publish", { product_ids: productIds }),
};

// Bundles
export const bundlesAPI = {
  list: (params) => API.get("/bundles", { params }),
  get: (id) => API.get(`/bundles/${id}`),
  create: (data) => API.post("/bundles", data),
  update: (id, data) => API.put(`/bundles/${id}`, data),
  delete: (id) => API.delete(`/bundles/${id}`),
};

// Cart
export const cartAPI = {
  get: (sessionId) => API.get("/cart", { params: { session_id: sessionId } }),
  add: (data) => API.post("/cart/add", data),
  remove: (data) => API.post("/cart/remove", data),
  clear: (sessionId) => API.delete("/cart", { params: { session_id: sessionId } }),
};

// Payments
export const paymentsAPI = {
  checkout: (data) => API.post("/payments/checkout", data),
  status: (sessionId) => API.get(`/payments/status/${sessionId}`),
};

// Orders
export const ordersAPI = {
  list: (params) => API.get("/orders", { params }),
  get: (id) => API.get(`/orders/${id}`),
  downloads: (id) => API.get(`/orders/${id}/downloads`),
};

// Memberships
export const membershipsAPI = {
  list: () => API.get("/memberships"),
  get: (id) => API.get(`/memberships/${id}`),
  userStatus: () => API.get("/memberships/user/status"),
};

// Files
export const filesAPI = {
  list: (params) => API.get("/files", { params }),
  upload: (file) => {
    const formData = new FormData();
    formData.append("file", file);
    return API.post("/files/upload", formData, { headers: { "Content-Type": "multipart/form-data" } });
  },
  uploadMultiple: (files) => {
    const formData = new FormData();
    files.forEach((file) => formData.append("files", file));
    return API.post("/files/upload-multiple", formData, { headers: { "Content-Type": "multipart/form-data" } });
  },
  uploadZip: (file) => {
    const formData = new FormData();
    formData.append("file", file);
    return API.post("/files/upload-zip", formData, { headers: { "Content-Type": "multipart/form-data" } });
  },
  replace: (fileId, file) => {
    const formData = new FormData();
    formData.append("file", file);
    return API.put(`/files/${fileId}/replace`, formData, { headers: { "Content-Type": "multipart/form-data" } });
  },
};

// Admin
export const adminAPI = {
  dashboard: () => API.get("/admin/dashboard"),
  bulkUpload: (files, categoryId, defaultPrice, defaultTags) => {
    const formData = new FormData();
    files.forEach((file) => formData.append("files", file));
    formData.append("category_id", categoryId);
    formData.append("default_price", defaultPrice);
    formData.append("default_tags", defaultTags);
    return API.post("/admin/bulk-upload", formData, { headers: { "Content-Type": "multipart/form-data" } });
  },
  bulkJobs: (params) => API.get("/admin/bulk-jobs", { params }),
  products: (params) => API.get("/admin/products", { params }),
  orders: (params) => API.get("/admin/orders", { params }),
  users: (params) => API.get("/admin/users", { params }),
};

// Site
export const siteAPI = {
  info: () => API.get("/site-info"),
  tags: () => API.get("/tags"),
  init: () => API.post("/setup/init"),
};

import api from './api';

export const getProducts = (includeInactive = false) =>
  api.get('/products', { params: { all: includeInactive } }).then((r) => r.data.data);

export const getProduct = (id) =>
  api.get(`/products/${id}`).then((r) => r.data.data);

export const getProductByBarcode = (barcode) =>
  api.get(`/products/barcode/${encodeURIComponent(barcode)}`).then((r) => r.data.data);

export const getProductsByCategory = (categoryId) =>
  api.get(`/products/category/${categoryId}`).then((r) => r.data.data);

export const createProduct = (data) =>
  api.post('/products', data).then((r) => r.data.data);

export const updateProduct = (id, data) =>
  api.put(`/products/${id}`, data).then((r) => r.data.data);

export const deleteProduct = (id) =>
  api.delete(`/products/${id}`).then((r) => r.data);

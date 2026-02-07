import api from './api';

export const createSale = (saleData) =>
  api.post('/sales', saleData).then((r) => r.data.data);

export const getSale = (id) =>
  api.get(`/sales/${id}`).then((r) => r.data.data);

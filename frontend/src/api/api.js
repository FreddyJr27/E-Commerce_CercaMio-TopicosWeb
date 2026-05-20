import axios from 'axios';

const apiClient = axios.create({
    baseURL: 'http://127.0.0.1:8000/',
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
    }
});

export const pedidosApi = {
  listarPorVendedor: (vendedorId) =>
    apiClient.get('/api/pedidos/', { params: { vendedor_id: vendedorId } }),
  actualizarEstado: (pedidoId, estado) =>
    apiClient.patch(`/api/pedidos/${pedidoId}/`, { estado }),
  crearPedido: (pedidoData) => apiClient.post('/api/pedidos/', pedidoData),
  listarPorComprador: (compradorId) =>
    apiClient.get('/api/pedidos/', { params: { comprador_id: compradorId } }),
};

export default apiClient;

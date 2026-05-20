import React, { useEffect, useMemo, useState } from 'react';
import Navbar from './Navbar';
import Footer from './Footer';
import './HistorialVentas.css';
import { pedidosApi } from './api/api';

const ESTADOS_VENTA = ['en_proceso', 'pagado', 'cancelado'];
const ESTADOS_LABEL = {
  en_proceso: 'En proceso',
  pagado: 'Aceptado',
  cancelado: 'Cancelado',
};

const formatDate = (value) => {
  if (!value) return '-';
  const parsedDate = new Date(value);
  if (Number.isNaN(parsedDate.getTime())) return '-';
  return parsedDate.toLocaleDateString('es-VE');
};

function HistorialVentas() {
  const [pedidos, setPedidos] = useState([]);
  const [userCompras, setUserCompras] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const currentUser = useMemo(() => {
    const stored = localStorage.getItem('user');
    return stored ? JSON.parse(stored) : null;
  }, []);

  const vendedorId = currentUser?.id;

  const fetchPedidos = async () => {
    if (!vendedorId) {
      setError('Debes iniciar sesion para ver tu historial de ventas.');
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      // Obtener pedidos donde el usuario es vendedor
      const respVendedor = await pedidosApi.listarPorVendedor(vendedorId);
      const vendedorPedidos = Array.isArray(respVendedor.data) ? respVendedor.data : [];

      // También obtener pedidos donde el usuario es comprador para mostrar "Mis Compras"
      let compras = [];
      try {
        const respComprador = await pedidosApi.listarPorComprador(vendedorId);
        compras = Array.isArray(respComprador.data) ? respComprador.data : [];
      } catch (e) {
        // si falla la petición de comprador, no cortamos el flujo
        console.warn('No se pudieron obtener compras del usuario:', e);
      }

      setPedidos(vendedorPedidos);
      setUserCompras(compras);
      setError('');
    } catch (err) {
      console.error('Error al obtener pedidos:', err);
      setError('No se pudo cargar el historial de ventas.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPedidos();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [vendedorId]);

  const handleEstadoChange = async (pedidoId, nuevoEstado) => {
    try {
      const response = await pedidosApi.actualizarEstado(pedidoId, nuevoEstado);
      const updated = response.data;
      setPedidos((prev) => prev.map((p) => (p.id === pedidoId ? updated : p)));
      setUserCompras((prev) => prev.map((p) => (p.id === pedidoId ? updated : p)));
    } catch (err) {
      console.error('Error al actualizar estado del pedido:', err);
      const serverMsg = err.response?.data || err.message;
      alert('No se pudo actualizar el estado del pedido: ' + JSON.stringify(serverMsg));
    }
  };

  const ventasEnProceso = pedidos.filter((pedido) => pedido.estado === 'en_proceso');
  const historialVentas = pedidos.filter((pedido) => pedido.estado !== 'en_proceso');

  const renderRows = (items, withStatusSelector = false, isCompra = false) => {
    if (items.length === 0) {
      return (
        <tr>
          <td colSpan="7" className="sales-empty-row">
            No hay registros por ahora.
          </td>
        </tr>
      );
    }

    return items.map((pedido) => {
      const monto = Number(pedido.total || 0);
      const label = isCompra ? pedido.vendedor_nombre || '-' : pedido.cliente_nombre || '-';

      return (
        <tr key={pedido.id}>
          <td>{pedido.id}</td>
          <td>{formatDate(pedido.fecha_creacion)}</td>
          <td>{label}</td>
          <td>{pedido.producto_titulo || '-'}</td>
          <td>{pedido.cantidad}</td>
          <td>${monto.toFixed(2)}</td>
          <td>
            {withStatusSelector ? (
              <select
                className="sales-select"
                value={pedido.estado}
                onChange={(event) => handleEstadoChange(pedido.id, event.target.value)}
              >
                {ESTADOS_VENTA.map((estado) => (
                  <option key={estado} value={estado}>
                    {ESTADOS_LABEL[estado]}
                  </option>
                ))}
              </select>
            ) : (
              ESTADOS_LABEL[pedido.estado] || pedido.estado
            )}
          </td>
        </tr>
      );
    });
  };

  if (loading) {
    return (
      <div className="sales-page">
        <Navbar />
        <main className="sales-content">
          <h1>Historial de ventas</h1>
          <p>Cargando pedidos...</p>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="sales-page">
      <Navbar />
      <main className="sales-content">
        <h1>Historial de ventas</h1>
        {error ? <p className="sales-empty-row">{error}</p> : null}

        <section className="sales-table-section">
          <h2>Mis Compras</h2>
          <div className="sales-table-wrapper">
            <table className="sales-table">
              <thead>
                <tr>
                  <th>Codigo</th>
                  <th>Fecha</th>
                  <th>Vendedor</th>
                  <th>Producto</th>
                  <th>Cantidad</th>
                  <th>Monto</th>
                  <th>Estado</th>
                </tr>
              </thead>
              <tbody>
                {renderRows(userCompras, false, true)}
              </tbody>
            </table>
          </div>
        </section>

        <section className="sales-table-section">
          <h2>Ventas en proceso</h2>
          <div className="sales-table-wrapper">
            <table className="sales-table">
              <thead>
                <tr>
                  <th>Codigo</th>
                  <th>Fecha</th>
                  <th>Cliente</th>
                  <th>Producto</th>
                  <th>Cantidad</th>
                  <th>Monto</th>
                  <th>Estado</th>
                </tr>
              </thead>
              <tbody>
                {renderRows(ventasEnProceso, true, false)}
              </tbody>
            </table>
          </div>
        </section>

        <section className="sales-table-section">
          <h2>Historial de ventas</h2>
          <div className="sales-table-wrapper">
            <table className="sales-table">
              <thead>
                <tr>
                  <th>Codigo</th>
                  <th>Fecha</th>
                  <th>Cliente</th>
                  <th>Producto</th>
                  <th>Cantidad</th>
                  <th>Monto</th>
                  <th>Estado</th>
                </tr>
              </thead>
              <tbody>
                {renderRows(historialVentas)}
              </tbody>
            </table>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}

export default HistorialVentas;

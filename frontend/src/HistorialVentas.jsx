<<<<<<< HEAD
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
=======
import React, { useEffect, useState } from 'react';
import axios from 'axios';
import Navbar from './Navbar';
import Footer from './Footer';
import './HistorialVentas.css';

const ventasEnProcesoInicial = [
  {
    id: 'VP-1001',
    fecha: '2026-04-20',
    cliente: 'Carlos Mendoza',
    producto: 'iPhone 15',
    cantidad: 1,
    monto: 2000,
    estado: 'en proceso',
  },
  {
    id: 'VP-1002',
    fecha: '2026-04-21',
    cliente: 'Daniela Perez',
    producto: 'Piscina inflable',
    cantidad: 2,
    monto: 200,
    estado: 'en proceso',
  },
  {
    id: 'VP-1003',
    fecha: '2026-04-22',
    cliente: 'Juan Torres',
    producto: 'Franelas deportivas',
    cantidad: 1,
    monto: 92,
    estado: 'cancelada',
  },
];

const historialVentasInicial = [
  {
    id: 'HV-0901',
    fecha: '2026-04-10',
    cliente: 'Mariana Rojas',
    producto: 'Sofa modular',
    cantidad: 1,
    monto: 780,
    estado: 'entregada',
  },
  {
    id: 'HV-0902',
    fecha: '2026-04-12',
    cliente: 'Jose Diaz',
    producto: 'Motorcycle X1',
    cantidad: 1,
    monto: 4600,
    estado: 'entregada',
  },
  {
    id: 'HV-0903',
    fecha: '2026-04-14',
    cliente: 'Luisa Aguilar',
    producto: 'Mens Watches Premium',
    cantidad: 3,
    monto: 149,
    estado: 'entregada',
  },
  {
    id: 'HV-0904',
    fecha: '2026-04-16',
    cliente: 'Rafael Suarez',
    producto: 'Groceries Pack',
    cantidad: 2,
    monto: 64,
    estado: 'entregada',
  },
];

function HistorialVentas() {
  const [ventasEnProceso, setVentasEnProceso] = useState(ventasEnProcesoInicial);
  const [historialVentas, setHistorialVentas] = useState(historialVentasInicial);

  useEffect(() => {
    const fetchVentas = async () => {
      try {
        const storedUser = JSON.parse(localStorage.getItem('user') || 'null');
        const response = await axios.get(
          storedUser?.id
            ? `/api/historial-ventas/?usuario=${storedUser.id}`
            : '/api/historial-ventas/'
        );
        const ventas = Array.isArray(response.data) ? response.data : [];

        if (ventas.length > 0) {
          setVentasEnProceso(ventas.filter((venta) => venta.estado === 'en proceso'));
          setHistorialVentas(ventas.filter((venta) => venta.estado !== 'en proceso'));
        }
      } catch (error) {
        console.error('Error al cargar historial de ventas:', error);
      }
    };

    fetchVentas();
  }, []);

  const handleCantidadChange = (ventaId, cantidad) => {
    const cantidadNormalizada = Math.max(1, Number(cantidad) || 1);
    setVentasEnProceso((prev) =>
      prev.map((venta) =>
        venta.id === ventaId ? { ...venta, cantidad: cantidadNormalizada } : venta
      )
    );
  };

  const handleEstadoChange = (ventaId, nuevoEstado) => {
    const updateVenta = async () => {
      try {
        const response = await axios.patch(`/api/historial-ventas/${ventaId}/`, {
          estado: nuevoEstado,
        });

        const ventaActualizada = response.data;
        setVentasEnProceso((prev) => prev.filter((venta) => venta.id !== ventaId));
        setHistorialVentas((prev) => [ventaActualizada, ...prev]);
      } catch (error) {
        console.error('Error al actualizar la venta:', error);
        alert('No se pudo actualizar la venta.');
      }
    };

    updateVenta();
  };

  const capitalizeState = (estado) =>
    estado.charAt(0).toUpperCase() + estado.slice(1);

  const formatMonto = (monto) => Number(monto || 0).toFixed(2);

  return (
    <div className="sales-page">
      <Navbar />
      <main className="sales-content">
        <h1>Historial de ventas</h1>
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
                {ventasEnProceso.length > 0 ? (
                  ventasEnProceso.map((venta) => (
                    <tr key={venta.id}>
                      <td>{venta.codigo || venta.id}</td>
                      <td>{venta.fecha}</td>
                      <td>{venta.cliente}</td>
                      <td>{venta.producto}</td>
                      <td>
                        <input
                          type="number"
                          min="1"
                          className="sales-input"
                          value={venta.cantidad}
                          onChange={(event) =>
                            handleCantidadChange(venta.id, event.target.value)
                          }
                        />
                      </td>
                      <td>${formatMonto(venta.monto)}</td>
                      <td>
                        <div className="sales-actions">
                          <button
                            type="button"
                            className="sales-action-button sales-action-button--accept"
                            onClick={() => handleEstadoChange(venta.id, 'aceptada')}
                          >
                            Aceptar
                          </button>
                          <button
                            type="button"
                            className="sales-action-button sales-action-button--cancel"
                            onClick={() => handleEstadoChange(venta.id, 'cancelada')}
                          >
                            Cancelar
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="7" className="sales-empty-row">
                      No hay ventas en proceso por ahora.
                    </td>
                  </tr>
                )}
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
                {historialVentas.length > 0 ? (
                  historialVentas.map((venta) => (
                    <tr key={venta.id}>
                      <td>{venta.codigo || venta.id}</td>
                      <td>{venta.fecha}</td>
                      <td>{venta.cliente}</td>
                      <td>{venta.producto}</td>
                      <td>{venta.cantidad}</td>
                      <td>${formatMonto(venta.monto)}</td>
                      <td>{capitalizeState(venta.estado)}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="7" className="sales-empty-row">
                      Aun no hay ventas registradas en el historial.
                    </td>
                  </tr>
                )}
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
>>>>>>> 759cc207f2d847e43061831f4eb6541d61c5f595

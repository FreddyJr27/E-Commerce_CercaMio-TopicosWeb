import React, { useEffect, useState } from 'react';
import axios from 'axios';
import Navbar from './Navbar';
import Footer from './Footer';
import './MisProductos.css';

function MisProductos() {
  const [productos, setProductos] = useState([]);
  const [loading, setLoading] = useState(true);

  // Estados para modales
  const [viewProduct, setViewProduct] = useState(null);
  const [editProduct, setEditProduct] = useState(null);
  const [deleteProduct, setDeleteProduct] = useState(null);

  useEffect(() => {
    fetchMisProductos();
  }, []);

  const fetchMisProductos = async () => {
    try {
      const storedUser = JSON.parse(localStorage.getItem('user') || 'null');
      if (!storedUser?.id) {
        setLoading(false);
        return;
      }
      const response = await axios.get(`/api/productos/?usuario=${storedUser.id}`);
      setProductos(Array.isArray(response.data) ? response.data : []);
    } catch (error) {
      console.error('Error al cargar productos:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleEditChange = (e) => {
    const { name, value } = e.target;
    
    // Si los campos son de dimensiones, actualizamos el objeto anidado
    if (['ancho', 'alto', 'profundidad', 'peso'].includes(name)) {
      setEditProduct({
        ...editProduct,
        dimensiones: {
          ...(editProduct.dimensiones || {}),
          [name]: value
        }
      });
    } else {
      setEditProduct({ ...editProduct, [name]: value });
    }
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        titulo: editProduct.titulo,
        descripcion: editProduct.descripcion,
        precio: editProduct.precio,
        descuento: editProduct.descuento || 0,
        stock: editProduct.stock,
        marca: editProduct.marca,
        estado_disponibilidad: editProduct.estado_disponibilidad,
        politica_devolucion: editProduct.politica_devolucion,
        cantidad_minima: editProduct.cantidad_minima,
      };

      if (editProduct.dimensiones) {
        payload.dimensiones = { ...editProduct.dimensiones };
      }

      const response = await axios.patch(`/api/productos/${editProduct.id}/`, payload);
      // Actualizar tabla
      setProductos((prev) =>
        prev.map((p) => (p.id === editProduct.id ? response.data : p))
      );
      setEditProduct(null);
    } catch (error) {
      console.error('Error al actualizar el producto:', error);
      alert('Hubo un error al actualizar el producto.');
    }
  };

  const handleDelete = async () => {
    try {
      await axios.delete(`/api/productos/${deleteProduct.id}/`);
      setProductos((prev) => prev.filter((p) => p.id !== deleteProduct.id));
      setDeleteProduct(null);
    } catch (error) {
      console.error('Error al eliminar el producto:', error);
      alert('Hubo un error al eliminar el producto.');
    }
  };

  return (
    <div className="mis-productos-page">
      <Navbar />
      <main className="mis-productos-content">
        <h1>Mis Productos en Venta</h1>
        {loading ? (
          <p>Cargando productos...</p>
        ) : (
          <div className="table-wrapper">
            <table className="mis-productos-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Título</th>
                  <th>Categoría</th>
                  <th>Precio</th>
                  <th>Stock</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {productos.length > 0 ? (
                  productos.map((producto) => (
                    <tr key={producto.id}>
                      <td>{producto.id}</td>
                      <td>{producto.titulo}</td>
                      <td>{producto.categoria_nombre}</td>
                      <td>${producto.precio}</td>
                      <td>{producto.stock}</td>
                      <td className="actions-column">
                        <button
                          className="action-btn"
                          title="Ver"
                          onClick={() => setViewProduct(producto)}
                        >
                          👁️
                        </button>
                        <button
                          className="action-btn"
                          title="Modificar"
                          onClick={() => setEditProduct(producto)}
                        >
                          ✏️
                        </button>
                        <button
                          className="action-btn"
                          title="Eliminar"
                          onClick={() => setDeleteProduct(producto)}
                        >
                          🗑️
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="6" className="empty-row">
                      No has publicado ningún producto aún.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </main>
      <Footer />

      {/* Modal Ver */}
      {viewProduct && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ width: '650px' }}>
            <h2>Detalles del Producto</h2>
            <div className="product-detail-view detail-grid">
              <p><strong>ID:</strong> {viewProduct.id}</p>
              <p><strong>SKU:</strong> {viewProduct.sku}</p>
              <p className="detail-full-width"><strong>Título:</strong> {viewProduct.titulo}</p>
              <p className="detail-full-width"><strong>Descripción:</strong> {viewProduct.descripcion}</p>
              <p><strong>Categoría:</strong> {viewProduct.categoria_nombre}</p>
              <p><strong>Marca:</strong> {viewProduct.marca}</p>
              <p><strong>Precio:</strong> ${viewProduct.precio}</p>
              <p><strong>Descuento:</strong> {viewProduct.descuento || 0}%</p>
              <p><strong>Stock:</strong> {viewProduct.stock} unidades</p>
              <p><strong>Cantidad Mínima:</strong> {viewProduct.cantidad_minima}</p>
              <p><strong>Estado Disponible:</strong> {viewProduct.estado_disponibilidad}</p>
              <p><strong>Política de Devolución:</strong> {viewProduct.politica_devolucion}</p>
              {viewProduct.dimensiones && (
                <div className="detail-full-width">
                  <p><strong>Dimensiones:</strong></p>
                  <ul style={{ margin: '5px 0 10px 20px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '5px' }}>
                    <li>Ancho: {viewProduct.dimensiones.ancho} cm</li>
                    <li>Alto: {viewProduct.dimensiones.alto} cm</li>
                    <li>Profundidad: {viewProduct.dimensiones.profundidad} cm</li>
                    <li>Peso: {viewProduct.dimensiones.peso} kg</li>
                  </ul>
                </div>
              )}
            </div>
            <div className="modal-actions">
              <button className="btn-primary" onClick={() => setViewProduct(null)}>
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Modificar */}
      {editProduct && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ width: '600px', maxHeight: '90vh', overflowY: 'auto' }}>
            <h2>Modificar Producto</h2>
            <form onSubmit={handleUpdate} className="edit-form">
              <div className="form-grid">
                <div className="form-group full-width">
                  <label>Título:</label>
                  <input
                    type="text"
                    name="titulo"
                    value={editProduct.titulo || ''}
                    onChange={handleEditChange}
                    required
                  />
                </div>
                <div className="form-group full-width">
                  <label>Descripción:</label>
                  <textarea
                    name="descripcion"
                    rows="3"
                    value={editProduct.descripcion || ''}
                    onChange={handleEditChange}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Precio ($):</label>
                  <input
                    type="number"
                    step="0.01"
                    name="precio"
                    value={editProduct.precio || ''}
                    onChange={handleEditChange}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Descuento (%):</label>
                  <input
                    type="number"
                    step="0.01"
                    name="descuento"
                    value={editProduct.descuento || ''}
                    onChange={handleEditChange}
                  />
                </div>
                <div className="form-group">
                  <label>Stock:</label>
                  <input
                    type="number"
                    name="stock"
                    value={editProduct.stock || ''}
                    onChange={handleEditChange}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Marca:</label>
                  <input
                    type="text"
                    name="marca"
                    value={editProduct.marca || ''}
                    onChange={handleEditChange}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Estado Disp. (Ej: En Stock):</label>
                  <input
                    type="text"
                    name="estado_disponibilidad"
                    value={editProduct.estado_disponibilidad || ''}
                    onChange={handleEditChange}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Política Devolución:</label>
                  <input
                    type="text"
                    name="politica_devolucion"
                    value={editProduct.politica_devolucion || ''}
                    onChange={handleEditChange}
                    required
                  />
                </div>
                <div className="form-group full-width">
                  <label>Cantidad Mínima:</label>
                  <input
                    type="number"
                    name="cantidad_minima"
                    value={editProduct.cantidad_minima || ''}
                    onChange={handleEditChange}
                    required
                  />
                </div>
              </div>

              <h4 className="dimensions-title">Dimensiones del producto</h4>
              <div className="dimensions-grid">
                <div className="form-group">
                  <label>Ancho (cm):</label>
                  <input
                    type="number"
                    step="0.01"
                    name="ancho"
                    value={editProduct.dimensiones?.ancho || ''}
                    onChange={handleEditChange}
                  />
                </div>
                <div className="form-group">
                  <label>Alto (cm):</label>
                  <input
                    type="number"
                    step="0.01"
                    name="alto"
                    value={editProduct.dimensiones?.alto || ''}
                    onChange={handleEditChange}
                  />
                </div>
                <div className="form-group">
                  <label>Profundidad (cm):</label>
                  <input
                    type="number"
                    step="0.01"
                    name="profundidad"
                    value={editProduct.dimensiones?.profundidad || ''}
                    onChange={handleEditChange}
                  />
                </div>
                <div className="form-group">
                  <label>Peso (kg):</label>
                  <input
                    type="number"
                    step="0.01"
                    name="peso"
                    value={editProduct.dimensiones?.peso || ''}
                    onChange={handleEditChange}
                  />
                </div>
              </div>

              <div className="modal-actions">
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => setEditProduct(null)}
                >
                  Cancelar
                </button>
                <button type="submit" className="btn-primary">
                  Guardar Cambios
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Eliminar */}
      {deleteProduct && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h2>Eliminar Producto</h2>
            <p>
              ¿Estás seguro de que deseas eliminar el producto{' '}
              <strong>{deleteProduct.titulo}</strong>?
            </p>
            <p style={{ color: '#e74c3c', fontSize: '14px', marginTop: '10px' }}>
              Esta acción no se puede deshacer.
            </p>
            <div className="modal-actions">
              <button
                type="button"
                className="btn-secondary"
                onClick={() => setDeleteProduct(null)}
              >
                Cancelar
              </button>
              <button
                type="button"
                className="btn-danger"
                onClick={handleDelete}
              >
                Eliminar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default MisProductos;

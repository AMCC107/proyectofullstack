import { useState } from 'react';
import { crearVenta } from '../services/api';

function Carrito({ items, onActualizarCantidad, onEliminar, onVentaExitosa }) {
  const [metodoPago, setMetodoPago] = useState('efectivo');
  const [procesando, setProcesando] = useState(false);
  const [error, setError] = useState(null);

  const total = items.reduce(
    (suma, item) => suma + item.precio * item.cantidad,
    0
  );

  async function procesarVenta() {
    if (items.length === 0) return;

    try {
      setProcesando(true);
      setError(null);

      const carrito = items.map((item) => ({
        id: item.id,
        cantidad: item.cantidad,
        precio: item.precio,
      }));

      const venta = await crearVenta(carrito, metodoPago);

      const productos = venta.detalle.map((linea) => {
        const item = items.find((i) => i.id === linea.producto_id);
        return {
          nombre: item?.nombre || `Producto #${linea.producto_id}`,
          cantidad: linea.cantidad,
          precio: linea.precio_unitario,
          subtotal: linea.subtotal,
        };
      });

      onVentaExitosa({
        folio: venta.id,
        fecha: venta.fecha,
        total: venta.total,
        metodo_pago: venta.metodo_pago,
        productos,
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setProcesando(false);
    }
  }

  if (items.length === 0) {
    return (
      <section className="panel carrito">
        <h2>Carrito</h2>
        <p className="estado">El carrito está vacío. Agrega productos del catálogo.</p>
      </section>
    );
  }

  return (
    <section className="panel carrito">
      <h2>Carrito</h2>

      <ul className="lista-carrito">
        {items.map((item) => {
          const subtotal = item.precio * item.cantidad;
          const enMaximo = item.cantidad >= item.stock;

          return (
            <li key={item.id} className="linea-carrito">
              <div className="linea-info">
                <strong>{item.nombre}</strong>
                <span className="precio-unitario">
                  ${item.precio.toFixed(2)} c/u
                </span>
              </div>

              <div className="linea-controles">
                <button
                  type="button"
                  className="btn btn-icono"
                  onClick={() => onActualizarCantidad(item.id, item.cantidad - 1)}
                  aria-label="Disminuir cantidad"
                >
                  −
                </button>
                <span className="cantidad">{item.cantidad}</span>
                <button
                  type="button"
                  className="btn btn-icono"
                  disabled={enMaximo}
                  onClick={() => onActualizarCantidad(item.id, item.cantidad + 1)}
                  aria-label="Aumentar cantidad"
                >
                  +
                </button>
                <button
                  type="button"
                  className="btn btn-peligro"
                  onClick={() => onEliminar(item.id)}
                >
                  Eliminar
                </button>
              </div>

              <div className="linea-subtotal">
                <span>Subtotal</span>
                <strong>${subtotal.toFixed(2)}</strong>
              </div>
            </li>
          );
        })}
      </ul>

      <div className="carrito-resumen">
        <div className="metodo-pago">
          <label htmlFor="metodo-pago">Método de pago</label>
          <select
            id="metodo-pago"
            value={metodoPago}
            onChange={(e) => setMetodoPago(e.target.value)}
          >
            <option value="efectivo">Efectivo</option>
            <option value="tarjeta">Tarjeta</option>
            <option value="transferencia">Transferencia</option>
          </select>
        </div>

        <div className="total-general">
          <span>Total</span>
          <strong>${total.toFixed(2)}</strong>
        </div>

        {error && <p className="estado error">{error}</p>}

        <button
          type="button"
          className="btn btn-primario btn-grande"
          disabled={procesando}
          onClick={procesarVenta}
        >
          {procesando ? 'Procesando...' : 'Procesar venta'}
        </button>
      </div>
    </section>
  );
}

export default Carrito;

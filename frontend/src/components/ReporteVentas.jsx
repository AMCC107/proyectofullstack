import { useCallback, useEffect, useState } from 'react';
import { getVentasHoy } from '../services/api';

function ReporteVentas({ actualizar }) {
  const [ventas, setVentas] = useState([]);
  const [totalDia, setTotalDia] = useState(0);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);

  const cargarVentas = useCallback(async () => {
    try {
      setCargando(true);
      setError(null);
      const data = await getVentasHoy();
      setVentas(data.ventas);
      setTotalDia(data.total_dia);
    } catch (err) {
      setError(err.message);
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    cargarVentas();
  }, [cargarVentas, actualizar]);

  function formatearFecha(fecha) {
    return new Date(fecha).toLocaleString('es-MX', {
      dateStyle: 'short',
      timeStyle: 'short',
    });
  }

  return (
    <section className="panel reporte">
      <div className="reporte-encabezado">
        <h2>Ventas del día</h2>
        <button
          type="button"
          className="btn"
          onClick={cargarVentas}
          disabled={cargando}
        >
          Actualizar
        </button>
      </div>

      <div className="reporte-total">
        <span>Total acumulado hoy</span>
        <strong>${totalDia.toFixed(2)}</strong>
      </div>

      {cargando && <p className="estado">Cargando ventas...</p>}
      {error && <p className="estado error">{error}</p>}

      {!cargando && !error && ventas.length === 0 && (
        <p className="estado">No hay ventas registradas hoy.</p>
      )}

      {!cargando && ventas.length > 0 && (
        <ul className="lista-ventas">
          {ventas.map((venta) => (
            <li key={venta.id} className="tarjeta-venta">
              <div className="venta-resumen">
                <div>
                  <strong>Folio #{venta.id}</strong>
                  <span className="venta-fecha">{formatearFecha(venta.fecha)}</span>
                </div>
                <div className="venta-monto">
                  <span className="metodo">{venta.metodo_pago}</span>
                  <strong>${venta.total.toFixed(2)}</strong>
                </div>
              </div>
              <ul className="venta-detalle">
                {venta.detalle.map((linea) => (
                  <li key={linea.id}>
                    {linea.cantidad} × Producto #{linea.producto_id} — $
                    {linea.subtotal.toFixed(2)}
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export default ReporteVentas;

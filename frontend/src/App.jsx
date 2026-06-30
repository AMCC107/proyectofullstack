import { useState } from 'react';
import Catalogo from './components/Catalogo';
import Carrito from './components/Carrito';
import Ticket from './components/Ticket';
import ReporteVentas from './components/ReporteVentas';
import './App.css';

function App() {
  const [carrito, setCarrito] = useState([]);
  const [ventaConfirmada, setVentaConfirmada] = useState(null);
  const [vista, setVista] = useState('pos');
  const [reporteKey, setReporteKey] = useState(0);

  function agregarAlCarrito(producto) {
    setCarrito((prev) => {
      const existente = prev.find((item) => item.id === producto.id);

      if (existente) {
        if (existente.cantidad >= producto.stock) return prev;
        return prev.map((item) =>
          item.id === producto.id
            ? { ...item, cantidad: item.cantidad + 1, stock: producto.stock }
            : item
        );
      }

      return [
        ...prev,
        {
          id: producto.id,
          nombre: producto.nombre,
          precio: producto.precio,
          stock: producto.stock,
          cantidad: 1,
        },
      ];
    });
  }

  function actualizarCantidad(productoId, nuevaCantidad) {
    if (nuevaCantidad <= 0) {
      eliminarDelCarrito(productoId);
      return;
    }

    setCarrito((prev) =>
      prev.map((item) => {
        if (item.id !== productoId) return item;
        const cantidad = Math.min(nuevaCantidad, item.stock);
        return { ...item, cantidad };
      })
    );
  }

  function eliminarDelCarrito(productoId) {
    setCarrito((prev) => prev.filter((item) => item.id !== productoId));
  }

  function manejarVentaExitosa(venta) {
    setVentaConfirmada(venta);
    setCarrito([]);
    setReporteKey((k) => k + 1);
  }

  return (
    <div className="app">
      <header className="app-header">
        <h1>Punto de Venta</h1>
        <nav className="nav-tabs">
          <button
            type="button"
            className={vista === 'pos' ? 'tab activo' : 'tab'}
            onClick={() => setVista('pos')}
          >
            Venta
          </button>
          <button
            type="button"
            className={vista === 'reporte' ? 'tab activo' : 'tab'}
            onClick={() => setVista('reporte')}
          >
            Reporte del día
          </button>
        </nav>
      </header>

      <main className="app-main">
        {vista === 'pos' ? (
          <div className="layout-pos">
            <Catalogo carrito={carrito} onAgregar={agregarAlCarrito} />
            <Carrito
              items={carrito}
              onActualizarCantidad={actualizarCantidad}
              onEliminar={eliminarDelCarrito}
              onVentaExitosa={manejarVentaExitosa}
            />
          </div>
        ) : (
          <ReporteVentas actualizar={reporteKey} />
        )}
      </main>

      <Ticket
        venta={ventaConfirmada}
        onCerrar={() => setVentaConfirmada(null)}
      />
    </div>
  );
}

export default App;

import { useEffect, useState } from 'react';
import { getProductos } from '../services/api';

function Catalogo({ carrito, onAgregar }) {
  const [productos, setProductos] = useState([]);
  const [busqueda, setBusqueda] = useState('');
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let activo = true;

    async function cargarProductos() {
      try {
        setCargando(true);
        setError(null);
        const data = await getProductos();
        if (activo) setProductos(data);
      } catch (err) {
        if (activo) setError(err.message);
      } finally {
        if (activo) setCargando(false);
      }
    }

    cargarProductos();
    return () => {
      activo = false;
    };
  }, []);

  const productosFiltrados = productos.filter((producto) =>
    producto.nombre.toLowerCase().includes(busqueda.toLowerCase())
  );

  function cantidadEnCarrito(productoId) {
    const item = carrito.find((p) => p.id === productoId);
    return item ? item.cantidad : 0;
  }

  function puedeAgregar(producto) {
    return cantidadEnCarrito(producto.id) < producto.stock;
  }

  if (cargando) {
    return <p className="estado">Cargando productos...</p>;
  }

  if (error) {
    return <p className="estado error">{error}</p>;
  }

  return (
    <section className="panel catalogo">
      <h2>Catálogo</h2>

      <input
        type="search"
        className="busqueda"
        placeholder="Buscar por nombre..."
        value={busqueda}
        onChange={(e) => setBusqueda(e.target.value)}
      />

      <div className="lista-productos">
        {productosFiltrados.length === 0 ? (
          <p className="estado">No se encontraron productos.</p>
        ) : (
          productosFiltrados.map((producto) => {
            const disponible = puedeAgregar(producto);
            return (
              <article key={producto.id} className="tarjeta-producto">
                <div className="info-producto">
                  <h3>{producto.nombre}</h3>
                  {producto.categoria && (
                    <span className="categoria">{producto.categoria}</span>
                  )}
                  <p className="precio">${producto.precio.toFixed(2)}</p>
                  <p className="stock">Stock: {producto.stock}</p>
                </div>
                <button
                  type="button"
                  className="btn btn-primario"
                  disabled={!disponible || producto.stock === 0}
                  onClick={() => onAgregar(producto)}
                >
                  {producto.stock === 0 ? 'Sin stock' : disponible ? 'Agregar' : 'Máximo'}
                </button>
              </article>
            );
          })
        )}
      </div>
    </section>
  );
}

export default Catalogo;

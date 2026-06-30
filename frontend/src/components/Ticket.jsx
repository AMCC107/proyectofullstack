import './Ticket.css';

function Ticket({ venta, onCerrar }) {
  if (!venta) return null;

  const fecha = new Date(venta.fecha).toLocaleString('es-MX', {
    dateStyle: 'short',
    timeStyle: 'short',
  });

  return (
    <div className="ticket-overlay no-print">
      <div className="ticket-modal">
        <div id="ticket-imprimible" className="ticket">
          <header className="ticket-encabezado">
            <h2>Punto de Venta</h2>
            <p>Ticket de venta</p>
          </header>

          <div className="ticket-datos">
            <p><strong>Folio:</strong> #{venta.folio}</p>
            <p><strong>Fecha:</strong> {fecha}</p>
            <p><strong>Pago:</strong> {venta.metodo_pago}</p>
          </div>

          <table className="ticket-tabla">
            <thead>
              <tr>
                <th>Producto</th>
                <th>Cant.</th>
                <th>Precio</th>
                <th>Subtotal</th>
              </tr>
            </thead>
            <tbody>
              {venta.productos.map((item, index) => (
                <tr key={index}>
                  <td>{item.nombre}</td>
                  <td>{item.cantidad}</td>
                  <td>${item.precio.toFixed(2)}</td>
                  <td>${item.subtotal.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <footer className="ticket-total">
            <strong>Total: ${venta.total.toFixed(2)}</strong>
          </footer>

          <p className="ticket-gracias">¡Gracias por su compra!</p>
        </div>

        <div className="ticket-acciones no-print">
          <button
            type="button"
            className="btn btn-primario"
            onClick={() => window.print()}
          >
            Imprimir ticket
          </button>
          <button type="button" className="btn" onClick={onCerrar}>
            Cerrar
          </button>
        </div>
      </div>
    </div>
  );
}

export default Ticket;

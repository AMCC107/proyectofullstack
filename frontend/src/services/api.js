const API_BASE = 'http://localhost:3000/api';

async function request(endpoint, options = {}) {
  const response = await fetch(`${API_BASE}${endpoint}`, {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    ...options,
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.error || error.detalle || 'Error en la solicitud');
  }

  return response.json();
}

export function getProductos() {
  return request('/productos');
}

export function crearVenta(carrito, metodo_pago) {
  return request('/ventas', {
    method: 'POST',
    body: JSON.stringify({ carrito, metodo_pago }),
  });
}

export function getVentasHoy() {
  return request('/ventas/hoy');
}

const db = require('../config/db');

const insertVenta = db.prepare(
  'INSERT INTO ventas (total, metodo_pago) VALUES (?, ?)'
);

const insertDetalle = db.prepare(`
  INSERT INTO venta_detalle (venta_id, producto_id, cantidad, precio_unitario, subtotal)
  VALUES (?, ?, ?, ?, ?)
`);

const updateStock = db.prepare(
  'UPDATE productos SET stock = stock - ? WHERE id = ? AND activo = 1'
);

const obtenerProducto = db.prepare(
  'SELECT id, stock FROM productos WHERE id = ? AND activo = 1'
);

const procesarVentaTransaccion = db.transaction((carrito, metodoPago) => {
  const total = carrito.reduce((suma, item) => suma + item.cantidad * item.precio, 0);

  const resultadoVenta = insertVenta.run(total, metodoPago);
  const ventaId = resultadoVenta.lastInsertRowid;

  for (const item of carrito) {
    const producto = obtenerProducto.get(item.id);

    if (!producto) {
      throw new Error(`Producto con id ${item.id} no encontrado`);
    }

    if (producto.stock < item.cantidad) {
      throw new Error(`Stock insuficiente para el producto con id ${item.id}`);
    }

    const subtotal = item.cantidad * item.precio;

    insertDetalle.run(ventaId, item.id, item.cantidad, item.precio, subtotal);

    const resultadoStock = updateStock.run(item.cantidad, item.id);

    if (resultadoStock.changes === 0) {
      throw new Error(`No se pudo actualizar el stock del producto con id ${item.id}`);
    }
  }

  return { ventaId, total };
});

const registrarVenta = (req, res) => {
  try {
    const { carrito, metodo_pago } = req.body;

    if (!Array.isArray(carrito) || carrito.length === 0) {
      return res.status(400).json({ error: 'El carrito debe ser un arreglo con al menos un producto' });
    }

    for (const item of carrito) {
      if (!item.id || item.cantidad === undefined || item.precio === undefined) {
        return res.status(400).json({
          error: 'Cada item del carrito debe incluir id, cantidad y precio',
        });
      }

      if (typeof item.cantidad !== 'number' || typeof item.precio !== 'number') {
        return res.status(400).json({
          error: 'Cantidad y precio deben ser valores numéricos',
        });
      }

      if (item.cantidad <= 0 || item.precio < 0) {
        return res.status(400).json({
          error: 'La cantidad debe ser mayor a 0 y el precio no puede ser negativo',
        });
      }
    }

    const { ventaId, total } = procesarVentaTransaccion(carrito, metodo_pago || 'efectivo');

    const venta = db.prepare('SELECT * FROM ventas WHERE id = ?').get(ventaId);
    const detalle = db
      .prepare('SELECT * FROM venta_detalle WHERE venta_id = ?')
      .all(ventaId);

    res.status(201).json({ ...venta, detalle, total });
  } catch (error) {
    res.status(500).json({ error: 'Error al procesar la venta', detalle: error.message });
  }
};

const ventasDelDia = (req, res) => {
  try {
    const ventas = db
      .prepare(`
        SELECT * FROM ventas
        WHERE DATE(fecha, 'localtime') = DATE('now', 'localtime')
        ORDER BY fecha DESC
      `)
      .all();

    const { total_dia } = db
      .prepare(`
        SELECT COALESCE(SUM(total), 0) AS total_dia
        FROM ventas
        WHERE DATE(fecha, 'localtime') = DATE('now', 'localtime')
      `)
      .get();

    const obtenerDetalle = db.prepare(
      'SELECT * FROM venta_detalle WHERE venta_id = ?'
    );

    const ventasConDetalle = ventas.map((venta) => ({
      ...venta,
      detalle: obtenerDetalle.all(venta.id),
    }));

    res.json({
      ventas: ventasConDetalle,
      total_dia,
    });
  } catch (error) {
    res.status(500).json({ error: 'Error al obtener las ventas del día', detalle: error.message });
  }
};

module.exports = {
  registrarVenta,
  ventasDelDia,
};

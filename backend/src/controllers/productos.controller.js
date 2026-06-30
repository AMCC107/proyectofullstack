const db = require('../config/db');

const listarProductos = (req, res) => {
  try {
    const productos = db
      .prepare('SELECT * FROM productos WHERE activo = 1 ORDER BY nombre')
      .all();
    res.json(productos);
  } catch (error) {
    res.status(500).json({ error: 'Error al obtener los productos', detalle: error.message });
  }
};

const obtenerProducto = (req, res) => {
  try {
    const { id } = req.params;
    const producto = db
      .prepare('SELECT * FROM productos WHERE id = ? AND activo = 1')
      .get(id);

    if (!producto) {
      return res.status(404).json({ error: 'Producto no encontrado' });
    }

    res.json(producto);
  } catch (error) {
    res.status(500).json({ error: 'Error al obtener el producto', detalle: error.message });
  }
};

const crearProducto = (req, res) => {
  try {
    const { nombre, precio, stock, categoria } = req.body;

    if (!nombre || precio === undefined || stock === undefined) {
      return res.status(400).json({ error: 'Los campos nombre, precio y stock son obligatorios' });
    }

    if (typeof precio !== 'number' || typeof stock !== 'number') {
      return res.status(400).json({ error: 'Precio y stock deben ser valores numéricos' });
    }

    if (precio < 0 || stock < 0) {
      return res.status(400).json({ error: 'Precio y stock no pueden ser negativos' });
    }

    const result = db
      .prepare('INSERT INTO productos (nombre, precio, stock, categoria) VALUES (?, ?, ?, ?)')
      .run(nombre, precio, stock, categoria || null);

    const producto = db.prepare('SELECT * FROM productos WHERE id = ?').get(result.lastInsertRowid);
    res.status(201).json(producto);
  } catch (error) {
    res.status(500).json({ error: 'Error al crear el producto', detalle: error.message });
  }
};

const actualizarProducto = (req, res) => {
  try {
    const { id } = req.params;
    const { nombre, precio, stock } = req.body;

    const producto = db.prepare('SELECT * FROM productos WHERE id = ? AND activo = 1').get(id);

    if (!producto) {
      return res.status(404).json({ error: 'Producto no encontrado' });
    }

    if (precio !== undefined && typeof precio !== 'number') {
      return res.status(400).json({ error: 'Precio debe ser un valor numérico' });
    }

    if (stock !== undefined && typeof stock !== 'number') {
      return res.status(400).json({ error: 'Stock debe ser un valor numérico' });
    }

    if (precio !== undefined && precio < 0) {
      return res.status(400).json({ error: 'Precio no puede ser negativo' });
    }

    if (stock !== undefined && stock < 0) {
      return res.status(400).json({ error: 'Stock no puede ser negativo' });
    }

    const nuevoNombre = nombre !== undefined ? nombre : producto.nombre;
    const nuevoPrecio = precio !== undefined ? precio : producto.precio;
    const nuevoStock = stock !== undefined ? stock : producto.stock;

    db.prepare('UPDATE productos SET nombre = ?, precio = ?, stock = ? WHERE id = ?')
      .run(nuevoNombre, nuevoPrecio, nuevoStock, id);

    const productoActualizado = db.prepare('SELECT * FROM productos WHERE id = ?').get(id);
    res.json(productoActualizado);
  } catch (error) {
    res.status(500).json({ error: 'Error al actualizar el producto', detalle: error.message });
  }
};

const eliminarProducto = (req, res) => {
  try {
    const { id } = req.params;

    const producto = db.prepare('SELECT * FROM productos WHERE id = ? AND activo = 1').get(id);

    if (!producto) {
      return res.status(404).json({ error: 'Producto no encontrado' });
    }

    db.prepare('UPDATE productos SET activo = 0 WHERE id = ?').run(id);
    res.json({ mensaje: 'Producto eliminado correctamente', id: Number(id) });
  } catch (error) {
    res.status(500).json({ error: 'Error al eliminar el producto', detalle: error.message });
  }
};

module.exports = {
  listarProductos,
  obtenerProducto,
  crearProducto,
  actualizarProducto,
  eliminarProducto,
};

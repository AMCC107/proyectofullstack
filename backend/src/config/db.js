const Database = require('better-sqlite3');
const path = require('path');

const dbPath = path.join(__dirname, '../../pos.db');
const db = new Database(dbPath);

db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

function initDatabase() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS productos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nombre TEXT NOT NULL,
      precio REAL NOT NULL,
      stock INTEGER NOT NULL DEFAULT 0,
      categoria TEXT,
      activo INTEGER DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS ventas (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      fecha DATETIME DEFAULT CURRENT_TIMESTAMP,
      total REAL NOT NULL,
      metodo_pago TEXT DEFAULT 'efectivo'
    );

    CREATE TABLE IF NOT EXISTS venta_detalle (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      venta_id INTEGER NOT NULL,
      producto_id INTEGER NOT NULL,
      cantidad INTEGER NOT NULL,
      precio_unitario REAL NOT NULL,
      subtotal REAL NOT NULL,
      FOREIGN KEY (venta_id) REFERENCES ventas(id),
      FOREIGN KEY (producto_id) REFERENCES productos(id)
    );
  `);

  const count = db.prepare('SELECT COUNT(*) AS total FROM productos').get();

  if (count.total === 0) {
    const insert = db.prepare(`
      INSERT INTO productos (nombre, precio, stock, categoria) VALUES (?, ?, ?, ?)
    `);

    const productosPrueba = [
      ['Café Americano', 2.50, 100, 'Bebidas'],
      ['Cappuccino', 3.00, 80, 'Bebidas'],
      ['Croissant', 1.80, 50, 'Panadería'],
      ['Sandwich Jamón', 4.50, 30, 'Comida'],
      ['Agua Mineral 500ml', 1.00, 200, 'Bebidas'],
      ['Galletas Chocolate', 2.20, 60, 'Snacks'],
      ['Ensalada César', 5.50, 25, 'Comida'],
      ['Jugo Natural', 3.50, 40, 'Bebidas'],
    ];

    const insertMany = db.transaction((productos) => {
      for (const producto of productos) {
        insert.run(...producto);
      }
    });

    insertMany(productosPrueba);
    console.log('8 productos de prueba insertados.');
  }
}

initDatabase();

module.exports = db;

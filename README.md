# Sistema de Punto de Venta (POS)

Aplicación full stack para gestionar ventas en un punto de venta: catálogo de productos, carrito, tickets y reporte de ventas del día.

## Requisitos previos

- [Node.js](https://nodejs.org/) 18 o superior
- npm (incluido con Node.js)

## Estructura del proyecto

```
├── backend/     # API REST (Express + SQLite)
└── frontend/    # Interfaz web (React + Vite)
```

## Inicialización

### 1. Clonar el repositorio

```bash
git clone <url-del-repositorio>
cd Ejercicip_30dejunio
```

### 2. Instalar dependencias del backend

```bash
cd backend
npm install
```

### 3. Instalar dependencias del frontend

En otra terminal, desde la raíz del proyecto:

```bash
cd frontend
npm install
```

### 4. Iniciar el backend

Desde la carpeta `backend`:

```bash
npm start
```

El servidor queda disponible en `http://localhost:3000`.

Al arrancar por primera vez, se crea automáticamente la base de datos SQLite (`backend/pos.db`) con las tablas necesarias y 8 productos de prueba.

Para desarrollo con recarga automática:

```bash
npm run dev
```

### 5. Iniciar el frontend

Desde la carpeta `frontend` (con el backend en ejecución):

```bash
npm start
```

La aplicación web se abre en `http://localhost:5173` (puerto por defecto de Vite).

## Scripts disponibles

| Ubicación  | Comando        | Descripción                          |
|------------|----------------|--------------------------------------|
| `backend`  | `npm start`    | Inicia la API en el puerto 3000      |
| `backend`  | `npm run dev`  | Inicia la API con recarga automática |
| `frontend` | `npm start`    | Servidor de desarrollo con Vite      |
| `frontend` | `npm run dev`  | Igual que `npm start`                |
| `frontend` | `npm run build`| Genera la build de producción        |
| `frontend` | `npm run preview` | Previsualiza la build de producción |

## API

Base URL: `http://localhost:3000/api`

| Método | Ruta            | Descripción                    |
|--------|-----------------|--------------------------------|
| GET    | `/health`       | Estado del servidor            |
| GET    | `/productos`    | Lista de productos activos     |
| POST   | `/ventas`       | Registrar una venta            |
| GET    | `/ventas/hoy`   | Ventas del día actual          |

## Notas

- El frontend se conecta al backend en `http://localhost:3000`. Asegúrate de tener ambos servicios en ejecución.
- La base de datos `pos.db` no se versiona en Git; cada entorno la genera al iniciar el backend.
- Para cambiar el puerto del backend, define la variable de entorno `PORT` antes de ejecutar `npm start`.

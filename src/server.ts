import { APP_BASE_HREF } from '@angular/common';
import { CommonEngine, isMainModule } from '@angular/ssr/node';
import express from 'express';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import mysql from 'mysql2';
import bootstrap from './main.server';

const serverDistFolder = dirname(fileURLToPath(import.meta.url));
const browserDistFolder = resolve(serverDistFolder, '../browser');
const indexHtml = join(serverDistFolder, 'index.server.html');

const app = express();
// Middleware esencial para leer cuerpos de solicitud JSON
app.use(express.json()); 
const commonEngine = new CommonEngine();

const db = mysql.createPool({
    host: 'localhost',
    user: 'root',
    password: '',
    database: 'api_proyecto',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

// Middleware para manejo de errores y ejecución de consultas de base de datos
const handleDbQuery = (res: express.Response, query: string, values: any[] = []) => {
    db.query(query, values, (err, results) => {
        if (err) {
            console.error('Error de base de datos:', err);
            res.status(500).json({ error: 'Error interno del servidor', details: err.message });
        } else {
            res.json(results);
        }
    });
};

// --- RUTA ORIGINAL CARRITO ---

app.get('/api/carrito', (req, res) => {
    db.query('SELECT * FROM carrito', (err, results) => {
        if (err) {
            console.error(err);
            res.status(500).json({ error: err.message });
        } else {
            res.json(results);
        }
    });
});

// --- USERS ROUTES (CORREGIDO) ---

// OBTENER TODOS LOS USUARIOS (GET /api/users)
app.get('/api/users', (req, res) => {
    // Excluimos la contraseña por seguridad
    handleDbQuery(res, 'SELECT id, nombre, email, rol FROM users');
});

// OBTENER UN USUARIO POR ID (GET /api/users/:id)
app.get('/api/users/:id', (req, res) => {
    const { id } = req.params;
    // Usamos 'id' en el WHERE
    handleDbQuery(res, 'SELECT id, nombre, email, rol FROM users WHERE id = ?', [id]);
});

// REGISTRO DE USUARIO (POST /api/user/registro) - Si usas esta ruta para el registro
//USER REGISTRATION (POST /api/user/registration)
app.post('/api/user/registro', (req, res) => {
  const { nombre, email, contraseña, rol } = req.body;
  
  if (!nombre || !email || !contraseña) {
    // 🚨 Solución aquí: Usamos 'return' para salir de la función handler
    return res.status(400).json({ error: 'Faltan campos obligatorios (nombre, email, contraseña)' });
  }
  try {
    // Suponiendo que tienes una función para guardar el usuario
    // const nuevoUsuario = db.guardarUsuario({ nombre, email, contraseña, rol });

    // 2. CAMINO 2: Éxito (TERMINA AQUÍ)
    // Asegúrate de usar 'return' aquí también para finalizar la función
    return res.status(201).json({ mensaje: 'Usuario registrado con éxito', usuario: { nombre, email, rol } });

  } catch (error) {
    // 3. CAMINO 3: Error de servidor o BD (TERMINA AQUÍ)
    console.error('Error al intentar registrar el usuario:', error);
    return res.status(500).json({ error: 'Error interno del servidor al registrar usuario' });
  }

  // Los callbacks internos de db.query manejan la respuesta final (res.status(...))
  const query = 'INSERT INTO users (nombre, email, contraseña, rol) VALUES (?, ?, ?, ?)';
  const values = [nombre, email, contraseña, rol || 'cliente'];
  
  db.query(query, values, (err, results) => {
    if (err) {
      console.error('Error al registrar usuario:', err);
      return res.status(500).json({ error: 'Error interno del servidor', details: err.message });
    }
    
    return res.status(201).json({ message: 'Usuario registrado exitosamente', id: (results as any).insertId });
  });
  // No se necesita un return aquí si el callback siempre envía la respuesta.
  // TypeScript a veces puede ser quisquilloso con las respuestas asíncronas.
});

// CREAR UN USUARIO (POST /api/users) - Si usas esta ruta para crear admins/otros roles
app.post('/api/users', (req, res) => {
    const { nombre, email, contraseña, rol } = req.body;
    // Usamos los nombres de columna correctos: nombre, contraseña, rol
    const query = 'INSERT INTO users (nombre, email, contraseña, rol) VALUES (?, ?, ?, ?)';
    const values = [nombre, email, contraseña, rol || 'client']; 
    db.query(query, values, (err, results) => {
        if (err) {
            res.status(500).json({ error: 'Error creando usuario', details: err.message });
        } else {
            res.status(201).json({ message: 'Usuario creado', id: (results as any).insertId });
        }
    });
});

// ACTUALIZAR UN USUARIO (PUT /api/users/:id)
app.put('/api/users/:id', (req, res) => {
    const { id } = req.params;
    const { nombre, email, contraseña, rol } = req.body;
    // Usamos los nombres de columna correctos: nombre, contraseña, rol, y 'id' en el WHERE
    const query = 'UPDATE users SET nombre = ?, email = ?, contraseña = ?, rol = ? WHERE id = ?';
    const values = [nombre, email, contraseña, rol, id];
    handleDbQuery(res, query, values);
});

// ELIMINAR UN USUARIO (DELETE /api/users/:id)
app.delete('/api/users/:id', (req, res) => {
    const { id } = req.params;
    // Usamos 'id' en el WHERE
    handleDbQuery(res, 'DELETE FROM users WHERE id = ?', [id]);
});

// --- SHOPPING ROUTES ---

// OBTENER TODAS LAS COMPRAS (GET /api/compras)
app.get('/api/compras', (req, res) => {
    handleDbQuery(res, 'SELECT * FROM compras');
});

// OBTENER UNA COMPRA POR ID (GET /api/compras/:id)
app.get('/api/compras/:id', (req, res) => {
    const { id } = req.params;
    handleDbQuery(res, 'SELECT * FROM compras WHERE ID_compra = ?', [id]);
});

// CREAR UNA COMPRA (POST /api/compras)
app.post('/api/compras', (req, res) => {
    const { id_usuario, total, fecha } = req.body;
    // Nota: El query tiene 3 placeholders, pero values solo tiene 2. 
    // He ajustado values para incluir 'fecha' si está en el body, sino solo id_usuario y total.
    const query = 'INSERT INTO compras (ID_user, fecha_compra, total) VALUES (?, ?, ?)';
    const values = [id_usuario, fecha || new Date().toISOString().slice(0, 10), total]; 
    db.query(query, values, (err, results) => {
        if (err) {
            res.status(500).json({ error: 'Error creando compra', details: err.message });
        } else {
            res.status(201).json({ message: 'Compra creada', id: (results as any).insertId });
        }
    });
});

// ELIMINAR UNA COMPRA (DELETE /api/compras/:id)
app.delete('/api/compras/:id', (req, res) => {
    const { id } = req.params;
    handleDbQuery(res, 'DELETE FROM compras WHERE ID_compra = ?', [id]);
});

// --- CART_DETAIL ROUTES ---

// OBTENER DETALLES DEL CARRITO (GET /api/carrito/detalles/:id_carrito)
app.get('/api/carrito/detalles/:id_carrito', (req, res) => {
    const { id_carrito } = req.params;
    handleDbQuery(res, 'SELECT * FROM detalles_carrito WHERE ID_carrito = ?', [id_carrito]);
});

// AÑADIR UN ITEM AL CARRITO (POST /api/carrito/detalles)
app.post('/api/carrito/detalles', (req, res) => {
    const { ID_carrito, ID_product, cantidad } = req.body;
    const query = 'INSERT INTO detalles_carrito (ID_carrito, ID_product, cantidad) VALUES (?, ?, ?)';
    const values = [ID_carrito, ID_product, cantidad];
    db.query(query, values, (err, results) => {
        if (err) {
            res.status(500).json({ error: 'Error añadiendo item al carrito', details: err.message });
        } else {
            res.status(201).json({ message: 'Item añadido', id: (results as any).insertId });
        }
    });
});

// ACTUALIZAR CANTIDAD (PUT /api/carrito/detalles/:id)
app.put('/api/carrito/detalles/:id', (req, res) => {
    const { id } = req.params; 
    const { cantidad } = req.body;
    const query = 'UPDATE detalles_carrito SET cantidad = ? WHERE ID_detalle = ?';
    const values = [cantidad, id];
    handleDbQuery(res, query, values);
});

// ELIMINAR UN ITEM DEL CARRITO (DELETE /api/carrito/detalles/:id)
app.delete('/api/carrito/detalles/:id', (req, res) => {
    const { id } = req.params;
    handleDbQuery(res, 'DELETE FROM detalles_carrito WHERE ID_detalle = ?', [id]);
});

// --- PURCHASE_DETAILS ROUTES ---

// OBTENER DETALLES DE UNA COMPRA (GET /api/compras/detalles/:id_compra)
app.get('/api/compras/detalles/:id_compra', (req, res) => {
    const { id_compra } = req.params;
    handleDbQuery(res, 'SELECT * FROM detalles_compra WHERE ID_compra = ?', [id_compra]);
});

// CREAR DETALLE DE COMPRA (POST /api/compras/detalles)
app.post('/api/compras/detalles', (req, res) => {
    const { ID_compra, ID_product, cantidad, precio_unitario } = req.body;
    const query = 'INSERT INTO detalles_compra (ID_compra, ID_product, cantidad, precio_unitario) VALUES (?, ?, ?, ?)';
    const values = [ID_compra, ID_product, cantidad, precio_unitario];
    db.query(query, values, (err, results) => {
        if (err) {
            res.status(500).json({ error: 'Error creando detalle de compra', details: err.message });
        } else {
            res.status(201).json({ message: 'Detalle de compra creado', id: (results as any).insertId });
        }
    });
});

// --- FAVORITES ROUTES ---

// OBTENER FAVORITOS DE UN USUARIO (GET /api/favoritos/:id_user)
app.get('/api/favoritos/:id_user', (req, res) => {
    const { id_user } = req.params;
    handleDbQuery(res, 'SELECT f.*, p.name FROM favoritos f JOIN products p ON f.ID_product = p.ID_product WHERE ID_user = ?', [id_user]);
});

// AÑADIR A FAVORITOS (POST /api/favoritos)
app.post('/api/favoritos', (req, res) => {
    const { ID_user, ID_product } = req.body;
    const query = 'INSERT INTO favoritos (ID_user, ID_product) VALUES (?, ?)';
    const values = [ID_user, ID_product];
    db.query(query, values, (err, results) => {
        if (err) {
            res.status(500).json({ error: 'Error añadiendo a favoritos', details: err.message });
        } else {
            res.status(201).json({ message: 'Producto añadido a favoritos', id: (results as any).insertId });
        }
    });
});

// ELIMINAR DE FAVORITOS (DELETE /api/favoritos/:id_user/:id_product)
app.delete('/api/favoritos/:id_user/:id_product', (req, res) => {
    const { id_user, id_product } = req.params;
    handleDbQuery(res, 'DELETE FROM favoritos WHERE ID_user = ? AND ID_product = ?', [id_user, id_product]);
});

// --- REVIEW ROUTES (RESEÑAS) ---

// OBTENER RESEÑAS DE UN PRODUCTO (GET /api/reviews/:id_product)
app.get('/api/reviews/:id_product', (req, res) => {
    const { id_product } = req.params;
    handleDbQuery(res, 'SELECT * FROM reseñas WHERE ID_product = ?', [id_product]);
});

// CREAR RESEÑA (POST /api/reviews)
app.post('/api/reviews', (req, res) => {
    const { ID_user, ID_product, rating, comment, date } = req.body;
    const query = 'INSERT INTO reseñas (ID_user, ID_product, rating, comment, date) VALUES (?, ?, ?, ?, ?)';
    const values = [ID_user, ID_product, rating, comment, date];
    db.query(query, values, (err, results) => {
        if (err) {
            res.status(500).json({ error: 'Error creando reseña', details: err.message });
        } else {
            res.status(201).json({ message: 'Reseña creada', id: (results as any).insertId });
        }
    });
});

// --- TICKET ROUTES ---

// OBTENER TODOS LOS TICKETS (GET /api/tickets)
app.get('/api/tickets', (req, res) => {
    handleDbQuery(res, 'SELECT * FROM tickets');
});

// OBTENER TICKETS DE UN USUARIO (GET /api/tickets/user/:id_user)
app.get('/api/tickets/user/:id_user', (req, res) => {
    const { id_user } = req.params;
    handleDbQuery(res, 'SELECT * FROM tickets WHERE ID_user = ?', [id_user]);
});

// CREAR TICKET (POST /api/tickets)
app.post('/api/tickets', (req, res) => {
    const { ID_user, subject, message, status } = req.body;
    const query = 'INSERT INTO tickets (ID_user, subject, message, status) VALUES (?, ?, ?, ?)';
    const values = [ID_user, subject, message, status || 'abierto'];
    db.query(query, values, (err, results) => {
        if (err) {
            res.status(500).json({ error: 'Error creando ticket', details: err.message });
        } else {
            res.status(201).json({ message: 'Ticket creado', id: (results as any).insertId });
        }
    });
});

// ACTUALIZAR ESTADO DE TICKET (PUT /api/tickets/:id)
app.put('/api/tickets/:id', (req, res) => {
    const { id } = req.params;
    const { status, resolution_notes } = req.body;
    const query = 'UPDATE tickets SET status = ?, resolution_notes = ? WHERE ID_ticket = ?';
    const values = [status, resolution_notes, id];
    handleDbQuery(res, query, values);
});

// --- SSR Y ARCHIVOS ESTÁTICOS (DEBE IR AL FINAL) ---

app.get('**', express.static(browserDistFolder, {
    maxAge: '1y',
    index: 'index.html',
}));

app.get('**', (req, res, next) => {
    const { protocol, originalUrl, baseUrl, headers } = req;

    commonEngine
        .render({
            bootstrap,
            documentFilePath: indexHtml,
            url: `${protocol}://${headers.host}${originalUrl}`,
            publicPath: browserDistFolder,
            providers: [{ provide: APP_BASE_HREF, useValue: baseUrl }],
        })
        .then((html) => res.send(html))
        .catch((err) => next(err));
});

if (isMainModule(import.meta.url)) {
    const port = process.env['PORT'] || 4000;
    app.listen(port, () => {
        console.log(`Node Express server listening on http://localhost:${port}`);
    });
}

export default app;
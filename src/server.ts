import { APP_BASE_HREF } from '@angular/common';
import { CommonEngine, isMainModule } from '@angular/ssr/node';
import express from 'express';
// ----------------------------------------------------
import cors from 'cors';      // <--- AÑADIDO: Importar CORS
import multer from 'multer';  // <--- AÑADIDO: Importar Multer (Para FormData)
// ----------------------------------------------------
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import mysql from 'mysql2';
import bootstrap from './main.server';

const serverDistFolder = dirname(fileURLToPath(import.meta.url));
const browserDistFolder = resolve(serverDistFolder, '../browser');
const indexHtml = join(serverDistFolder, 'index.server.html');

const app = express();

// ----------------------------------------------------
// MIDDLEWARES GLOBALES (CORS y Multer)
// ----------------------------------------------------
// CORS: Permite peticiones desde el frontend de Angular (http://localhost:4200)
app.use(cors({
    origin: 'http://localhost:4200', 
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization'], 
}));

// Middleware esencial para leer cuerpos de solicitud JSON
app.use(express.json());

// Configuración de Multer: Necesario para leer FormData (sin guardar archivos por ahora)
const upload = multer();

const commonEngine = new CommonEngine();

// ===================================
// 💾 CONEXIÓN A BASE DE DATOS (NO SE CAMBIA)
// ===================================
const db = mysql.createPool({
    host: 'localhost',
    user: 'root',
    password: '',
    database: 'proyecto', // LA BD SIGUE SIENDO 'proyecto'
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

// ===================================
// 🛒 --- CRUD DE PRODUCTOS ---
// ===================================
const PRODUCT_URL = '/API-a/products'; // ⬅️ CAMBIADO DE /proyecto/public/products

// C - CREAR PRODUCTO (POST /API-a/products)
app.post(PRODUCT_URL, upload.none(), (req, res) => {
    const { name, price, description, ID_category } = req.body;
    
    const query = 'INSERT INTO products (name, price, description, ID_category) VALUES (?, ?, ?, ?)';
    const values = [name, price, description, ID_category];
    
    db.query(query, values, (err, results: any) => {
        if (err) {
            console.error('❌ Error creando producto:', err);
            res.status(500).json({ error: 'Error al crear producto', details: err.message });
        } else {
            res.status(201).json({ message: 'Producto creado con éxito', id: results.insertId, ...req.body });
        }
    });
});


// R - OBTENER TODOS LOS PRODUCTOS (GET /API-a/products)
app.get(PRODUCT_URL, (req, res) => {
    handleDbQuery(res, 'SELECT ID_product, name, price, description, ID_category FROM products');
});

// R - OBTENER UN PRODUCTO POR ID (GET /API-a/products/:id)
app.get(`${PRODUCT_URL}/:id`, (req, res) => {
    const { id } = req.params;
    handleDbQuery(res, 'SELECT ID_product, name, price, description, ID_category FROM products WHERE ID_product = ?', [id]);
});


// U - ACTUALIZAR PRODUCTO (PUT /API-a/products/:id)
app.put(`${PRODUCT_URL}/:id`, upload.none(), (req, res) => {
    const { id } = req.params;
    const { name, price, description, ID_category } = req.body;
    
    const query = 'UPDATE products SET name = ?, price = ?, description = ?, ID_category = ? WHERE ID_product = ?';
    const values = [name, price, description, ID_category, id];
    
    handleDbQuery(res, query, values);
});

// D - ELIMINAR PRODUCTO (DELETE /API-a/products/:id)
app.delete(`${PRODUCT_URL}/:id`, (req, res) => {
    const { id } = req.params;
    handleDbQuery(res, 'DELETE FROM products WHERE ID_product = ?', [id]);
});
// ===================================

// --- RUTA ORIGINAL CARRITO ---

app.get('/API-a/carrito', (req, res) => { // ⬅️ CAMBIADO
    db.query('SELECT * FROM carrito', (err, results) => {
        if (err) {
            console.error(err);
            res.status(500).json({ error: err.message });
        } else {
            res.json(results);
        }
    });
});

// --- USERS ROUTES ---

// OBTENER TODOS LOS USUARIOS (GET /API-a/users)
app.get('/API-a/users', (req, res) => { // ⬅️ CAMBIADO
    // We exclude the password for security
    handleDbQuery(res, 'SELECT id, nombre, email, rol FROM users');
});

// OBTENER UN USUARIO POR ID (GET /API-a/users/:id)
app.get('/API-a/users/:id', (req, res) => { // ⬅️ CAMBIADO
    const { id } = req.params;
    // Usamos 'id' en el WHERE
    handleDbQuery(res, 'SELECT id, nombre, email, rol, token, created_at FROM users WHERE id = ?', [id]);
});

// REGISTRO DE USUARIO (POST /API-a/users) - ESTA ES LA RUTA DE REGISTRO
app.post('/API-a/users', (req, res) => { // ⬅️ CAMBIADO
    console.log('👤 Recibiendo datos del formulario:', req.body);
    
    const { Nombre, Password, Email } = req.body;
    
    // (La tabla pide: nombre, password, email, token)
    const query = 'INSERT INTO users (nombre, password, email, token) VALUES (?, ?, ?, ?)';
    
    const values = [
        Nombre, 
        Password,
        Email,  
        null
    ];
    
    db.query(query, values, (err, result) => {
        if (err) {
            console.error('❌ Error guardando usuario:', err);
            res.status(500).json({ error: 'Error al registrar', detalle: err.message });
        } else {
            console.log('✅ Usuario guardado con éxito. ID:',);
            res.json({ mensaje: 'Registro exitoso' });
        }
    });
});


// CREAR UN USUARIO (POST /API-a/users) 
app.post('/API-a/users', (req, res) => { // ⬅️ CAMBIADO
    const { nombre, email, password, rol } = req.body;
    // Usamos los nombres de columna correctos: nombre, contraseña, rol
    const query = 'insert INTO users (name, email, password, rol) VALUES (?, ?, ?, ?)';
    const values = [nombre, email, password, rol || 'client']; 
    db.query(query, values, (err, results) => {
        if (err) {
            res.status(500).json({ error: 'Error creando usuario', details: err.message });
        } else {
            res.status(201).json({ message: 'Usuario creado', id: (results as any).insertId });
        }
    });
});

// ACTUALIZAR UN USUARIO (PUT /API-a/users/:id)
app.put('/API-a/users/:id', (req, res) => { // ⬅️ CAMBIADO
    const { id } = req.params;
    const { nombre, email, password, rol } = req.body;
    // Usamos los nombres de columna correctos: nombre, contraseña, rol, y 'id' en el WHERE
    const query = 'UPDATE users SET name = ?, email = ?, password = ?, rol = ? WHERE id = ?';
    const values = [nombre, email, password, rol, id];
    handleDbQuery(res, query, values);
});

// ELIMINAR UN USUARIO (DELETE /API-a/users/:id)
app.delete('/API-a/users/:id', (req, res) => { // ⬅️ CAMBIADO
    const { id } = req.params;
    // Usamos 'id' en el WHERE
    handleDbQuery(res, 'DELETE FROM users WHERE id = ?', [id]);
});

// --- SHOPPING ROUTES ---

// OBTENER TODAS LAS COMPRAS (GET /API-a/compras)
app.get('/API-a/compras', (req, res) => { // ⬅️ CAMBIADO
    handleDbQuery(res, 'SELECT * FROM compras');
});

// OBTENER UNA COMPRA POR ID (GET /API-a/compras/:id)
app.get('/API-a/compras/:id', (req, res) => { // ⬅️ CAMBIADO
    const { id } = req.params;
    handleDbQuery(res, 'SELECT * FROM compras WHERE ID_compra = ?', [id]);
});

// CREAR UNA COMPRA (POST /API-a/compras)
app.post('/API-a/compras', (req, res) => { // ⬅️ CAMBIADO
    const { id_usuario, total, fecha } = req.body;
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

// ELIMINAR UNA COMPRA (DELETE /API-a/compras/:id)
app.delete('/API-a/compras/:id', (req, res) => { // ⬅️ CAMBIADO
    const { id } = req.params;
    handleDbQuery(res, 'DELETE FROM compras WHERE ID_compra = ?', [id]);
});

// --- CART_DETAIL ROUTES ---

// OBTENER DETALLES DEL CARRITO (GET /API-a/carrito/detalles/:id_carrito)
app.get('/API-a/carrito/detalles/:id_carrito', (req, res) => { // ⬅️ CAMBIADO
    const { id_carrito } = req.params;
    handleDbQuery(res, 'SELECT * FROM detalles_carrito WHERE ID_carrito = ?', [id_carrito]);
});

// AÑADIR UN ITEM AL CARRITO (POST /API-a/carrito/detalles)
app.post('/API-a/carrito/detalles', (req, res) => { // ⬅️ CAMBIADO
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

// ACTUALIZAR CANTIDAD (PUT /API-a/carrito/detalles/:id)
app.put('/API-a/carrito/detalles/:id', (req, res) => { // ⬅️ CAMBIADO
    const { id } = req.params; 
    const { cantidad } = req.body;
    const query = 'UPDATE detalles_carrito SET cantidad = ? WHERE ID_detalle = ?';
    const values = [cantidad, id];
    handleDbQuery(res, query, values);
});

// ELIMINAR UN ITEM DEL CARRITO (DELETE /API-a/carrito/detalles/:id)
app.delete('/API-a/carrito/detalles/:id', (req, res) => { // ⬅️ CAMBIADO
    const { id } = req.params;
    handleDbQuery(res, 'DELETE FROM detalles_carrito WHERE ID_detalle = ?', [id]);
});

// --- PURCHASE_DETAILS ROUTES ---

// OBTENER DETALLES DE UNA COMPRA (GET /API-a/compras/detalles/:id_compra)
app.get('/API-a/compras/detalles/:id_compra', (req, res) => { // ⬅️ CAMBIADO
    const { id_compra } = req.params;
    handleDbQuery(res, 'SELECT * FROM detalles_compra WHERE ID_compra = ?', [id_compra]);
});

// CREAR DETALLE DE COMPRA (POST /API-a/compras/detalles)
app.post('/API-a/compras/detalles', (req, res) => { // ⬅️ CAMBIADO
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

// OBTENER FAVORITOS DE UN USUARIO (GET /API-a/favoritos/:id_user)
app.get('/API-a/favoritos/:id_user', (req, res) => { // ⬅️ CAMBIADO
    const { id_user } = req.params;
    handleDbQuery(res, 'SELECT f.*, p.name FROM favoritos f JOIN products p ON f.ID_product = p.ID_product WHERE ID_user = ?', [id_user]);
});

// AÑADIR A FAVORITOS (POST /API-a/favoritos)
app.post('/API-a/favoritos', (req, res) => { // ⬅️ CAMBIADO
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

// ELIMINAR DE FAVORITOS (DELETE /API-a/favoritos/:id_user/:id_product)
app.delete('/API-a/favoritos/:id_user/:id_product', (req, res) => { // ⬅️ CAMBIADO
    const { id_user, id_product } = req.params;
    handleDbQuery(res, 'DELETE FROM favoritos WHERE ID_user = ? AND ID_product = ?', [id_user, id_product]);
});

// --- REVIEW ROUTES (RESEÑAS) ---

// OBTENER RESEÑAS DE UN PRODUCTO (GET /API-a/reviews/:id_product)
app.get('/API-a/reviews/:id_product', (req, res) => { // ⬅️ CAMBIADO
    const { id_product } = req.params;
    handleDbQuery(res, 'SELECT * FROM reseñas WHERE ID_product = ?', [id_product]);
});

// CREAR RESEÑA (POST /API-a/reviews)
app.post('/API-a/reviews', (req, res) => { // ⬅️ CAMBIADO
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

// OBTENER TODOS LOS TICKETS (GET /API-a/tickets)
app.get('/API-a/tickets', (req, res) => { // ⬅️ CAMBIADO
    handleDbQuery(res, 'SELECT * FROM tickets');
});

// OBTENER TICKETS DE UN USUARIO (GET /API-a/tickets/user/:id_user)
app.get('/API-a/tickets/user/:id_user', (req, res) => { // ⬅️ CAMBIADO
    const { id_user } = req.params;
    handleDbQuery(res, 'SELECT * FROM tickets WHERE ID_user = ?', [id_user]);
});

// CREAR TICKET (POST /API-a/tickets)
app.post('/API-a/tickets', (req, res) => { // ⬅️ CAMBIADO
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

// ACTUALIZAR ESTADO DE TICKET (PUT /API-a/tickets/:id)
app.put('/API-a/tickets/:id', (req, res) => { // ⬅️ CAMBIADO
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
const express = require('express');
const { Pool } = require('pg');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Configuración de conexión a PostgreSQL
const pool = new Pool({
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    database: process.env.DB_NAME,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
});

// Verificar conexión a la base de datos
pool.connect((err, client, release) => {
    if (err) {
        console.error('❌ Error de conexión a PostgreSQL:', err.message);
    } else {
        console.log('✅ Conexión a PostgreSQL exitosa');
        release();
    }
});

// ==================== RUTAS DE LA API ====================

// 1. Obtener datos del Dashboard
app.get('/api/dashboard', async (req, res) => {
    try {
        const ventasHoy = await pool.query(
            "SELECT COALESCE(SUM(total), 0) as total FROM ordenes WHERE DATE(fecha_orden) = CURRENT_DATE"
        );
        
        const ordenesPendientes = await pool.query(
            "SELECT COUNT(*) as cantidad FROM ordenes WHERE estado = 'PENDIENTE'"
        );
        
        const stockBajo = await pool.query(
            "SELECT COUNT(*) as cantidad FROM productos WHERE stock < 10"
        );

        const clientesActivos = await pool.query(
            "SELECT COUNT(*) as cantidad FROM clientes WHERE activo = TRUE"
        );
        
        const ultimasOrdenes = await pool.query(
            `SELECT o.id_orden, c.nombre as cliente, o.total, o.estado, o.fecha_orden
             FROM ordenes o 
             JOIN clientes c ON o.id_cliente = c.id_cliente 
             ORDER BY o.fecha_orden DESC LIMIT 5`
        );

        res.json({
            ventasHoy: ventasHoy.rows[0].total,
            ordenesPendientes: ordenesPendientes.rows[0].cantidad,
            stockBajo: stockBajo.rows[0].cantidad,
            clientesActivos: clientesActivos.rows[0].cantidad,
            ordenes: ultimasOrdenes.rows
        });
    } catch (error) {
        console.error('Error en dashboard:', error);
        res.status(500).json({ error: error.message });
    }
});

// ==================== CLIENTES ====================

// 2. Obtener clientes
app.get('/api/clientes', async (req, res) => {
    try {
        const result = await pool.query(
            "SELECT id_cliente, nombre, email, telefono, activo FROM clientes WHERE activo = TRUE ORDER BY nombre"
        );
        res.json(result.rows);
    } catch (error) {
        console.error('Error en clientes:', error);
        res.status(500).json({ error: error.message });
    }
});

// 3. Crear cliente
app.post('/api/clientes', async (req, res) => {
    const { nombre, email, telefono } = req.body;
    
    console.log('=== NUEVO CLIENTE ===');
    console.log('Nombre:', nombre);
    console.log('Email:', email);
    console.log('====================');
    
    try {
        const result = await pool.query(
            `INSERT INTO clientes (nombre, email, telefono, activo) 
             VALUES ($1, $2, $3, TRUE) 
             RETURNING id_cliente, nombre, email, telefono`,
            [nombre, email, telefono]
        );

        console.log('✅ Cliente registrado:', result.rows[0]);
        res.status(201).json({
            message: 'Cliente registrado exitosamente',
            cliente: result.rows[0]
        });
    } catch (error) {
        console.error('❌ Error al crear cliente:', error);
        res.status(500).json({ error: error.message });
    }
});

// ==================== PRODUCTOS ====================

// 4. Obtener productos
app.get('/api/productos', async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT p.id_producto, p.nombre, p.precio, p.stock, 
                    p.id_categoria, c.nombre_categoria, p.fecha_creacion
             FROM productos p
             LEFT JOIN categorias c ON p.id_categoria = c.id_categoria
             ORDER BY p.nombre`
        );
        res.json(result.rows);
    } catch (error) {
        console.error('Error en productos:', error);
        res.status(500).json({ error: error.message });
    }
});

// 5. Crear producto
app.post('/api/productos', async (req, res) => {
    const { nombre, precio, stock, id_categoria } = req.body;
    
    console.log('=== NUEVO PRODUCTO ===');
    console.log('Nombre:', nombre);
    console.log('Precio:', precio);
    console.log('Stock:', stock);
    console.log('Categoría ID:', id_categoria);
    console.log('=====================');
    
    try {
        const result = await pool.query(
            `INSERT INTO productos (nombre, precio, stock, id_categoria) 
             VALUES ($1, $2, $3, $4) 
             RETURNING *`,
            [nombre, precio, stock, id_categoria]
        );
        console.log('✅ Producto registrado:', result.rows[0]);
        res.status(201).json(result.rows[0]);
    } catch (error) {
        console.error('❌ Error al crear producto:', error);
        res.status(500).json({ error: error.message });
    }
});

// 6. Eliminar producto
app.delete('/api/productos/:id', async (req, res) => {
    const { id } = req.params;
    
    try {
        await pool.query('DELETE FROM productos WHERE id_producto = $1', [id]);
        console.log('✅ Producto eliminado ID:', id);
        res.json({ message: 'Producto eliminado' });
    } catch (error) {
        console.error('❌ Error al eliminar producto:', error);
        res.status(500).json({ error: error.message });
    }
});

// ==================== CATEGORÍAS ====================

// 7. Obtener categorías
app.get('/api/categorias', async (req, res) => {
    try {
        const result = await pool.query('SELECT * FROM categorias ORDER BY nombre_categoria');
        res.json(result.rows);
    } catch (error) {
        console.error('Error en categorias:', error);
        res.status(500).json({ error: error.message });
    }
});

// 8. Crear categoría
app.post('/api/categorias', async (req, res) => {
    const { nombre_categoria, descripcion } = req.body;
    
    console.log('=== NUEVA CATEGORÍA ===');
    console.log('Nombre:', nombre_categoria);
    console.log('======================');
    
    try {
        const result = await pool.query(
            `INSERT INTO categorias (nombre_categoria, descripcion) 
             VALUES ($1, $2) 
             RETURNING *`,
            [nombre_categoria, descripcion]
        );
        console.log('✅ Categoría registrada:', result.rows[0]);
        res.status(201).json(result.rows[0]);
    } catch (error) {
        console.error('❌ Error al crear categoría:', error);
        res.status(500).json({ error: error.message });
    }
});

// 9. Eliminar categoría
app.delete('/api/categorias/:id', async (req, res) => {
    const { id } = req.params;
    
    try {
        await pool.query('DELETE FROM categorias WHERE id_categoria = $1', [id]);
        console.log('✅ Categoría eliminada ID:', id);
        res.json({ message: 'Categoría eliminada' });
    } catch (error) {
        console.error('❌ Error al eliminar categoría:', error);
        res.status(500).json({ error: error.message });
    }
});

// ==================== EMPLEADOS ====================

// 10. Obtener empleados
app.get('/api/empleados', async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT e.id_empleado, e.nombre, e.email, e.id_rol, e.activo, e.fecha_ingreso,
                    r.nombre_rol
             FROM empleados e
             LEFT JOIN roles r ON e.id_rol = r.id_rol
             ORDER BY e.nombre`
        );
        res.json(result.rows);
    } catch (error) {
        console.error('Error en empleados:', error);
        res.status(500).json({ error: error.message });
    }
});

// 11. Crear empleado
app.post('/api/empleados', async (req, res) => {
    const { nombre, email, password, id_rol } = req.body;
    
    console.log('=== NUEVO EMPLEADO ===');
    console.log('Nombre:', nombre);
    console.log('Email:', email);
    console.log('Rol ID:', id_rol);
    console.log('=====================');
    
    try {
        // Verificar email duplicado
        const exists = await pool.query('SELECT id_empleado FROM empleados WHERE email = $1', [email]);
        if (exists.rows.length > 0) {
            console.log('❌ Email ya registrado:', email);
            return res.status(400).json({ error: 'El email ya está registrado' });
        }

        const result = await pool.query(
            `INSERT INTO empleados (nombre, email, password_hash, id_rol, activo) 
             VALUES ($1, $2, $3, $4, TRUE) 
             RETURNING id_empleado, nombre, email, id_rol, activo, fecha_ingreso`,
            [nombre, email, password, id_rol]
        );
        console.log('✅ Empleado registrado:', result.rows[0]);
        res.status(201).json(result.rows[0]);
    } catch (error) {
        console.error('❌ Error al crear empleado:', error);
        res.status(500).json({ error: error.message });
    }
});

// ==================== VENTAS ====================

// 12. Crear nueva venta (Activa los TRIGGERS)
app.post('/api/ventas', async (req, res) => {
    const { id_cliente, id_empleado, id_producto, cantidad } = req.body;
    
    console.log('=== NUEVA VENTA ===');
    console.log('Cliente ID:', id_cliente);
    console.log('Empleado ID:', id_empleado);
    console.log('Producto ID:', id_producto);
    console.log('Cantidad:', cantidad);
    console.log('=================');
    
    try {
        // Llamamos al procedimiento almacenado que crea la orden
        await pool.query(
            `CALL sp_crear_orden($1, $2, $3, $4)`,
            [id_cliente, id_empleado || 1, id_producto, cantidad]
        );
        
        console.log('✅ Venta registrada exitosamente');
        res.json({ message: 'Venta registrada exitosamente' });
    } catch (error) {
        console.error('❌ Error en venta:', error);
        res.status(400).json({ error: error.message });
    }
});

// ==================== ÓRDENES ====================

// 13. Obtener órdenes completas
app.get('/api/ordenes', async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT o.id_orden, c.nombre as cliente, e.nombre as vendedor, 
                    o.total, o.estado, o.fecha_orden
             FROM ordenes o
             JOIN clientes c ON o.id_cliente = c.id_cliente
             JOIN empleados e ON o.id_empleado = e.id_empleado
             ORDER BY o.fecha_orden DESC`
        );
        res.json(result.rows);
    } catch (error) {
        console.error('Error en ordenes:', error);
        res.status(500).json({ error: error.message });
    }
});

// ==================== AUDITORÍA ====================

// 14. Obtener log de auditoría
app.get('/api/auditoria', async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT id_audit, fecha, tabla_afectada, accion, usuario_db, valor_nuevo, valor_antiguo
             FROM audit_log 
             ORDER BY fecha DESC LIMIT 100`
        );
        res.json(result.rows);
    } catch (error) {
        console.error('Error en auditoria:', error);
        res.status(500).json({ error: error.message });
    }
});

// ==================== AUTENTICACIÓN ====================

// 15. Registro de Usuarios
app.post('/api/registro', async (req, res) => {
    const { nombre, apellido, email, telefono, rol, password } = req.body;
    
    console.log('=== DATOS DE REGISTRO RECIBIDOS ===');
    console.log('Nombre:', nombre, apellido);
    console.log('Email:', email);
    console.log('Rol:', rol);
    console.log('===============================');
    
    try {
        // Verificar si el email ya existe
        const emailExists = await pool.query(
            'SELECT id_empleado FROM empleados WHERE email = $1',
            [email]
        );

        if (emailExists.rows.length > 0) {
            console.log('❌ Email ya registrado:', email);
            return res.status(400).json({ error: 'El correo electrónico ya está registrado' });
        }

        // Insertar nuevo usuario
        const result = await pool.query(
            `INSERT INTO empleados (nombre, email, password_hash, id_rol, activo) 
             VALUES ($1, $2, $3, $4, TRUE) 
             RETURNING id_empleado, nombre, email, id_rol`,
            [`${nombre} ${apellido}`, email, password, rol]
        );

        console.log('✅ Usuario registrado:', result.rows[0]);
        res.status(201).json({
            message: 'Usuario registrado exitosamente',
            user: result.rows[0]
        });
    } catch (error) {
        console.error('❌ Error en registro:', error);
        res.status(500).json({ error: error.message });
    }
});

// 16. Login de Usuarios
app.post('/api/login', async (req, res) => {
    const { email, password } = req.body;
    
    console.log('=== INTENTO DE LOGIN ===');
    console.log('Email:', email);
    console.log('=======================');
    
    try {
        const result = await pool.query(
            'SELECT id_empleado, nombre, email, id_rol, activo FROM empleados WHERE email = $1 AND password_hash = $2',
            [email, password]
        );

        if (result.rows.length === 0) {
            console.log('❌ Credenciales inválidas');
            return res.status(401).json({ error: 'Credenciales inválidas' });
        }

        const user = result.rows[0];
        
        if (!user.activo) {
            console.log('❌ Cuenta desactivada');
            return res.status(403).json({ error: 'Cuenta desactivada' });
        }

        // Obtener nombre del rol
        const rolResult = await pool.query(
            'SELECT nombre_rol FROM roles WHERE id_rol = $1',
            [user.id_rol]
        );

        console.log('✅ Login exitoso:', user.nombre);
        res.json({
            message: 'Login exitoso',
            user: {
                id: user.id_empleado,
                nombre: user.nombre,
                email: user.email,
                rol: rolResult.rows[0]?.nombre_rol || 'Usuario'
            }
        });
    } catch (error) {
        console.error('❌ Error en login:', error);
        res.status(500).json({ error: error.message });
    }
});

// ==================== ROLES ====================

// 17. Obtener roles
app.get('/api/roles', async (req, res) => {
    try {
        const result = await pool.query('SELECT * FROM roles ORDER BY id_rol');
        res.json(result.rows);
    } catch (error) {
        console.error('Error en roles:', error);
        res.status(500).json({ error: error.message });
    }
});

// ==================== INVENTARIO ====================

// 18. Obtener inventario (productos con stock)
app.get('/api/inventario', async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT p.id_producto, p.nombre, p.precio, p.stock, c.nombre_categoria 
             FROM productos p 
             JOIN categorias c ON p.id_categoria = c.id_categoria
             ORDER BY p.stock ASC`
        );
        res.json(result.rows);
    } catch (error) {
        console.error('Error en inventario:', error);
        res.status(500).json({ error: error.message });
    }
});

// ==================== RUTA DE PRUEBA ====================

// 19. Ruta de prueba de conexión
app.get('/api/test', async (req, res) => {
    try {
        const result = await pool.query('SELECT NOW() as fecha');
        res.json({ 
            message: '✅ API funcionando correctamente',
            database: 'Connected',
            fecha: result.rows[0].fecha
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// ==================== MANEJO DE ERRORES 404 ====================

app.use((req, res) => {
    res.status(404).json({ error: 'Ruta no encontrada' });
});

// ==================== INICIAR SERVIDOR ====================

app.listen(PORT, () => {
    console.log('==========================================');
    console.log(`✅ Servidor corriendo en http://localhost:${PORT}`);
    console.log(`✅ Conectado a la base de datos: ${process.env.DB_NAME}`);
    console.log(`✅ Usuario DB: ${process.env.DB_USER}`);
    console.log(`✅ Host DB: ${process.env.DB_HOST}`);
    console.log('==========================================');
    console.log('📋 ENDPOINTS DISPONIBLES:');
    console.log('  GET  /api/test           - Prueba de conexión');
    console.log('  GET  /api/dashboard      - Datos del dashboard');
    console.log('  GET  /api/clientes       - Listar clientes');
    console.log('  POST /api/clientes       - Crear cliente');
    console.log('  GET  /api/productos      - Listar productos');
    console.log('  POST /api/productos      - Crear producto');
    console.log('  DELETE /api/productos/:id - Eliminar producto');
    console.log('  GET  /api/categorias     - Listar categorías');
    console.log('  POST /api/categorias     - Crear categoría');
    console.log('  DELETE /api/categorias/:id - Eliminar categoría');
    console.log('  GET  /api/empleados      - Listar empleados');
    console.log('  POST /api/empleados      - Crear empleado');
    console.log('  POST /api/ventas         - Registrar venta');
    console.log('  GET  /api/ordenes        - Listar órdenes');
    console.log('  GET  /api/auditoria      - Log de auditoría');
    console.log('  POST /api/registro       - Registrar usuario');
    console.log('  POST /api/login          - Iniciar sesión');
    console.log('  GET  /api/roles          - Listar roles');
    console.log('  GET  /api/inventario     - Ver inventario');
    console.log('==========================================');
});
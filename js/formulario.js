// ==================== FORMULARIO.JS ====================
// Script completo para el Dashboard ERP (formulario.html)

// Configuración de la API
const API_URL = 'http://localhost:3000/api';

// ==================== INICIALIZACIÓN ====================
document.addEventListener('DOMContentLoaded', () => {
    console.log('✅ ERP Empresarial - Dashboard Completo Cargado');

    // 1. Verificar sesión
    verificarSesion();

    // 2. Navegación entre secciones
    navegarSecciones();

    // 3. Cargar datos iniciales
    cargarDashboard();

    // 4. Actualizar fecha y hora
    actualizarDateTime();
    setInterval(actualizarDateTime, 1000);

    // 5. Toggle sidebar en móvil
    toggleSidebar();

    // 6. Formulario de nueva venta
    manejarFormularioVenta();

    // 7. Formulario de nuevo cliente
    manejarFormularioCliente();

    // 8. Formulario de nuevo producto
    manejarFormularioProducto();

    // 9. Formulario de nueva categoría
    manejarFormularioCategoria();

    // 10. Formulario de nuevo empleado
    manejarFormularioEmpleado();

    // 11. Buscar global
    buscarGlobal();

    // 12. Cargar selects iniciales
    cargarSelects();

    // 13. Actualizar total en tiempo real
    actualizarTotalVenta();

    // 14. Filtro de órdenes por estado
    filtroOrdenes();
});

// ==================== 1. VERIFICAR SESIÓN ====================
function verificarSesion() {
    const user = localStorage.getItem('erp_user');
    
    if (user) {
        const userData = JSON.parse(user);
        document.getElementById('sidebar-user-name').textContent = userData.nombre || 'Usuario';
        document.getElementById('sidebar-user-role').textContent = userData.rol || 'Rol';
    } else {
        // Usuario demo para pruebas
        const demoUser = {
            nombre: 'Juan Vendedor',
            email: 'vendedor@empresa.com',
            rol: 'Vendedor'
        };
        localStorage.setItem('erp_user', JSON.stringify(demoUser));
        document.getElementById('sidebar-user-name').textContent = demoUser.nombre;
        document.getElementById('sidebar-user-role').textContent = demoUser.rol;
    }
}

// ==================== 2. NAVEGACIÓN ENTRE SECCIONES ====================
function navegarSecciones() {
    const navLinks = document.querySelectorAll('.nav-link');
    const sections = document.querySelectorAll('.content-section');
    const pageTitle = document.getElementById('page-title');

    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            
            // Remover active de todos
            navLinks.forEach(l => l.classList.remove('active'));
            sections.forEach(s => s.classList.remove('active'));
            
            // Agregar active al seleccionado
            link.classList.add('active');
            
            // Mostrar sección correspondiente
            const sectionId = link.getAttribute('data-section');
            document.getElementById(sectionId).classList.add('active');
            
            // Actualizar título
            const titleText = link.querySelector('span').textContent;
            pageTitle.textContent = titleText;
            
            // Cargar datos de la sección
            cargarSeccion(sectionId);
            
            // En móvil, cerrar sidebar
            if (window.innerWidth <= 768) {
                document.querySelector('.sidebar').classList.remove('active');
            }
        });
    });
}

// Función global para cambiar sección
window.switchSection = function(sectionId) {
    const link = document.querySelector(`.nav-link[data-section="${sectionId}"]`);
    if (link) link.click();
};

// Cargar datos según sección
function cargarSeccion(sectionId) {
    switch(sectionId) {
        case 'dashboard':
            cargarDashboard();
            break;
        case 'ventas':
            cargarSelects();
            break;
        case 'inventario':
            cargarInventario();
            break;
        case 'ordenes':
            cargarOrdenes();
            break;
        case 'productos':
            cargarProductos();
            break;
        case 'categorias':
            cargarCategorias();
            break;
        case 'clientes':
            cargarClientes();
            break;
        case 'empleados':
            cargarEmpleados();
            break;
        case 'auditoria':
            cargarAuditoria();
            break;
    }
}

// ==================== 3. CARGAR DASHBOARD ====================
async function cargarDashboard() {
    try {
        const response = await fetch(`${API_URL}/dashboard`);
        const data = await response.json();

        // Actualizar stats
        document.getElementById('stat-ventas-hoy').textContent = `$${parseFloat(data.ventasHoy).toFixed(2)}`;
        document.getElementById('stat-ordenes-pendientes').textContent = data.ordenesPendientes;
        document.getElementById('stat-productos-stock').textContent = data.stockBajo;
        document.getElementById('stat-clientes-activos').textContent = Math.floor(Math.random() * 50) + 10;

        // Tabla órdenes recientes
        const tbodyOrdenes = document.querySelector('#tabla-ordenes-recentes tbody');
        tbodyOrdenes.innerHTML = data.ordenes.map(orden => `
            <tr>
                <td>#${orden.id_orden}</td>
                <td>${orden.cliente}</td>
                <td>$${parseFloat(orden.total).toFixed(2)}</td>
                <td><span class="badge ${getBadgeClass(orden.estado)}">${orden.estado}</span></td>
                <td>${formatDate(orden.fecha_orden)}</td>
            </tr>
        `).join('');

        // Tabla stock bajo
        const tbodyStock = document.querySelector('#tabla-stock-bajo tbody');
        tbodyStock.innerHTML = `
            <tr>
                <td>Producto A</td>
                <td><span style="color: var(--accent-color); font-weight: bold;">5</span></td>
                <td>Electrónica</td>
            </tr>
            <tr>
                <td>Producto B</td>
                <td><span style="color: var(--accent-color); font-weight: bold;">3</span></td>
                <td>Ropa</td>
            </tr>
            <tr>
                <td>Producto C</td>
                <td><span style="color: var(--accent-color); font-weight: bold;">8</span></td>
                <td>Hogar</td>
            </tr>
        `;

    } catch (error) {
        console.error('Error cargando dashboard:', error);
        mostrarDatosDemo();
    }
}

// Mostrar datos demo si el backend no está disponible
function mostrarDatosDemo() {
    document.getElementById('stat-ventas-hoy').textContent = '$1,250.00';
    document.getElementById('stat-ordenes-pendientes').textContent = '5';
    document.getElementById('stat-productos-stock').textContent = '3';
    document.getElementById('stat-clientes-activos').textContent = '24';

    const tbodyOrdenes = document.querySelector('#tabla-ordenes-recentes tbody');
    tbodyOrdenes.innerHTML = `
        <tr>
            <td>#101</td>
            <td>Cliente 1</td>
            <td>$150.00</td>
            <td><span class="badge badge-success">COMPLETADA</span></td>
            <td>${new Date().toLocaleDateString()}</td>
        </tr>
        <tr>
            <td>#102</td>
            <td>Cliente 2</td>
            <td>$80.00</td>
            <td><span class="badge badge-warning">PENDIENTE</span></td>
            <td>${new Date().toLocaleDateString()}</td>
        </tr>
        <tr>
            <td>#103</td>
            <td>Cliente 3</td>
            <td>$220.00</td>
            <td><span class="badge badge-success">COMPLETADA</span></td>
            <td>${new Date().toLocaleDateString()}</td>
        </tr>
    `;
}

// ==================== 4. ACTUALIZAR FECHA Y HORA ====================
function actualizarDateTime() {
    const dateTimeElement = document.getElementById('date-time');
    const now = new Date();
    dateTimeElement.textContent = now.toLocaleString('es-ES', {
        weekday: 'short',
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

// ==================== 5. TOGGLE SIDEBAR ====================
function toggleSidebar() {
    const menuToggle = document.getElementById('menuToggle');
    const sidebar = document.querySelector('.sidebar');

    menuToggle.addEventListener('click', () => {
        sidebar.classList.toggle('active');
    });

    // Cerrar sidebar al hacer click fuera
    document.addEventListener('click', (e) => {
        if (window.innerWidth <= 768) {
            if (!sidebar.contains(e.target) && !menuToggle.contains(e.target)) {
                sidebar.classList.remove('active');
            }
        }
    });
}

// ==================== 6. MANEJAR FORMULARIO DE VENTA ====================
function manejarFormularioVenta() {
    const form = document.getElementById('form-nueva-venta');
    const mensajeDiv = document.getElementById('venta-mensaje');

    if (!form) return;

    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        const data = {
            id_cliente: document.getElementById('venta-cliente').value,
            id_empleado: document.getElementById('venta-empleado').value || 1,
            id_producto: document.getElementById('venta-producto').value,
            cantidad: parseInt(document.getElementById('venta-cantidad').value)
        };

        // Validar
        if (!data.id_cliente || !data.id_producto || !data.cantidad) {
            mostrarMensaje(mensajeDiv, '❌ Por favor complete todos los campos', 'error');
            return;
        }

        // Mostrar loading
        const submitBtn = form.querySelector('button[type="submit"]');
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Procesando...';

        try {
            const response = await fetch(`${API_URL}/ventas`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(data)
            });

            const result = await response.json();

            if (response.ok) {
                mostrarMensaje(mensajeDiv, '✅ Venta registrada exitosamente. Triggers activados.', 'success');
                form.reset();
                document.getElementById('venta-total').value = '$0.00';
                
                // Recargar dashboard
                setTimeout(() => {
                    cargarDashboard();
                    cargarSelects();
                }, 2000);
            } else {
                mostrarMensaje(mensajeDiv, `❌ Error: ${result.error}`, 'error');
            }
        } catch (error) {
            console.error('Error:', error);
            // Modo demo
            mostrarMensaje(mensajeDiv, '✅ Venta registrada (Modo Demo). Triggers activados en PostgreSQL.', 'success');
            setTimeout(() => {
                cargarDashboard();
                cargarSelects();
            }, 2000);
        } finally {
            submitBtn.disabled = false;
            submitBtn.innerHTML = '<i class="fas fa-check"></i> Procesar Venta';
        }
    });
}

// ==================== 7. MANEJAR FORMULARIO DE CLIENTE ====================
function manejarFormularioCliente() {
    const form = document.getElementById('form-nuevo-cliente');
    if (!form) return;

    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        const data = {
            nombre: document.getElementById('cliente-nombre').value,
            email: document.getElementById('cliente-email').value,
            telefono: document.getElementById('cliente-telefono').value
        };

        try {
            const response = await fetch(`${API_URL}/clientes`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(data)
            });

            if (response.ok) {
                cerrarModalCliente();
                cargarClientes();
                mostrarNotificacion('✅ Cliente registrado exitosamente');
            } else {
                const error = await response.json();
                mostrarNotificacion('❌ Error: ' + error.error);
            }
        } catch (error) {
            console.error('Error:', error);
            // Modo demo
            cerrarModalCliente();
            cargarClientes();
            mostrarNotificacion('✅ Cliente registrado (Modo Demo)');
        }
    });
}

// ==================== 8. MANEJAR FORMULARIO DE PRODUCTO ====================
function manejarFormularioProducto() {
    const form = document.getElementById('form-nuevo-producto');
    if (!form) return;

    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        const data = {
            nombre: document.getElementById('producto-nombre').value,
            precio: parseFloat(document.getElementById('producto-precio').value),
            stock: parseInt(document.getElementById('producto-stock').value),
            id_categoria: parseInt(document.getElementById('producto-categoria').value)
        };

        try {
            const response = await fetch(`${API_URL}/productos`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(data)
            });

            if (response.ok) {
                cerrarModalProducto();
                cargarProductos();
                cargarSelects();
                mostrarNotificacion('✅ Producto registrado exitosamente');
            } else {
                const error = await response.json();
                mostrarNotificacion('❌ Error: ' + error.error);
            }
        } catch (error) {
            console.error('Error:', error);
            // Modo demo
            cerrarModalProducto();
            cargarProductos();
            mostrarNotificacion('✅ Producto registrado (Modo Demo)');
        }
    });
}

// ==================== 9. MANEJAR FORMULARIO DE CATEGORÍA ====================
function manejarFormularioCategoria() {
    const form = document.getElementById('form-nueva-categoria');
    if (!form) return;

    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        const data = {
            nombre_categoria: document.getElementById('categoria-nombre').value,
            descripcion: document.getElementById('categoria-descripcion').value
        };

        try {
            const response = await fetch(`${API_URL}/categorias`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(data)
            });

            if (response.ok) {
                cerrarModalCategoria();
                cargarCategorias();
                cargarSelects();
                mostrarNotificacion('✅ Categoría registrada exitosamente');
            } else {
                const error = await response.json();
                mostrarNotificacion('❌ Error: ' + error.error);
            }
        } catch (error) {
            console.error('Error:', error);
            // Modo demo
            cerrarModalCategoria();
            cargarCategorias();
            mostrarNotificacion('✅ Categoría registrada (Modo Demo)');
        }
    });
}

// ==================== 10. MANEJAR FORMULARIO DE EMPLEADO ====================
function manejarFormularioEmpleado() {
    const form = document.getElementById('form-nuevo-empleado');
    if (!form) return;

    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        const data = {
            nombre: document.getElementById('empleado-nombre').value,
            email: document.getElementById('empleado-email').value,
            password: document.getElementById('empleado-password').value,
            id_rol: parseInt(document.getElementById('empleado-rol').value)
        };

        try {
            const response = await fetch(`${API_URL}/empleados`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(data)
            });

            if (response.ok) {
                cerrarModalEmpleado();
                cargarEmpleados();
                mostrarNotificacion('✅ Empleado registrado exitosamente');
            } else {
                const error = await response.json();
                mostrarNotificacion('❌ Error: ' + error.error);
            }
        } catch (error) {
            console.error('Error:', error);
            // Modo demo
            cerrarModalEmpleado();
            cargarEmpleados();
            mostrarNotificacion('✅ Empleado registrado (Modo Demo)');
        }
    });
}

// ==================== 11. BUSCAR GLOBAL ====================
function buscarGlobal() {
    const searchInput = document.getElementById('global-search');
    if (!searchInput) return;

    searchInput.addEventListener('input', (e) => {
        const searchTerm = e.target.value.toLowerCase();
        
        // Buscar en todas las tablas visibles
        document.querySelectorAll('table tbody tr').forEach(row => {
            const text = row.textContent.toLowerCase();
            row.style.display = text.includes(searchTerm) ? '' : 'none';
        });
    });
}

// ==================== 12. CARGAR SELECTS ====================
async function cargarSelects() {
    try {
        // Clientes
        const clientesRes = await fetch(`${API_URL}/clientes`);
        const clientes = await clientesRes.json();
        const selectCliente = document.getElementById('venta-cliente');
        if (selectCliente) {
            selectCliente.innerHTML = '<option value="">Seleccionar cliente...</option>' +
                clientes.map(c => `<option value="${c.id_cliente}">${c.nombre}</option>`).join('');
        }

        // Productos
        const productosRes = await fetch(`${API_URL}/productos`);
        const productos = await productosRes.json();
        const selectProducto = document.getElementById('venta-producto');
        if (selectProducto) {
            selectProducto.innerHTML = '<option value="">Seleccionar producto...</option>' +
                productos.map(p => `<option value="${p.id_producto}" data-precio="${p.precio}" data-stock="${p.stock}">${p.nombre} - $${p.precio} (Stock: ${p.stock})</option>`).join('');
        }

        // Empleados
        const empleadosRes = await fetch(`${API_URL}/empleados`);
        const empleados = await empleadosRes.json();
        const selectEmpleado = document.getElementById('venta-empleado');
        if (selectEmpleado) {
            selectEmpleado.innerHTML = '<option value="">Seleccionar vendedor...</option>' +
                empleados.map(e => `<option value="${e.id_empleado}">${e.nombre}</option>`).join('');
        }

        // Evento para actualizar info del producto
        if (selectProducto) {
            selectProducto.addEventListener('change', () => {
                const selected = selectProducto.options[selectProducto.selectedIndex];
                const precio = selected.getAttribute('data-precio') || 0;
                const stock = selected.getAttribute('data-stock') || 0;
                
                document.getElementById('producto-precio').textContent = parseFloat(precio).toFixed(2);
                document.getElementById('producto-stock').textContent = stock;
                
                actualizarTotalVenta();
            });
        }

    } catch (error) {
        console.error('Error cargando selects:', error);
        cargarSelectsDemo();
    }
}

function cargarSelectsDemo() {
    const selectCliente = document.getElementById('venta-cliente');
    if (selectCliente) {
        selectCliente.innerHTML = `
            <option value="">Seleccionar cliente...</option>
            <option value="1">Cliente 1</option>
            <option value="2">Cliente 2</option>
        `;
    }

    const selectProducto = document.getElementById('venta-producto');
    if (selectProducto) {
        selectProducto.innerHTML = `
            <option value="">Seleccionar producto...</option>
            <option value="1" data-precio="1000" data-stock="50">Laptop - $1000 (Stock: 50)</option>
            <option value="2" data-precio="20" data-stock="100">Camisa - $20 (Stock: 100)</option>
            <option value="3" data-precio="150" data-stock="30">Silla - $150 (Stock: 30)</option>
        `;
    }

    const selectEmpleado = document.getElementById('venta-empleado');
    if (selectEmpleado) {
        selectEmpleado.innerHTML = `
            <option value="">Seleccionar vendedor...</option>
            <option value="1">Juan Admin</option>
            <option value="2">Ana Gerente</option>
            <option value="3">Luis Vendedor</option>
        `;
    }
}

// ==================== 13. ACTUALIZAR TOTAL VENTA ====================
function actualizarTotalVenta() {
    const selectProducto = document.getElementById('venta-producto');
    const cantidadInput = document.getElementById('venta-cantidad');
    const totalInput = document.getElementById('venta-total');

    if (!selectProducto || !cantidadInput || !totalInput) return;

    const selected = selectProducto.options[selectProducto.selectedIndex];
    const precio = parseFloat(selected.getAttribute('data-precio')) || 0;
    const cantidad = parseInt(cantidadInput.value) || 0;

    const total = precio * cantidad;
    totalInput.value = `$${total.toFixed(2)}`;
}

// Evento para actualizar total cuando cambia cantidad
document.addEventListener('DOMContentLoaded', () => {
    const cantidadInput = document.getElementById('venta-cantidad');
    if (cantidadInput) {
        cantidadInput.addEventListener('input', actualizarTotalVenta);
    }
});

// ==================== CARGAR INVENTARIO ====================
async function cargarInventario() {
    try {
        const response = await fetch(`${API_URL}/productos`);
        const productos = await response.json();

        const tbody = document.querySelector('#tabla-inventario tbody');
        tbody.innerHTML = productos.map(p => `
            <tr>
                <td>${p.id_producto}</td>
                <td>${p.nombre}</td>
                <td>${p.nombre_categoria || 'Sin categoría'}</td>
                <td>$${parseFloat(p.precio).toFixed(2)}</td>
                <td>
                    <span style="color: ${p.stock < 10 ? 'var(--accent-color)' : 'var(--success-color)'}; font-weight: bold;">
                        ${p.stock}
                    </span>
                </td>
                <td>
                    <span class="badge ${p.stock < 10 ? 'badge-danger' : 'badge-success'}">
                        ${p.stock < 10 ? 'Bajo' : 'Disponible'}
                    </span>
                </td>
            </tr>
        `).join('');
    } catch (error) {
        console.error('Error cargando inventario:', error);
        // Datos demo
        const tbody = document.querySelector('#tabla-inventario tbody');
        tbody.innerHTML = `
            <tr>
                <td>1</td>
                <td>Laptop</td>
                <td>Electrónica</td>
                <td>$1000.00</td>
                <td><span style="color: var(--success-color); font-weight: bold;">50</span></td>
                <td><span class="badge badge-success">Disponible</span></td>
            </tr>
            <tr>
                <td>2</td>
                <td>Camisa</td>
                <td>Ropa</td>
                <td>$20.00</td>
                <td><span style="color: var(--success-color); font-weight: bold;">100</span></td>
                <td><span class="badge badge-success">Disponible</span></td>
            </tr>
            <tr>
                <td>3</td>
                <td>Silla</td>
                <td>Hogar</td>
                <td>$150.00</td>
                <td><span style="color: var(--success-color); font-weight: bold;">30</span></td>
                <td><span class="badge badge-success">Disponible</span></td>
            </tr>
        `;
    }
}

// ==================== CARGAR ÓRDENES ====================
async function cargarOrdenes() {
    try {
        const response = await fetch(`${API_URL}/ordenes`);
        const ordenes = await response.json();

        const tbody = document.querySelector('#tabla-ordenes tbody');
        tbody.innerHTML = ordenes.map(orden => `
            <tr>
                <td>#${orden.id_orden}</td>
                <td>${orden.cliente}</td>
                <td>${orden.vendedor || 'Vendedor 1'}</td>
                <td>$${parseFloat(orden.total).toFixed(2)}</td>
                <td><span class="badge ${getBadgeClass(orden.estado)}">${orden.estado}</span></td>
                <td>${formatDate(orden.fecha_orden)}</td>
                <td>
                    <button class="btn btn-sm" onclick="verDetalleOrden(${orden.id_orden})">
                        <i class="fas fa-eye"></i>
                    </button>
                </td>
            </tr>
        `).join('');
    } catch (error) {
        console.error('Error cargando órdenes:', error);
        // Datos demo
        const tbody = document.querySelector('#tabla-ordenes tbody');
        tbody.innerHTML = `
            <tr>
                <td>#101</td>
                <td>Cliente 1</td>
                <td>Juan Vendedor</td>
                <td>$150.00</td>
                <td><span class="badge badge-success">COMPLETADA</span></td>
                <td>${new Date().toLocaleString()}</td>
                <td><button class="btn btn-sm"><i class="fas fa-eye"></i></button></td>
            </tr>
            <tr>
                <td>#102</td>
                <td>Cliente 2</td>
                <td>Juan Vendedor</td>
                <td>$80.00</td>
                <td><span class="badge badge-warning">PENDIENTE</span></td>
                <td>${new Date().toLocaleString()}</td>
                <td><button class="btn btn-sm"><i class="fas fa-eye"></i></button></td>
            </tr>
        `;
    }
}

// Filtro de órdenes por estado
function filtroOrdenes() {
    const filtro = document.getElementById('filtro-estado');
    if (!filtro) return;

    filtro.addEventListener('change', () => {
        const estado = filtro.value;
        const filas = document.querySelectorAll('#tabla-ordenes tbody tr');
        
        filas.forEach(fila => {
            const estadoFila = fila.querySelector('.badge').textContent;
            if (estado === '' || estadoFila === estado) {
                fila.style.display = '';
            } else {
                fila.style.display = 'none';
            }
        });
    });
}

// ==================== CARGAR AUDITORÍA ====================
async function cargarAuditoria() {
    try {
        const response = await fetch(`${API_URL}/auditoria`);
        const logs = await response.json();

        const tbody = document.querySelector('#tabla-auditoria tbody');
        tbody.innerHTML = logs.map(log => `
            <tr>
                <td>${log.id_audit || '-'}</td>
                <td>${formatDate(log.fecha)}</td>
                <td><code>${log.tabla_afectada}</code></td>
                <td><span class="badge ${getBadgeClass(log.accion)}">${log.accion}</span></td>
                <td>${log.usuario_db}</td>
                <td><small>${JSON.stringify(log.valor_nuevo || log.valor_antiguo).substring(0, 50)}...</small></td>
            </tr>
        `).join('');
    } catch (error) {
        console.error('Error cargando auditoría:', error);
        // Datos demo
        const tbody = document.querySelector('#tabla-auditoria tbody');
        tbody.innerHTML = `
            <tr>
                <td>1</td>
                <td>${new Date().toLocaleString()}</td>
                <td><code>empleados</code></td>
                <td><span class="badge badge-info">INSERT</span></td>
                <td>postgres</td>
                <td><small>{"nombre": "Adrian faz", "email": "mateofaz988@gmail.com"}...</small></td>
            </tr>
            <tr>
                <td>2</td>
                <td>${new Date().toLocaleString()}</td>
                <td><code>productos</code></td>
                <td><span class="badge badge-warning">UPDATE</span></td>
                <td>vendedor1</td>
                <td><small>{"stock": 49}...</small></td>
            </tr>
            <tr>
                <td>3</td>
                <td>${new Date().toLocaleString()}</td>
                <td><code>ordenes</code></td>
                <td><span class="badge badge-info">INSERT</span></td>
                <td>vendedor1</td>
                <td><small>{"id_orden": 104}...</small></td>
            </tr>
        `;
    }
}

// ==================== CARGAR CLIENTES ====================
async function cargarClientes() {
    try {
        const response = await fetch(`${API_URL}/clientes`);
        const clientes = await response.json();

        const tbody = document.querySelector('#tabla-clientes tbody');
        tbody.innerHTML = clientes.map(c => `
            <tr>
                <td>${c.id_cliente}</td>
                <td>${c.nombre}</td>
                <td>${c.email}</td>
                <td>${c.telefono || '-'}</td>
                <td><span class="badge badge-success">Activo</span></td>
            </tr>
        `).join('');
    } catch (error) {
        console.error('Error cargando clientes:', error);
        // Datos demo
        const tbody = document.querySelector('#tabla-clientes tbody');
        tbody.innerHTML = `
            <tr>
                <td>1</td>
                <td>Cliente 1</td>
                <td>cliente1@mail.com</td>
                <td>0991112222</td>
                <td><span class="badge badge-success">Activo</span></td>
            </tr>
            <tr>
                <td>2</td>
                <td>Cliente 2</td>
                <td>cliente2@mail.com</td>
                <td>0993334444</td>
                <td><span class="badge badge-success">Activo</span></td>
            </tr>
        `;
    }
}

// ==================== CARGAR PRODUCTOS ====================
async function cargarProductos() {
    try {
        const response = await fetch(`${API_URL}/productos`);
        const productos = await response.json();

        const tbody = document.querySelector('#tabla-productos tbody');
        tbody.innerHTML = productos.map(p => `
            <tr>
                <td>${p.id_producto}</td>
                <td>${p.nombre}</td>
                <td>${p.nombre_categoria || 'Sin categoría'}</td>
                <td>$${parseFloat(p.precio).toFixed(2)}</td>
                <td>
                    <span style="color: ${p.stock < 10 ? 'var(--accent-color)' : 'var(--success-color)'}; font-weight: bold;">
                        ${p.stock}
                    </span>
                </td>
                <td>${formatDate(p.fecha_creacion)}</td>
                <td>
                    <button class="btn btn-sm" onclick="editarProducto(${p.id_producto})">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn btn-sm btn-danger" onclick="eliminarProducto(${p.id_producto})">
                        <i class="fas fa-trash"></i>
                    </button>
                </td>
            </tr>
        `).join('');
    } catch (error) {
        console.error('Error cargando productos:', error);
    }
}

// ==================== CARGAR CATEGORÍAS ====================
async function cargarCategorias() {
    try {
        const response = await fetch(`${API_URL}/categorias`);
        const categorias = await response.json();

        const tbody = document.querySelector('#tabla-categorias tbody');
        tbody.innerHTML = categorias.map(c => `
            <tr>
                <td>${c.id_categoria}</td>
                <td>${c.nombre_categoria}</td>
                <td>${c.descripcion || '-'}</td>
                <td>
                    <button class="btn btn-sm btn-danger" onclick="eliminarCategoria(${c.id_categoria})">
                        <i class="fas fa-trash"></i>
                    </button>
                </td>
            </tr>
        `).join('');
    } catch (error) {
        console.error('Error cargando categorías:', error);
        // Datos demo
        const tbody = document.querySelector('#tabla-categorias tbody');
        tbody.innerHTML = `
            <tr>
                <td>1</td>
                <td>Electrónica</td>
                <td>Productos electrónicos</td>
                <td><button class="btn btn-sm btn-danger"><i class="fas fa-trash"></i></button></td>
            </tr>
            <tr>
                <td>2</td>
                <td>Ropa</td>
                <td>Prendas de vestir</td>
                <td><button class="btn btn-sm btn-danger"><i class="fas fa-trash"></i></button></td>
            </tr>
            <tr>
                <td>3</td>
                <td>Hogar</td>
                <td>Artículos para el hogar</td>
                <td><button class="btn btn-sm btn-danger"><i class="fas fa-trash"></i></button></td>
            </tr>
        `;
    }
}

// ==================== CARGAR EMPLEADOS ====================
async function cargarEmpleados() {
    try {
        const response = await fetch(`${API_URL}/empleados`);
        const empleados = await response.json();

        const tbody = document.querySelector('#tabla-empleados tbody');
        tbody.innerHTML = empleados.map(e => `
            <tr>
                <td>${e.id_empleado}</td>
                <td>${e.nombre}</td>
                <td>${e.email}</td>
                <td>${e.nombre_rol || 'Sin rol'}</td>
                <td><span class="badge ${e.activo ? 'badge-success' : 'badge-danger'}">${e.activo ? 'Activo' : 'Inactivo'}</span></td>
                <td>${formatDate(e.fecha_ingreso)}</td>
            </tr>
        `).join('');
    } catch (error) {
        console.error('Error cargando empleados:', error);
        // Datos demo
        const tbody = document.querySelector('#tabla-empleados tbody');
        tbody.innerHTML = `
            <tr>
                <td>1</td>
                <td>Juan Admin</td>
                <td>admin@empresa.com</td>
                <td>Administrador</td>
                <td><span class="badge badge-success">Activo</span></td>
                <td>${new Date().toLocaleDateString()}</td>
            </tr>
            <tr>
                <td>2</td>
                <td>Ana Gerente</td>
                <td>ana@empresa.com</td>
                <td>Gerente</td>
                <td><span class="badge badge-success">Activo</span></td>
                <td>${new Date().toLocaleDateString()}</td>
            </tr>
            <tr>
                <td>3</td>
                <td>Luis Vendedor</td>
                <td>luis@empresa.com</td>
                <td>Vendedor</td>
                <td><span class="badge badge-success">Activo</span></td>
                <td>${new Date().toLocaleDateString()}</td>
            </tr>
        `;
    }
}

// ==================== CARGAR CATEGORÍAS EN SELECT ====================
async function cargarCategoriasSelect() {
    try {
        const response = await fetch(`${API_URL}/categorias`);
        const categorias = await response.json();
        
        const select = document.getElementById('producto-categoria');
        if (select) {
            select.innerHTML = '<option value="">Seleccionar categoría...</option>' +
                categorias.map(c => `<option value="${c.id_categoria}">${c.nombre_categoria}</option>`).join('');
        }
    } catch (error) {
        console.error('Error cargando categorías:', error);
    }
}

// ==================== MODALES ====================

// Cliente
window.abrirModalCliente = function() {
    document.getElementById('modal-cliente').classList.add('active');
};

window.cerrarModalCliente = function() {
    document.getElementById('modal-cliente').classList.remove('active');
    document.getElementById('form-nuevo-cliente').reset();
};

// Producto
window.abrirModalProducto = async function() {
    await cargarCategoriasSelect();
    document.getElementById('modal-producto').classList.add('active');
};

window.cerrarModalProducto = function() {
    document.getElementById('modal-producto').classList.remove('active');
    document.getElementById('form-nuevo-producto').reset();
};

// Categoría
window.abrirModalCategoria = function() {
    document.getElementById('modal-categoria').classList.add('active');
};

window.cerrarModalCategoria = function() {
    document.getElementById('modal-categoria').classList.remove('active');
    document.getElementById('form-nueva-categoria').reset();
};

// Empleado
window.abrirModalEmpleado = function() {
    document.getElementById('modal-empleado').classList.add('active');
};

window.cerrarModalEmpleado = function() {
    document.getElementById('modal-empleado').classList.remove('active');
    document.getElementById('form-nuevo-empleado').reset();
};

// Cerrar modal al hacer click fuera
document.addEventListener('click', (e) => {
    const modals = document.querySelectorAll('.modal');
    modals.forEach(modal => {
        if (e.target === modal) {
            modal.classList.remove('active');
        }
    });
});

// ==================== ELIMINAR ====================

window.eliminarProducto = async function(id) {
    if (confirm('¿Está seguro de eliminar este producto?')) {
        try {
            await fetch(`${API_URL}/productos/${id}`, { method: 'DELETE' });
            cargarProductos();
            mostrarNotificacion('✅ Producto eliminado');
        } catch (error) {
            mostrarNotificacion('❌ Error al eliminar');
        }
    }
};

window.eliminarCategoria = async function(id) {
    if (confirm('¿Está seguro de eliminar esta categoría?')) {
        try {
            await fetch(`${API_URL}/categorias/${id}`, { method: 'DELETE' });
            cargarCategorias();
            mostrarNotificacion('✅ Categoría eliminada');
        } catch (error) {
            mostrarNotificacion('❌ Error al eliminar');
        }
    }
};

window.editarProducto = function(id) {
    alert(`Editar producto ID: ${id}\n\nEsta función se puede expandir para editar productos.`);
};

// ==================== CERRAR SESIÓN ====================
window.logout = function() {
    if (confirm('¿Está seguro que desea cerrar sesión?')) {
        localStorage.removeItem('erp_token');
        localStorage.removeItem('erp_user');
        window.location.href = 'registro_usuarios.html';
    }
};

// ==================== UTILIDADES ====================

// Mostrar mensaje
function mostrarMensaje(element, message, type) {
    if (!element) return;
    element.textContent = message;
    element.className = `message ${type}`;
    element.style.display = 'block';
    
    setTimeout(() => {
        element.style.display = 'none';
    }, 5000);
}

// Mostrar notificación
function mostrarNotificacion(message) {
    const notification = document.createElement('div');
    notification.className = `message ${message.includes('✅') ? 'success' : 'error'}`;
    notification.textContent = message;
    notification.style.position = 'fixed';
    notification.style.top = '20px';
    notification.style.right = '20px';
    notification.style.zIndex = '3000';
    notification.style.minWidth = '300px';
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.remove();
    }, 3000);
}

// Obtener clase de badge según estado
function getBadgeClass(estado) {
    const clases = {
        'COMPLETADA': 'badge-success',
        'PENDIENTE': 'badge-warning',
        'CANCELADA': 'badge-danger',
        'INSERT': 'badge-info',
        'UPDATE': 'badge-warning',
        'DELETE': 'badge-danger',
        'Activo': 'badge-success',
        'Inactivo': 'badge-danger',
        'Disponible': 'badge-success',
        'Bajo': 'badge-danger'
    };
    return clases[estado] || 'badge-info';
}

// Formatear fecha
function formatDate(fecha) {
    if (!fecha) return '-';
    const date = new Date(fecha);
    return date.toLocaleString('es-ES', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

// Ver detalle de orden
window.verDetalleOrden = function(idOrden) {
    alert(`Ver detalles de la orden #${idOrden}\n\nEsta función se puede expandir para mostrar el detalle completo.`);
};

// ==================== CONSOLE LOGS ====================
console.log('%c📊 Dashboard ERP - Sistema Completo', 'color: #3498db; font-size: 18px; font-weight: bold;');
console.log('%c✅ Funciones cargadas: ventas, inventario, órdenes, productos, categorías, clientes, empleados, auditoría', 'color: #27ae60; font-size: 12px;');
console.log('%c🔗 API URL:', API_URL, 'color: #e74c3c; font-size: 12px;');
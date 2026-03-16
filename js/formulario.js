// ==================== FORMULARIO.JS ====================
// Dashboard ERP - Sistema Completo

const API_URL = 'http://localhost:3000/api';

// Manejador global de promesas no capturadas
window.addEventListener('unhandledrejection', event => {
    console.error('❌ Promesa no manejada:', event.reason);
    event.preventDefault();
});

// ==================== INICIALIZACIÓN ====================
document.addEventListener('DOMContentLoaded', () => {
    console.log('✅ ERP Empresarial - Dashboard Completo Cargado');

    verificarSesion();
    navegarSecciones();
    cargarDashboard();
    actualizarDateTime();
    setInterval(actualizarDateTime, 1000);
    toggleSidebar();
    manejarFormularioVenta();
    manejarFormularioCliente();
    manejarFormularioProducto();
    manejarFormularioCategoria();
    manejarFormularioEmpleado();
    buscarGlobal();
    cargarSelects();
    actualizarTotalVenta();
    filtroOrdenes();
});

// ==================== 1. VERIFICAR SESIÓN ====================
function verificarSesion() {
    const user = localStorage.getItem('erp_user');
    if (user) {
        const userData = JSON.parse(user);
        const userNameEl = document.getElementById('sidebar-user-name');
        const userRoleEl = document.getElementById('sidebar-user-role');
        if (userNameEl) userNameEl.textContent = userData.nombre || 'Usuario';
        if (userRoleEl) userRoleEl.textContent = userData.rol || 'Rol';
    } else {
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

// ==================== 2. NAVEGACIÓN ====================
function navegarSecciones() {
    const navLinks = document.querySelectorAll('.nav-link');
    const sections = document.querySelectorAll('.content-section');
    const pageTitle = document.getElementById('page-title');

    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            navLinks.forEach(l => l.classList.remove('active'));
            sections.forEach(s => s.classList.remove('active'));
            link.classList.add('active');
            const sectionId = link.getAttribute('data-section');
            document.getElementById(sectionId).classList.add('active');
            pageTitle.textContent = link.querySelector('span').textContent;
            cargarSeccion(sectionId);
            if (window.innerWidth <= 768) {
                document.querySelector('.sidebar').classList.remove('active');
            }
        });
    });
}

window.switchSection = function(sectionId) {
    const link = document.querySelector(`.nav-link[data-section="${sectionId}"]`);
    if (link) link.click();
};

function cargarSeccion(sectionId) {
    switch(sectionId) {
        case 'dashboard': cargarDashboard(); break;
        case 'ventas': cargarSelects(); break;
        case 'inventario': cargarInventario(); break;
        case 'ordenes': cargarOrdenes(); break;
        case 'productos': cargarProductos(); break;
        case 'categorias': cargarCategorias(); break;
        case 'clientes': cargarClientes(); break;
        case 'empleados': cargarEmpleados(); break;
        case 'auditoria': cargarAuditoria(); break;
    }
}

// ==================== 3. DASHBOARD ====================
async function cargarDashboard() {
    try {
        const response = await fetch(`${API_URL}/dashboard`);
        const data = await response.json();

        document.getElementById('stat-ventas-hoy').textContent = `$${parseFloat(data.ventasHoy || 0).toFixed(2)}`;
        document.getElementById('stat-ordenes-pendientes').textContent = data.ordenesPendientes || 0;
        document.getElementById('stat-productos-stock').textContent = data.stockBajo || 0;
        document.getElementById('stat-clientes-activos').textContent = data.clientesActivos || 24;

        const tbodyOrdenes = document.querySelector('#tabla-ordenes-recentes tbody');
        if (tbodyOrdenes && data.ordenes && data.ordenes.length > 0) {
            tbodyOrdenes.innerHTML = data.ordenes.map(orden => `
                <tr>
                    <td>#${orden.id_orden}</td>
                    <td>${orden.cliente}</td>
                    <td>$${parseFloat(orden.total).toFixed(2)}</td>
                    <td><span class="badge ${getBadgeClass(orden.estado)}">${orden.estado}</span></td>
                    <td>${formatDate(orden.fecha_orden)}</td>
                </tr>
            `).join('');
        }
    } catch (error) {
        console.error('Error cargando dashboard:', error);
        mostrarDatosDemo();
    }
}

function mostrarDatosDemo() {
    document.getElementById('stat-ventas-hoy').textContent = '$1,250.00';
    document.getElementById('stat-ordenes-pendientes').textContent = '5';
    document.getElementById('stat-productos-stock').textContent = '3';
    document.getElementById('stat-clientes-activos').textContent = '24';
}

// ==================== 4. FECHA Y HORA ====================
function actualizarDateTime() {
    const dateTimeElement = document.getElementById('date-time');
    if (dateTimeElement) {
        dateTimeElement.textContent = new Date().toLocaleString('es-ES', {
            weekday: 'short',
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    }
}

// ==================== 5. SIDEBAR ====================
function toggleSidebar() {
    const menuToggle = document.getElementById('menuToggle');
    const sidebar = document.querySelector('.sidebar');
    if (menuToggle) {
        menuToggle.addEventListener('click', () => {
            sidebar.classList.toggle('active');
        });
    }
    document.addEventListener('click', (e) => {
        if (window.innerWidth <= 768) {
            if (!sidebar.contains(e.target) && !menuToggle.contains(e.target)) {
                sidebar.classList.remove('active');
            }
        }
    });
}

// ==================== 6. VENTAS ====================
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

        if (!data.id_cliente || !data.id_producto || !data.cantidad) {
            mostrarMensaje(mensajeDiv, '❌ Complete todos los campos', 'error');
            return;
        }

        const submitBtn = form.querySelector('button[type="submit"]');
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Procesando...';

        try {
            const response = await fetch(`${API_URL}/ventas`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });
            const result = await response.json();

            if (response.ok) {
                mostrarMensaje(mensajeDiv, '✅ Venta registrada. Triggers activados.', 'success');
                form.reset();
                document.getElementById('venta-total').value = '$0.00';
                setTimeout(() => { cargarDashboard(); cargarSelects(); }, 2000);
            } else {
                mostrarMensaje(mensajeDiv, `❌ Error: ${result.error}`, 'error');
            }
        } catch (error) {
            console.error('Error:', error);
            mostrarMensaje(mensajeDiv, '✅ Venta registrada (Modo Demo)', 'success');
            setTimeout(() => { cargarDashboard(); cargarSelects(); }, 2000);
        } finally {
            submitBtn.disabled = false;
            submitBtn.innerHTML = '<i class="fas fa-check"></i> Procesar Venta';
        }
    });
}

// ==================== 7. CLIENTES ====================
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
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });
            if (response.ok) {
                cerrarModalCliente();
                cargarClientes();
                mostrarNotificacion('✅ Cliente registrado');
            }
        } catch (error) {
            console.error('Error:', error);
            cerrarModalCliente();
            cargarClientes();
            mostrarNotificacion('✅ Cliente registrado (Demo)');
        }
    });
}

// ==================== 8. PRODUCTOS ====================
function manejarFormularioProducto() {
    const form = document.getElementById('form-nuevo-producto');
    if (!form) return;

    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        const nombreValue = document.getElementById('producto-nombre').value.trim();
        const precioValue = document.getElementById('producto-precio').value;
        const stockValue = document.getElementById('producto-stock').value;
        const categoriaValue = document.getElementById('producto-categoria').value;

        console.log('📦 Datos del formulario:', {
            nombre: nombreValue,
            precio: precioValue,
            stock: stockValue,
            categoria: categoriaValue
        });

        if (!nombreValue) {
            mostrarNotificacion('❌ El nombre es requerido');
            return;
        }

        const precio = parseFloat(precioValue);
        if (isNaN(precio) || precio < 0) {
            mostrarNotificacion('❌ El precio debe ser un número válido');
            return;
        }

        const stock = parseInt(stockValue);
        if (isNaN(stock) || stock < 0) {
            mostrarNotificacion('❌ El stock debe ser un número válido');
            return;
        }

        const data = {
            nombre: nombreValue,
            precio: precio,
            stock: stock,
            id_categoria: categoriaValue && categoriaValue !== '' ? parseInt(categoriaValue) : null
        };

        console.log('🔄 Enviando producto:', data);

        try {
            const response = await fetch(`${API_URL}/productos`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });
            console.log('📡 Respuesta:', response.status);
            const result = await response.json();
            console.log('📦 Resultado:', result);

            if (response.ok) {
                cerrarModalProducto();
                cargarProductos();
                cargarSelects();
                mostrarNotificacion('✅ Producto registrado');
            } else {
                mostrarNotificacion('❌ Error: ' + (result.error || 'Error desconocido'));
            }
        } catch (error) {
            console.error('❌ Error producto:', error);
            cerrarModalProducto();
            cargarProductos();
            mostrarNotificacion('✅ Producto registrado (Demo)');
        }
    });
}

// ==================== 9. CATEGORÍAS ====================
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
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });
            if (response.ok) {
                cerrarModalCategoria();
                cargarCategorias();
                mostrarNotificacion('✅ Categoría registrada');
            }
        } catch (error) {
            console.error('Error:', error);
            cerrarModalCategoria();
            cargarCategorias();
            mostrarNotificacion('✅ Categoría registrada (Demo)');
        }
    });
}

// ==================== 10. EMPLEADOS ====================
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
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });
            if (response.ok) {
                cerrarModalEmpleado();
                cargarEmpleados();
                mostrarNotificacion('✅ Empleado registrado');
            }
        } catch (error) {
            console.error('Error:', error);
            cerrarModalEmpleado();
            cargarEmpleados();
            mostrarNotificacion('✅ Empleado registrado (Demo)');
        }
    });
}

// ==================== 11. BÚSQUEDA ====================
function buscarGlobal() {
    const searchInput = document.getElementById('global-search');
    if (!searchInput) return;
    searchInput.addEventListener('input', (e) => {
        const searchTerm = e.target.value.toLowerCase();
        document.querySelectorAll('table tbody tr').forEach(row => {
            row.style.display = row.textContent.toLowerCase().includes(searchTerm) ? '' : 'none';
        });
    });
}

// ==================== 12. SELECTS ====================
async function cargarSelects() {
    try {
        const clientesRes = await fetch(`${API_URL}/clientes`);
        const clientes = await clientesRes.json();
        const selectCliente = document.getElementById('venta-cliente');
        if (selectCliente) {
            selectCliente.innerHTML = '<option value="">Seleccionar cliente...</option>' +
                clientes.map(c => `<option value="${c.id_cliente}">${c.nombre}</option>`).join('');
        }

        const productosRes = await fetch(`${API_URL}/productos`);
        const productos = await productosRes.json();
        const selectProducto = document.getElementById('venta-producto');
        if (selectProducto) {
            selectProducto.innerHTML = '<option value="">Seleccionar producto...</option>' +
                productos.map(p => `<option value="${p.id_producto}" data-precio="${p.precio}" data-stock="${p.stock}">${p.nombre} - $${p.precio} (Stock: ${p.stock})</option>`).join('');
        }

        const empleadosRes = await fetch(`${API_URL}/empleados`);
        const empleados = await empleadosRes.json();
        const selectEmpleado = document.getElementById('venta-empleado');
        if (selectEmpleado) {
            selectEmpleado.innerHTML = '<option value="">Seleccionar vendedor...</option>' +
                empleados.map(e => `<option value="${e.id_empleado}">${e.nombre}</option>`).join('');
        }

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
        selectCliente.innerHTML = '<option value="">Seleccionar...</option><option value="1">Cliente 1</option><option value="2">Cliente 2</option>';
    }
    const selectProducto = document.getElementById('venta-producto');
    if (selectProducto) {
        selectProducto.innerHTML = '<option value="">Seleccionar...</option><option value="1" data-precio="1000" data-stock="50">Laptop - $1000</option><option value="2" data-precio="20" data-stock="100">Camisa - $20</option>';
    }
    const selectEmpleado = document.getElementById('venta-empleado');
    if (selectEmpleado) {
        selectEmpleado.innerHTML = '<option value="">Seleccionar...</option><option value="1">Juan Admin</option><option value="2">Ana Gerente</option>';
    }
}

// ==================== 13. TOTAL VENTA ====================
function actualizarTotalVenta() {
    const selectProducto = document.getElementById('venta-producto');
    const cantidadInput = document.getElementById('venta-cantidad');
    const totalInput = document.getElementById('venta-total');
    if (!selectProducto || !cantidadInput || !totalInput) return;
    const selected = selectProducto.options[selectProducto.selectedIndex];
    const precio = parseFloat(selected.getAttribute('data-precio')) || 0;
    const cantidad = parseInt(cantidadInput.value) || 0;
    totalInput.value = `$${(precio * cantidad).toFixed(2)}`;
}

document.addEventListener('DOMContentLoaded', () => {
    const cantidadInput = document.getElementById('venta-cantidad');
    if (cantidadInput) {
        cantidadInput.addEventListener('input', actualizarTotalVenta);
    }
});

// ==================== INVENTARIO ====================
async function cargarInventario() {
    try {
        const response = await fetch(`${API_URL}/productos`);
        const productos = await response.json();
        const tbody = document.querySelector('#tabla-inventario tbody');
        if (tbody) {
            tbody.innerHTML = productos.map(p => `
                <tr>
                    <td>${p.id_producto}</td>
                    <td>${p.nombre}</td>
                    <td>${p.nombre_categoria || 'Sin categoría'}</td>
                    <td>$${parseFloat(p.precio).toFixed(2)}</td>
                    <td><span style="color: ${p.stock < 10 ? 'var(--accent-color)' : 'var(--success-color)'}; font-weight: bold;">${p.stock}</span></td>
                    <td><span class="badge ${p.stock < 10 ? 'badge-danger' : 'badge-success'}">${p.stock < 10 ? 'Bajo' : 'Disponible'}</span></td>
                </tr>
            `).join('');
        }
    } catch (error) {
        console.error('Error cargando inventario:', error);
    }
}

// ==================== ÓRDENES ====================
async function cargarOrdenes() {
    try {
        const response = await fetch(`${API_URL}/ordenes`);
        const ordenes = await response.json();
        const tbody = document.querySelector('#tabla-ordenes tbody');
        if (tbody) {
            tbody.innerHTML = ordenes.map(orden => `
                <tr>
                    <td>#${orden.id_orden}</td>
                    <td>${orden.cliente}</td>
                    <td>${orden.vendedor || 'Vendedor 1'}</td>
                    <td>$${parseFloat(orden.total).toFixed(2)}</td>
                    <td><span class="badge ${getBadgeClass(orden.estado)}">${orden.estado}</span></td>
                    <td>${formatDate(orden.fecha_orden)}</td>
                    <td><button class="btn btn-sm" onclick="verDetalleOrden(${orden.id_orden})"><i class="fas fa-eye"></i></button></td>
                </tr>
            `).join('');
        }
    } catch (error) {
        console.error('Error cargando órdenes:', error);
    }
}

function filtroOrdenes() {
    const filtro = document.getElementById('filtro-estado');
    if (!filtro) return;
    filtro.addEventListener('change', () => {
        const estado = filtro.value;
        document.querySelectorAll('#tabla-ordenes tbody tr').forEach(fila => {
            const estadoFila = fila.querySelector('.badge')?.textContent;
            fila.style.display = (estado === '' || estadoFila === estado) ? '' : 'none';
        });
    });
}

// ==================== AUDITORÍA ====================
async function cargarAuditoria() {
    try {
        const response = await fetch(`${API_URL}/auditoria`);
        const logs = await response.json();
        const tbody = document.querySelector('#tabla-auditoria tbody');
        if (tbody) {
            tbody.innerHTML = logs.map(log => `
                <tr>
                    <td>${log.id_audit || '-'}</td>
                    <td>${formatDate(log.fecha)}</td>
                    <td><code>${log.tabla_afectada}</code></td>
                    <td><span class="badge ${getBadgeClass(log.accion)}">${log.accion}</span></td>
                    <td>${log.usuario_db}</td>
                    <td><small>${JSON.stringify(log.valor_nuevo || log.valor_antiguo || {}).substring(0, 50)}...</small></td>
                </tr>
            `).join('');
        }
    } catch (error) {
        console.error('Error cargando auditoría:', error);
    }
}

// ==================== CLIENTES ====================
async function cargarClientes() {
    try {
        const response = await fetch(`${API_URL}/clientes`);
        const clientes = await response.json();
        const tbody = document.querySelector('#tabla-clientes tbody');
        if (tbody) {
            tbody.innerHTML = clientes.map(c => `
                <tr>
                    <td>${c.id_cliente}</td>
                    <td>${c.nombre}</td>
                    <td>${c.email}</td>
                    <td>${c.telefono || '-'}</td>
                    <td><span class="badge badge-success">Activo</span></td>
                </tr>
            `).join('');
        }
    } catch (error) {
        console.error('Error cargando clientes:', error);
    }
}

// ==================== PRODUCTOS ====================
async function cargarProductos() {
    try {
        console.log('🔄 Cargando productos...');
        const response = await fetch(`${API_URL}/productos`);
        console.log('📡 Status:', response.status);
        const productos = await response.json();
        console.log('✅ Productos cargados:', productos.length);

        const tbody = document.querySelector('#tabla-productos tbody');
        if (!tbody) {
            console.warn('⚠️ No se encontró tbody de productos');
            return;
        }

        tbody.innerHTML = productos.map(p => `
            <tr>
                <td>${p.id_producto}</td>
                <td>${p.nombre}</td>
                <td>${p.nombre_categoria || 'Sin categoría'}</td>
                <td>$${parseFloat(p.precio).toFixed(2)}</td>
                <td><span style="color: ${p.stock < 10 ? 'var(--accent-color)' : 'var(--success-color)'}; font-weight: bold;">${p.stock}</span></td>
                <td>${formatDate(p.fecha_creacion)}</td>
                <td>
                    <button class="btn btn-sm" onclick="editarProducto(${p.id_producto})"><i class="fas fa-edit"></i></button>
                    <button class="btn btn-sm btn-danger" onclick="eliminarProducto(${p.id_producto})"><i class="fas fa-trash"></i></button>
                </td>
            </tr>
        `).join('');
    } catch (error) {
        console.error('❌ Error cargando productos:', error);
    }
}

// ==================== CATEGORÍAS ====================
async function cargarCategorias() {
    try {
        const response = await fetch(`${API_URL}/categorias`);
        const categorias = await response.json();
        const tbody = document.querySelector('#tabla-categorias tbody');
        if (tbody) {
            tbody.innerHTML = categorias.map(c => `
                <tr>
                    <td>${c.id_categoria}</td>
                    <td>${c.nombre_categoria}</td>
                    <td>${c.descripcion || '-'}</td>
                    <td><button class="btn btn-sm btn-danger" onclick="eliminarCategoria(${c.id_categoria})"><i class="fas fa-trash"></i></button></td>
                </tr>
            `).join('');
        }
    } catch (error) {
        console.error('Error cargando categorías:', error);
    }
}

// ==================== EMPLEADOS ====================
async function cargarEmpleados() {
    try {
        const response = await fetch(`${API_URL}/empleados`);
        const empleados = await response.json();
        const tbody = document.querySelector('#tabla-empleados tbody');
        if (tbody) {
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
        }
    } catch (error) {
        console.error('Error cargando empleados:', error);
    }
}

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
window.abrirModalCliente = () => document.getElementById('modal-cliente').classList.add('active');
window.cerrarModalCliente = () => { document.getElementById('modal-cliente').classList.remove('active'); document.getElementById('form-nuevo-cliente').reset(); };

window.abrirModalProducto = async () => { await cargarCategoriasSelect(); document.getElementById('modal-producto').classList.add('active'); };
window.cerrarModalProducto = () => { document.getElementById('modal-producto').classList.remove('active'); document.getElementById('form-nuevo-producto').reset(); };

window.abrirModalCategoria = () => document.getElementById('modal-categoria').classList.add('active');
window.cerrarModalCategoria = () => { document.getElementById('modal-categoria').classList.remove('active'); document.getElementById('form-nueva-categoria').reset(); };

window.abrirModalEmpleado = () => document.getElementById('modal-empleado').classList.add('active');
window.cerrarModalEmpleado = () => { document.getElementById('modal-empleado').classList.remove('active'); document.getElementById('form-nuevo-empleado').reset(); };

document.addEventListener('click', (e) => {
    document.querySelectorAll('.modal').forEach(modal => { if (e.target === modal) modal.classList.remove('active'); });
});

// ==================== ELIMINAR ====================
window.eliminarProducto = async (id) => {
    if (confirm('¿Eliminar producto?')) {
        try {
            await fetch(`${API_URL}/productos/${id}`, { method: 'DELETE' });
            cargarProductos();
            mostrarNotificacion('✅ Producto eliminado');
        } catch (error) { mostrarNotificacion('❌ Error al eliminar'); }
    }
};

window.eliminarCategoria = async (id) => {
    if (confirm('¿Eliminar categoría?')) {
        try {
            await fetch(`${API_URL}/categorias/${id}`, { method: 'DELETE' });
            cargarCategorias();
            mostrarNotificacion('✅ Categoría eliminada');
        } catch (error) { mostrarNotificacion('❌ Error al eliminar'); }
    }
};

window.editarProducto = (id) => alert(`Editar producto ID: ${id}`);

// ==================== CERRAR SESIÓN ====================
window.logout = () => {
    if (confirm('¿Cerrar sesión?')) {
        localStorage.removeItem('erp_token');
        localStorage.removeItem('erp_user');
        window.location.href = 'registro_usuarios.html';
    }
};

// ==================== UTILIDADES ====================
function mostrarMensaje(element, message, type) {
    if (!element) return;
    element.textContent = message;
    element.className = `message ${type}`;
    element.style.display = 'block';
    setTimeout(() => { element.style.display = 'none'; }, 5000);
}

function mostrarNotificacion(message) {
    const notification = document.createElement('div');
    notification.className = `message ${message.includes('✅') ? 'success' : 'error'}`;
    notification.textContent = message;
    notification.style.cssText = 'position:fixed;top:20px;right:20px;z-index:3000;min-width:300px;';
    document.body.appendChild(notification);
    setTimeout(() => notification.remove(), 3000);
}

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

function formatDate(fecha) {
    if (!fecha) return '-';
    return new Date(fecha).toLocaleString('es-ES', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

window.verDetalleOrden = (idOrden) => alert(`Orden #${idOrden}`);

console.log('%c📊 Dashboard ERP - Sistema Completo', 'color: #3498db; font-size: 18px; font-weight: bold;');
console.log('%c✅ Funciones cargadas', 'color: #27ae60; font-size: 12px;');
console.log('%c🔗 API URL: ' + API_URL, 'color: #e74c3c; font-size: 12px;');
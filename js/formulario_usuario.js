// ==================== FORMULARIO_USUARIO.JS ====================
// Script para la página de registro y login (registro_usuarios.html)

document.addEventListener('DOMContentLoaded', () => {
    console.log('✅ ERP Empresarial - Página de Autenticación Cargada');

    // 1. Toggle entre Login y Registro
    toggleForms();

    // 2. Mostrar/Ocultar Contraseña
    togglePasswordVisibility();

    // 3. Validar Fortaleza de Contraseña
    passwordStrength();

    // 4. Validar Coincidencia de Contraseñas
    passwordMatch();

    // 5. Manejar Envío de Login
    handleLogin();

    // 6. Manejar Envío de Registro
    handleRegistro();

    // 7. Recordar Usuario (LocalStorage)
    rememberUser();

    // 8. Validaciones en Tiempo Real
    realTimeValidation();
});

// ==================== 1. TOGGLE ENTRE FORMS ====================
function toggleForms() {
    const toggleBtns = document.querySelectorAll('.toggle-btn');
    const loginForm = document.getElementById('login');
    const registroForm = document.getElementById('registro');

    toggleBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const target = btn.getAttribute('data-target');

            // Remover clase active de todos los botones
            toggleBtns.forEach(b => b.classList.remove('active'));
            // Agregar clase active al botón clickeado
            btn.classList.add('active');

            // Mostrar/ocultar forms
            if (target === 'login') {
                loginForm.classList.add('active');
                registroForm.classList.remove('active');
            } else {
                registroForm.classList.add('active');
                loginForm.classList.remove('active');
            }

            // Limpiar mensajes
            clearMessages();
        });
    });
}

// Función global para cambiar desde enlaces
window.switchForm = function(target) {
    const btn = document.querySelector(`.toggle-btn[data-target="${target}"]`);
    if (btn) btn.click();
};

// ==================== 2. MOSTRAR/OCULTAR CONTRASEÑA ====================
function togglePasswordVisibility() {
    const toggleBtns = document.querySelectorAll('.toggle-password');

    toggleBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const targetId = btn.getAttribute('data-target');
            const input = document.getElementById(targetId);
            const icon = btn.querySelector('i');

            if (input.type === 'password') {
                input.type = 'text';
                icon.classList.remove('fa-eye');
                icon.classList.add('fa-eye-slash');
            } else {
                input.type = 'password';
                icon.classList.remove('fa-eye-slash');
                icon.classList.add('fa-eye');
            }
        });
    });
}

// ==================== 3. FORTALEZA DE CONTRASEÑA ====================
function passwordStrength() {
    const passwordInput = document.getElementById('registro-password');
    const strengthBar = document.querySelector('.strength-bar');
    const strengthText = document.querySelector('.strength-text');

    if (!passwordInput || !strengthBar) return;

    passwordInput.addEventListener('input', () => {
        const password = passwordInput.value;
        const strength = calculateStrength(password);

        strengthBar.className = 'strength-bar';
        
        if (password.length === 0) {
            strengthText.textContent = 'Fortaleza de contraseña';
        } else if (strength === 'weak') {
            strengthBar.classList.add('weak');
            strengthText.textContent = 'Débil';
            strengthText.style.color = 'var(--accent-color)';
        } else if (strength === 'medium') {
            strengthBar.classList.add('medium');
            strengthText.textContent = 'Media';
            strengthText.style.color = 'var(--warning-color)';
        } else if (strength === 'strong') {
            strengthBar.classList.add('strong');
            strengthText.textContent = 'Fuerte';
            strengthText.style.color = 'var(--success-color)';
        }
    });
}

function calculateStrength(password) {
    let strength = 0;

    if (password.length >= 8) strength++;
    if (password.length >= 12) strength++;
    if (/[a-z]/.test(password) && /[A-Z]/.test(password)) strength++;
    if (/\d/.test(password)) strength++;
    if (/[^a-zA-Z0-9]/.test(password)) strength++;

    if (strength <= 2) return 'weak';
    if (strength <= 4) return 'medium';
    return 'strong';
}

// ==================== 4. VALIDAR COINCIDENCIA DE CONTRASEÑAS ====================
function passwordMatch() {
    const passwordInput = document.getElementById('registro-password');
    const confirmInput = document.getElementById('registro-confirm-password');
    const matchMessage = document.getElementById('password-match');

    if (!passwordInput || !confirmInput || !matchMessage) return;

    const checkMatch = () => {
        const password = passwordInput.value;
        const confirm = confirmInput.value;

        if (confirm.length === 0) {
            matchMessage.textContent = '';
            matchMessage.className = 'password-match';
        } else if (password === confirm) {
            matchMessage.textContent = '✓ Las contraseñas coinciden';
            matchMessage.className = 'password-match match';
        } else {
            matchMessage.textContent = '✗ Las contraseñas no coinciden';
            matchMessage.className = 'password-match no-match';
        }
    };

    passwordInput.addEventListener('input', checkMatch);
    confirmInput.addEventListener('input', checkMatch);
}

// ==================== 5. MANEJAR LOGIN ====================
function handleLogin() {
    const loginForm = document.getElementById('loginForm');
    const messageDiv = document.getElementById('login-message');
    const submitBtn = loginForm.querySelector('button[type="submit"]');

    if (!loginForm) return;

    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        // Mostrar estado de carga
        setLoading(submitBtn, true);
        clearMessage(messageDiv);

        const formData = new FormData(loginForm);
        const data = {
            email: formData.get('email'),
            password: formData.get('password'),
            remember: formData.get('remember') === 'on'
        };

        try {
            // Conexión con el backend
            const response = await fetch('http://localhost:3000/api/login', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(data)
            });

            const result = await response.json();

            if (response.ok) {
                // Guardar token si existe
                if (result.token) {
                    localStorage.setItem('erp_token', result.token);
                }
                if (data.remember) {
                    localStorage.setItem('erp_email', data.email);
                }

                showMessage(messageDiv, '✅ Inicio de sesión exitoso. Redirigiendo...', 'success');
                
                // Redirigir al dashboard después de 1.5 segundos
                setTimeout(() => {
                    window.location.href = 'formulario.html';
                }, 1500);
            } else {
                showMessage(messageDiv, `❌ Error: ${result.error}`, 'error');
            }
        } catch (error) {
            // Modo demostración (si el backend no está disponible)
            console.log('Modo demostración - Backend no disponible');
            
            // Simular login exitoso para demostración
            setTimeout(() => {
                showMessage(messageDiv, '✅ Inicio de sesión exitoso (Modo Demo). Redirigiendo...', 'success');
                localStorage.setItem('erp_user', JSON.stringify({
                    email: data.email,
                    nombre: 'Usuario Demo',
                    rol: 'Vendedor'
                }));
                setTimeout(() => {
                    window.location.href = 'formulario.html';
                }, 1500);
            }, 1000);
        } finally {
            setLoading(submitBtn, false);
        }
    });
}

// ==================== 6. MANEJAR REGISTRO ====================
function handleRegistro() {
    const registroForm = document.getElementById('registroForm');
    const messageDiv = document.getElementById('registro-message');
    const submitBtn = registroForm.querySelector('button[type="submit"]');

    if (!registroForm) return;

    registroForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        // Validar contraseñas
        const password = document.getElementById('registro-password').value;
        const confirmPassword = document.getElementById('registro-confirm-password').value;

        if (password !== confirmPassword) {
            showMessage(messageDiv, '❌ Las contraseñas no coinciden', 'error');
            return;
        }

        // Mostrar estado de carga
        setLoading(submitBtn, true);
        clearMessage(messageDiv);

        const formData = new FormData(registroForm);
        const data = {
            nombre: formData.get('nombre'),
            apellido: formData.get('apellido'),
            email: formData.get('email'),
            telefono: formData.get('telefono'),
            rol: parseInt(formData.get('rol')),
            password: password
        };

        try {
            // Conexión con el backend
            const response = await fetch('http://localhost:3000/api/registro', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(data)
            });

            const result = await response.json();

            if (response.ok) {
                showMessage(messageDiv, '✅ Cuenta creada exitosamente. Redirigiendo al login...', 'success');
                
                setTimeout(() => {
                    switchForm('login');
                    // Pre-llenar email
                    document.getElementById('login-email').value = data.email;
                }, 2000);
            } else {
                showMessage(messageDiv, `❌ Error: ${result.error}`, 'error');
            }
        } catch (error) {
            // Modo demostración
            console.log('Modo demostración - Backend no disponible');
            
            setTimeout(() => {
                showMessage(messageDiv, '✅ Cuenta creada exitosamente (Modo Demo). Redirigiendo...', 'success');
                setTimeout(() => {
                    switchForm('login');
                    document.getElementById('login-email').value = data.email;
                }, 2000);
            }, 1000);
        } finally {
            setLoading(submitBtn, false);
        }
    });
}

// ==================== 7. RECORDAR USUARIO ====================
function rememberUser() {
    const savedEmail = localStorage.getItem('erp_email');
    const loginEmail = document.getElementById('login-email');
    const rememberCheckbox = document.querySelector('input[name="remember"]');

    if (savedEmail && loginEmail) {
        loginEmail.value = savedEmail;
        if (rememberCheckbox) rememberCheckbox.checked = true;
    }
}

// ==================== 8. VALIDACIONES EN TIEMPO REAL ====================
function realTimeValidation() {
    const inputs = document.querySelectorAll('.form-group input[required]');

    inputs.forEach(input => {
        input.addEventListener('blur', () => {
            if (input.value.trim() === '') {
                input.style.borderColor = 'var(--accent-color)';
            } else {
                input.style.borderColor = 'var(--success-color)';
            }
        });

        input.addEventListener('input', () => {
            input.style.borderColor = 'var(--light-bg)';
        });
    });
}

// ==================== UTILIDADES ====================

// Mostrar mensaje
function showMessage(element, message, type) {
    element.textContent = message;
    element.className = `message ${type}`;
    element.style.display = 'block';
}

// Limpiar mensaje
function clearMessage(element) {
    element.textContent = '';
    element.className = 'message';
    element.style.display = 'none';
}

// Limpiar todos los mensajes
function clearMessages() {
    document.querySelectorAll('.message').forEach(el => clearMessage(el));
}

// Estado de carga en botón
function setLoading(button, isLoading) {
    if (isLoading) {
        button.classList.add('loading');
        button.disabled = true;
    } else {
        button.classList.remove('loading');
        button.disabled = false;
    }
}

// ==================== VALIDAR EMAIL ====================
function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

// ==================== CERRAR SESIÓN (Función Global) ====================
window.logout = function() {
    localStorage.removeItem('erp_token');
    localStorage.removeItem('erp_user');
    window.location.href = 'registro_usuarios.html';
};

// ==================== VERIFICAR SESIÓN ====================
window.checkSession = function() {
    const token = localStorage.getItem('erp_token');
    const user = localStorage.getItem('erp_user');
    
    if (!token && !user) {
        // No hay sesión, redirigir al login
        // window.location.href = 'registro_usuarios.html';
    }
    
    return user ? JSON.parse(user) : null;
};

// ==================== CONSOLE LOGS ====================
console.log('%c🔐 Sistema de Autenticación ERP', 'color: #3498db; font-size: 16px; font-weight: bold;');
console.log('%c✅ Funciones cargadas: login, registro, validaciones', 'color: #27ae60; font-size: 12px;');
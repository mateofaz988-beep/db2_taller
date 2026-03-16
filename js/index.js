// ==================== INDEX.JS ====================
// Script para la página de bienvenida (index.html)

document.addEventListener('DOMContentLoaded', () => {
    console.log('✅ ERP Empresarial - Página de Inicio Cargada');

    // 1. Scroll Suave para los enlaces de navegación
    smoothScroll();

    // 2. Animación de aparición al hacer scroll
    scrollAnimations();

    // 3. Efecto parallax en el hero
    parallaxEffect();

    // 4. Contador animado para las estadísticas
    animateStats();

    // 5. Menú responsive para móviles
    mobileMenu();
});

// ==================== 1. SCROLL SUAVE ====================
function smoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
}

// ==================== 2. ANIMACIONES AL SCROLL ====================
function scrollAnimations() {
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    // Elementos a animar
    const elementsToAnimate = document.querySelectorAll('.feature-card, .stat-item, .contact');
    elementsToAnimate.forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(30px)';
        el.style.transition = 'all 0.6s ease-out';
        observer.observe(el);
    });
}

// Clase para cuando el elemento es visible
const style = document.createElement('style');
style.textContent = `
    .visible {
        opacity: 1 !important;
        transform: translateY(0) !important;
    }
`;
document.head.appendChild(style);

// ==================== 3. EFECTO PARALLAX ====================
function parallaxEffect() {
    const hero = document.querySelector('.hero');
    if (hero) {
        window.addEventListener('scroll', () => {
            const scrolled = window.pageYOffset;
            const heroImage = document.querySelector('.hero-image i');
            if (heroImage && scrolled < window.innerHeight) {
                heroImage.style.transform = `translateY(${scrolled * 0.3}px)`;
            }
        });
    }
}

// ==================== 4. CONTADOR ANIMADO ====================
function animateStats() {
    const statsSection = document.querySelector('.stats');
    if (!statsSection) return;

    let animated = false;

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting && !animated) {
                animated = true;
                animateCounter('.stat-item h3');
            }
        });
    }, { threshold: 0.5 });

    observer.observe(statsSection);
}

function animateCounter(selector) {
    const counters = document.querySelectorAll(selector);
    counters.forEach(counter => {
        const text = counter.innerText;
        // Si es "100%", animar números
        if (text.includes('%')) {
            let count = 0;
            const target = 100;
            const speed = 20;
            
            const updateCount = () => {
                if (count < target) {
                    count++;
                    counter.innerText = count + '%';
                    setTimeout(updateCount, speed);
                } else {
                    counter.innerText = text;
                }
            };
            updateCount();
        }
        // Los demás se mantienen igual (Seguro, Rápido, etc.)
    });
}

// ==================== 5. MENÚ RESPONSIVE ====================
function mobileMenu() {
    const header = document.querySelector('.header');
    const nav = document.querySelector('.nav');

    // Crear botón de menú para móviles
    if (window.innerWidth <= 768) {
        const menuBtn = document.createElement('button');
        menuBtn.innerHTML = '<i class="fas fa-bars"></i>';
        menuBtn.className = 'menu-toggle';
        menuBtn.style.cssText = `
            display: none;
            background: none;
            border: none;
            color: white;
            font-size: 1.5rem;
            cursor: pointer;
            position: absolute;
            right: 20px;
            top: 20px;
        `;

        header.appendChild(menuBtn);

        // Mostrar botón en móvil
        const mediaQuery = window.matchMedia('(max-width: 768px)');
        const handleMediaChange = (e) => {
            if (e.matches) {
                menuBtn.style.display = 'block';
                nav.style.display = 'none';
                nav.style.flexDirection = 'column';
                nav.style.position = 'absolute';
                nav.style.top = '100%';
                nav.style.left = '0';
                nav.style.right = '0';
                nav.style.background = 'var(--primary-color)';
                nav.style.padding = '1rem';
                nav.style.boxShadow = 'var(--shadow)';
            } else {
                menuBtn.style.display = 'none';
                nav.style.display = 'flex';
                nav.style.flexDirection = 'row';
                nav.style.position = 'static';
            }
        };

        mediaQuery.addListener(handleMediaChange);
        handleMediaChange(mediaQuery);

        // Toggle menú
        menuBtn.addEventListener('click', () => {
            nav.style.display = nav.style.display === 'flex' ? 'none' : 'flex';
        });
    }
}

// ==================== 6. EFECTO HOVER EN CARDS ====================
document.addEventListener('mousemove', (e) => {
    const cards = document.querySelectorAll('.feature-card');
    cards.forEach(card => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        card.style.setProperty('--mouse-x', `${x}px`);
        card.style.setProperty('--mouse-y', `${y}px`);
    });
});

// ==================== 7. MENSAJE DE BIENVENIDA EN CONSOLA ====================
console.log('%c🚀 ERP Empresarial - Sistema de Gestión', 'color: #3498db; font-size: 20px; font-weight: bold;');
console.log('%c✅ Backend conectado a PostgreSQL', 'color: #27ae60; font-size: 14px;');
console.log('%c📁 Proyecto TALLER1_BD2', 'color: #e74c3c; font-size: 14px;');

// ==================== 8. PRECARGA DE PÁGINA ====================
window.addEventListener('load', () => {
    document.body.classList.add('loaded');
    console.log('📄 Página completamente cargada');
});

// ==================== 9. DETECTAR CAMBIOS DE TAMAÑO DE VENTANA ====================
let resizeTimer;
window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
        console.log('📐 Ventana redimensionada');
        // Re-inicializar menú responsive si es necesario
        mobileMenu();
    }, 250);
});

// ==================== 10. GUARDAR VISITA EN LOCALSTORAGE ====================
const visits = localStorage.getItem('erp_visits') || 0;
localStorage.setItem('erp_visits', parseInt(visits) + 1);
console.log(`👁️ Visitas a la página: ${parseInt(visits) + 1}`);
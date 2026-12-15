/**
 * Portfolio Denis Borri Script
 * Handles background canvas particles (with reduced-motion & pause controls),
 * scrollspy, progressive reveal, accessible mobile menu, i18n, and Netlify Forms.
 */

const canvas = document.getElementById('antigravity-bg');
const ctx = canvas ? canvas.getContext('2d') : null;
const motionToggleBtn = document.getElementById('motion-toggle');
const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

let particlesArray = [];
let animationFrameId = null;
let lastCanvasWidth = 0;
let lastCanvasHeight = 0;
let isMotionPaused = reducedMotionQuery.matches;

try {
    const savedMotion = localStorage.getItem('portfolio_motion_paused');
    if (savedMotion === 'true' && !reducedMotionQuery.matches) {
        isMotionPaused = true;
    }
} catch (_) {
    // Ignore storage access errors
}

const mouse = {
    x: undefined,
    y: undefined,
    radius: 150
};

window.addEventListener('mousemove', (event) => {
    mouse.x = event.x;
    mouse.y = event.y;
}, { passive: true });

window.addEventListener('mouseout', () => {
    mouse.x = undefined;
    mouse.y = undefined;
});

window.addEventListener('blur', () => {
    mouse.x = undefined;
    mouse.y = undefined;
});

function randomRange(min, max) {
    return Math.random() * (max - min) + min;
}

class Particle {
    constructor() {
        this.x = Math.random() * canvas.width;
        this.y = Math.random() * canvas.height;
        this.size = Math.random() * 2.5 + 1;
        this.density = (Math.random() * 26) + 2;
        this.vx = randomRange(-0.4, 0.4);
        this.vy = randomRange(-0.4, 0.4);
        this.color = Math.random() < 0.2
            ? 'rgba(52, 211, 153, 0.28)'
            : 'rgba(255, 255, 255, 0.18)';
    }

    draw() {
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.closePath();
        ctx.fill();
    }

    update() {
        this.x += this.vx;
        this.y += this.vy;

        if (this.x < 0) this.x = canvas.width;
        if (this.x > canvas.width) this.x = 0;
        if (this.y < 0) this.y = canvas.height;
        if (this.y > canvas.height) this.y = 0;

        if (mouse.x !== undefined && mouse.y !== undefined) {
            const dx = mouse.x - this.x;
            const dy = mouse.y - this.y;
            const distance = Math.sqrt(dx * dx + dy * dy);

            if (distance > 0 && distance < mouse.radius) {
                const forceDirectionX = dx / distance;
                const forceDirectionY = dy / distance;
                const force = (mouse.radius - distance) / mouse.radius;
                this.x -= forceDirectionX * force * this.density;
                this.y -= forceDirectionY * force * this.density;
            }
        }

        this.draw();
    }
}

function initParticles() {
    if (!canvas) return;
    particlesArray = [];
    const numberOfParticles = Math.min(110, Math.floor((canvas.height * canvas.width) / 11000));
    for (let i = 0; i < numberOfParticles; i++) {
        particlesArray.push(new Particle());
    }
}

function drawStaticParticles() {
    if (!ctx || !canvas) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (let i = 0; i < particlesArray.length; i++) {
        particlesArray[i].draw();
    }
}

function animate() {
    if (!ctx || !canvas || isMotionPaused || document.hidden) {
        animationFrameId = null;
        return;
    }

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (let i = 0; i < particlesArray.length; i++) {
        particlesArray[i].update();
    }
    animationFrameId = window.requestAnimationFrame(animate);
}

function startAnimationLoop() {
    if (!isMotionPaused && !document.hidden && animationFrameId === null) {
        animate();
    }
}

function stopAnimationLoop() {
    if (animationFrameId !== null) {
        window.cancelAnimationFrame(animationFrameId);
        animationFrameId = null;
    }
}

function resizeCanvas(forceInit = false) {
    if (!canvas) return;
    const width = window.innerWidth;
    const height = window.innerHeight;
    const widthChanged = width !== lastCanvasWidth;
    const significantHeightChange = Math.abs(height - lastCanvasHeight) > 120;

    canvas.width = width;
    canvas.height = height;

    if (forceInit || widthChanged || significantHeightChange) {
        lastCanvasWidth = width;
        lastCanvasHeight = height;
        initParticles();
    }

    if (isMotionPaused) {
        drawStaticParticles();
    }
}

let resizeTimer = null;
window.addEventListener('resize', () => {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => resizeCanvas(false), 200);
});

document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
        stopAnimationLoop();
    } else {
        startAnimationLoop();
    }
});

// --- Language Switcher Logic ---
const translations = {
    es: {
        page_title: "Denis Borri | Analista Funcional & Desarrollador Web y Móvil",
        meta_desc: "Portfolio de Denis Borri, Técnico Superior en Análisis Funcional de Sistemas Informáticos y Desarrollador Web & Móvil especializado en soluciones a medida para el sector agropecuario y contable.",
        skip_to_content: "Saltar al contenido principal",
        nav_aria_label: "Navegación principal",
        lang_btn_aria: "Cambiar idioma a inglés",
        menu_open_aria: "Abrir menú de navegación",
        menu_close_aria: "Cerrar menú de navegación",
        scroll_to_about_aria: "Ir a la sección Sobre Mí",
        nav_about: "Sobre Mí",
        nav_education: "Formación",
        nav_skills: "Habilidades",
        nav_projects: "Proyectos",
        nav_contact: "Contacto",
        hero_subtitle: "Denis Borri",
        hero_title: "ANALISTA FUNCIONAL <br><span class='highlight'>EN SISTEMAS INFORMÁTICOS</span>",
        hero_desc: "Desarrollador Web & Móvil · Estudiante avanzado de Licenciatura en Sistemas de Información",
        hero_cta_projects: "Ver Proyectos",
        hero_cta_cv: "Descargar CV",
        hero_explore: "Explorar",
        about_title: "01. Sobre Mí",
        about_text1: "Soy Técnico Superior en Análisis Funcional de Sistemas Informáticos graduado y estudiante avanzado de la Licenciatura en Sistemas de Información en la Universidad Blas Pascal (más del 50% de la carrera aprobada).",
        about_text2: "Me especializo en el desarrollo de software, aplicaciones web y móviles a medida para los sectores agropecuario y contable. Soy proactivo, resolutivo y comprometido con la mejora continua, buscando siempre soluciones prácticas que optimicen procesos reales.",
        education_title: "02. Formación",
        edu_academic_title: "Formación Académica",
        edu_degree1_title: "Licenciatura en Sistemas de Información",
        edu_degree1_status: "En curso (+50% aprobada)",
        edu_degree1_inst: "Universidad Blas Pascal · Ingreso por equivalencias",
        edu_degree2_title: "Técnico Superior en Análisis Funcional de Sistemas Informáticos",
        edu_degree2_status: "Graduado · Título obtenido",
        edu_degree2_inst: "Instituto Superior del Profesorado N° 62 \"Ángela Cullen\"",
        edu_certs_title: "Formación Complementaria",
        edu_cert1_title: "Inteligencia Artificial en la Educación",
        edu_cert1_inst: "Curso de Formación · Uso responsable de la IA",
        edu_cert2_title: "Introducción a la Seguridad Informática",
        edu_cert2_inst: "EducaciónIT · Ciberseguridad básica",
        edu_cert3_title: "Programa Provincial \"Yo Puedo Programar\"",
        edu_cert3_inst: "Desarrollo Web (HTML, CSS y JavaScript)",
        skills_title: "03. Habilidades",
        skills_frontend: "Frontend",
        skills_backend: "Backend & BD",
        skills_tools: "Herramientas & Cloud",
        projects_title: "04. Proyectos Seleccionados",
        project_agro_app_badge: "PWA Web & Móvil · 2 Empresas",
        project_agro_app_desc: "Plataforma PWA offline-first (App de Cabina móvil + Panel Administrador web) implementada para dos empresas contratistas agropecuarias. Centraliza el control de cosecha en tiempo real con Cloud Firestore, gestión de lotes y campañas, auditoría de descargas y dashboard analítico comparativo de rindes.",
        project_agro_feat1: "Monitor en vivo por tolvas, camiones y bolsones, con corrección/anulación de descargas y exportación a CSV (resumen y detalle).",
        project_agro_feat2: "Dashboard analítico con gráficos interactivos (Recharts): evolución histórica por lote, comparativa entre campañas y participación por cultivo (kg/ha y qq/ha).",
        project_agro_feat3: "App móvil de cabina offline-first con PIN de 4 dígitos, patentes, bolsones abiertos/cerrados, reapertura de viajes y sincronización automática.",
        project_agro_feat4: "Gestión completa de lotes físicos, hectáreas, cultivos (maíz, soja, trigo, avena) y activación o cierre de campañas.",
        project_agro_view_gallery: "Ver capturas en grande",
        carousel_device_desktop: "Escritorio",
        carousel_device_mobile: "Móvil",
        agro_slide_1: "Panel Administrador — Monitor en vivo de tolvas, total cosechado, rindes y exportación CSV",
        agro_slide_2: "Históricos y Rindes — Evolución histórica por lote filtrable por campañas",
        agro_slide_3: "Analítica por Cultivo — Tabla comparativa vs promedio, rinde promedio y distribución en toneladas",
        agro_slide_4: "Auditoría de Descargas — Registro sincronizado en Firestore con filtros, corrección y anulación",
        agro_slide_5: "Lotes y Campañas — Gestión de campos, hectáreas, cultivos y activación/cierre de campañas",
        agro_slide_6: "App Móvil — Selección de perfil (tolvas/admin) con caché offline en Cloud Firestore",
        agro_slide_7: "App de Cabina (Camión) — Registro de patentes, viajes y teclado táctil de kilogramos",
        agro_slide_8: "App de Cabina (Bolsón) — Apertura y cierre de bolsones con control rápido en lote",
        agro_slide_9: "Historial de Tolva — Descargas sincronizadas del día y reapertura de camiones cerrados",
        agro_slide_10: "Dashboard Comparativo Completo — Vista integral entre lotes, campañas y cultivos (exportable a CSV)",
        agro_alt_1: "AgroRinde — Monitor en vivo del Panel Administrador con tolvas, total cosechado, rindes y exportación CSV",
        agro_alt_2: "AgroRinde — Dashboard de evolución histórica por lote con filtros por año y promedio ponderado",
        agro_alt_3: "AgroRinde — Tabla comparativa de rindes por cultivo y gráficos de participación en toneladas",
        agro_alt_4: "AgroRinde — Auditoría de descargas sincronizadas en Firestore con opciones para corregir o anular",
        agro_alt_5: "AgroRinde — Gestión de lotes físicos, hectáreas y campañas de cosecha activas y cerradas",
        agro_alt_6: "AgroRinde — Selección de perfil móvil para tractoristas y administrador con caché offline en Firestore",
        agro_alt_7: "AgroRinde — App de cabina móvil para descarga a camión, patentes registradas y teclado táctil",
        agro_alt_8: "AgroRinde — App de cabina móvil para apertura, carga y cierre de bolsones en lote",
        agro_alt_9: "AgroRinde — Historial de descargas de tolva con reapertura de viajes de camión cerrados",
        agro_alt_10: "AgroRinde — Vista completa del dashboard comparativo entre lotes, campañas y cultivos exportable a CSV",
        carousel_region_aria: "Capturas de la aplicación AgroRinde",
        carousel_track_aria: "Galería de pantallas",
        carousel_prev_aria: "Captura anterior",
        carousel_next_aria: "Captura siguiente",
        carousel_markers_aria: "Elegir captura",
        carousel_of: "de",
        carousel_slide_status: "Captura",
        carousel_goto_slide: "Ir a captura",
        carousel_zoom_aria: "Ampliar captura",
        lightbox_close_aria: "Cerrar vista ampliada",
        project_agro_web_title: "AgroServicios — Contratista Rural",
        project_agro_web_desc: "Landing page corporativa responsiva para contratista agropecuario con catálogo de servicios (cosecha de precisión, siembra inteligente y corte capilar), galería interactiva, modo claro/oscuro y contacto directo.",
        project1_desc: "Tienda online (e-commerce) para la venta de productos de limpieza y estética vehicular. Incluye catálogo organizado por categorías, carrito de compras interactivo, registro e inicio de sesión de usuarios, historial de pedidos y panel de administración.",
        contact_title: "05. Contacto",
        contact_text: "¿Tienes un proyecto web o móvil en mente? Elige si prefieres escribirme por correo electrónico o por WhatsApp.",
        contact_email_label: "Correo directo",
        contact_phone_label: "WhatsApp / Teléfono",
        contact_location_label: "Ubicación",
        contact_location: "Arequito, Santa Fe, Argentina",
        contact_map_title: "Mapa de ubicación: Arequito, Santa Fe, Argentina",
        form_channel_legend: "¿Por dónde quieres enviarme el mensaje?",
        form_channel_email: "Correo (Gmail)",
        form_channel_whatsapp: "WhatsApp",
        form_name_label: "Nombre",
        form_email_label: "Correo electrónico",
        form_email_label_optional: "Correo electrónico (opcional)",
        form_message_label: "Mensaje",
        form_name_placeholder: "Tu nombre",
        form_email_placeholder: "tu@email.com",
        form_message_placeholder: "Cuéntame sobre tu proyecto...",
        form_submit_email: "Enviar por Correo",
        form_submit_whatsapp: "Enviar por WhatsApp",
        form_sending: "Enviando...",
        form_success: "¡Mensaje enviado con éxito! Te responderé a la brevedad.",
        form_whatsapp_opening: "Abriendo WhatsApp con tu mensaje listo para enviar.",
        form_whatsapp_fallback_link: "Abrir WhatsApp manualmente",
        form_email_fallback_link: "Enviar desde tu correo",
        form_error: "No se pudo enviar el formulario.",
        form_err_name: "Por favor, ingresa tu nombre.",
        form_err_email: "Por favor, ingresa un correo electrónico válido.",
        form_err_message: "Por favor, escribe un mensaje.",
        whatsapp_greeting_prefix: "Hola Denis, soy",
        whatsapp_email_prefix: "Mi correo:",
        email_subject: "Contacto desde Portfolio",
        agrorinde_logo_alt: "Logo de AgroRinde",
        abshine_logo_alt: "Logo de ABShine",
        footer_rights: "© 2026 Denis Borri. Todos los derechos reservados.",
        motion_pause: "Pausar fondo",
        motion_resume: "Reanudar fondo"
    },
    en: {
        page_title: "Denis Borri | Systems Analyst & Web and Mobile Developer",
        meta_desc: "Portfolio of Denis Borri, Higher Technician in Functional Analysis of Information Systems and Web & Mobile Developer specialized in custom software for agriculture and accounting.",
        skip_to_content: "Skip to main content",
        nav_aria_label: "Primary navigation",
        lang_btn_aria: "Switch language to Spanish",
        menu_open_aria: "Open navigation menu",
        menu_close_aria: "Close navigation menu",
        scroll_to_about_aria: "Go to About Me section",
        nav_about: "About Me",
        nav_education: "Education",
        nav_skills: "Skills",
        nav_projects: "Projects",
        nav_contact: "Contact",
        hero_subtitle: "Denis Borri",
        hero_title: "HIGHER TECHNICIAN IN <br><span class='highlight'>INFORMATION SYSTEMS</span>",
        hero_desc: "Web & Mobile Developer · Senior Student in B.S. in Information Systems",
        hero_cta_projects: "View Projects",
        hero_cta_cv: "Download CV",
        hero_explore: "Explore",
        about_title: "01. About Me",
        about_text1: "I am a graduated Higher Technician in Functional Analysis of Information Systems and a senior student in the Bachelor of Science in Information Systems at Universidad Blas Pascal (over 50% completed).",
        about_text2: "I focus on custom software, web, and mobile application development for the agricultural and accounting sectors. I am proactive, solution-oriented, and committed to continuous improvement.",
        education_title: "02. Education",
        edu_academic_title: "Academic Background",
        edu_degree1_title: "Bachelor of Science in Information Systems",
        edu_degree1_status: "In Progress (+50% Completed)",
        edu_degree1_inst: "Universidad Blas Pascal · Credit Transfer Program",
        edu_degree2_title: "Higher Technician in Functional Analysis of Information Systems",
        edu_degree2_status: "Graduated · Degree Earned",
        edu_degree2_inst: "Instituto Superior del Profesorado N° 62 \"Ángela Cullen\"",
        edu_certs_title: "Additional Training",
        edu_cert1_title: "Artificial Intelligence in Education",
        edu_cert1_inst: "Training Course · Responsible Use of AI",
        edu_cert2_title: "Introduction to Information Security",
        edu_cert2_inst: "EducaciónIT · Cybersecurity Fundamentals",
        edu_cert3_title: "Provincial Program \"Yo Puedo Programar\"",
        edu_cert3_inst: "Web Development (HTML, CSS & JavaScript)",
        skills_title: "03. Skills",
        skills_frontend: "Frontend",
        skills_backend: "Backend & DB",
        skills_tools: "Tools & Cloud",
        projects_title: "04. Selected Projects",
        project_agro_app_badge: "Web & Mobile PWA · 2 Client Companies",
        project_agro_app_desc: "Offline-first PWA platform (Mobile Cabin App + Web Admin Dashboard) built for two agricultural harvesting contractors. Centralizes real-time harvest tracking with Cloud Firestore, field lot & campaign management, unload auditing, and comparative yield analytics.",
        project_agro_feat1: "Live monitoring across grain carts, trucks, and grain bags, with unload editing/voiding and summary or detailed CSV export.",
        project_agro_feat2: "Interactive Recharts analytics dashboard: historical lot yield trends, multi-campaign comparisons, and crop breakdown (kg/ha & qq/ha).",
        project_agro_feat3: "Offline-first mobile cabin app featuring 4-digit PIN login, truck plates, open/closed grain bags, trip reopening, and auto-sync.",
        project_agro_feat4: "Full management of physical field lots, acreage, crops (corn, soy, wheat, oats), and active/closed harvest campaigns.",
        project_agro_view_gallery: "View full screenshots",
        carousel_device_desktop: "Desktop",
        carousel_device_mobile: "Mobile",
        agro_slide_1: "Admin Dashboard — Live grain cart monitor, harvested totals, yields, and CSV export",
        agro_slide_2: "History & Yields — Historical lot yield trends filterable by harvest year",
        agro_slide_3: "Crop Analytics — Comparative yield table vs average, crop averages, and tonnage share",
        agro_slide_4: "Unload Audit Log — Firestore-synced unloads with filters, editing, and voiding",
        agro_slide_5: "Lots & Campaigns — Field setup, acreage, crops, and campaign lifecycle management",
        agro_slide_6: "Mobile App — Operator cart & admin profile login with offline Firestore cache",
        agro_slide_7: "Cabin App (Truck) — Truck plate tracking, active trips, and touch kilogram keypad",
        agro_slide_8: "Cabin App (Grain Bag) — Opening, loading, and closing grain bags in the field",
        agro_slide_9: "Cart History — Daily synced unloads and reopening closed truck trips",
        agro_slide_10: "Full Comparative Dashboard — Unified multi-lot, multi-campaign, and crop analytics (CSV exportable)",
        agro_alt_1: "AgroRinde — Admin live monitor showing grain carts, harvested total, yield metrics, and CSV export",
        agro_alt_2: "AgroRinde — Historical lot yield evolution chart with year filters and weighted average",
        agro_alt_3: "AgroRinde — Crop yield comparison table and tonnage share charts",
        agro_alt_4: "AgroRinde — Firestore-synced unload audit table with edit and void actions",
        agro_alt_5: "AgroRinde — Physical field lots, acreage, and harvest campaign management",
        agro_alt_6: "AgroRinde — Mobile profile login for operators and admin with offline Firestore cache",
        agro_alt_7: "AgroRinde — Mobile cabin app for truck unloads, registered plates, and touch keypad",
        agro_alt_8: "AgroRinde — Mobile cabin app for opening, loading, and closing grain bags",
        agro_alt_9: "AgroRinde — Grain cart unload history and closed truck trip reopening",
        agro_alt_10: "AgroRinde — Full comparative analytics dashboard across lots, campaigns, and crops",
        carousel_region_aria: "AgroRinde application screenshots",
        carousel_track_aria: "Screen gallery",
        carousel_prev_aria: "Previous screenshot",
        carousel_next_aria: "Next screenshot",
        carousel_markers_aria: "Choose a screenshot",
        carousel_of: "of",
        carousel_slide_status: "Screenshot",
        carousel_goto_slide: "Go to screenshot",
        carousel_zoom_aria: "Enlarge screenshot",
        lightbox_close_aria: "Close enlarged view",
        project_agro_web_title: "AgroServicios — Agricultural Contractor",
        project_agro_web_desc: "Responsive corporate landing page for an agricultural contractor featuring a service catalog (precision harvesting, smart planting, and mechanical weed control), interactive gallery, light/dark mode, and direct contact.",
        project1_desc: "E-commerce web application for automotive cleaning and detailing products. Features a categorized product catalog, interactive shopping cart, user registration and login, order history, and an admin management panel.",
        contact_title: "05. Contact",
        contact_text: "Have a web or mobile project in mind? Choose whether you prefer to reach out via email or WhatsApp.",
        contact_email_label: "Direct email",
        contact_phone_label: "WhatsApp / Phone",
        contact_location_label: "Location",
        contact_location: "Arequito, Santa Fe, Argentina",
        contact_map_title: "Location map: Arequito, Santa Fe, Argentina",
        form_channel_legend: "How would you like to send your message?",
        form_channel_email: "Email (Gmail)",
        form_channel_whatsapp: "WhatsApp",
        form_name_label: "Name",
        form_email_label: "Email",
        form_email_label_optional: "Email (optional)",
        form_message_label: "Message",
        form_name_placeholder: "Your name",
        form_email_placeholder: "you@email.com",
        form_message_placeholder: "Tell me about your project...",
        form_submit_email: "Send via Email",
        form_submit_whatsapp: "Send via WhatsApp",
        form_sending: "Sending...",
        form_success: "Message sent successfully! I will get back to you soon.",
        form_whatsapp_opening: "Opening WhatsApp with your message ready to send.",
        form_whatsapp_fallback_link: "Open WhatsApp manually",
        form_email_fallback_link: "Send using your email client",
        form_error: "Could not send the form.",
        form_err_name: "Please enter your name.",
        form_err_email: "Please enter a valid email address.",
        form_err_message: "Please enter a message.",
        whatsapp_greeting_prefix: "Hi Denis, I'm",
        whatsapp_email_prefix: "My email:",
        email_subject: "Portfolio Contact",
        agrorinde_logo_alt: "AgroRinde Logo",
        abshine_logo_alt: "ABShine Logo",
        footer_rights: "© 2026 Denis Borri. All rights reserved.",
        motion_pause: "Pause background",
        motion_resume: "Resume background"
    }
};

let currentLang = 'es';
try {
    const savedLang = localStorage.getItem('portfolio_lang');
    if (savedLang === 'es' || savedLang === 'en') {
        currentLang = savedLang;
    }
} catch (_) {
    // Ignore storage access errors
}

const langToggleBtn = document.getElementById('lang-toggle');
const primaryNav = document.getElementById('primary-nav');
const scrollIndicator = document.querySelector('.scroll-indicator');
const menuToggleBtn = document.getElementById('menu-toggle');
const navMenu = document.getElementById('nav-menu');
const navAnchors = document.querySelectorAll('.nav-links a');

function syncMotionButtonLabel() {
    if (!motionToggleBtn) return;
    const key = isMotionPaused ? 'motion_resume' : 'motion_pause';
    motionToggleBtn.textContent = translations[currentLang][key];
}

function syncMenuAria(isOpen) {
    if (!menuToggleBtn) return;
    menuToggleBtn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    const labelKey = isOpen ? 'menu_close_aria' : 'menu_open_aria';
    menuToggleBtn.setAttribute('aria-label', translations[currentLang][labelKey]);
}

let syncVisibleFormErrors = null;
let syncChannelUI = null;
let syncCarouselLanguage = null;

function updateLanguage(lang) {
    const t = translations[lang];
    if (!t) return;

    const elements = document.querySelectorAll('[data-i18n]');
    elements.forEach((element) => {
        const key = element.getAttribute('data-i18n');
        if (t[key]) {
            if (t[key].includes('<')) {
                element.innerHTML = t[key];
            } else {
                element.textContent = t[key];
            }
        }
    });

    document.documentElement.lang = lang;
    document.title = t.page_title;

    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
        metaDesc.setAttribute('content', t.meta_desc);
    }

    if (primaryNav) {
        primaryNav.setAttribute('aria-label', t.nav_aria_label);
    }

    if (scrollIndicator) {
        scrollIndicator.setAttribute('aria-label', t.scroll_to_about_aria);
    }

    if (langToggleBtn) {
        langToggleBtn.textContent = lang === 'es' ? 'EN' : 'ES';
        langToggleBtn.setAttribute('aria-label', t.lang_btn_aria);
    }

    const cvHref = lang === 'es' ? 'assets/CV_Denis_Borri.pdf' : 'assets/CV_Denis_Borri_EN.pdf';
    ['cv-btn', 'hero-cv-btn'].forEach((id) => {
        const el = document.getElementById(id);
        if (el) el.setAttribute('href', cvHref);
    });

    const nameInput = document.getElementById('contact-name');
    const emailInput = document.getElementById('contact-email');
    const messageInput = document.getElementById('contact-message');
    if (nameInput) nameInput.placeholder = t.form_name_placeholder;
    if (emailInput) emailInput.placeholder = t.form_email_placeholder;
    if (messageInput) messageInput.placeholder = t.form_message_placeholder;

    const directEmailLink = document.getElementById('direct-email-link');
    if (directEmailLink) {
        directEmailLink.setAttribute('href', `mailto:borridenis@gmail.com?subject=${encodeURIComponent(t.email_subject)}`);
    }

    const agrorindeLogo = document.getElementById('agrorinde-logo');
    if (agrorindeLogo) {
        agrorindeLogo.setAttribute('alt', t.agrorinde_logo_alt);
    }

    const abshineLogo = document.getElementById('abshine-logo');
    if (abshineLogo) {
        abshineLogo.setAttribute('alt', t.abshine_logo_alt);
    }

    const contactMapIframe = document.getElementById('contact-map-iframe');
    if (contactMapIframe) {
        contactMapIframe.setAttribute('title', t.contact_map_title);
    }

    if (syncVisibleFormErrors) {
        syncVisibleFormErrors();
    }

    if (syncChannelUI) {
        syncChannelUI();
    }

    if (syncCarouselLanguage) {
        syncCarouselLanguage();
    }

    syncMotionButtonLabel();
    syncMenuAria(navMenu ? navMenu.classList.contains('nav-active') : false);

    try {
        localStorage.setItem('portfolio_lang', lang);
    } catch (_) {
        // Ignore storage access errors
    }
}

// Initialize Canvas & Motion State
function applyMotionState() {
    document.body.classList.toggle('motion-paused', isMotionPaused);
    syncMotionButtonLabel();
    if (isMotionPaused) {
        stopAnimationLoop();
        drawStaticParticles();
    } else {
        startAnimationLoop();
    }
}

resizeCanvas(true);
applyMotionState();

if (motionToggleBtn) {
    motionToggleBtn.addEventListener('click', () => {
        isMotionPaused = !isMotionPaused;
        try {
            localStorage.setItem('portfolio_motion_paused', String(isMotionPaused));
        } catch (_) {
            // Ignore storage access errors
        }
        applyMotionState();
    });
}

reducedMotionQuery.addEventListener('change', (event) => {
    isMotionPaused = event.matches;
    applyMotionState();
});

if (currentLang !== 'es') {
    updateLanguage(currentLang);
}

if (langToggleBtn) {
    langToggleBtn.addEventListener('click', () => {
        currentLang = currentLang === 'es' ? 'en' : 'es';
        updateLanguage(currentLang);
    });
}

// --- Mobile Menu Logic ---
const mobileMediaQuery = window.matchMedia('(max-width: 768px)');

function syncNavInert() {
    if (!navMenu) return;
    const isMobile = mobileMediaQuery.matches;
    const isOpen = navMenu.classList.contains('nav-active');
    navMenu.inert = isMobile && !isOpen;
}

function closeMobileMenu(returnFocus = false) {
    if (!navMenu || !menuToggleBtn) return;
    navMenu.classList.remove('nav-active');
    menuToggleBtn.classList.remove('toggle');
    syncMenuAria(false);
    syncNavInert();
    if (returnFocus) {
        menuToggleBtn.focus();
    }
}

if (menuToggleBtn && navMenu) {
    menuToggleBtn.addEventListener('click', () => {
        const isOpen = navMenu.classList.toggle('nav-active');
        menuToggleBtn.classList.toggle('toggle', isOpen);
        syncMenuAria(isOpen);
        syncNavInert();
    });
}

mobileMediaQuery.addEventListener('change', () => {
    if (!mobileMediaQuery.matches && navMenu && navMenu.classList.contains('nav-active')) {
        closeMobileMenu(false);
    } else {
        syncNavInert();
    }
});

syncNavInert();

navAnchors.forEach((anchor) => {
    anchor.addEventListener('click', () => {
        closeMobileMenu(false);
    });
});

document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && navMenu && navMenu.classList.contains('nav-active')) {
        closeMobileMenu(true);
    }
});

// --- Header Scroll State & Active Nav Scrollspy ---
const glassHeader = document.querySelector('.glass-header');
function updateHeaderScroll() {
    if (!glassHeader) return;
    glassHeader.classList.toggle('scrolled', window.scrollY > 30);
}
window.addEventListener('scroll', updateHeaderScroll, { passive: true });
updateHeaderScroll();

const sectionLinks = new Map();
document.querySelectorAll('.nav-links a[href^="#"]').forEach((link) => {
    const id = link.getAttribute('href').slice(1);
    if (id) sectionLinks.set(id, link);
});

if ('IntersectionObserver' in window && sectionLinks.size > 0) {
    const spyObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            const activeId = entry.target.id;
            sectionLinks.forEach((link, id) => {
                const isActive = id === activeId;
                link.classList.toggle('active', isActive);
                if (isActive) {
                    link.setAttribute('aria-current', 'location');
                } else {
                    link.removeAttribute('aria-current');
                }
            });
        });
    }, { rootMargin: '-35% 0px -55% 0px', threshold: 0 });

    sectionLinks.forEach((_, id) => {
        const sectionEl = document.getElementById(id);
        if (sectionEl) spyObserver.observe(sectionEl);
    });
}

// --- Scroll Reveal Observer ---
const revealElements = document.querySelectorAll('.reveal');
if ('IntersectionObserver' in window && !reducedMotionQuery.matches && revealElements.length > 0) {
    document.documentElement.classList.add('js-reveal-ready');
    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                entry.target.classList.add('revealed');
                revealObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

    revealElements.forEach((el) => revealObserver.observe(el));
}

// --- AgroRinde Screenshot Carousel & Lightbox ---
const agroCarousel = document.getElementById('agrorinde-carousel');
if (agroCarousel) {
    const track = agroCarousel.querySelector('.carousel-track');
    const slides = Array.from(agroCarousel.querySelectorAll('.carousel-slide'));
    const prevBtn = agroCarousel.querySelector('[data-direction="previous"]');
    const nextBtn = agroCarousel.querySelector('[data-direction="next"]');
    const captionEl = document.getElementById('agrorinde-caption');
    const deviceEl = document.getElementById('agrorinde-device');
    const counterEl = document.getElementById('agrorinde-counter');
    const statusEl = document.getElementById('agrorinde-status');
    const markersNav = document.getElementById('agrorinde-markers');
    const openGalleryBtn = document.getElementById('open-agrorinde-gallery');

    const lightbox = document.getElementById('agrorinde-lightbox');
    const lightboxImg = document.getElementById('lightbox-img');
    const lightboxCaption = document.getElementById('lightbox-caption');
    const lightboxCounter = document.getElementById('lightbox-counter');
    const lightboxPrev = document.getElementById('lightbox-prev');
    const lightboxNext = document.getElementById('lightbox-next');
    const lightboxClose = document.getElementById('lightbox-close');

    let currentSlide = 0;
    let settledSlide = 0;
    let pendingTarget = null;
    let scrollRaf = null;
    let settleTimer = null;
    let lightboxIndex = 0;
    const markerButtons = [];

    function getNearestSlideIndex() {
        if (!track || slides.length === 0) return 0;
        const trackCenter = track.scrollLeft + track.clientWidth / 2;
        let bestIdx = 0;
        let bestDist = Infinity;
        slides.forEach((slide, idx) => {
            const slideCenter = slide.offsetLeft + slide.offsetWidth / 2;
            const dist = Math.abs(trackCenter - slideCenter);
            if (dist < bestDist) {
                bestDist = dist;
                bestIdx = idx;
            }
        });
        return bestIdx;
    }

    function updateSlideUI(idx) {
        currentSlide = idx;
        const t = translations[currentLang];
        const captionKey = `agro_slide_${idx + 1}`;
        if (captionEl && t[captionKey]) {
            captionEl.textContent = t[captionKey];
        }
        if (deviceEl && slides[idx]) {
            const zoomBtn = slides[idx].querySelector('.carousel-zoom-btn');
            const device = zoomBtn ? zoomBtn.getAttribute('data-device') : 'desktop';
            deviceEl.textContent = device === 'mobile' ? t.carousel_device_mobile : t.carousel_device_desktop;
        }
        if (counterEl) {
            counterEl.textContent = `${idx + 1} / ${slides.length}`;
        }
        markerButtons.forEach((btn, i) => {
            if (i === idx) {
                btn.setAttribute('aria-current', 'true');
            } else {
                btn.removeAttribute('aria-current');
            }
        });
    }

    function announceSettledSlide(idx) {
        if (idx === settledSlide) return;
        settledSlide = idx;
        if (!statusEl) return;
        const t = translations[currentLang];
        const caption = t[`agro_slide_${idx + 1}`] || '';
        statusEl.textContent = `${t.carousel_slide_status} ${idx + 1} ${t.carousel_of} ${slides.length}: ${caption}`;
    }

    function scrollToSlide(targetIdx) {
        if (!track || !slides[targetIdx]) return;
        pendingTarget = targetIdx;
        updateSlideUI(targetIdx);
        const slide = slides[targetIdx];
        const targetLeft = slide.offsetLeft - (track.clientWidth - slide.offsetWidth) / 2;
        track.scrollTo({
            left: Math.max(0, targetLeft),
            behavior: reducedMotionQuery.matches ? 'auto' : 'smooth'
        });
    }

    function handleSettle() {
        const nearest = getNearestSlideIndex();
        pendingTarget = null;
        updateSlideUI(nearest);
        announceSettledSlide(nearest);
    }

    function renderMarkers() {
        if (!markersNav) return;
        markersNav.textContent = '';
        markerButtons.length = 0;
        const t = translations[currentLang];
        slides.forEach((_, idx) => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.setAttribute('aria-label', `${t.carousel_goto_slide} ${idx + 1}: ${t[`agro_slide_${idx + 1}`]}`);
            if (idx === currentSlide) {
                btn.setAttribute('aria-current', 'true');
            }
            btn.addEventListener('click', () => scrollToSlide(idx));
            markersNav.appendChild(btn);
            markerButtons.push(btn);
        });
    }

    function syncLightboxContent(idx) {
        if (!lightbox || !lightboxImg) return;
        lightboxIndex = (idx + slides.length) % slides.length;
        const t = translations[currentLang];
        const sourceImg = slides[lightboxIndex].querySelector('img');
        if (sourceImg) {
            lightboxImg.src = sourceImg.getAttribute('src');
            lightboxImg.alt = t[`agro_alt_${lightboxIndex + 1}`] || sourceImg.alt;
        }
        if (lightboxCaption) {
            lightboxCaption.textContent = t[`agro_slide_${lightboxIndex + 1}`] || '';
        }
        if (lightboxCounter) {
            lightboxCounter.textContent = `${lightboxIndex + 1} / ${slides.length}`;
        }
    }

    function openLightbox(idx) {
        if (!lightbox || typeof lightbox.showModal !== 'function') return;
        syncLightboxContent(idx);
        lightbox.showModal();
        if (lightboxClose) lightboxClose.focus();
    }

    syncCarouselLanguage = function () {
        const t = translations[currentLang];
        agroCarousel.setAttribute('aria-label', t.carousel_region_aria);
        if (track) track.setAttribute('aria-label', t.carousel_track_aria);
        if (prevBtn) prevBtn.setAttribute('aria-label', t.carousel_prev_aria);
        if (nextBtn) nextBtn.setAttribute('aria-label', t.carousel_next_aria);
        if (markersNav) markersNav.setAttribute('aria-label', t.carousel_markers_aria);

        slides.forEach((slide, idx) => {
            slide.setAttribute('aria-label', `${idx + 1} ${t.carousel_of} ${slides.length}`);
            const img = slide.querySelector('img');
            const zoomBtn = slide.querySelector('.carousel-zoom-btn');
            if (img && t[`agro_alt_${idx + 1}`]) {
                img.alt = t[`agro_alt_${idx + 1}`];
            }
            if (zoomBtn) {
                zoomBtn.setAttribute('aria-label', `${t.carousel_zoom_aria} ${idx + 1}: ${t[`agro_slide_${idx + 1}`]}`);
            }
        });

        markerButtons.forEach((btn, idx) => {
            btn.setAttribute('aria-label', `${t.carousel_goto_slide} ${idx + 1}: ${t[`agro_slide_${idx + 1}`]}`);
        });

        if (lightboxPrev) lightboxPrev.setAttribute('aria-label', t.carousel_prev_aria);
        if (lightboxNext) lightboxNext.setAttribute('aria-label', t.carousel_next_aria);
        if (lightboxClose) lightboxClose.setAttribute('aria-label', t.lightbox_close_aria);

        updateSlideUI(currentSlide);
        if (lightbox && lightbox.open) {
            syncLightboxContent(lightboxIndex);
        }
    };

    renderMarkers();
    syncCarouselLanguage();

    if (prevBtn) {
        prevBtn.addEventListener('click', () => {
            const base = pendingTarget !== null ? pendingTarget : getNearestSlideIndex();
            scrollToSlide((base - 1 + slides.length) % slides.length);
        });
    }

    if (nextBtn) {
        nextBtn.addEventListener('click', () => {
            const base = pendingTarget !== null ? pendingTarget : getNearestSlideIndex();
            scrollToSlide((base + 1) % slides.length);
        });
    }

    if (track) {
        const supportsScrollEnd = 'onscrollend' in window;
        track.addEventListener('scroll', () => {
            if (pendingTarget === null) {
                if (scrollRaf === null) {
                    scrollRaf = window.requestAnimationFrame(() => {
                        scrollRaf = null;
                        const nearest = getNearestSlideIndex();
                        if (nearest !== currentSlide) {
                            updateSlideUI(nearest);
                        }
                    });
                }
            }
            if (!supportsScrollEnd) {
                window.clearTimeout(settleTimer);
                settleTimer = window.setTimeout(handleSettle, 160);
            }
        }, { passive: true });

        if (supportsScrollEnd) {
            track.addEventListener('scrollend', () => {
                if (pendingTarget !== null && getNearestSlideIndex() !== pendingTarget) {
                    return;
                }
                handleSettle();
            });
        }
    }

    agroCarousel.querySelectorAll('.carousel-zoom-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
            const idx = Number(btn.getAttribute('data-zoom-index')) || 0;
            openLightbox(idx);
        });
    });

    if (openGalleryBtn) {
        openGalleryBtn.addEventListener('click', () => openLightbox(currentSlide));
    }

    if (lightbox) {
        if (lightboxPrev) {
            lightboxPrev.addEventListener('click', () => {
                syncLightboxContent(lightboxIndex - 1);
                scrollToSlide(lightboxIndex);
            });
        }
        if (lightboxNext) {
            lightboxNext.addEventListener('click', () => {
                syncLightboxContent(lightboxIndex + 1);
                scrollToSlide(lightboxIndex);
            });
        }
        if (lightboxClose) {
            lightboxClose.addEventListener('click', () => lightbox.close());
        }
        lightbox.addEventListener('click', (event) => {
            if (event.target === lightbox) {
                lightbox.close();
            }
        });
        lightbox.addEventListener('keydown', (event) => {
            if (event.key === 'ArrowLeft') {
                event.preventDefault();
                syncLightboxContent(lightboxIndex - 1);
                scrollToSlide(lightboxIndex);
            } else if (event.key === 'ArrowRight') {
                event.preventDefault();
                syncLightboxContent(lightboxIndex + 1);
                scrollToSlide(lightboxIndex);
            }
        });
    }
}

// --- Contact Channel Selector, Validation & Netlify Forms / WhatsApp ---
const contactForm = document.getElementById('contact-form');
if (contactForm) {
    const nameField = document.getElementById('contact-name');
    const emailField = document.getElementById('contact-email');
    const emailLabel = document.getElementById('contact-email-label');
    const messageField = document.getElementById('contact-message');
    const submitBtn = document.getElementById('form-submit-btn');
    const formStatus = document.getElementById('form-status');
    const channelRadios = contactForm.querySelectorAll('input[name="contact_channel"]');

    function getSelectedChannel() {
        const checked = contactForm.querySelector('input[name="contact_channel"]:checked');
        return checked ? checked.value : 'email';
    }

    function setFieldError(field, errorId, message) {
        const errorEl = document.getElementById(errorId);
        if (!field || !errorEl) return;
        if (message) {
            field.setAttribute('aria-invalid', 'true');
            errorEl.textContent = message;
        } else {
            field.removeAttribute('aria-invalid');
            errorEl.textContent = '';
        }
    }

    function validateField(field) {
        const t = translations[currentLang];
        const value = field.value.trim();
        const channel = getSelectedChannel();

        if (field === nameField) {
            const msg = value.length === 0 ? t.form_err_name : '';
            setFieldError(nameField, 'contact-name-error', msg);
            return !msg;
        }
        if (field === emailField) {
            if (channel === 'whatsapp' && value.length === 0) {
                setFieldError(emailField, 'contact-email-error', '');
                return true;
            }
            const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
            const msg = !validEmail ? t.form_err_email : '';
            setFieldError(emailField, 'contact-email-error', msg);
            return !msg;
        }
        if (field === messageField) {
            const msg = value.length === 0 ? t.form_err_message : '';
            setFieldError(messageField, 'contact-message-error', msg);
            return !msg;
        }
        return true;
    }

    function showStatusWithLink(className, text, href, linkLabel) {
        if (!formStatus) return;
        formStatus.className = `form-status ${className}`;
        formStatus.textContent = `${text} `;
        if (href && linkLabel) {
            const link = document.createElement('a');
            link.href = href;
            link.textContent = linkLabel;
            if (href.startsWith('https://')) {
                link.target = '_blank';
                link.rel = 'noopener noreferrer';
            }
            formStatus.appendChild(link);
        }
    }

    syncChannelUI = function () {
        const t = translations[currentLang];
        const channel = getSelectedChannel();
        const isWhatsapp = channel === 'whatsapp';

        if (emailField) {
            emailField.required = !isWhatsapp;
            if (isWhatsapp && emailField.value.trim().length === 0) {
                setFieldError(emailField, 'contact-email-error', '');
            }
        }
        if (emailLabel) {
            emailLabel.textContent = isWhatsapp ? t.form_email_label_optional : t.form_email_label;
        }
        if (submitBtn) {
            submitBtn.textContent = isWhatsapp ? t.form_submit_whatsapp : t.form_submit_email;
        }
    };

    syncVisibleFormErrors = function () {
        [nameField, emailField, messageField].forEach((field) => {
            if (field && field.getAttribute('aria-invalid') === 'true') {
                validateField(field);
            }
        });
    };

    channelRadios.forEach((radio) => {
        radio.addEventListener('change', () => {
            syncChannelUI();
            if (formStatus) {
                formStatus.className = 'form-status';
                formStatus.textContent = '';
            }
        });
    });

    [nameField, emailField, messageField].forEach((field) => {
        if (!field) return;
        field.addEventListener('input', () => {
            if (field.getAttribute('aria-invalid') === 'true') {
                validateField(field);
            }
        });
    });

    syncChannelUI();

    contactForm.addEventListener('submit', async (event) => {
        event.preventDefault();
        const t = translations[currentLang];
        const channel = getSelectedChannel();

        const isNameValid = validateField(nameField);
        const isEmailValid = validateField(emailField);
        const isMessageValid = validateField(messageField);

        if (!isNameValid || !isEmailValid || !isMessageValid) {
            const firstInvalid = [nameField, emailField, messageField].find(
                (f) => f && f.getAttribute('aria-invalid') === 'true'
            );
            if (firstInvalid) firstInvalid.focus();
            return;
        }

        const nameVal = nameField ? nameField.value.trim() : '';
        const emailVal = emailField ? emailField.value.trim() : '';
        const messageVal = messageField ? messageField.value.trim() : '';

        if (channel === 'whatsapp') {
            const parts = [`${t.whatsapp_greeting_prefix} ${nameVal}.`, '', messageVal];
            if (emailVal) {
                parts.push('', `${t.whatsapp_email_prefix} ${emailVal}`);
            }
            const waUrl = `https://wa.me/5493464554909?text=${encodeURIComponent(parts.join('\n'))}`;
            window.open(waUrl, '_blank', 'noopener,noreferrer');
            showStatusWithLink('success', t.form_whatsapp_opening, waUrl, t.form_whatsapp_fallback_link);
            if (nameField) nameField.value = '';
            if (emailField) emailField.value = '';
            if (messageField) messageField.value = '';
            [nameField, emailField, messageField].forEach((f) => {
                if (f) f.removeAttribute('aria-invalid');
            });
            return;
        }

        if (submitBtn) submitBtn.disabled = true;
        if (formStatus) {
            formStatus.className = 'form-status';
            formStatus.textContent = t.form_sending;
        }

        try {
            const response = await fetch('/', {
                method: 'POST',
                headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
                body: new URLSearchParams(new FormData(contactForm)).toString()
            });

            if (!response.ok) {
                throw new Error(`HTTP ${response.status}`);
            }

            contactForm.reset();
            syncChannelUI();
            [nameField, emailField, messageField].forEach((f) => {
                if (f) f.removeAttribute('aria-invalid');
            });
            if (formStatus) {
                formStatus.className = 'form-status success';
                formStatus.textContent = t.form_success;
            }
        } catch (_) {
            const mailBody = `${nameVal}${emailVal ? ` (${emailVal})` : ''}\n\n${messageVal}`;
            const mailtoUrl = `mailto:borridenis@gmail.com?subject=${encodeURIComponent(t.email_subject)}&body=${encodeURIComponent(mailBody)}`;
            showStatusWithLink('error', t.form_error, mailtoUrl, t.form_email_fallback_link);
        } finally {
            if (submitBtn) submitBtn.disabled = false;
        }
    });
}

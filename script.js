/**
 * Manan Tandel — Portfolio Script
 * ─────────────────────────────────────────────────────────────
 * Architecture:
 *   1. Constants & state
 *   2. Loader
 *   3. Lenis smooth scroll
 *   4. GSAP + ScrollTrigger animations
 *   5. Custom cursor (single registration via event delegation)
 *   6. Navbar — scroll class + active section highlighting
 *   7. Mobile menu
 *   8. Hero — role cycling + stat counters
 *   9. Scroll-reveal (IntersectionObserver fallback when no GSAP)
 *  10. Project modals (HTML <dialog>)
 *  11. Contact form (AJAX with FormSubmit)
 *  12. Initialisation
 */

'use strict';

/* ─── 1. CONSTANTS & STATE ─────────────────────────────────── */

/** Single source of truth for the resume URL */
const RESUME_URL =
    'https://drive.google.com/file/d/1qAkATXZyMM5oxOTs2NhkUhCTDqjzkhhB/view?usp=sharing';

/** Text shown in the cycling hero role display */
const ROLES = [
    'AI Systems',
    'Computer Vision',
    'Edge AI',
    'IoT',
    'Embedded Systems',
];

let lenis = null;   // Lenis instance (set after lib loads)
let activeModal = null;


/* ─── 2. LOADER ────────────────────────────────────────────── */

function initLoader() {
    const loader = document.getElementById('loader');
    if (!loader) return;

    // Hide loader after bar animation completes (~1.3 s)
    const hideLoader = () => {
        loader.classList.add('hidden');
        // Remove from DOM after fade-out transition
        loader.addEventListener('transitionend', () => loader.remove(), { once: true });
    };

    // Loader bar animation is 1.2 s; add a small buffer
    setTimeout(hideLoader, 1400);
}


/* ─── 3. LENIS SMOOTH SCROLL ────────────────────────────────── */

function initLenis() {
    if (typeof Lenis === 'undefined') return;

    // Skip on touch/mobile — native momentum scroll is better there.
    // Lenis on touch fights Safari's and Chrome's built-in physics.
    if (window.matchMedia('(pointer: coarse)').matches) return;

    lenis = new Lenis({
        // 0.8 s feels responsive yet smooth. 1.2 s (previous) started near-zero
        // velocity and drifted too long, creating a "laggy" impression.
        duration: 0.8,

        // Ease-out-quart: starts fast (immediate response to input),
        // then decelerates naturally. The previous exponential easing had
        // a very slow start, making scroll feel unresponsive for ~200ms.
        easing: (t) => 1 - Math.pow(1 - t, 4),

        // wheelMultiplier at default (1) — avoids over-scroll on fast wheels
        wheelMultiplier: 1,
        infinite: false,
    });

    if (typeof gsap !== 'undefined') {
        // CRITICAL: notify ScrollTrigger on every Lenis scroll tick.
        // Without this, ScrollTrigger reads window.scrollY on its own schedule
        // and fires at positions that don't match Lenis's virtual scroll,
        // causing elements to snap/stutter into view.
        lenis.on('scroll', ScrollTrigger.update);

        gsap.ticker.add((time) => lenis.raf(time * 1000));
        // lagSmoothing(0) is intentional here — prevents GSAP from capping
        // Lenis's accumulated time after a frame spike, which would cause a jump
        gsap.ticker.lagSmoothing(0);
    } else {
        // Fallback: requestAnimationFrame loop
        function raf(time) {
            lenis.raf(time);
            requestAnimationFrame(raf);
        }
        requestAnimationFrame(raf);
    }

    // Anchor clicks — smooth scroll via Lenis
    document.querySelectorAll('a[href^="#"]').forEach((link) => {
        link.addEventListener('click', (e) => {
            const targetId = link.getAttribute('href');
            if (!targetId || targetId === '#') return;
            const target = document.querySelector(targetId);
            if (!target) return;
            e.preventDefault();
            lenis.scrollTo(target, { offset: -80, duration: 1.0 });
        });
    });
}


/* ─── 4. GSAP ANIMATIONS ─────────────────────────────────────── */

function initGSAP() {
    if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') {
        // Fallback: rely on CSS IntersectionObserver reveals
        initScrollReveal();
        return;
    }

    gsap.registerPlugin(ScrollTrigger);

    // Hero content — staggered entrance
    const heroTimeline = gsap.timeline({ delay: 1.5 });
    heroTimeline
        .from('.hero-badge',       { y: 20, opacity: 0, duration: 0.6, ease: 'power3.out' })
        .from('.hero-name-line',   { y: 40, opacity: 0, duration: 0.7, stagger: 0.12, ease: 'power3.out' }, '-=0.3')
        .from('.hero-role',        { y: 20, opacity: 0, duration: 0.6, ease: 'power3.out' }, '-=0.4')
        .from('.hero-description', { y: 20, opacity: 0, duration: 0.6, ease: 'power3.out' }, '-=0.4')
        .from('.hero-stats',       { y: 20, opacity: 0, duration: 0.6, ease: 'power3.out' }, '-=0.3')
        .from('.hero-cta',         { y: 20, opacity: 0, duration: 0.6, ease: 'power3.out' }, '-=0.3')
        .from('.hero-socials',     { y: 20, opacity: 0, duration: 0.5, ease: 'power3.out' }, '-=0.3')
        .from('.hero-image-frame', { x: 40, opacity: 0, duration: 0.8, ease: 'power3.out' }, '<-0.5')
        .from('.float-card',       { y: 20, opacity: 0, duration: 0.6, stagger: 0.2, ease: 'power3.out' }, '-=0.4')
        .from('.scroll-cue',       { opacity: 0, duration: 0.5 }, '-=0.2');

    // Section headers
    document.querySelectorAll('.section-header').forEach((el) => {
        gsap.from(el.children, {
            y: 30,
            opacity: 0,
            duration: 0.7,
            stagger: 0.12,
            ease: 'power3.out',
            scrollTrigger: {
                trigger: el,
                start: 'top 85%',
                toggleActions: 'play none none none',
            },
        });
    });

    // Skill cards
    gsap.from('.skill-card', {
        y: 30, opacity: 0, duration: 0.6, stagger: 0.08, ease: 'power3.out',
        scrollTrigger: { trigger: '.skills-grid', start: 'top 80%' },
    });

    // Timeline cards
    gsap.from('.timeline-card', {
        x: -30, opacity: 0, duration: 0.7, stagger: 0.15, ease: 'power3.out',
        scrollTrigger: { trigger: '.timeline', start: 'top 80%' },
    });

    // Project cards
    gsap.from('.project-card', {
        y: 40, opacity: 0, duration: 0.7, stagger: 0.1, ease: 'power3.out',
        scrollTrigger: { trigger: '.projects-grid', start: 'top 80%' },
    });

    // Achievement cards
    gsap.from('.achievement-card', {
        scale: 0.9, opacity: 0, duration: 0.6, stagger: 0.1, ease: 'back.out(1.7)',
        scrollTrigger: { trigger: '.achievements-grid', start: 'top 80%' },
    });

    // About text
    gsap.from('.about-text > *', {
        y: 25, opacity: 0, duration: 0.6, stagger: 0.1, ease: 'power3.out',
        scrollTrigger: { trigger: '.about-text', start: 'top 80%' },
    });

    // About image
    gsap.from('.about-photo-frame', {
        x: 40, opacity: 0, duration: 0.8, ease: 'power3.out',
        scrollTrigger: { trigger: '.about-visual', start: 'top 80%' },
    });

    // Mini stats
    gsap.from('.mini-stat', {
        y: 20, opacity: 0, duration: 0.5, stagger: 0.08, ease: 'power3.out',
        scrollTrigger: { trigger: '.about-mini-stats', start: 'top 85%' },
    });
}


/* ─── 4B. INTERSECTION OBSERVER FALLBACK ───────────────────── */

function initScrollReveal() {
    const elements = document.querySelectorAll('.reveal');
    if (!elements.length) return;

    const observer = new IntersectionObserver(
        (entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('is-visible');
                    observer.unobserve(entry.target);
                }
            });
        },
        { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );

    elements.forEach((el) => observer.observe(el));
}


/* ─── 5. CUSTOM CURSOR ──────────────────────────────────────── */

function initCursor() {
    // Only on pointer (desktop) devices
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;

    const cursor = document.getElementById('cursor');
    if (!cursor) return;

    const dot  = cursor.querySelector('.cursor-dot');
    const ring = cursor.querySelector('.cursor-ring');

    let raf;
    let cursorX = 0, cursorY = 0;
    let ringX = 0, ringY = 0;

    // Throttled via rAF for smooth ring lag
    document.addEventListener('mousemove', (e) => {
        cursorX = e.clientX;
        cursorY = e.clientY;

        // Dot follows immediately
        dot.style.transform  = `translate(calc(${cursorX}px - 50%), calc(${cursorY}px - 50%))`;

        cancelAnimationFrame(raf);
        raf = requestAnimationFrame(animateRing);
    }, { passive: true });

    function animateRing() {
        ringX += (cursorX - ringX) * 0.14;
        ringY += (cursorY - ringY) * 0.14;
        ring.style.transform = `translate(calc(${ringX}px - 50%), calc(${ringY}px - 50%))`;
    }

    document.addEventListener('mousedown', () => cursor.classList.add('is-click'),  { passive: true });
    document.addEventListener('mouseup',   () => cursor.classList.remove('is-click'), { passive: true });

    // Event delegation — single listener pair instead of per-element
    document.body.addEventListener('mouseover', (e) => {
        if (e.target.closest('a, button, [role="button"], label')) {
            cursor.classList.add('is-hover');
        }
    }, { passive: true });

    document.body.addEventListener('mouseout', (e) => {
        if (e.target.closest('a, button, [role="button"], label')) {
            cursor.classList.remove('is-hover');
        }
    }, { passive: true });
}


/* ─── 6. NAVBAR ─────────────────────────────────────────────── */

function initNavbar() {
    const navbar    = document.getElementById('navbar');
    const navLinks  = document.querySelectorAll('.nav-link');
    const sections  = document.querySelectorAll('section[id]');
    if (!navbar) return;

    // Scroll state — glassmorphism on scroll
    const scrollHandler = () => {
        navbar.classList.toggle('scrolled', window.scrollY > 20);
    };
    window.addEventListener('scroll', scrollHandler, { passive: true });
    scrollHandler(); // run once on load

    // Active section highlighting
    const sectionObserver = new IntersectionObserver(
        (entries) => {
            entries.forEach((entry) => {
                if (!entry.isIntersecting) return;
                const id = entry.target.id;
                navLinks.forEach((link) => {
                    link.classList.toggle(
                        'is-active',
                        link.getAttribute('href') === `#${id}`
                    );
                });
            });
        },
        { rootMargin: `-${Math.round(window.innerHeight * 0.4)}px 0px -50% 0px`, threshold: 0 }
    );

    sections.forEach((s) => sectionObserver.observe(s));
}


/* ─── 7. MOBILE MENU ─────────────────────────────────────────── */

function initMobileMenu() {
    const toggle = document.getElementById('menu-toggle');
    const menu   = document.getElementById('mobile-menu');
    if (!toggle || !menu) return;

    const open  = () => {
        menu.classList.add('is-open');
        menu.setAttribute('aria-hidden', 'false');
        toggle.setAttribute('aria-expanded', 'true');
        document.body.style.overflow = 'hidden';
        lenis?.stop();
    };

    const close = () => {
        menu.classList.remove('is-open');
        menu.setAttribute('aria-hidden', 'true');
        toggle.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
        lenis?.start();
    };

    toggle.addEventListener('click', () => {
        const isOpen = menu.classList.contains('is-open');
        isOpen ? close() : open();
    });

    // Close on link click
    menu.querySelectorAll('.mobile-nav-link').forEach((link) => {
        link.addEventListener('click', close);
    });

    // Close on Escape
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && menu.classList.contains('is-open')) close();
    });
}


/* ─── 8. HERO — role cycling + stat counters ────────────────── */

function initHero() {
    initRoleCycle();
    initStatCounters();
}

function initRoleCycle() {
    const items = document.querySelectorAll('.cycle-item');
    if (!items.length) return;

    let index = 0;

    const show = (i) => {
        items.forEach((el) => el.classList.remove('is-visible'));
        items[i].classList.add('is-visible');
    };

    show(0);
    setInterval(() => {
        index = (index + 1) % items.length;
        show(index);
    }, 2200);
}

function initStatCounters() {
    const numbers = document.querySelectorAll('.hero-stat-number[data-target]');
    if (!numbers.length) return;

    const observer = new IntersectionObserver(
        (entries) => {
            entries.forEach((entry) => {
                if (!entry.isIntersecting) return;
                const el     = entry.target;
                const target = parseInt(el.dataset.target, 10);
                animateCounter(el, target);
                observer.unobserve(el);
            });
        },
        { threshold: 0.5 }
    );

    numbers.forEach((el) => observer.observe(el));
}

function animateCounter(el, target) {
    const duration = 1200;
    const start    = performance.now();

    const step = (now) => {
        const progress = Math.min((now - start) / duration, 1);
        const eased    = 1 - Math.pow(1 - progress, 3); // ease-out cubic
        el.textContent = Math.round(eased * target);
        if (progress < 1) requestAnimationFrame(step);
    };

    requestAnimationFrame(step);
}


/* ─── 10. PROJECT MODALS ────────────────────────────────────── */

function initModals() {
    // Open buttons
    document.querySelectorAll('.open-modal').forEach((btn) => {
        btn.addEventListener('click', () => {
            const modalId = btn.dataset.modal;
            const modal   = document.getElementById(modalId);
            if (!modal) return;
            openModal(modal);
        });
    });

    // Close buttons inside modals
    document.querySelectorAll('.modal-close').forEach((btn) => {
        btn.addEventListener('click', () => {
            const modal = btn.closest('.modal');
            if (modal) closeModal(modal);
        });
    });

    // Click outside modal-inner to close
    document.querySelectorAll('.modal').forEach((modal) => {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) closeModal(modal);
        });
    });

    // Escape key
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && activeModal) closeModal(activeModal);
    });
}

function openModal(modal) {
    activeModal = modal;
    modal.showModal();
    document.body.style.overflow = 'hidden';
    lenis?.stop();

    // Move focus to close button for accessibility
    const closeBtn = modal.querySelector('.modal-close');
    if (closeBtn) closeBtn.focus();
}

function closeModal(modal) {
    modal.close();
    activeModal = null;
    document.body.style.overflow = '';
    lenis?.start();
}


/* ─── 11. CONTACT FORM ──────────────────────────────────────── */

function initContactForm() {
    const form      = document.getElementById('contact-form');
    const statusEl  = document.getElementById('form-status');
    const submitBtn = document.getElementById('submit-btn');
    if (!form || !submitBtn) return;

    const btnLabel = submitBtn.querySelector('.btn-label');
    const btnIcon  = submitBtn.querySelector('.btn-icon');
    let isSubmitting = false; // prevent duplicate submissions

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        if (isSubmitting) return;

        const nameVal    = (form.querySelector('[name="name"]')?.value    ?? '').trim();
        const emailVal   = (form.querySelector('[name="email"]')?.value   ?? '').trim();
        const companyVal = (form.querySelector('[name="company"]')?.value ?? '').trim();
        const messageVal = (form.querySelector('[name="message"]')?.value ?? '').trim();
        const honeyVal   =  form.querySelector('[name="_honey"]')?.value  ?? '';

        // Silently succeed for bots that fill the honeypot
        if (honeyVal) return;

        // Per-field validation with inline errors
        clearFieldErrors(form);
        let hasErrors = false;

        if (!nameVal) {
            markFieldError(form, 'name', 'Name is required.');
            hasErrors = true;
        }
        if (!emailVal) {
            markFieldError(form, 'email', 'Email is required.');
            hasErrors = true;
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailVal)) {
            markFieldError(form, 'email', 'Please enter a valid email address.');
            hasErrors = true;
        }
        if (!messageVal) {
            markFieldError(form, 'message', 'Message is required.');
            hasErrors = true;
        } else if (messageVal.length < 10) {
            markFieldError(form, 'message', 'Message must be at least 10 characters.');
            hasErrors = true;
        }

        if (hasErrors) {
            setFormStatus(statusEl, 'Please fix the errors above.', 'error');
            return;
        }

        // Loading state
        isSubmitting = true;
        submitBtn.disabled = true;
        submitBtn.setAttribute('aria-busy', 'true');
        if (btnLabel) btnLabel.textContent = 'Sending…';
        if (btnIcon)  btnIcon.classList.add('spin');
        setFormStatus(statusEl, '', '');

        // Build JSON payload — include metadata FormSubmit will render in the table
        const submittedAt = new Date().toLocaleString('en-IN', {
            timeZone: 'Asia/Kolkata',
            dateStyle: 'full',
            timeStyle: 'medium',
        });
        const payload = {
            name:           nameVal,
            email:          emailVal,
            company:        companyVal || '—',
            message:        messageVal,
            submitted_at:   `${submittedAt} IST`,
            browser_device: navigator.userAgent.slice(0, 150),
            // FormSubmit control fields
            _subject:  `Portfolio Contact from ${nameVal}`,
            _captcha:  'false',
            _template: 'table',
        };

        try {
            const res = await fetch(form.action, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept':       'application/json',
                },
                body: JSON.stringify(payload),
            });

            let json = {};
            try { json = await res.json(); } catch (_) { /* non-JSON body is fine */ }

            // FormSubmit returns success as the STRING "true", not a boolean
            if (res.ok && (json.success === 'true' || json.success === true)) {
                setFormStatus(statusEl, "✓ Message sent! I'll get back to you within 24 hours.", 'success');
                form.reset();
                clearFieldErrors(form);
            } else {
                throw new Error(json.message || `Server returned ${res.status}`);
            }
        } catch (err) {
            console.error('[Contact form]', err);
            setFormStatus(
                statusEl,
                'Could not send — please email me directly: tandelmanan133@gmail.com',
                'error'
            );
        } finally {
            isSubmitting = false;
            submitBtn.disabled = false;
            submitBtn.setAttribute('aria-busy', 'false');
            if (btnLabel) btnLabel.textContent = 'Send Message';
            if (btnIcon)  btnIcon.classList.remove('spin');
        }
    });
}

function setFormStatus(el, message, type) {
    if (!el) return;
    el.textContent = message;
    el.className   = type ? `form-status ${type}` : 'form-status';
}

function markFieldError(form, fieldName, message) {
    const input = form.querySelector(`[name="${fieldName}"]`);
    if (!input) return;
    input.setAttribute('aria-invalid', 'true');
    input.classList.add('form-input-error');
    const group = input.closest('.form-group');
    if (group && !group.querySelector('.field-error')) {
        const errEl = document.createElement('span');
        errEl.className   = 'field-error';
        errEl.textContent = message;
        errEl.setAttribute('role', 'alert');
        group.appendChild(errEl);
    }
}

function clearFieldErrors(form) {
    form.querySelectorAll('[aria-invalid]').forEach((el) => {
        el.removeAttribute('aria-invalid');
        el.classList.remove('form-input-error');
    });
    form.querySelectorAll('.field-error').forEach((el) => el.remove());
}


/* ─── 12. INITIALISATION ────────────────────────────────────── */

document.addEventListener('DOMContentLoaded', () => {
    initLoader();
    initCursor();
    initMobileMenu();
    initNavbar();
    initHero();
    initModals();
    initContactForm();
    initScrollReveal(); // CSS-based fallback always active

    // GSAP + Lenis are loaded via <script defer> so they may not
    // be ready yet at DOMContentLoaded. We wait for window load.
    window.addEventListener('load', () => {
        initLenis();
        initGSAP();
    });
});

/**
 * Shared Architectural Mobile Navigation Controller (mobile-nav.js)
 * Powers the responsive HUD navigation drawer across index.html, web-design.html, and design-system.html.
 */
(() => {
    'use strict';

    const nav = document.querySelector('.top-nav:not(.itin-nav)');
    const burger = document.getElementById('nav-burger');
    const drawer = nav ? nav.querySelector('.nav-links') : null;
    if (!nav || !burger || !drawer) return;

    const MOBILE_BP = 900;

    function setMenuOpen(open) {
        nav.classList.toggle('is-nav-open', open);
        burger.setAttribute('aria-expanded', String(open));
    }

    burger.addEventListener('click', (e) => {
        e.stopPropagation();
        const isOpen = nav.classList.contains('is-nav-open');
        setMenuOpen(!isOpen);
    });

    // Close drawer when any navigation link inside it is activated
    drawer.querySelectorAll('a').forEach((link) => {
        link.addEventListener('click', () => {
            if (window.innerWidth <= MOBILE_BP) {
                setMenuOpen(false);
            }
        });
    });

    // Close when tapping outside the nav bar / drawer
    document.addEventListener('click', (e) => {
        if (!nav.classList.contains('is-nav-open')) return;
        if (!nav.contains(e.target)) {
            setMenuOpen(false);
        }
    });

    // Close on Escape key
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && nav.classList.contains('is-nav-open')) {
            setMenuOpen(false);
            burger.focus();
        }
    });

    // Reset state cleanly if viewport expands back to desktop
    window.addEventListener('resize', () => {
        if (window.innerWidth > MOBILE_BP && nav.classList.contains('is-nav-open')) {
            setMenuOpen(false);
        }
    });
})();

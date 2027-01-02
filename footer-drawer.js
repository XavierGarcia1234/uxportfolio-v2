/**
 * Expandable Footer Direct Contact Drawer (footer-drawer.js)
 * Powers the upward-expanding inline quote form & Supabase submission on index.html.
 */
(() => {
    'use strict';

    const SUPABASE_URL = 'https://pxshjflvezocuavaqone.supabase.co';
    const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InB4c2hqZmx2ZXpvY3VhdmFxb25lIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODQ4NDEwNzgsImV4cCI6MjEwMDQxNzA3OH0.o_RJt0sCR0lSughBmcXoCQOnEEbpXcHZLyTsQwSGz1k';
    const WEBSITE_ID = 'aware-digital';

    let supabaseClient = null;
    try {
        if (window.supabase) {
            supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
        }
    } catch (err) {
        console.warn('Supabase client unavailable:', err);
    }

    const expandableFooter = document.querySelector('.wd-expandable-footer');
    const toggleBtn = document.getElementById('footer-quote-toggle');
    const drawer = document.getElementById('footer-quote-drawer');
    const form = document.getElementById('footer-contact-form');
    const statusEl = document.getElementById('footer-form-status');

    let drawerScrollRaf = 0;

    function setDrawerOpen(open) {
        if (!expandableFooter || !toggleBtn || !drawer) return;
        cancelAnimationFrame(drawerScrollRaf);

        if (open) {
            const initialOverflow = Math.max(0, expandableFooter.getBoundingClientRect().bottom - window.innerHeight);

            expandableFooter.classList.add('is-quote-open');
            toggleBtn.setAttribute('aria-expanded', 'true');
            drawer.setAttribute('aria-hidden', 'false');

            if (window.XavierLogo3D && window.XavierLogo3D.instance && typeof window.XavierLogo3D.instance.spin === 'function') {
                window.XavierLogo3D.instance.spin(14.0, -2.4);
            }

            const startTime = performance.now();
            const duration = 560;
            const navEl = document.querySelector('.top-nav');
            const navHeight = navEl ? navEl.offsetHeight : 60;
            const isTouch = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;

            function trackUpwardExpand(now) {
                const p = Math.min(1, (now - startTime) / duration);
                const eased = 1 - Math.pow(1 - p, 3);
                const targetMaxBottom = window.innerHeight + initialOverflow * (1 - eased);
                const rect = expandableFooter.getBoundingClientRect();

                if (rect.bottom > targetMaxBottom) {
                    const maxPull = Math.max(0, rect.top - (navHeight + 8));
                    const delta = Math.min(rect.bottom - targetMaxBottom, maxPull);
                    if (delta > 0.25) {
                        window.scrollTo({ top: window.scrollY + delta, behavior: 'instant' });
                    }
                }

                if (p < 1) {
                    drawerScrollRaf = requestAnimationFrame(trackUpwardExpand);
                } else if (!isTouch) {
                    const firstInput = document.getElementById('footer-name');
                    if (firstInput) firstInput.focus({ preventScroll: true });
                }
            }
            drawerScrollRaf = requestAnimationFrame(trackUpwardExpand);
        } else {
            expandableFooter.classList.remove('is-quote-open');
            toggleBtn.setAttribute('aria-expanded', 'false');
            drawer.setAttribute('aria-hidden', 'true');

            if (window.XavierLogo3D && window.XavierLogo3D.instance && typeof window.XavierLogo3D.instance.spin === 'function') {
                window.XavierLogo3D.instance.spin(-8.5, 1.4);
            }
        }
    }

    if (toggleBtn) {
        toggleBtn.addEventListener('click', () => {
            const isOpen = expandableFooter && expandableFooter.classList.contains('is-quote-open');
            setDrawerOpen(!isOpen);
        });
    }

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && expandableFooter && expandableFooter.classList.contains('is-quote-open')) {
            setDrawerOpen(false);
        }
    });

    if (form && statusEl) {
        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            const submitBtn = form.querySelector('button[type="submit"]');
            const originalLabel = submitBtn.textContent;

            submitBtn.textContent = 'SENDING REQUEST...';
            submitBtn.disabled = true;
            statusEl.className = 'wd-form-status';
            statusEl.textContent = '';

            const payload = {
                website_id: WEBSITE_ID,
                customer_name: document.getElementById('footer-name').value.trim(),
                customer_email: document.getElementById('footer-email').value.trim(),
                customer_phone: document.getElementById('footer-phone').value.trim(),
                service_requested: document.getElementById('footer-business').value.trim(),
                message: document.getElementById('footer-message').value.trim()
            };

            try {
                if (!supabaseClient) {
                    if (window.supabase) {
                        supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
                    } else {
                        throw new Error('Backend client unavailable');
                    }
                }
                const { error } = await supabaseClient.from('submissions').insert([payload]);
                if (error) throw error;

                statusEl.classList.add('is-ok');
                statusEl.textContent = '✓ QUOTE REQUEST SENT — I WILL BE IN TOUCH SHORTLY.';
                form.reset();
            } catch (err) {
                console.error('Quote submission error:', err);
                statusEl.classList.add('is-err');
                statusEl.textContent = '✕ COULD NOT SUBMIT RIGHT NOW — PLEASE EMAIL DIRECTLY.';
            } finally {
                submitBtn.textContent = originalLabel;
                submitBtn.disabled = false;
            }
        });
    }
})();

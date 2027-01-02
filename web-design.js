/**
 * Web Design Service Page Interactivity (web-design.js)
 * Powers:
 *   1. Cursor-reactive hero H1 spotlight & 3D tilting/draggable browser mockup
 *   2. Interactive Owner Portal CRM demo (scroll-triggered auto-login + clickable lead inbox)
 *   3. Stats count-up & live rolling leads ticker
 *   4. 3D video showcase carousel (IntersectionObserver play/pause + keyboard/click navigation)
 *   5. Accessible FAQ accordion
 *   6. Supabase quote submission form & live Owner Portal Admin Modal
 *   7. Shared portfolio theme toggle & accessibility large-text toggle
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

    const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    /* =========================================
       1. HERO TITLE SPOTLIGHT & SCROLL REVEALS
       ========================================= */
    const heroTitle = document.querySelector('.hero-title');
    if (heroTitle) {
        heroTitle.addEventListener('mousemove', (e) => {
            const rect = heroTitle.getBoundingClientRect();
            const x = ((e.clientX - rect.left) / rect.width) * 100;
            const y = ((e.clientY - rect.top) / rect.height) * 100;
            heroTitle.style.setProperty('--gx', `${x}%`);
            heroTitle.style.setProperty('--gy', `${y}%`);
        });
        heroTitle.addEventListener('mouseleave', () => {
            heroTitle.style.setProperty('--gx', '0%');
            heroTitle.style.setProperty('--gy', '0%');
        });
    }

    const revealElements = document.querySelectorAll('.reveal');
    if (revealElements.length > 0 && typeof IntersectionObserver !== 'undefined') {
        const revealObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach((entry) => {
                if (!entry.isIntersecting) return;
                entry.target.classList.add('visible');
                observer.unobserve(entry.target);
            });
        }, { threshold: 0.08, rootMargin: '0px 0px -60px 0px' });
        revealElements.forEach((el) => revealObserver.observe(el));

        // Pre-reveal horizontal carousel slides as soon as their parent section enters view
        ['wd-features-track', 'wd-reviews-track'].forEach((trackId) => {
            const trackEl = document.getElementById(trackId);
            if (!trackEl) return;
            new IntersectionObserver((entries, obs) => {
                if (!entries[0] || !entries[0].isIntersecting) return;
                trackEl.querySelectorAll('.reveal').forEach((card) => {
                    card.classList.add('visible');
                    revealObserver.unobserve(card);
                });
                obs.unobserve(trackEl);
            }, { threshold: 0.05 }).observe(trackEl);
        });
    } else {
        revealElements.forEach((el) => el.classList.add('visible'));
    }

    /* =========================================
       2. HERO 3D BROWSER MOCKUP (TILT + INFINITE DRAG SCROLL)
       ========================================= */
    const heroVisual = document.querySelector('.wd-hero-visual');
    const browserMockup = document.querySelector('.wd-browser-mockup');

    if (heroVisual && browserMockup && !reduceMotion) {
        heroVisual.addEventListener('pointermove', (e) => {
            const rect = heroVisual.getBoundingClientRect();
            const nx = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
            const ny = ((e.clientY - rect.top) / Math.max(1, rect.height)) * 2 - 1;
            const rx = 4 - ny * 8;
            const ry = -9 + nx * 9;
            browserMockup.style.transform = `rotateY(${ry.toFixed(2)}deg) rotateX(${rx.toFixed(2)}deg)`;
        });
        heroVisual.addEventListener('pointerleave', () => {
            browserMockup.style.transform = 'rotateY(-9deg) rotateX(4deg)';
        });
    }

    const scrollContent = document.querySelector('.wd-scroll-content');
    if (scrollContent) {
        let scrollPos = 0;
        let isDragging = false;
        let ptrId = null;
        let startY = 0;
        let lastY = 0;
        let lastTime = 0;
        const autoSpeed = reduceMotion ? 0 : -0.45;
        let velocity = autoSpeed;
        let heroInView = true;

        if (typeof IntersectionObserver !== 'undefined') {
            new IntersectionObserver((entries) => {
                heroInView = entries[0] ? entries[0].isIntersecting : true;
            }, { threshold: 0.05 }).observe(scrollContent);
        }

        function tickBrowserScroll() {
            requestAnimationFrame(tickBrowserScroll);
            if (!heroInView && !isDragging) return;

            if (!isDragging) {
                scrollPos += velocity;
                if (Math.abs(velocity - autoSpeed) > 0.01) {
                    velocity += (autoSpeed - velocity) * 0.05;
                } else {
                    velocity = autoSpeed;
                }
            }

            const halfHeight = scrollContent.scrollHeight * 0.5;
            if (halfHeight > 0) {
                if (scrollPos <= -halfHeight) scrollPos += halfHeight;
                else if (scrollPos > 0) scrollPos -= halfHeight;
            }
            scrollContent.style.transform = `translate3d(0, ${scrollPos.toFixed(2)}px, 0)`;
        }
        requestAnimationFrame(tickBrowserScroll);

        scrollContent.addEventListener('pointerdown', (e) => {
            // Let touch users vertically scroll the page smoothly without getting trapped in the hero preview
            if (e.pointerType === 'touch') return;
            isDragging = true;
            ptrId = e.pointerId;
            startY = e.clientY - scrollPos;
            lastY = e.clientY;
            lastTime = performance.now();
            velocity = 0;
            scrollContent.classList.add('is-dragging');
            document.body.classList.add('is-grabbing');
            try { scrollContent.setPointerCapture(e.pointerId); } catch (_) {}
        });

        scrollContent.addEventListener('pointermove', (e) => {
            if (!isDragging || e.pointerId !== ptrId) return;
            const now = performance.now();
            const dt = now - lastTime;
            if (dt > 0) {
                velocity = ((e.clientY - lastY) / dt) * 16.66;
            }
            scrollPos = e.clientY - startY;
            lastY = e.clientY;
            lastTime = now;

            const halfHeight = scrollContent.scrollHeight * 0.5;
            if (halfHeight > 0) {
                if (scrollPos <= -halfHeight) {
                    scrollPos += halfHeight;
                    startY = e.clientY - scrollPos;
                } else if (scrollPos > 0) {
                    scrollPos -= halfHeight;
                    startY = e.clientY - scrollPos;
                }
            }
        });

        function endBrowserDrag(e) {
            if (!isDragging) return;
            if (ptrId !== null && e.pointerId !== undefined && e.pointerId !== ptrId) return;
            isDragging = false;
            ptrId = null;
            scrollContent.classList.remove('is-dragging');
            document.body.classList.remove('is-grabbing');
            if (performance.now() - lastTime > 60) {
                velocity = autoSpeed;
            }
            try { scrollContent.releasePointerCapture(e.pointerId); } catch (_) {}
        }

        scrollContent.addEventListener('pointerup', endBrowserDrag);
        scrollContent.addEventListener('pointercancel', endBrowserDrag);
    }

    /* =========================================
       3. INTERACTIVE OWNER PORTAL CRM DEMO
       ========================================= */
    const crmListEl = document.getElementById('crm-mockup-list');
    const crmDetailsEl = document.getElementById('crm-mockup-details');
    const crmLoginOverlay = document.getElementById('crm-mockup-login');
    const crmAppEl = document.getElementById('crm-mockup-app');
    const crmEmailEl = document.getElementById('crm-login-email');
    const crmPassEl = document.getElementById('crm-login-password');
    const crmLoginBtn = document.getElementById('crm-login-btn');
    const crmReplayBtn = document.getElementById('crm-replay-btn');
    const crmWindowEl = document.getElementById('crm-interactive-mockup');

    if (crmListEl && crmDetailsEl) {
        const demoLeads = [
            {
                name: 'John Smith',
                time: 'JUST NOW',
                dateStr: 'Today · 10:42 AM',
                tag: 'URGENT',
                tagColor: 'red',
                service: 'Emergency Plumbing Repair',
                email: 'john.smith@example.com',
                phone: '(555) 284-9102',
                message: 'Hi, our pipe burst in the basement and it is flooding quickly. We need someone out here as soon as possible!'
            },
            {
                name: 'Sarah Jenkins',
                time: '2 HRS AGO',
                dateStr: 'Today · 08:15 AM',
                tag: 'NEW QUOTE',
                tagColor: 'blue',
                service: 'Quote for new installation',
                email: 's.jenkins88@gmail.com',
                phone: '(555) 912-3341',
                message: 'Looking to get a quote on installing a new HVAC unit for a 2,000 sq ft home.'
            },
            {
                name: 'Mike Torres',
                time: 'YESTERDAY',
                dateStr: 'Yesterday · 03:30 PM',
                tag: 'ESTIMATE',
                tagColor: 'orange',
                service: 'Roofing Estimate',
                email: 'mtorres_builds@yahoo.com',
                phone: '(555) 112-8873',
                message: 'I have some missing shingles and a small leak in the attic. Can you come out and give me a quote for a roof repair or replacement?'
            },
            {
                name: 'Emily Chen',
                time: 'YESTERDAY',
                dateStr: 'Yesterday · 09:10 AM',
                tag: 'RESIDENTIAL',
                tagColor: 'purple',
                service: 'Window Cleaning',
                email: 'echen@company.com',
                phone: '(555) 445-9921',
                message: 'We are looking to get all the exterior windows of our 2-story home cleaned before the holidays. Please let me know your rates.'
            }
        ];

        function renderLeadDetail(lead) {
            crmDetailsEl.innerHTML = `
                <div class="wd-crm-detail-head wd-fade-in">
                    <div>
                        <div class="wd-crm-detail-name">${lead.name}</div>
                        <div class="wd-crm-detail-date">RECEIVED // ${lead.dateStr}</div>
                    </div>
                    <span class="tag" data-color="${lead.tagColor}">${lead.tag}</span>
                </div>
                <div class="wd-crm-box wd-fade-in">
                    <div class="wd-crm-box-label">SERVICE REQUESTED</div>
                    <div class="wd-crm-box-val">${lead.service}</div>
                </div>
                <div class="wd-crm-box wd-fade-in">
                    <div class="wd-crm-box-label">CUSTOMER MESSAGE</div>
                    <div class="wd-crm-box-val">${lead.message}</div>
                </div>
                <div class="wd-crm-contact-row wd-fade-in">
                    <div class="wd-crm-box">
                        <div class="wd-crm-box-label">EMAIL</div>
                        <div class="wd-crm-box-val" style="font-size:0.78rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;" title="${lead.email}">${lead.email}</div>
                    </div>
                    <div class="wd-crm-box">
                        <div class="wd-crm-box-label">PHONE</div>
                        <div class="wd-crm-box-val" style="font-size:0.78rem;white-space:nowrap;">${lead.phone}</div>
                    </div>
                </div>
            `;
        }

        demoLeads.forEach((lead, idx) => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'wd-crm-item' + (idx === 0 ? ' is-active' : '');
            btn.innerHTML = `
                <div class="wd-crm-item-top">
                    <span class="wd-crm-item-name">${lead.name}</span>
                    <span class="wd-crm-item-time">${lead.time}</span>
                </div>
                <div class="wd-crm-item-service">${lead.service}</div>
            `;
            btn.addEventListener('click', () => {
                crmListEl.querySelectorAll('.wd-crm-item').forEach((el) => el.classList.remove('is-active'));
                btn.classList.add('is-active');
                renderLeadDetail(lead);
            });
            crmListEl.appendChild(btn);
        });

        renderLeadDetail(demoLeads[0]);

        let activeTimers = [];
        function clearLoginTimers() {
            activeTimers.forEach((id) => {
                clearInterval(id);
                clearTimeout(id);
            });
            activeTimers = [];
        }

        function playCrmLoginSequence() {
            if (!crmLoginOverlay || !crmAppEl || !crmEmailEl || !crmPassEl || !crmLoginBtn) return;
            clearLoginTimers();

            crmLoginOverlay.style.display = 'flex';
            crmLoginOverlay.style.opacity = '1';
            crmLoginOverlay.style.transform = 'scale(1)';
            crmAppEl.style.opacity = '0';
            crmEmailEl.textContent = '';
            crmPassEl.textContent = '';
            crmLoginBtn.textContent = 'SECURE LOGIN';

            if (reduceMotion) {
                crmLoginOverlay.style.display = 'none';
                crmAppEl.style.opacity = '1';
                return;
            }

            const emailStr = 'owner@clientportal.com';
            let eIdx = 0;

            const emailInterval = setInterval(() => {
                crmEmailEl.textContent += emailStr[eIdx++];
                if (eIdx >= emailStr.length) {
                    clearInterval(emailInterval);
                    const t1 = setTimeout(() => {
                        let pIdx = 0;
                        const passInterval = setInterval(() => {
                            crmPassEl.textContent += '•';
                            pIdx++;
                            if (pIdx >= 12) {
                                clearInterval(passInterval);
                                const t2 = setTimeout(() => {
                                    crmLoginBtn.textContent = 'AUTHENTICATING...';
                                    const t3 = setTimeout(() => {
                                        crmLoginOverlay.style.opacity = '0';
                                        crmLoginOverlay.style.transform = 'scale(0.97)';
                                        crmAppEl.style.opacity = '1';
                                        const t4 = setTimeout(() => {
                                            crmLoginOverlay.style.display = 'none';
                                        }, 460);
                                        activeTimers.push(t4);
                                    }, 480);
                                    activeTimers.push(t3);
                                }, 320);
                                activeTimers.push(t2);
                            }
                        }, 42);
                        activeTimers.push(passInterval);
                    }, 240);
                    activeTimers.push(t1);
                }
            }, 34);
            activeTimers.push(emailInterval);
        }

        let crmStarted = false;
        if (crmWindowEl && typeof IntersectionObserver !== 'undefined') {
            new IntersectionObserver((entries) => {
                if (entries[0] && entries[0].isIntersecting && !crmStarted) {
                    crmStarted = true;
                    playCrmLoginSequence();
                }
            }, { threshold: 0.45 }).observe(crmWindowEl);
        } else {
            playCrmLoginSequence();
        }

        if (crmReplayBtn) {
            crmReplayBtn.addEventListener('click', () => {
                crmStarted = true;
                playCrmLoginSequence();
            });
        }
        if (crmLoginBtn) {
            crmLoginBtn.addEventListener('click', () => {
                clearLoginTimers();
                crmLoginOverlay.style.opacity = '0';
                crmAppEl.style.opacity = '1';
                setTimeout(() => { crmLoginOverlay.style.display = 'none'; }, 350);
            });
        }
    }

    /* =========================================
       4. IMPACT STATS COUNT-UP & LIVE TICKER
       ========================================= */
    const statsSection = document.getElementById('stats');
    const countEls = document.querySelectorAll('.count-up');
    let statsCounted = false;

    function startLiveLeadsTicker(initialVal) {
        const liveEl = document.getElementById('live-leads-number');
        if (!liveEl || reduceMotion) return;
        let current = initialVal;

        function scheduleTick() {
            const delay = Math.floor(Math.random() * 5500) + 2400;
            setTimeout(() => {
                const prevStr = current.toLocaleString();
                current += Math.floor(Math.random() * 2) + 1;
                const nextStr = current.toLocaleString();

                liveEl.innerHTML = `
                    <span class="wd-roll-container wd-stat-flash">
                        <span class="wd-roll-up">
                            <span>${prevStr}</span>
                            <span>${nextStr}</span>
                        </span>
                    </span>
                `;
                setTimeout(() => {
                    liveEl.textContent = nextStr;
                }, 560);

                scheduleTick();
            }, delay);
        }
        scheduleTick();
    }

    function runCountUp() {
        if (statsCounted) return;
        statsCounted = true;

        countEls.forEach((el) => {
            const target = parseInt(el.getAttribute('data-target'), 10) || 0;
            const isFormatted = el.id === 'live-leads-number';

            if (reduceMotion) {
                el.textContent = isFormatted ? target.toLocaleString() : String(target);
                return;
            }

            const duration = 1800;
            const start = performance.now();

            function step(now) {
                const t = Math.min(1, (now - start) / duration);
                const eased = 1 - Math.pow(1 - t, 4);
                const val = Math.round(target * eased);
                el.textContent = isFormatted ? val.toLocaleString() : String(val);

                if (t < 1) {
                    requestAnimationFrame(step);
                } else {
                    el.textContent = isFormatted ? target.toLocaleString() : String(target);
                    if (isFormatted) startLiveLeadsTicker(target);
                }
            }
            requestAnimationFrame(step);
        });
    }

    if (statsSection && typeof IntersectionObserver !== 'undefined') {
        new IntersectionObserver((entries, obs) => {
            if (entries[0] && entries[0].isIntersecting) {
                runCountUp();
                obs.unobserve(statsSection);
            }
        }, { threshold: 0.35 }).observe(statsSection);
    } else {
        runCountUp();
    }

    /* =========================================
       5. 3D VIDEO SHOWCASE CAROUSEL (ARROWS + MOBILE DOTS + TOUCH SWIPE)
       ========================================= */
    const carouselCards = Array.from(document.querySelectorAll('.wd-carousel-card'));
    const carouselStage = document.querySelector('.wd-carousel-stage');
    const btnPrev = document.getElementById('btn-prev');
    const btnNext = document.getElementById('btn-next');
    const btnPrevMobile = document.getElementById('btn-prev-mobile');
    const btnNextMobile = document.getElementById('btn-next-mobile');
    const carouselDots = Array.from(document.querySelectorAll('.wd-carousel-dot'));
    const showcaseIdxEl = document.getElementById('showcase-idx');
    const showcaseTitleEl = document.getElementById('showcase-title');
    const showcaseDescEl = document.getElementById('showcase-desc');
    const showcaseLinkEl = document.getElementById('showcase-live-link');
    const showcaseSection = document.getElementById('portfolio');

    if (carouselCards.length > 0) {
        let currentIndex = 1; // Majestic Garage Doors centered initially
        let carouselVisible = false;

        function syncCarousel() {
            const total = carouselCards.length;
            carouselDots.forEach((dot, idx) => {
                dot.classList.toggle('is-active', idx === currentIndex);
            });

            carouselCards.forEach((card, idx) => {
                card.classList.remove('is-active', 'is-prev', 'is-next', 'is-hidden-prev', 'is-hidden-next');
                const video = card.querySelector('.wd-showcase-video');

                if (idx === currentIndex) {
                    card.classList.add('is-active');
                    if (video && carouselVisible) {
                        video.play().catch(() => {});
                    }
                    if (showcaseIdxEl) {
                        showcaseIdxEl.textContent = `0${idx + 1} / 0${total}`;
                    }
                    if (showcaseTitleEl) {
                        showcaseTitleEl.textContent = card.getAttribute('data-title') || '';
                    }
                    if (showcaseDescEl) {
                        showcaseDescEl.textContent = card.getAttribute('data-desc') || '';
                    }
                    if (showcaseLinkEl) {
                        const url = card.getAttribute('data-link');
                        if (url) {
                            showcaseLinkEl.href = url;
                            showcaseLinkEl.style.display = 'inline-flex';
                        } else {
                            showcaseLinkEl.style.display = 'none';
                        }
                    }
                } else {
                    if (video) video.pause();
                    const prevIdx = (currentIndex - 1 + total) % total;
                    const nextIdx = (currentIndex + 1) % total;
                    if (idx === prevIdx) card.classList.add('is-prev');
                    else if (idx === nextIdx) card.classList.add('is-next');
                    else if (idx < currentIndex) card.classList.add('is-hidden-prev');
                    else card.classList.add('is-hidden-next');
                }
            });
        }

        function goPrevSlide() {
            currentIndex = (currentIndex - 1 + carouselCards.length) % carouselCards.length;
            syncCarousel();
        }

        function goNextSlide() {
            currentIndex = (currentIndex + 1) % carouselCards.length;
            syncCarousel();
        }

        if (btnPrev) btnPrev.addEventListener('click', goPrevSlide);
        if (btnNext) btnNext.addEventListener('click', goNextSlide);
        if (btnPrevMobile) btnPrevMobile.addEventListener('click', goPrevSlide);
        if (btnNextMobile) btnNextMobile.addEventListener('click', goNextSlide);

        carouselDots.forEach((dot) => {
            dot.addEventListener('click', () => {
                const idx = parseInt(dot.getAttribute('data-slide'), 10);
                if (!Number.isNaN(idx) && idx >= 0 && idx < carouselCards.length) {
                    currentIndex = idx;
                    syncCarousel();
                }
            });
        });

        // Touch swipe support on mobile showcase stage
        if (carouselStage) {
            let touchStartX = 0;
            let touchStartY = 0;
            let swiping = false;

            carouselStage.addEventListener('touchstart', (e) => {
                if (!e.touches || e.touches.length !== 1) return;
                touchStartX = e.touches[0].clientX;
                touchStartY = e.touches[0].clientY;
                swiping = true;
            }, { passive: true });

            carouselStage.addEventListener('touchend', (e) => {
                if (!swiping || !e.changedTouches || e.changedTouches.length === 0) return;
                swiping = false;
                const dx = e.changedTouches[0].clientX - touchStartX;
                const dy = e.changedTouches[0].clientY - touchStartY;
                if (Math.abs(dx) > 38 && Math.abs(dx) > Math.abs(dy) * 1.2) {
                    if (dx < 0) goNextSlide();
                    else goPrevSlide();
                }
            }, { passive: true });
        }

        carouselCards.forEach((card) => {
            card.addEventListener('click', () => {
                if (card.classList.contains('is-prev')) {
                    goPrevSlide();
                } else if (card.classList.contains('is-next')) {
                    goNextSlide();
                } else if (card.classList.contains('is-active')) {
                    const link = card.getAttribute('data-link');
                    if (link) window.open(link, '_blank', 'noopener');
                }
            });
        });

        if (showcaseSection && typeof IntersectionObserver !== 'undefined') {
            new IntersectionObserver((entries) => {
                carouselVisible = entries[0] ? entries[0].isIntersecting : false;
                const activeVid = document.querySelector('.wd-carousel-card.is-active .wd-showcase-video');
                if (activeVid) {
                    if (carouselVisible) activeVid.play().catch(() => {});
                    else activeVid.pause();
                }
            }, { threshold: 0.25 }).observe(showcaseSection);
        }

        syncCarousel();
    }

    /* =========================================
       5B. MOBILE VALUE PILLARS TABBED SNAP CAROUSEL
       ========================================= */
    const featuresTrack = document.getElementById('wd-features-track');
    const featureTabs = Array.from(document.querySelectorAll('.wd-features-tab'));

    if (featuresTrack && featureTabs.length > 0) {
        const featureSlides = Array.from(featuresTrack.querySelectorAll('.wd-feature-row'));

        function setActiveFeatureTab(activeIdx) {
            featureTabs.forEach((tab, idx) => {
                const isActive = idx === activeIdx;
                tab.classList.toggle('is-active', isActive);
                tab.setAttribute('aria-selected', String(isActive));
            });
        }

        featureTabs.forEach((tab) => {
            tab.addEventListener('click', () => {
                const idx = parseInt(tab.getAttribute('data-feature'), 10);
                const slide = featureSlides[idx];
                if (!slide) return;
                setActiveFeatureTab(idx);
                featuresTrack.scrollTo({ left: slide.offsetLeft, behavior: 'smooth' });
            });
        });

        let featureScrollRaf = 0;
        featuresTrack.addEventListener('scroll', () => {
            if (featureScrollRaf) return;
            featureScrollRaf = requestAnimationFrame(() => {
                featureScrollRaf = 0;
                const scrollLeft = featuresTrack.scrollLeft;
                let closestIdx = 0;
                let minDist = Infinity;
                featureSlides.forEach((slide, idx) => {
                    const dist = Math.abs(slide.offsetLeft - scrollLeft);
                    if (dist < minDist) {
                        minDist = dist;
                        closestIdx = idx;
                    }
                });
                setActiveFeatureTab(closestIdx);
            });
        }, { passive: true });
    }

    /* =========================================
       6. REVIEWS HORIZONTAL SCROLL CONTROLS
       ========================================= */
    const reviewsTrack = document.getElementById('wd-reviews-track');
    const reviewsPrev = document.getElementById('reviews-prev');
    const reviewsNext = document.getElementById('reviews-next');

    if (reviewsTrack) {
        const scrollStep = () => {
            const card = reviewsTrack.querySelector('.wd-review-card');
            return card ? card.getBoundingClientRect().width : 420;
        };
        if (reviewsPrev) {
            reviewsPrev.addEventListener('click', () => {
                reviewsTrack.scrollBy({ left: -scrollStep(), behavior: 'smooth' });
            });
        }
        if (reviewsNext) {
            reviewsNext.addEventListener('click', () => {
                reviewsTrack.scrollBy({ left: scrollStep(), behavior: 'smooth' });
            });
        }
    }

    /* =========================================
       7. FAQ ACCORDION
       ========================================= */
    const faqItems = document.querySelectorAll('.wd-faq-item');
    faqItems.forEach((item) => {
        const trigger = item.querySelector('.wd-faq-trigger');
        const toggleGlyph = item.querySelector('.wd-faq-toggle');
        if (!trigger) return;

        trigger.addEventListener('click', () => {
            const willOpen = !item.classList.contains('is-open');
            faqItems.forEach((other) => {
                other.classList.remove('is-open');
                const btn = other.querySelector('.wd-faq-trigger');
                const glyph = other.querySelector('.wd-faq-toggle');
                if (btn) btn.setAttribute('aria-expanded', 'false');
                if (glyph) glyph.textContent = '+';
            });

            if (willOpen) {
                item.classList.add('is-open');
                trigger.setAttribute('aria-expanded', 'true');
                if (toggleGlyph) toggleGlyph.textContent = '−';
            }
        });
    });

    /* =========================================
       7. SUPABASE QUOTE FORMS & EXPANDABLE FOOTER DRAWER
       ========================================= */
    function bindQuoteForm(formEl, statusEl, fields) {
        if (!formEl || !statusEl) return;

        formEl.addEventListener('submit', async (e) => {
            e.preventDefault();
            const submitBtn = formEl.querySelector('button[type="submit"]');
            const originalLabel = submitBtn.textContent;

            submitBtn.textContent = 'SENDING REQUEST...';
            submitBtn.disabled = true;
            statusEl.className = 'wd-form-status';
            statusEl.textContent = '';

            const payload = {
                website_id: WEBSITE_ID,
                customer_name: document.getElementById(fields.name).value.trim(),
                customer_email: document.getElementById(fields.email).value.trim(),
                customer_phone: document.getElementById(fields.phone).value.trim(),
                service_requested: document.getElementById(fields.business).value.trim(),
                message: document.getElementById(fields.message).value.trim()
            };

            try {
                if (!supabaseClient) throw new Error('Backend client unavailable');
                const { error } = await supabaseClient.from('submissions').insert([payload]);
                if (error) throw error;

                statusEl.classList.add('is-ok');
                statusEl.textContent = '✓ QUOTE REQUEST SENT — I WILL BE IN TOUCH SHORTLY.';
                formEl.reset();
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

    bindQuoteForm(
        document.getElementById('aware-contact-form'),
        document.getElementById('form-status'),
        { name: 'name', email: 'email', phone: 'phone', business: 'business', message: 'message' }
    );

    bindQuoteForm(
        document.getElementById('footer-contact-form'),
        document.getElementById('footer-form-status'),
        { name: 'footer-name', email: 'footer-email', phone: 'footer-phone', business: 'footer-business', message: 'footer-message' }
    );

    // Expandable 08 / Direct Contact Quote Drawer (expands upward into view with zero manual scrolling)
    const expandableFooter = document.querySelector('.wd-expandable-footer');
    const footerQuoteToggle = document.getElementById('footer-quote-toggle');
    const footerQuoteDrawer = document.getElementById('footer-quote-drawer');
    const footerDrawerClose = document.getElementById('footer-drawer-close');
    const footerToggleLabel = footerQuoteToggle ? footerQuoteToggle.querySelector('.wd-quote-toggle-label') : null;
    let drawerScrollRaf = 0;

    function setFooterDrawerOpen(open) {
        if (!expandableFooter || !footerQuoteToggle || !footerQuoteDrawer) return;
        cancelAnimationFrame(drawerScrollRaf);

        if (open) {
            const initialOverflow = Math.max(0, expandableFooter.getBoundingClientRect().bottom - window.innerHeight);

            expandableFooter.classList.add('is-quote-open');
            footerQuoteToggle.setAttribute('aria-expanded', 'true');
            footerQuoteDrawer.setAttribute('aria-hidden', 'false');

            // Celebratory 3D spin on the adjacent footer brand mark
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
            footerQuoteToggle.setAttribute('aria-expanded', 'false');
            footerQuoteDrawer.setAttribute('aria-hidden', 'true');

            if (window.XavierLogo3D && window.XavierLogo3D.instance && typeof window.XavierLogo3D.instance.spin === 'function') {
                window.XavierLogo3D.instance.spin(-8.5, 1.4);
            }
        }
    }

    if (footerQuoteToggle) {
        footerQuoteToggle.addEventListener('click', () => {
            const isOpen = expandableFooter && expandableFooter.classList.contains('is-quote-open');
            setFooterDrawerOpen(!isOpen);
        });
    }

    if (footerDrawerClose) {
        footerDrawerClose.addEventListener('click', () => setFooterDrawerOpen(false));
    }

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && expandableFooter && expandableFooter.classList.contains('is-quote-open')) {
            if (!adminModal || !adminModal.classList.contains('is-open')) {
                setFooterDrawerOpen(false);
            }
        }
    });

    const adminModal = document.getElementById('admin-modal');
    const openAdminBtn = document.getElementById('open-admin');
    const closeAdminBtn = document.getElementById('close-admin');
    const loginScreen = document.getElementById('admin-login-screen');
    const inboxScreen = document.getElementById('admin-inbox-screen');
    const loginForm = document.getElementById('admin-login-form');
    const loginError = document.getElementById('login-error');
    const inboxList = document.getElementById('inbox-list');
    const subPlaceholder = document.getElementById('submission-placeholder');
    const subDetails = document.getElementById('submission-details');

    function showAdminLogin() {
        if (loginScreen) loginScreen.style.display = 'flex';
        if (inboxScreen) inboxScreen.classList.remove('is-active');
    }

    function showAdminInbox() {
        if (loginScreen) loginScreen.style.display = 'none';
        if (inboxScreen) inboxScreen.classList.add('is-active');
    }

    function viewSubmission(sub, dateStr) {
        if (subPlaceholder) subPlaceholder.style.display = 'none';
        if (subDetails) subDetails.classList.add('is-active');

        document.getElementById('detail-name').textContent = sub.customer_name || 'N/A';
        document.getElementById('detail-date').textContent = dateStr;

        const emailNode = document.getElementById('detail-email');
        emailNode.textContent = '';
        if (sub.customer_email) {
            const a = document.createElement('a');
            a.href = `mailto:${sub.customer_email}`;
            a.textContent = sub.customer_email;
            a.style.color = 'var(--accent)';
            emailNode.appendChild(a);
        } else {
            emailNode.textContent = 'N/A';
        }

        const phoneNode = document.getElementById('detail-phone');
        phoneNode.textContent = '';
        if (sub.customer_phone) {
            const a = document.createElement('a');
            a.href = `tel:${sub.customer_phone}`;
            a.textContent = sub.customer_phone;
            a.style.color = 'var(--accent)';
            phoneNode.appendChild(a);
        } else {
            phoneNode.textContent = 'N/A';
        }

        document.getElementById('detail-service').textContent = sub.service_requested || 'N/A';
        document.getElementById('detail-message').textContent = sub.message || 'No message provided.';
    }

    async function fetchSubmissions() {
        if (!inboxList) return;
        inboxList.innerHTML = '<div class="wd-inbox-empty">LOADING SUBMISSIONS...</div>';

        try {
            if (!supabaseClient) throw new Error('Supabase client not initialized');
            const { data, error } = await supabaseClient
                .from('submissions')
                .select('*')
                .eq('website_id', WEBSITE_ID)
                .order('created_at', { ascending: false });

            if (error) throw error;
            if (!data || data.length === 0) {
                inboxList.innerHTML = '<div class="wd-inbox-empty">NO SUBMISSIONS YET</div>';
                return;
            }

            inboxList.innerHTML = '';
            data.forEach((sub) => {
                const d = new Date(sub.created_at);
                const dateStr = `${d.toLocaleDateString()} ${d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
                const item = document.createElement('div');
                item.className = 'wd-sub-item';

                const nameDiv = document.createElement('div');
                nameDiv.className = 'wd-sub-name';
                nameDiv.textContent = sub.customer_name || 'Anonymous';

                const metaDiv = document.createElement('div');
                metaDiv.className = 'wd-sub-meta';
                const srvSpan = document.createElement('span');
                srvSpan.textContent = sub.service_requested || 'General';
                const dtSpan = document.createElement('span');
                dtSpan.textContent = d.toLocaleDateString();
                metaDiv.appendChild(srvSpan);
                metaDiv.appendChild(dtSpan);

                item.appendChild(nameDiv);
                item.appendChild(metaDiv);

                item.addEventListener('click', () => {
                    inboxList.querySelectorAll('.wd-sub-item').forEach((el) => el.classList.remove('is-active'));
                    item.classList.add('is-active');
                    viewSubmission(sub, dateStr);
                });
                inboxList.appendChild(item);
            });
        } catch (err) {
            console.error('Error loading submissions:', err);
            inboxList.innerHTML = '<div class="wd-inbox-empty" style="color:var(--tag-red)">FAILED TO LOAD SUBMISSIONS</div>';
        }
    }

    async function checkAdminSession() {
        if (!supabaseClient) {
            showAdminLogin();
            return;
        }
        try {
            const { data: { session } } = await supabaseClient.auth.getSession();
            if (session) {
                showAdminInbox();
                fetchSubmissions();
            } else {
                showAdminLogin();
            }
        } catch (_) {
            showAdminLogin();
        }
    }

    if (openAdminBtn && adminModal) {
        openAdminBtn.addEventListener('click', (e) => {
            e.preventDefault();
            adminModal.classList.add('is-open');
            document.body.style.overflow = 'hidden';
            checkAdminSession();
        });
    }

    function closeAdminModal() {
        if (!adminModal) return;
        adminModal.classList.remove('is-open');
        document.body.style.overflow = '';
    }

    if (closeAdminBtn) closeAdminBtn.addEventListener('click', closeAdminModal);
    if (adminModal) {
        adminModal.addEventListener('click', (e) => {
            if (e.target === adminModal) closeAdminModal();
        });
    }
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && adminModal && adminModal.classList.contains('is-open')) {
            closeAdminModal();
        }
    });

    if (loginForm) {
        loginForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const email = document.getElementById('admin-email').value.trim();
            const password = document.getElementById('admin-password').value;
            const btn = loginForm.querySelector('button[type="submit"]');

            btn.textContent = 'AUTHENTICATING...';
            btn.disabled = true;
            if (loginError) loginError.textContent = '';

            try {
                if (!supabaseClient) throw new Error('Supabase client not loaded');
                const { error } = await supabaseClient.auth.signInWithPassword({ email, password });
                if (error) throw error;
                showAdminInbox();
                fetchSubmissions();
            } catch (err) {
                if (loginError) loginError.textContent = err.message || 'Authentication failed';
            } finally {
                btn.textContent = 'SECURE LOGIN';
                btn.disabled = false;
            }
        });
    }

    /* =========================================
       8. SHARED PORTFOLIO ACCESSIBILITY & THEME SYNC
       ========================================= */
    const a11yFab = document.getElementById('a11y-fab');
    const a11yMenu = document.getElementById('a11y-menu');
    const a11yLargeTextToggle = document.getElementById('a11y-large-text-toggle');

    if (a11yFab && a11yMenu) {
        a11yFab.addEventListener('click', () => {
            a11yMenu.classList.toggle('is-open');
        });
        document.addEventListener('click', (e) => {
            if (!a11yFab.contains(e.target) && !a11yMenu.contains(e.target)) {
                a11yMenu.classList.remove('is-open');
            }
        });
    }

    if (a11yLargeTextToggle) {
        if (localStorage.getItem('a11y-large-text') === 'true') {
            document.body.classList.add('a11y-large-text');
            a11yLargeTextToggle.checked = true;
        }
        a11yLargeTextToggle.addEventListener('change', (e) => {
            document.body.classList.toggle('a11y-large-text', e.target.checked);
            localStorage.setItem('a11y-large-text', String(e.target.checked));
        });
    }

    const themeToggle = document.getElementById('theme-toggle');
    const savedTheme = localStorage.getItem('theme') || 'dark';

    function updateNavLogos(theme) {
        document.querySelectorAll('img[src*="xlogo"]').forEach((logo) => {
            logo.src = theme === 'light'
                ? logo.src.replace('xlogo.svg', 'xlogo-light.svg')
                : logo.src.replace('xlogo-light.svg', 'xlogo.svg');
        });
    }

    if (savedTheme === 'light') {
        document.documentElement.setAttribute('data-theme', 'light');
        updateNavLogos('light');
    }

    if (themeToggle) {
        themeToggle.addEventListener('click', () => {
            document.documentElement.classList.add('theme-transition');
            const isLight = document.documentElement.getAttribute('data-theme') === 'light';
            if (isLight) {
                document.documentElement.removeAttribute('data-theme');
                localStorage.setItem('theme', 'dark');
                updateNavLogos('dark');
            } else {
                document.documentElement.setAttribute('data-theme', 'light');
                localStorage.setItem('theme', 'light');
                updateNavLogos('light');
            }
            setTimeout(() => {
                document.documentElement.classList.remove('theme-transition');
            }, 400);
        });
    }
})();

/* ============================================
   WelloraAI — JavaScript
   Smooth scroll, reveal animations, mobile nav
   ============================================ */

document.addEventListener('DOMContentLoaded', () => {
    // --- Elements ---
    const navbar = document.getElementById('navbar');
    const hamburger = document.getElementById('hamburger');
    const navLinks = document.getElementById('navLinks');
    const navLinkItems = document.querySelectorAll('.nav-link');
    const reveals = document.querySelectorAll('.reveal');

    // --- Mobile Navigation Toggle ---
    hamburger.addEventListener('click', () => {
        hamburger.classList.toggle('active');
        navLinks.classList.toggle('open');
    });

    // Close mobile menu when clicking a link
    navLinkItems.forEach(link => {
        link.addEventListener('click', () => {
            hamburger.classList.remove('active');
            navLinks.classList.remove('open');
        });
    });

    // --- Navbar Scroll Effect ---
    let lastScroll = 0;
    window.addEventListener('scroll', () => {
        const currentScroll = window.pageYOffset;

        // Add shadow on scroll
        if (currentScroll > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }

        lastScroll = currentScroll;
    });

    // --- Active Nav Link Highlighting ---
    const sections = document.querySelectorAll('section[id]');

    function highlightNavLink() {
        const scrollY = window.pageYOffset;

        sections.forEach(section => {
            const sectionHeight = section.offsetHeight;
            const sectionTop = section.offsetTop - 100;
            const sectionId = section.getAttribute('id');

            if (scrollY > sectionTop && scrollY <= sectionTop + sectionHeight) {
                navLinkItems.forEach(link => {
                    link.classList.remove('active');
                    if (link.getAttribute('href') === `#${sectionId}`) {
                        link.classList.add('active');
                    }
                });
            }
        });
    }

    window.addEventListener('scroll', highlightNavLink);

    // --- Scroll Reveal Animation ---
    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry, index) => {
            if (entry.isIntersecting) {
                // Stagger the animation slightly for elements in view
                setTimeout(() => {
                    entry.target.classList.add('revealed');
                }, index * 80);
                revealObserver.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    });

    reveals.forEach(el => {
        revealObserver.observe(el);
    });

    // --- Smooth Parallax for Hero Shapes ---
    const shapes = document.querySelectorAll('.shape');

    window.addEventListener('scroll', () => {
        const scrolled = window.pageYOffset;
        shapes.forEach((shape, i) => {
            const speed = 0.15 + (i * 0.05);
            shape.style.transform = `translateY(${scrolled * speed}px)`;
        });
    });

    // --- Counter Animation for Stats ---
    function animateValue(element, start, end, duration) {
        const range = end - start;
        const increment = end > start ? 1 : -1;
        const stepTime = Math.abs(Math.floor(duration / range));
        let current = start;
        const timer = setInterval(() => {
            current += increment;
            element.textContent = current;
            if (current === end) {
                clearInterval(timer);
            }
        }, stepTime);
    }

    // --- Smooth Scroll for All Anchor Links ---
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                const offset = navbar.offsetHeight;
                const targetPosition = target.getBoundingClientRect().top + window.pageYOffset - offset;
                window.scrollTo({
                    top: targetPosition,
                    behavior: 'smooth'
                });
            }
        });
    });

    // --- Add subtle hover glow to feature cards ---
    const featureCards = document.querySelectorAll('.feature-card');
    featureCards.forEach(card => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            card.style.setProperty('--mouse-x', `${x}px`);
            card.style.setProperty('--mouse-y', `${y}px`);
        });
    });

    // Initialize Navigation Auth State
    initNavAuth();

    console.log('🧠 WelloraAI — Mental Wellness Platform Loaded');
});

// ============================================================
// NAVIGATION AUTHENTICATION MANAGER
// ============================================================
function initNavAuth() {
    const slot = document.getElementById('navAuthSlot');
    if (!slot) return;

    let currentUser = null;
    try {
        const stored = localStorage.getItem('wellora_user') || localStorage.getItem('mindcare_user');
        if (stored && stored !== 'undefined') {
            currentUser = JSON.parse(stored);
        }
    } catch (e) {}

    if (currentUser && currentUser.name) {
        const initials = currentUser.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || 'U';
        slot.innerHTML = `
            <div class="nav-user-dropdown" id="navUserDropdown">
                <button class="nav-user-pill" id="navUserPill" type="button" title="Account Menu">
                    <span class="nav-user-avatar">${initials}</span>
                    <span>${currentUser.name.split(' ')[0]}</span>
                    <span style="font-size:0.65rem;">▼</span>
                </button>
                <div class="nav-user-menu" id="navUserMenu">
                    <div style="padding:8px 14px 4px; font-size:0.78rem; color:var(--text-secondary);">
                        Signed in as<br><strong style="color:var(--text-primary); font-size:0.86rem;">${currentUser.name}</strong>
                    </div>
                    <div class="menu-divider"></div>
                    <a href="chatbot.html">💬 AI Chat Companion</a>
                    <a href="studyplanner.html">📅 Study Planner & Pomodoro</a>
                    <a href="activity-tracker.html">🏃 Activity Tracker</a>
                    <a href="feature.html?id=self-assessment">📋 Self-Assessment</a>
                    <div class="menu-divider"></div>
                    <a href="auth.html">🔄 Switch Account</a>
                    <button type="button" class="logout-btn" id="navLogoutBtn">🚪 Sign Out</button>
                </div>
            </div>
        `;

        const pill = document.getElementById('navUserPill');
        const menu = document.getElementById('navUserMenu');
        const logoutBtn = document.getElementById('navLogoutBtn');

        if (pill && menu) {
            pill.addEventListener('click', (e) => {
                e.stopPropagation();
                menu.classList.toggle('open');
            });

            document.addEventListener('click', () => {
                menu.classList.remove('open');
            });
        }

        if (logoutBtn) {
            logoutBtn.addEventListener('click', () => {
                localStorage.removeItem('wellora_user');
                localStorage.removeItem('mindcare_user');
                window.location.reload();
            });
        }
    } else {
        slot.innerHTML = `<a href="auth.html" class="nav-login-btn">👤 Sign In / Join</a>`;
    }
}

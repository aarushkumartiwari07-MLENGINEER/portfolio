// ═══════════════════════════════════════════════════════════════════════════
// 1. UTILITIES & DESIGN TOKENS
// ═══════════════════════════════════════════════════════════════════════════
const lerp = (a, b, t) => a + (b - a) * t;

// ═══════════════════════════════════════════════════════════════════════════
// 2. PRELOADER & INTRO SEQUENCE
// ═══════════════════════════════════════════════════════════════════════════
(function initApp() {
    const preloader = document.getElementById('preloader');
    const body = document.body;

    function startApp() {
        preloader.classList.add('hide');
        body.classList.remove('is-loading');

        // Sequence reveals
        setTimeout(() => {
            document.getElementById('navbar').classList.add('intro-done');
            document.querySelector('.hero-content').classList.add('reveal');
            document.getElementById('dotCanvas').style.opacity = '1';
        }, 400);
    }

    window.addEventListener('load', () => setTimeout(startApp, 1500));
    // Fallback if load event takes too long
    setTimeout(() => { if (!preloader.classList.contains('hide')) startApp(); }, 3500);
})();

// ═══════════════════════════════════════════════════════════════════════════
// 3. MOMENTUM SMOOTH SCROLL ENGINE (Lenis-style)
// ═══════════════════════════════════════════════════════════════════════════
const scrollState = {
    current: 0,
    target: 0,
    ease: 0.075,
    isScrolling: false
};

function initSmoothScroll() {
    // Only for desktop browsers with a mouse
    if (window.matchMedia('(pointer: coarse)').matches) return;

    window.addEventListener('wheel', (e) => {
        e.preventDefault();
        scrollState.target += e.deltaY;
        scrollState.target = Math.max(0, Math.min(scrollState.target, document.documentElement.scrollHeight - window.innerHeight));
    }, { passive: false });

    function updateScroll() {
        scrollState.current = lerp(scrollState.current, scrollState.target, scrollState.ease);
        window.scrollTo(0, scrollState.current);

        // Handle global elements that respond to scroll
        updateScrollUI();

        requestAnimationFrame(updateScroll);
    }
    updateScroll();
}

function updateScrollUI() {
    const s = scrollState.current;

    // Navbar style
    const navbar = document.getElementById('navbar');
    if (s > 50) navbar.classList.add('scrolled');
    else navbar.classList.remove('scrolled');

    // Scroll progress bar
    const progress = document.getElementById('scrollProgress');
    const docH = document.documentElement.scrollHeight - window.innerHeight;
    if (progress) progress.style.width = (s / docH) * 100 + '%';

    // Back to top
    const btt = document.getElementById('backToTop');
    if (s > 600) btt.classList.add('visible');
    else btt.classList.remove('visible');
}


// ═══════════════════════════════════════════════════════════════════════════
// 5. CUSTOM PREMIUM CURSOR
// ═══════════════════════════════════════════════════════════════════════════
(function initCursor() {
    if (window.matchMedia('(pointer: coarse)').matches) return;

    const dot = document.createElement('div');
    const circle = document.createElement('div');
    dot.className = 'cursor-dot';
    circle.className = 'cursor-circle';
    document.body.appendChild(dot);
    document.body.appendChild(circle);

    let mouse = { x: -100, y: -100 };
    let dotPos = { x: -100, y: -100 };
    let circlePos = { x: -100, y: -100 };
    const sparks = [];

    window.addEventListener('mousemove', (e) => {
        mouse.x = e.clientX;
        mouse.y = e.clientY;

        // Create spark trail
        if (Math.abs(mouse.x - dotPos.x) > 5 || Math.abs(mouse.y - dotPos.y) > 5) {
            createSpark(mouse.x, mouse.y);
        }
    });

    function createSpark(x, y) {
        const spark = document.createElement('div');
        spark.className = 'cursor-spark';
        spark.style.left = `${x}px`;
        spark.style.top = `${y}px`;
        document.body.appendChild(spark);

        const s = {
            el: spark,
            x: x,
            y: y,
            vx: (Math.random() - 0.5) * 1,
            vy: (Math.random() - 0.5) * 1,
            life: 1.0
        };
        sparks.push(s);
    }

    function animateCursor() {
        // Dot follows instantly
        dotPos.x = mouse.x;
        dotPos.y = mouse.y;

        // Circle follows with delay
        circlePos.x = lerp(circlePos.x, mouse.x, 0.15);
        circlePos.y = lerp(circlePos.y, mouse.y, 0.15);

        dot.style.left = `${dotPos.x}px`;
        dot.style.top = `${dotPos.y}px`;
        circle.style.left = `${circlePos.x}px`;
        circle.style.top = `${circlePos.y}px`;

        // Update sparks
        for (let i = sparks.length - 1; i >= 0; i--) {
            const s = sparks[i];
            s.life -= 0.02;
            s.x += s.vx;
            s.y += s.vy;
            s.el.style.left = `${s.x}px`;
            s.el.style.top = `${s.y}px`;
            s.el.style.opacity = s.life;
            s.el.style.transform = `translate(-50%, -50%) scale(${s.life})`;

            if (s.life <= 0) {
                s.el.remove();
                sparks.splice(i, 1);
            }
        }

        requestAnimationFrame(animateCursor);
    }
    animateCursor();

    // Hover states
    const hoverables = 'a, button, .skill-tag, .about-card, .project-card, .social-link';
    document.addEventListener('mouseover', (e) => {
        if (e.target.closest(hoverables)) circle.classList.add('hovering');
    });
    document.addEventListener('mouseout', (e) => {
        if (e.target.closest(hoverables)) circle.classList.remove('hovering');
    });
    document.addEventListener('mousedown', () => {
        dot.classList.add('clicking');
        circle.classList.add('clicking');
    });
    document.addEventListener('mouseup', () => {
        dot.classList.remove('clicking');
        circle.classList.remove('clicking');
    });
})();

// ═══════════════════════════════════════════════════════════════════════════
// 6. TEXT REVEAL & STAGGERED REVEAL
// ═══════════════════════════════════════════════════════════════════════════
(function initReveals() {
    const observerOptions = { threshold: 0.15, rootMargin: '0px 0px -50px 0px' };

    // Standard Reveals
    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const delay = parseInt(entry.target.getAttribute('data-delay') || '0');
                setTimeout(() => entry.target.classList.add('revealed'), delay * 100);
                revealObserver.unobserve(entry.target);
            }
        });
    }, observerOptions);

    // Text Reveal (Clip Path)
    const textObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('text-revealed');
                textObserver.unobserve(entry.target);
            }
        });
    }, observerOptions);

    document.querySelectorAll('[data-reveal]').forEach(el => revealObserver.observe(el));
    document.querySelectorAll('[data-text-reveal]').forEach(el => textObserver.observe(el));
})();

// ═══════════════════════════════════════════════════════════════════════════
// 7. INTERACTIVE DOT CANVAS (The "Hello" Effect)
// ═══════════════════════════════════════════════════════════════════════════
const ROWS = 12;
const LETTERS = {
    H: [[1, 1, 0, 0, 0, 1, 1], [1, 1, 0, 0, 0, 1, 1], [1, 1, 0, 0, 0, 1, 1], [1, 1, 0, 0, 0, 1, 1], [1, 1, 1, 1, 1, 1, 1], [1, 1, 1, 1, 1, 1, 1], [1, 1, 0, 0, 0, 1, 1], [1, 1, 0, 0, 0, 1, 1], [1, 1, 0, 0, 0, 1, 1], [1, 1, 0, 0, 0, 1, 1], [1, 1, 0, 0, 0, 1, 1], [1, 1, 0, 0, 0, 1, 1]],
    e: [[0, 0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0, 0], [0, 1, 1, 1, 1, 1, 0], [1, 1, 0, 0, 0, 1, 1], [1, 1, 1, 1, 1, 1, 1], [1, 1, 1, 1, 1, 1, 1], [1, 1, 0, 0, 0, 0, 0], [1, 1, 0, 0, 0, 1, 1], [0, 1, 1, 1, 1, 1, 0]],
    l: [[0, 0, 0, 0, 0, 0, 0], [0, 1, 1, 1, 0, 0, 0], [0, 1, 1, 1, 0, 0, 0], [0, 1, 1, 1, 0, 0, 0], [0, 1, 1, 1, 0, 0, 0], [0, 1, 1, 1, 0, 0, 0], [0, 1, 1, 1, 0, 0, 0], [0, 1, 1, 1, 0, 0, 0], [0, 1, 1, 1, 0, 0, 0], [0, 1, 1, 1, 1, 1, 0], [0, 1, 1, 1, 1, 1, 1], [0, 1, 1, 1, 1, 1, 1]],
    o: [[0, 0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0, 0], [0, 1, 1, 1, 1, 1, 0], [1, 1, 0, 0, 0, 1, 1], [1, 1, 0, 0, 0, 1, 1], [1, 1, 0, 0, 0, 1, 1], [1, 1, 0, 0, 0, 1, 1], [1, 1, 0, 0, 0, 1, 1], [0, 1, 1, 1, 1, 1, 0]]
};

class HelloEffect {
    constructor() {
        this.canvas = document.getElementById('dotCanvas');
        if (!this.canvas) return;
        this.ctx = this.canvas.getContext('2d');
        this.cells = [];
        this.mouse = { x: -1000, y: -1000 };
        this.init();
        window.helloEffectInstance = this; // Store instance
    }
    init() {
        this.resize();
        this.build();
        window.addEventListener('resize', () => { this.resize(); this.build(); });
        this.canvas.addEventListener('mousemove', (e) => { this.mouse.x = e.offsetX; this.mouse.y = e.offsetY; });
        this.canvas.addEventListener('mouseleave', () => { this.mouse.x = -1000; this.mouse.y = -1000; });
        this.animate();
    }

    updateThemeColors() {
        // Adjust shadow or specific colors based on theme if needed
        const isLight = document.body.classList.contains('light-mode');
        this.canvas.style.filter = isLight
            ? 'drop-shadow(0 0 10px rgba(45, 212, 191, 0.4))'
            : 'drop-shadow(0 0 20px rgba(45, 212, 191, 0.3))';
    }

    resize() {
        const hero = document.querySelector('.hero-section');
        this.canvas.width = hero.offsetWidth;
        this.canvas.height = hero.offsetHeight;
        this.updateThemeColors();
    }
    build() {
        this.cells = [];
        const word = ['H', 'e', 'l', 'l', 'o'];
        const cellW = 18, cellH = 16, gap = 1;
        const totalW = word.length * 7 * cellW + (word.length - 1) * gap * cellW;
        const startX = Math.min(100, this.canvas.width * 0.08);
        const startY = (this.canvas.height - (12 * cellH)) / 2;

        word.forEach((char, i) => {
            const pattern = LETTERS[char];
            const charOffset = i * (7 + gap) * cellW;
            pattern.forEach((row, r) => {
                row.forEach((active, c) => {
                    if (active) {
                        const x = startX + charOffset + c * cellW + cellW / 2;
                        const y = startY + r * cellH + cellH / 2;
                        this.cells.push({ ox: x, oy: y, x, y, vx: 0, vy: 0 });
                    }
                });
            });
        });
    }
    animate() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        this.ctx.fillStyle = 'rgb(45, 212, 191)';
        this.cells.forEach(c => {
            const dx = c.x - this.mouse.x, dy = c.y - this.mouse.y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            if (dist < 40) {
                const force = (40 - dist) / 40;
                c.vx += (dx / dist) * force * 5;
                c.vy += (dy / dist) * force * 5;
            }
            c.vx += (c.ox - c.x) * 0.08;
            c.vy += (c.oy - c.y) * 0.08;
            c.vx *= 0.85; c.vy *= 0.85;
            c.x += c.vx; c.y += c.vy;

            // Draw pill
            const w = 12, h = 6, r = 3;
            this.ctx.beginPath();
            this.ctx.roundRect(c.x - w / 2, c.y - h / 2, w, h, r);
            this.ctx.fill();
        });
        requestAnimationFrame(() => this.animate());
    }
}
new HelloEffect();

// ═══════════════════════════════════════════════════════════════════════════
// 8. THEME TOGGLE (Light/Dark Mode)
// ═══════════════════════════════════════════════════════════════════════════
(function initTheme() {
    const themeBtn = document.getElementById('themeToggle');
    const body = document.body;

    // Check for saved theme
    const savedTheme = localStorage.getItem('portfolio-theme');
    if (savedTheme === 'light') {
        body.classList.add('light-mode');
    }

    themeBtn.addEventListener('click', () => {
        body.classList.toggle('light-mode');
        const currentTheme = body.classList.contains('light-mode') ? 'light' : 'dark';
        localStorage.setItem('portfolio-theme', currentTheme);

        // Dynamic feedback for the canvas if needed
        if (window.helloEffectInstance) {
            window.helloEffectInstance.updateThemeColors();
        }
    });
})();

// ═══════════════════════════════════════════════════════════════════════════
// 9. OTHER INTERACTIVES (Typewriter, Tilt, Magnetic, Ripple)
// ═══════════════════════════════════════════════════════════════════════════
(function initInteractives() {
    // Typewriter
    const twContainer = document.getElementById('typewriter');
    if (twContainer) {
        const segments = [{ text: 'Aarush Tiwari', cls: 'highlight' }, { text: ' here', cls: '' }];
        let sIdx = 0, cIdx = 0, curSpan = null;
        function type() {
            if (sIdx >= segments.length) { document.getElementById('typeCursor').classList.add('blink'); return; }
            if (!curSpan) { curSpan = document.createElement('span'); if (segments[sIdx].cls) curSpan.className = segments[sIdx].cls; twContainer.appendChild(curSpan); }
            curSpan.textContent += segments[sIdx].text[cIdx++];
            if (cIdx >= segments[sIdx].text.length) { sIdx++; cIdx = 0; curSpan = null; }
            setTimeout(type, 80);
        }
        setTimeout(type, 2200);
    }

    // 3D Tilt with Shine
    document.querySelectorAll('.tilt-card').forEach(card => {
        const shine = document.createElement('div'); shine.className = 'tilt-shine'; card.appendChild(shine);
        card.addEventListener('mousemove', e => {
            const r = card.getBoundingClientRect();
            const x = e.clientX - r.left, y = e.clientY - r.top;
            const rx = ((y - r.height / 2) / (r.height / 2)) * -8;
            const ry = ((x - r.width / 2) / (r.width / 2)) * 8;
            card.style.transform = `perspective(1000px) rotateX(${rx}deg) rotateY(${ry}deg) scale3d(1.02, 1.02, 1.02)`;
            card.style.setProperty('--mouse-x', (x / r.width) * 100 + '%');
            card.style.setProperty('--mouse-y', (y / r.height) * 100 + '%');
        });
        card.addEventListener('mouseleave', () => {
            card.style.transform = `perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)`;
        });
    });

    // Count Up
    const countObserver = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const el = entry.target;
                const target = parseInt(el.getAttribute('data-count'));
                let count = 0;
                const int = setInterval(() => {
                    count++; el.textContent = String(count).padStart(2, '0');
                    if (count >= target) clearInterval(int);
                }, 100);
                countObserver.unobserve(el);
            }
        });
    }, { threshold: 1 });
    document.querySelectorAll('.project-number').forEach(n => countObserver.observe(n));

    // Skill Ripple
    document.querySelectorAll('.skill-tag').forEach(tag => {
        tag.addEventListener('click', e => {
            const r = tag.getBoundingClientRect();
            const rip = document.createElement('span'); rip.className = 'ripple';
            const size = Math.max(r.width, r.height);
            rip.style.width = rip.style.height = size + 'px';
            rip.style.left = e.clientX - r.left - size / 2 + 'px';
            rip.style.top = e.clientY - r.top - size / 2 + 'px';
            tag.appendChild(rip);
            setTimeout(() => rip.remove(), 600);
        });
    });
})();

// ═══════════════════════════════════════════════════════════════════════════
// 10. COMMAND PALETTE (K-BAR)
// ═══════════════════════════════════════════════════════════════════════════
(function initCommandPalette() {
    const overlay = document.getElementById('cmdPalette');
    const input = document.getElementById('cmdInput');
    const items = document.querySelectorAll('.cmd-item');
    let isOpen = false;

    function togglePalette(state) {
        isOpen = state !== undefined ? state : !isOpen;
        overlay.classList.toggle('open', isOpen);
        if (isOpen) {
            input.value = '';
            setTimeout(() => input.focus(), 100);
            updateFilter('');
        }
    }

    function updateFilter(val) {
        const query = val.toLowerCase();
        items.forEach(item => {
            const text = item.querySelector('span').textContent.toLowerCase();
            item.style.display = text.includes(query) ? 'flex' : 'none';
        });
    }

    function handleAction(item) {
        const action = item.getAttribute('data-action');
        const target = item.getAttribute('data-target');

        if (action === 'nav' && target) {
            const el = document.getElementById(target);
            if (el) {
                if (typeof scrollState !== 'undefined') {
                    scrollState.target = el.offsetTop - 70;
                } else {
                    window.scrollTo({ top: el.offsetTop - 70, behavior: 'smooth' });
                }
            }
        } else if (action === 'theme') {
            document.body.classList.toggle('light-mode');
            const mode = document.body.classList.contains('light-mode') ? 'light' : 'dark';
            localStorage.setItem('portfolio-theme', mode);
        }
        togglePalette(false);
    }

    window.addEventListener('keydown', (e) => {
        if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
            e.preventDefault();
            togglePalette();
        }
        if (e.key === 'Escape' && isOpen) togglePalette(false);
    });

    input.addEventListener('input', (e) => updateFilter(e.target.value));
    items.forEach(item => {
        item.addEventListener('click', () => handleAction(item));
    });
    overlay.addEventListener('click', (e) => {
        if (e.target === overlay) togglePalette(false);
    });
})();

// Start scroll engine if not on mobile
initSmoothScroll();
document.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', (e) => {
        e.preventDefault();
        const target = document.querySelector(link.getAttribute('href'));
        if (target) {
            scrollState.target = target.offsetTop - 70;
            // Immediate close mobile menu
            document.getElementById('navLinks').classList.remove('open');
            document.getElementById('hamburger').classList.remove('active');
        }
    });
});
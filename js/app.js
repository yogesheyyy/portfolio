import { PORTFOLIO_DATA } from './content.js';
import { initModal, openModal } from './modal.js';

const SECTION_KEYS = ['publications', 'patents', 'achievements', 'givingBack', 'journey'];

document.addEventListener('DOMContentLoaded', () => {
    renderNavbar();
    initModal();
    bindSectionClicks();
    initHeroParticleMesh();
    initRibbonWave('ribbon-canvas-1', 'corners');
    initRibbonWave('ribbon-canvas-2', 'center');
    initScrollChoreography();
});

function renderNavbar() {
    const navList = document.getElementById('nav-links');
    SECTION_KEYS.forEach(key => {
        const li = document.createElement('li');
        li.className = 'nav-tab';
        li.dataset.section = key;
        li.textContent = PORTFOLIO_DATA[key].title;
        navList.appendChild(li);
    });
}

function bindSectionClicks() {
    document.querySelectorAll('[data-section]').forEach(el => {
        el.addEventListener('click', (e) => {
            if (el.tagName === 'A') e.preventDefault();
            openModal(el.dataset.section);
        });
    });
}

/* 1. Live 3D Morphing Dotted Particle Sculpture in Hero */
function initHeroParticleMesh() {
    const canvas = document.getElementById('hero-mesh-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    let w, h, dpr;
    let mouseX = 0, mouseY = 0;

    function resize() {
        dpr = Math.min(window.devicePixelRatio || 1, 2);
        w = canvas.clientWidth;
        h = canvas.clientHeight;
        canvas.width = w * dpr;
        canvas.height = h * dpr;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    resize();
    window.addEventListener('resize', resize);
    window.addEventListener('mousemove', (e) => {
        mouseX = (e.clientX / w - 0.5) * 0.6;
        mouseY = (e.clientY / h - 0.5) * 0.6;
    });

    // Generate Fibonacci sphere points
    const count = 950;
    const points = [];
    const goldenAngle = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < count; i++) {
        const y = 1 - (i / (count - 1)) * 2;
        const radius = Math.sqrt(1 - y * y);
        const theta = goldenAngle * i;
        points.push({
            x: Math.cos(theta) * radius,
            y,
            z: Math.sin(theta) * radius
        });
    }

    let time = 0;
    function render() {
        time += 0.015;
        ctx.clearRect(0, 0, w, h);

        const baseR = Math.min(w, h) * 0.31;
        const cx = window.innerWidth > 900 ? w * 0.70 : w * 0.5;
        const cy = h * 0.50;
        const rotY = time * 0.35 + mouseX;
        const rotX = Math.sin(time * 0.25) * 0.25 + mouseY;

        const cosY = Math.cos(rotY), sinY = Math.sin(rotY);
        const cosX = Math.cos(rotX), sinX = Math.sin(rotX);

        for (let i = 0; i < count; i++) {
            const p = points[i];

            // Organic wave displacement
            const wave = 1 + 0.16 * Math.sin(p.x * 3.5 + time) * Math.cos(p.y * 3.5 - time * 0.8)
                           + 0.09 * Math.sin(p.z * 4 + time * 1.3);

            let x = p.x * baseR * wave;
            let y = p.y * baseR * wave;
            let z = p.z * baseR * wave;

            // Rotate Y & X
            const x1 = x * cosY - z * sinY;
            const z1 = z * cosY + x * sinY;
            const y2 = y * cosX - z1 * sinX;
            const z2 = z1 * cosX + y * sinX;

            const scale = 650 / (650 + z2);
            const sx = cx + x1 * scale;
            const sy = cy + y2 * scale;

            const depthAlpha = Math.max(0.08, Math.min(0.85, (z2 + baseR) / (2 * baseR)));
            const dotSize = Math.max(0.8, 2.2 * scale);

            ctx.fillStyle = z2 > 0
                ? `rgba(199, 210, 254, ${depthAlpha * 0.85})`
                : `rgba(129, 140, 248, ${depthAlpha * 0.55})`;

            ctx.beginPath();
            ctx.arc(sx, sy, dotSize, 0, Math.PI * 2);
            ctx.fill();
        }

        requestAnimationFrame(render);
    }

    render();
}

/* 2. Flowing Topographical Indigo Wave Ribbons */
function initRibbonWave(canvasId, mode) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    let w, h, dpr;
    function resize() {
        dpr = Math.min(window.devicePixelRatio || 1, 2);
        w = canvas.clientWidth;
        h = canvas.clientHeight;
        canvas.width = w * dpr;
        canvas.height = h * dpr;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();
    window.addEventListener('resize', resize);

    let t = 0;
    function draw() {
        t += 0.012;
        ctx.clearRect(0, 0, w, h);

        const lines = 26;
        for (let l = 0; l < lines; l++) {
            const ratio = l / lines;
            ctx.beginPath();
            ctx.strokeStyle = `rgba(129, 140, 248, ${0.06 + Math.sin(ratio * Math.PI) * 0.22})`;
            ctx.lineWidth = 1.25;

            for (let x = -40; x <= w + 40; x += 18) {
                const nx = x / w;
                let y;
                if (mode === 'center') {
                    y = h * 0.5
                        + Math.sin(nx * 5 + t + ratio * 2.2) * (55 + ratio * 45)
                        + Math.cos(nx * 3 - t * 0.7) * 35
                        + (ratio - 0.5) * 140;
                } else {
                    y = h * (0.18 + ratio * 0.65)
                        + Math.sin(nx * 4.5 + t + ratio * 3) * 65
                        + Math.cos(nx * 2.5 - t) * 40;
                }
                if (x === -40) ctx.moveTo(x, y);
                else ctx.lineTo(x, y);
            }
            ctx.stroke();
        }

        requestAnimationFrame(draw);
    }
    draw();
}

/* 3. Scroll-Driven Orbit Convergence & Floating Card Parallax */
function initScrollChoreography() {
    const orbitCluster = document.getElementById('orbit-cluster');
    const showcase = document.getElementById('parallax-showcase');
    const parallaxItems = document.querySelectorAll('[data-speed]');

    const revealObs = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
            }
        });
    }, { threshold: 0.15 });

    document.querySelectorAll('.reveal-up').forEach(el => revealObs.observe(el));

    function onScroll() {
        // Converge 6 rings into flower rosette when scrolled into view
        if (orbitCluster) {
            const rect = orbitCluster.getBoundingClientRect();
            if (rect.top < window.innerHeight * 0.72) {
                orbitCluster.classList.add('converged');
            } else {
                orbitCluster.classList.remove('converged');
            }
        }

        // Scroll parallax for floating cards over pinned typography (desktop)
        if (showcase && window.innerWidth > 900) {
            const rect = showcase.getBoundingClientRect();
            const offset = rect.top - window.innerHeight * 0.3;
            parallaxItems.forEach(item => {
                const speed = parseFloat(item.dataset.speed || 0);
                item.style.transform = `translate3d(0, ${offset * speed}px, 0)`;
            });
        } else {
            parallaxItems.forEach(item => {
                item.style.transform = '';
            });
        }
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
}
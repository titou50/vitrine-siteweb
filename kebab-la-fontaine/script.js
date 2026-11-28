/* ==========================================================================
   Kebab La Fontaine - Young, Pop, Simple, Aesthetic
   Using: Lenis, GSAP, ScrollTrigger
   ========================================================================== */

// --- Lenis Smooth Scroll ---
const lenis = new Lenis({
    duration: 1.2,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    direction: 'vertical',
    gestureDirection: 'vertical',
    smooth: true,
    mouseMultiplier: 1,
    smoothTouch: false,
    touchMultiplier: 2,
    infinite: false,
});

function raf(time) {
    lenis.raf(time);
    requestAnimationFrame(raf);
}

requestAnimationFrame(raf);

// --- GSAP ScrollTrigger Setup ---
gsap.registerPlugin(ScrollTrigger);

// Hero text reveal
gsap.from('.hero-line-1', {
    opacity: 0,
    y: 40,
    duration: 0.8,
    ease: 'power3.out',
    delay: 0.2
});

gsap.from('.hero-line-2', {
    opacity: 0,
    y: 30,
    duration: 0.6,
    ease: 'power3.out',
    delay: 0.4
});

gsap.from('.hero-subtitle', {
    opacity: 0,
    y: 20,
    duration: 0.5,
    ease: 'power3.out',
    delay: 0.6
});

gsap.from('.hero-cta', {
    opacity: 0,
    y: 20,
    duration: 0.5,
    ease: 'power3.out',
    delay: 0.7
});

// Hero image reveal
gsap.from('.hero-image', {
    opacity: 0,
    scale: 0.95,
    duration: 0.8,
    ease: 'power3.out',
    delay: 0.3
});

// Menu cards staggered reveal
gsap.utils.toArray('.menu-card').forEach((card, index) => {
    gsap.from(card, {
        scrollTrigger: {
            trigger: card,
            start: 'top 85%',
            toggleActions: 'play none none none'
        },
        opacity: 0,
        y: 30,
        duration: 0.5,
        delay: index * 0.1,
        ease: 'power3.out'
    });
});

// About section reveal
gsap.from('.about-title', {
    scrollTrigger: {
        trigger: '.about-section',
        start: 'top 80%',
        toggleActions: 'play none none none'
    },
    opacity: 0,
    y: 30,
    duration: 0.6,
    ease: 'power3.out'
});

gsap.from('.about-desc', {
    scrollTrigger: {
        trigger: '.about-section',
        start: 'top 75%',
        toggleActions: 'play none none none'
    },
    opacity: 0,
    y: 20,
    duration: 0.5,
    ease: 'power3.out',
    stagger: 0.15
});

gsap.from('.stat-item', {
    scrollTrigger: {
        trigger: '.about-stats',
        start: 'top 85%',
        toggleActions: 'play none none none'
    },
    opacity: 0,
    scale: 0.9,
    duration: 0.4,
    stagger: 0.1,
    ease: 'power2.out'
});

// Review cards reveal
gsap.utils.toArray('.review-card').forEach((card, index) => {
    gsap.from(card, {
        scrollTrigger: {
            trigger: card,
            start: 'top 85%',
            toggleActions: 'play none none none'
        },
        opacity: 0,
        y: 20,
        duration: 0.4,
        delay: index * 0.08,
        ease: 'power3.out'
    });
});

// Contact section reveal
gsap.from('.contact-info', {
    scrollTrigger: {
        trigger: '.contact-section',
        start: 'top 80%',
        toggleActions: 'play none none none'
    },
    opacity: 0,
    x: -30,
    duration: 0.6,
    ease: 'power3.out'
});

gsap.from('.contact-form', {
    scrollTrigger: {
        trigger: '.contact-section',
        start: 'top 80%',
        toggleActions: 'play none none none'
    },
    opacity: 0,
    x: 30,
    duration: 0.6,
    ease: 'power3.out'
});

// --- Navigation Active State ---
const sections = document.querySelectorAll('section[id]');
const navLinks = document.querySelectorAll('.nav-link');

function updateActiveNav() {
    const scrollPosition = window.scrollY + 100;
    
    sections.forEach(section => {
        const sectionTop = section.offsetTop;
        const sectionHeight = section.offsetHeight;
        const sectionId = section.getAttribute('id');
        
        if (scrollPosition >= sectionTop && scrollPosition < sectionTop + sectionHeight) {
            navLinks.forEach(link => {
                link.classList.remove('active');
                if (link.getAttribute('data-section') === sectionId) {
                    link.classList.add('active');
                }
            });
        }
    });
}

window.addEventListener('scroll', updateActiveNav);
updateActiveNav();

// --- Mobile Menu Toggle ---
const navToggle = document.querySelector('.nav-toggle');
const navMenu = document.querySelector('.nav-menu');

if (navToggle) {
    navToggle.addEventListener('click', () => {
        navMenu.classList.toggle('show');
    });
}

// --- Form Submission ---
const contactForm = document.querySelector('.contact-form');
if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const submitBtn = contactForm.querySelector('.btn-submit');
        const originalText = submitBtn.textContent;
        
        submitBtn.textContent = 'Envoi...';
        submitBtn.disabled = true;
        
        setTimeout(() => {
            submitBtn.textContent = 'Envoyé !';
            
            setTimeout(() => {
                submitBtn.textContent = originalText;
                submitBtn.disabled = false;
                contactForm.reset();
            }, 2000);
        }, 1000);
    });
}

// --- Lenis + ScrollTrigger Integration ---
lenis.on('scroll', ScrollTrigger.update);

gsap.ticker.add((time) => {
    lenis.raf(time * 1000);
});

gsap.ticker.lagSmoothing(0);

// --- Prefers Reduced Motion Check ---
if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    lenis.destroy();
}

console.log('Kebab La Fontaine - Young Pop Simple Aesthetic Site Loaded');
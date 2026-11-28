/* ==========================================================================
   ONŌ Club - Premium Nightclub Site Scripts
   Using: Lenis, GSAP, ScrollTrigger, Particles.js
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

// Hero text reveal with staggered animation
const heroTimeline = gsap.timeline({ delay: 0.5 });

heroTimeline
    .from('.hero-eyebrow', {
        opacity: 0,
        y: 20,
        duration: 0.6,
        ease: 'power3.out'
    })
    .from('.hero-line-1', {
        opacity: 0,
        y: 80,
        duration: 1,
        ease: 'power3.out'
    }, '-=0.3')
    .from('.hero-line-2', {
        opacity: 0,
        y: 60,
        duration: 0.8,
        ease: 'power3.out'
    }, '-=0.5')
    .from('.hero-subtitle', {
        opacity: 0,
        y: 30,
        duration: 0.6,
        ease: 'power3.out'
    }, '-=0.4')
    .from('.hero-cta', {
        opacity: 0,
        y: 20,
        duration: 0.6,
        ease: 'power3.out'
    }, '-=0.3')
    .from('.hero-info', {
        opacity: 0,
        y: 20,
        duration: 0.5,
        ease: 'power3.out'
    }, '-=0.2');

// Hero parallax effect
gsap.to('.hero-image img', {
    scrollTrigger: {
        trigger: '.hero-section',
        start: 'top top',
        end: 'bottom top',
        scrub: 1
    },
    y: 150,
    scale: 1.1,
    ease: 'none'
});

// Event cards staggered reveal
gsap.utils.toArray('.event-card').forEach((card, index) => {
    gsap.from(card, {
        scrollTrigger: {
            trigger: card,
            start: 'top 85%',
            toggleActions: 'play none none none'
        },
        opacity: 0,
        y: 60,
        duration: 0.7,
        delay: index * 0.15,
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
    y: 40,
    duration: 0.8,
    ease: 'power3.out'
});

gsap.from('.about-desc', {
    scrollTrigger: {
        trigger: '.about-section',
        start: 'top 75%',
        toggleActions: 'play none none none'
    },
    opacity: 0,
    y: 30,
    duration: 0.6,
    ease: 'power3.out',
    stagger: 0.2
});

gsap.from('.stat-item', {
    scrollTrigger: {
        trigger: '.about-stats',
        start: 'top 85%',
        toggleActions: 'play none none none'
    },
    opacity: 0,
    scale: 0.8,
    duration: 0.5,
    stagger: 0.15,
    ease: 'back.out(1.7)'
});

// Reviews cards reveal
gsap.utils.toArray('.review-card').forEach((card, index) => {
    gsap.from(card, {
        scrollTrigger: {
            trigger: card,
            start: 'top 85%',
            toggleActions: 'play none none none'
        },
        opacity: 0,
        y: 40,
        duration: 0.6,
        delay: index * 0.1,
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
    x: -50,
    duration: 0.8,
    ease: 'power3.out'
});

gsap.from('.contact-form', {
    scrollTrigger: {
        trigger: '.contact-section',
        start: 'top 80%',
        toggleActions: 'play none none none'
    },
    opacity: 0,
    x: 50,
    duration: 0.8,
    ease: 'power3.out'
});

// --- Particles.js (Hero Section) ---
particlesJS('particles-js', {
    "particles": {
        "number": {
            "value": 60,
            "density": {
                "enable": true,
                "value_area": 800
            }
        },
        "color": {
            "value": ["#FF2D75", "#00F5D4", "#FFFFFF"]
        },
        "shape": {
            "type": "circle"
        },
        "opacity": {
            "value": 0.6,
            "random": true,
            "anim": {
                "enable": true,
                "speed": 1,
                "opacity_min": 0.1,
                "sync": false
            }
        },
        "size": {
            "value": 3,
            "random": true,
            "anim": {
                "enable": true,
                "speed": 2,
                "size_min": 0.1,
                "sync": false
            }
        },
        "line_linked": {
            "enable": true,
            "distance": 150,
            "color": "#FF2D75",
            "opacity": 0.2,
            "width": 1
        },
        "move": {
            "enable": true,
            "speed": 1.5,
            "direction": "none",
            "random": true,
            "straight": false,
            "out_mode": "out",
            "bounce": false
        }
    },
    "interactivity": {
        "detect_on": "canvas",
        "events": {
            "onhover": {
                "enable": true,
                "mode": "grab"
            },
            "onclick": {
                "enable": true,
                "mode": "push"
            },
            "resize": true
        },
        "modes": {
            "grab": {
                "distance": 140,
                "line_linked": {
                    "opacity": 0.6
                }
            },
            "push": {
                "particles_nb": 4
            }
        }
    },
    "retina_detect": true
});

// --- Loading Screen ---
window.addEventListener('load', () => {
    const loadingScreen = document.getElementById('loading-screen');
    const loadingProgress = document.querySelector('.loading-progress');
    
    let progress = 0;
    const interval = setInterval(() => {
        progress += Math.random() * 20;
        if (progress > 100) progress = 100;
        loadingProgress.style.width = progress + '%';
        
        if (progress >= 100) {
            clearInterval(interval);
            setTimeout(() => {
                loadingScreen.classList.add('hidden');
                document.body.classList.add('loaded');
            }, 400);
        }
    }, 80);
});

// --- Navigation Active State ---
const sections = document.querySelectorAll('section[id]');
const navLinks = document.querySelectorAll('.nav-link');

function updateActiveNav() {
    const scrollPosition = window.scrollY + 150;
    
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

// --- Parallax Effect on Hero Image ---
gsap.to('.hero-image img', {
    scrollTrigger: {
        trigger: '.hero-section',
        start: 'top top',
        end: 'bottom top',
        scrub: 1
    },
    y: 150,
    scale: 1.1,
    ease: 'none'
});

// --- Text Reveal on Scroll ---
gsap.utils.toArray('.text-reveal').forEach((element) => {
    gsap.from(element, {
        scrollTrigger: {
            trigger: element,
            start: 'top 85%',
            toggleActions: 'play none none none'
        },
        opacity: 0,
        y: 30,
        duration: 0.8,
        ease: 'power3.out'
    });
});

// --- Hover Effects Enhancement ---
document.querySelectorAll('.event-card, .review-card, .stat-item').forEach(card => {
    card.addEventListener('mouseenter', () => {
        gsap.to(card, {
            scale: 1.03,
            duration: 0.3,
            ease: 'power2.out'
        });
    });
    
    card.addEventListener('mouseleave', () => {
        gsap.to(card, {
            scale: 1,
            duration: 0.3,
            ease: 'power2.out'
        });
    });
});

// --- Custom Cursor (Premium Touch) ---
const customCursor = document.createElement('div');
customCursor.className = 'custom-cursor';
document.body.appendChild(customCursor);

document.addEventListener('mousemove', (e) => {
    customCursor.style.left = e.clientX + 'px';
    customCursor.style.top = e.clientY + 'px';
});

document.querySelectorAll('a, button, .event-card, .review-card').forEach(el => {
    el.addEventListener('mouseenter', () => {
        customCursor.style.transform = 'translate(-50%, -50%) scale(1.5)';
        customCursor.style.opacity = '0.8';
    });
    
    el.addEventListener('mouseleave', () => {
        customCursor.style.transform = 'translate(-50%, -50%) scale(1)';
        customCursor.style.opacity = '1';
    });
});

// --- Form Submission ---
const contactForm = document.querySelector('.contact-form');
if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const submitBtn = contactForm.querySelector('.btn-submit');
        const originalText = submitBtn.textContent;
        
        submitBtn.textContent = 'Envoi en cours...';
        submitBtn.disabled = true;
        
        setTimeout(() => {
            submitBtn.textContent = 'Message envoyé !';
            submitBtn.style.background = 'linear-gradient(135deg, #00F5D4 0%, #FF2D75 100%)';
            
            setTimeout(() => {
                submitBtn.textContent = originalText;
                submitBtn.disabled = false;
                submitBtn.style.background = '';
                contactForm.reset();
            }, 2000);
        }, 1500);
    });
}

// --- 3D Model Animations ---
const modelViewers = document.querySelectorAll('model-viewer');

modelViewers.forEach((mv, index) => {
    gsap.from(mv, {
        scrollTrigger: {
            trigger: mv,
            start: 'top 85%',
            toggleActions: 'play none none none'
        },
        opacity: 0,
        scale: 0.8,
        duration: 0.8,
        delay: index * 0.2,
        ease: 'back.out(1.7)'
    });
    
    // Add subtle rotation on scroll
    gsap.to(mv, {
        scrollTrigger: {
            trigger: mv,
            start: 'top 80%',
            end: 'bottom 20%',
            scrub: 1
        },
        rotationY: 15,
        ease: 'none'
    });
});

// --- Lenis + ScrollTrigger Integration ---
lenis.on('scroll', ScrollTrigger.update);

gsap.ticker.add((time) => {
    lenis.raf(time * 1000);
});

gsap.ticker.lagSmoothing(0);

// --- Prefers Reduced Motion Check ---
if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    if (window.pJSDom && window.pJSDom.length > 0) {
        window.pJSDom[0].pJS.fn.vendors.destory();
    }
    
    customCursor.style.display = 'none';
    lenis.destroy();
}

// --- Section Title Animation ---
gsap.utils.toArray('.section-title').forEach((title) => {
    gsap.from(title, {
        scrollTrigger: {
            trigger: title,
            start: 'top 85%',
            toggleActions: 'play none none none'
        },
        opacity: 0,
        y: 40,
        duration: 0.8,
        ease: 'power3.out'
    });
});

// --- Counter Animation for Stats ---
gsap.utils.toArray('.stat-number').forEach((stat) => {
    const text = stat.textContent;
    const number = parseFloat(text.replace(/[^0-9.]/g, ''));
    if (number && !isNaN(number)) {
        ScrollTrigger.create({
            trigger: stat,
            start: 'top 85%',
            onEnter: () => {
                gsap.from(stat, {
                    textContent: 0,
                    duration: 1.5,
                    ease: 'power2.out',
                    snap: { textContent: 0.1 },
                    onUpdate: function() {
                        const current = parseFloat(this.targets()[0].textContent);
                        if (text.includes('/')) {
                            stat.textContent = current.toFixed(1) + '/5';
                        } else {
                            stat.textContent = Math.round(current);
                        }
                    }
                });
            }
        });
    }
});

console.log('ONŌ Club - Premium Nightclub Site Loaded');
/**
 * Navegação, Menu Mobile, ScrollSpy, Voltar ao Topo, Links Externos e Animações de Entrada
 */
export function initNavigation() {
    const menuIcon = document.getElementById('mobile-menu');
    const navLinks = document.getElementById('nav-links');

    const closeMenu = () => {
        if (navLinks && menuIcon && navLinks.classList.contains('active')) {
            navLinks.classList.remove('active');
            menuIcon.classList.remove('is-active');
            menuIcon.setAttribute('aria-expanded', 'false');
            menuIcon.setAttribute('aria-label', 'Abrir menu');
        }
    };

    if (menuIcon && navLinks) {
        menuIcon.addEventListener('click', () => {
            navLinks.classList.toggle('active');
            menuIcon.classList.toggle('is-active');
            const isExpanded = navLinks.classList.contains('active');
            menuIcon.setAttribute('aria-expanded', String(isExpanded));
            menuIcon.setAttribute('aria-label', isExpanded ? 'Fechar menu' : 'Abrir menu');
        });

        navLinks.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', (e) => {
                const href = link.getAttribute('href') || '';
                if (href.includes('#')) {
                    const id = href.split('#')[1];
                    const targetElement = document.getElementById(id);
                    if (targetElement) {
                        e.preventDefault();
                        const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
                        targetElement.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
                        window.history.pushState(null, '', `#${id}`);
                    }
                }
                closeMenu();
            });
        });

        document.addEventListener('click', (e) => {
            if (!navLinks.contains(e.target) && !menuIcon.contains(e.target) && navLinks.classList.contains('active')) {
                closeMenu();
            }
        });

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && navLinks.classList.contains('active')) {
                closeMenu();
                menuIcon.focus();
            }
        });

        let resizeTimer;
        window.addEventListener('resize', () => {
            clearTimeout(resizeTimer);
            resizeTimer = setTimeout(() => {
                if (window.innerWidth > 992 && navLinks.classList.contains('active')) {
                    closeMenu();
                }
            }, 250);
        });
    }

    // Segurança em links externos
    document.querySelectorAll('a[href^="http"]').forEach(link => {
        if (link.hostname !== window.location.hostname) {
            link.setAttribute('target', '_blank');
            if (!link.hasAttribute('rel')) link.setAttribute('rel', 'noopener noreferrer');
        }
    });

    // Ano dinâmico no rodapé
    const yearElement = document.getElementById('current-year');
    if (yearElement) {
        yearElement.textContent = String(new Date().getFullYear());
    }

    // Previne pulo de página em links desabilitados ou "#"
    document.addEventListener('click', (e) => {
        const link = e.target.closest('a');
        if (link && (link.getAttribute('href') === '#' || link.classList.contains('disabled'))) {
            e.preventDefault();
        }
    });

    // Voltar ao Topo + Barra de Progresso de Leitura
    const backToTopButton = document.getElementById('back-to-top');
    const readingBar = document.getElementById('reading-progress-bar');
    if (backToTopButton || readingBar) {
        let isScrolling = false;
        window.addEventListener('scroll', () => {
            if (!isScrolling) {
                window.requestAnimationFrame(() => {
                    if (backToTopButton) {
                        backToTopButton.classList.toggle('visible', window.scrollY > 300);
                    }
                    if (readingBar) {
                        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
                        const progress = docHeight > 0 ? Math.min(100, Math.max(0, (window.scrollY / docHeight) * 100)) : 0;
                        readingBar.style.width = `${progress}%`;
                    }
                    isScrolling = false;
                });
                isScrolling = true;
            }
        }, { passive: true });

        if (backToTopButton) {
            backToTopButton.addEventListener('click', (e) => {
                e.preventDefault();
                const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
                window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
            });
        }
    }

    // Animação de entrada suave
    const revealElements = document.querySelectorAll('.section-title, .card, .accordion-item, .video-card, .inclusao-card, .mostra-destaque-card');
    if (revealElements.length > 0) {
        if ('IntersectionObserver' in window) {
            const revealObserver = new IntersectionObserver((entries, observer) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('is-visible');
                        observer.unobserve(entry.target);
                    }
                });
            }, { root: null, threshold: 0.05 });
            revealElements.forEach(el => revealObserver.observe(el));
        } else {
            revealElements.forEach(el => el.classList.add('is-visible'));
        }
    }

    // ScrollSpy
    const sections = document.querySelectorAll('section[id]');
    const navLinksItems = document.querySelectorAll('.nav-links a:not(.btn-cta)');
    const navLinksMap = {};
    navLinksItems.forEach(link => {
        const href = (link.getAttribute('href') || '').split('#')[1];
        if (href) navLinksMap[href] = link;
    });

    if (sections.length > 0 && navLinksItems.length > 0 && 'IntersectionObserver' in window) {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const id = entry.target.getAttribute('id');
                    navLinksItems.forEach(link => link.classList.remove('active'));
                    if (navLinksMap[id]) navLinksMap[id].classList.add('active');
                }
            });
        }, { root: null, rootMargin: '-150px 0px -50% 0px', threshold: 0 });
        sections.forEach(section => observer.observe(section));
    }
}

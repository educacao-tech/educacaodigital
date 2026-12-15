/**
 * Carrossel de Destaques (Autoplay respeitando prefers-reduced-motion, teclado e swipe)
 */
export function initCarousel() {
    const carouselContainer = document.getElementById('destaques-carousel');
    const carouselTrack = document.getElementById('carousel-track');
    if (!carouselContainer || !carouselTrack) return;

    const slides = carouselTrack.querySelectorAll('.carousel-slide');
    const prevBtn = document.getElementById('carousel-prev-btn');
    const nextBtn = document.getElementById('carousel-next-btn');
    const dots = document.querySelectorAll('.carousel-dot');
    const currentIndexDisplay = document.getElementById('carousel-current-index');
    const progressFill = document.getElementById('carousel-progress-fill');
    const totalSlides = slides.length;

    let currentIndex = 0;
    let autoplayTimer = null;
    let isHovered = false;

    const restartProgressBar = () => {
        if (!progressFill) return;
        progressFill.classList.remove('is-running', 'is-paused');
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        void progressFill.offsetWidth;
        progressFill.classList.add('is-running');
    };

    const updateCarousel = (newIndex) => {
        if (newIndex < 0) currentIndex = totalSlides - 1;
        else if (newIndex >= totalSlides) currentIndex = 0;
        else currentIndex = newIndex;

        carouselTrack.style.transform = `translateX(-${currentIndex * 100}%)`;
        dots.forEach((dot, idx) => {
            const isActive = idx === currentIndex;
            dot.classList.toggle('active', isActive);
            dot.setAttribute('aria-selected', isActive ? 'true' : 'false');
        });
        if (currentIndexDisplay) currentIndexDisplay.textContent = String(currentIndex + 1);
        restartProgressBar();
    };

    const stopAutoplay = () => {
        if (autoplayTimer) {
            clearInterval(autoplayTimer);
            autoplayTimer = null;
        }
    };

    const startAutoplay = () => {
        stopAutoplay();
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        autoplayTimer = setInterval(() => {
            if (!isHovered) updateCarousel(currentIndex + 1);
        }, 6000);
    };

    const resetAutoplay = () => { stopAutoplay(); startAutoplay(); };

    if (prevBtn) prevBtn.addEventListener('click', () => { updateCarousel(currentIndex - 1); resetAutoplay(); });
    if (nextBtn) nextBtn.addEventListener('click', () => { updateCarousel(currentIndex + 1); resetAutoplay(); });

    dots.forEach(dot => {
        dot.addEventListener('click', () => {
            const targetIndex = parseInt(dot.getAttribute('data-index'), 10);
            if (!Number.isNaN(targetIndex)) {
                updateCarousel(targetIndex);
                resetAutoplay();
            }
        });
    });

    carouselContainer.addEventListener('mouseenter', () => {
        isHovered = true;
        if (progressFill) progressFill.classList.add('is-paused');
    });
    carouselContainer.addEventListener('mouseleave', () => {
        isHovered = false;
        if (progressFill) progressFill.classList.remove('is-paused');
    });

    carouselContainer.setAttribute('tabindex', '0');
    carouselContainer.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowLeft') { e.preventDefault(); updateCarousel(currentIndex - 1); resetAutoplay(); }
        else if (e.key === 'ArrowRight') { e.preventDefault(); updateCarousel(currentIndex + 1); resetAutoplay(); }
    });

    let touchStartX = 0;
    carouselContainer.addEventListener('touchstart', (e) => {
        touchStartX = e.changedTouches[0].screenX;
        isHovered = true;
    }, { passive: true });

    carouselContainer.addEventListener('touchend', (e) => {
        const swipeDistance = e.changedTouches[0].screenX - touchStartX;
        isHovered = false;
        if (Math.abs(swipeDistance) > 40) {
            updateCarousel(swipeDistance < 0 ? currentIndex + 1 : currentIndex - 1);
            resetAutoplay();
        }
    }, { passive: true });

    updateCarousel(0);
    startAutoplay();
}

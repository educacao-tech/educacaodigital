import { initNavigation } from './components/navigation.js';
import { initAccessibility } from './components/accessibility.js';
import { initAccordions, renderDynamicMaterials, renderDynamicActivities } from './components/accordions.js';
import { initCarousel } from './components/carousel.js';
import { initBnccSearch } from './components/bnccSearch.js';
import { applyMostraUrl, renderNewsSection } from './components/news.js';
import { initModalFocusTrap } from './components/modalFocusTrap.js';
import { initCommandPalette } from './components/commandPalette.js';
import { initMyGrade } from './components/myGrade.js';
import { initGlossary } from './components/glossary.js';
import { initCookieBanner } from './components/cookieBanner.js';
import { initAdminDashboard } from './admin/adminDashboard.js';
import { loadRemoteLinksData } from './services/apiClient.js';

document.addEventListener('DOMContentLoaded', () => {
    initNavigation();
    initAccessibility();
    initAccordions();
    renderDynamicMaterials();
    renderDynamicActivities();
    initCarousel();
    initBnccSearch();
    applyMostraUrl();
    renderNewsSection();
    initModalFocusTrap();
    initCommandPalette();
    initMyGrade();
    initGlossary();
    initCookieBanner();
    initAdminDashboard();

    loadRemoteLinksData(() => {
        renderDynamicMaterials();
        renderDynamicActivities();
    });

    // Registro PWA Service Worker (cache offline das 41 habilidades BNCC e shell do portal)
    if ('serviceWorker' in navigator && (window.location.protocol === 'https:' || window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')) {
        navigator.serviceWorker.register('./sw.js').catch(() => {
            // Falha silenciosa em ambientes restritos (ex: iframes cross-origin)
        });
    }
});

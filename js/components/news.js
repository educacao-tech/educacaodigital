import { DEFAULT_MOSTRA_URL } from '../data/defaultPortalData.js';
import { getStoredMostraUrl, getStoredNews } from '../services/storageService.js';
import { escapeHtml, sanitizeUrl } from '../utils/security.js';

export function applyMostraUrl(url = getStoredMostraUrl()) {
    const safeUrl = sanitizeUrl(url);
    const finalUrl = safeUrl !== '#' ? safeUrl : DEFAULT_MOSTRA_URL;
    document.querySelectorAll('[data-mostra-link="true"]').forEach(link => {
        link.setAttribute('href', finalUrl);
    });
}

export function renderNewsSection() {
    const grid = document.getElementById('news-editorial-grid');
    if (!grid) return;

    const newsList = getStoredNews();
    grid.innerHTML = newsList.map((item, idx) => {
        const safeUrl = sanitizeUrl(item.url);
        const isExternal = safeUrl.startsWith('http://') || safeUrl.startsWith('https://');
        const targetAttr = isExternal ? ' target="_blank" rel="noopener noreferrer"' : '';
        const featuredClass = idx === 0 ? ' news-card-featured' : '';
        const newBadge = idx === 0 ? '<span class="news-updated-badge">Atualizado</span>' : '';
        return `
            <article class="news-card${featuredClass}">
                <div class="news-card-meta">
                    <span class="news-category">${escapeHtml(item.categoria)}</span>
                    ${newBadge}
                    <span class="news-date">${escapeHtml(item.data)}</span>
                </div>
                <h3 class="news-title">${escapeHtml(item.titulo)}</h3>
                <p class="news-summary">${escapeHtml(item.resumo)}</p>
                <a href="${escapeHtml(safeUrl)}"${targetAttr} class="news-link">
                    ${escapeHtml(item.cta || 'Leia mais')} →
                </a>
            </article>
        `;
    }).join('');
}

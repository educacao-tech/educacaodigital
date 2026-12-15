import { getStoredMaterials, getStoredActivities } from '../services/storageService.js';
import { copyToClipboard } from './toast.js';
import { sanitizeUrl } from '../utils/security.js';
import { trackEvent } from '../services/analytics.js';

const DOWNLOAD_SVG_ICON = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>';
const COPY_SVG_ICON = '<svg class="copy-icon" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>';
const CHECK_SVG_ICON = '<svg class="check-icon" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>';
const WHATSAPP_SVG_ICON = '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>';

function setupBimestreCopyButton(btn, url, isAvailable, labelInfo) {
    let parent = btn.parentElement;
    if (!parent || !parent.classList.contains('bimestre-group')) {
        parent = document.createElement('div');
        parent.className = 'bimestre-group';
        btn.parentNode.insertBefore(parent, btn);
        parent.appendChild(btn);
    }

    let copyBtn = parent.querySelector('.btn-copy-link');
    if (!copyBtn) {
        copyBtn = document.createElement('button');
        copyBtn.className = 'btn-copy-link';
        copyBtn.setAttribute('type', 'button');
        copyBtn.innerHTML = COPY_SVG_ICON;
        parent.appendChild(copyBtn);
    }

    if (isAvailable && url && url !== '#') {
        copyBtn.style.display = 'inline-flex';
        copyBtn.setAttribute('title', `Copiar link do ${labelInfo} para WhatsApp`);
        copyBtn.setAttribute('aria-label', `Copiar link do ${labelInfo}`);
        copyBtn.onclick = async (e) => {
            e.preventDefault();
            e.stopPropagation();
            const copied = await copyToClipboard(url, `Link do ${labelInfo} copiado! Pronto para colar no WhatsApp.`);
            if (copied) {
                trackEvent('copy_material_link', { material: labelInfo });
                copyBtn.classList.add('copied');
                copyBtn.innerHTML = CHECK_SVG_ICON;
                setTimeout(() => {
                    copyBtn.classList.remove('copied');
                    copyBtn.innerHTML = COPY_SVG_ICON;
                }, 2000);
            }
        };
    } else {
        copyBtn.style.display = 'none';
    }

    let waLink = parent.querySelector('.btn-whatsapp-link');
    if (!waLink) {
        waLink = document.createElement('a');
        waLink.className = 'btn-whatsapp-link';
        waLink.setAttribute('target', '_blank');
        waLink.setAttribute('rel', 'noopener noreferrer');
        waLink.innerHTML = WHATSAPP_SVG_ICON;
        parent.appendChild(waLink);
    }

    if (isAvailable && url && url !== '#') {
        const shareText = encodeURIComponent(`${labelInfo} — EduMídia Batatais:\n${url}`);
        waLink.style.display = 'inline-flex';
        waLink.setAttribute('href', `https://wa.me/?text=${shareText}`);
        waLink.setAttribute('title', `Compartilhar ${labelInfo} no WhatsApp`);
        waLink.setAttribute('aria-label', `Compartilhar ${labelInfo} no WhatsApp`);
        waLink.onclick = () => trackEvent('share_whatsapp', { material: labelInfo });
    } else {
        waLink.style.display = 'none';
        waLink.setAttribute('href', '#');
    }
}

function updateBimestreButtonState(btn, isAvailable, url) {
    const safeUrl = sanitizeUrl(url);
    if (isAvailable && safeUrl !== '#') {
        btn.classList.remove('disabled');
        btn.setAttribute('href', safeUrl);
        btn.setAttribute('target', '_blank');
        btn.setAttribute('rel', 'noopener noreferrer');
        btn.removeAttribute('tabindex');
        btn.removeAttribute('aria-disabled');
        if (!btn.querySelector('svg')) {
            btn.insertAdjacentHTML('beforeend', DOWNLOAD_SVG_ICON);
        }
    } else {
        btn.classList.add('disabled');
        btn.setAttribute('href', '#');
        btn.setAttribute('aria-disabled', 'true');
        btn.setAttribute('tabindex', '-1');
        btn.removeAttribute('target');
        btn.removeAttribute('rel');
        btn.querySelector('svg')?.remove();
    }
}

function renderSectionAccordions(sectionSelector, items, labelPrefix) {
    const container = document.querySelector(`${sectionSelector} .accordion-container`);
    if (!container) return;

    container.querySelectorAll('.accordion-item').forEach((item, index) => {
        const attrAno = item.getAttribute('data-ano');
        const anoNum = attrAno ? parseInt(attrAno, 10) : (index + 1);
        const buttons = item.querySelectorAll('.btn-bimestre');
        let availableCount = 0;

        buttons.forEach((btn, bIndex) => {
            const bimestreNum = bIndex + 1;
            const entry = items.find(m => m.ano === anoNum && m.bimestre === bimestreNum);
            const anoText = anoNum === 6 ? '1º ao 5º Ano (Geral)' : `${anoNum}º Ano`;
            const labelInfo = `${labelPrefix} ${anoText} (${bimestreNum}º Bimestre)`;

            if (entry) {
                const isAvailable = entry.status === 'active' && entry.url && entry.url !== '#';
                if (isAvailable) availableCount++;
                updateBimestreButtonState(btn, isAvailable, entry.url);
                btn.onclick = isAvailable ? () => trackEvent('open_material', { material: labelInfo }) : null;
                setupBimestreCopyButton(btn, sanitizeUrl(entry.url), isAvailable, labelInfo);
            }
        });

        // Substitui emoji por badge tipográfico uniforme (1º..5º e 1º–5º) e adiciona contador de disponibilidade
        const iconEl = item.querySelector('.accordion-icon');
        if (iconEl && anoNum >= 1 && anoNum <= 6) {
            iconEl.textContent = anoNum === 6 ? '1º–5º' : `${anoNum}º`;
            iconEl.classList.add('accordion-icon-num');
            if (anoNum === 6) iconEl.classList.add('accordion-icon-geral');
        }

        const header = item.querySelector('.accordion-header');
        if (header) {
            let countPill = header.querySelector('.accordion-count-pill');
            if (!countPill) {
                countPill = document.createElement('span');
                countPill.className = 'accordion-count-pill';
                const chevron = header.querySelector('.accordion-chevron');
                header.insertBefore(countPill, chevron || null);
            }
            if (availableCount === 0) {
                countPill.textContent = 'Em breve';
            } else if (availableCount === 1) {
                countPill.textContent = `1 de ${buttons.length} disponível`;
            } else {
                countPill.textContent = `${availableCount} de ${buttons.length} disponíveis`;
            }
            countPill.classList.toggle('has-active', availableCount > 0);
        }
    });
}

export const renderDynamicMaterials = () => renderSectionAccordions('#planejamentos', getStoredMaterials(), 'Planejamento');
export const renderDynamicActivities = () => renderSectionAccordions('#atividades', getStoredActivities(), 'Atividade');

export function initAccordions() {
    const accordions = document.querySelectorAll('.accordion-item');
    accordions.forEach(accordion => {
        const summary = accordion.querySelector('summary');
        const content = accordion.querySelector('.accordion-content');
        if (!summary || !content) return;

        summary.addEventListener('click', (e) => {
            e.preventDefault();
            if (accordion.classList.contains('is-animating')) return;

            accordions.forEach(other => {
                if (other !== accordion && other.open) {
                    const otherContent = other.querySelector('.accordion-content');
                    other.classList.add('is-animating');
                    otherContent.style.maxHeight = `${otherContent.scrollHeight}px`;
                    otherContent.offsetHeight;
                    other.classList.remove('is-open');
                    otherContent.style.maxHeight = '0px';
                    otherContent.addEventListener('transitionend', () => {
                        other.removeAttribute('open');
                        other.classList.remove('is-animating');
                    }, { once: true });
                }
            });

            if (accordion.open) {
                accordion.classList.remove('is-open');
                accordion.classList.add('is-animating');
                content.style.maxHeight = `${content.scrollHeight}px`;
                content.offsetHeight;
                requestAnimationFrame(() => { content.style.maxHeight = '0px'; });
                content.addEventListener('transitionend', () => {
                    accordion.removeAttribute('open');
                    accordion.classList.remove('is-animating');
                }, { once: true });
            } else {
                accordion.classList.add('is-animating');
                accordion.setAttribute('open', '');
                accordion.classList.add('is-open');
                requestAnimationFrame(() => {
                    content.style.maxHeight = `${content.scrollHeight + 60}px`;
                });
                content.addEventListener('transitionend', () => {
                    accordion.classList.remove('is-animating');
                    content.style.maxHeight = 'none';
                }, { once: true });
            }
        });
    });

    // Filtro rápido por Bimestre
    document.querySelectorAll('.bimestre-filter-bar').forEach(bar => {
        const targetSection = document.getElementById(bar.getAttribute('data-target-section'));
        if (!targetSection) return;

        bar.querySelectorAll('.bimestre-filter-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                bar.querySelectorAll('.bimestre-filter-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                const selectedBim = btn.getAttribute('data-bimestre');
                trackEvent('filter_bimestre', { section: bar.getAttribute('data-target-section'), bimestre: selectedBim });

                targetSection.querySelectorAll('.accordion-item').forEach(item => {
                    const content = item.querySelector('.accordion-content');
                    const groups = content
                        ? Array.from(content.children).filter(el => el.classList.contains('bimestre-group') || el.matches('a.btn-bimestre'))
                        : [];

                    if (selectedBim === 'all') {
                        groups.forEach(el => { el.style.display = ''; });
                        if (content) {
                            content.classList.remove('is-filtered-single');
                            content.style.maxHeight = '0px';
                        }
                        item.removeAttribute('open');
                        item.classList.remove('is-open');
                    } else {
                        groups.forEach((el, idx) => {
                            const text = el.textContent || '';
                            const matches = text.includes(`${selectedBim}º Bimestre`) || (idx + 1) === parseInt(selectedBim, 10);
                            el.style.display = matches ? '' : 'none';
                        });
                        item.setAttribute('open', '');
                        item.classList.add('is-open');
                        if (content) {
                            content.classList.add('is-filtered-single');
                            content.style.maxHeight = 'none';
                        }
                    }
                });
            });
        });
    });
}

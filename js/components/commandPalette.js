import { BNCC_HABILIDADES } from '../data/bnccSkills.js';
import { getStoredNews, getStoredMostraUrl } from '../services/storageService.js';
import { escapeHtml, sanitizeUrl } from '../utils/security.js';

/**
 * Command Palette Global (Ctrl+K / ⌘K) estilo Linear / Vercel / Stripe
 * Busca unificada em Habilidades BNCC, Notícias, Planejamentos, Atividades e Ações Rápidas
 */
export function initCommandPalette() {
    const modal = document.getElementById('cmd-palette-modal');
    const input = document.getElementById('cmd-palette-input');
    const resultsEl = document.getElementById('cmd-palette-results');
    const openBtn = document.getElementById('open-cmd-palette-btn');
    const closeBtn = document.getElementById('cmd-palette-close');

    if (!modal || !input || !resultsEl) return;

    let selectedIdx = 0;
    let currentMatches = [];

    const buildIndex = () => {
        const mostraUrl = getStoredMostraUrl();
        const quickItems = [
            { type: 'Seção', title: 'Planejamentos Anuais (1º ao 5º Ano EF1)', desc: 'Roteiros pedagógicos organizados por ano e bimestre', url: '#planejamentos' },
            { type: 'Seção', title: 'Atividades Práticas (EF1)', desc: 'Sugestões práticas e desplugadas para sala de aula', url: '#atividades' },
            { type: 'Mostra', title: 'Mostra de Atividades — Encontro Formativo', desc: 'Pasta oficial no Google Drive com registros formativos', url: mostraUrl },
            { type: 'Seção', title: 'Últimas Notícias e Comunicados', desc: 'Avisos oficiais da Educação Digital de Batatais', url: '#noticias' },
            { type: 'Documento', title: 'Currículo EF1 (PDF Oficial)', desc: 'Documento orientador de Educação Digital e Midiática', url: 'https://drive.google.com/file/d/1UHh3iLtP54oTOKOUK-8CGi44D_cobQwI/view?usp=sharing' },
            { type: 'Acervo', title: 'Livros Didáticos (Google Drive)', desc: 'Coleções didáticas selecionadas para 1º ao 5º ano', url: 'https://drive.google.com/drive/folders/177WODrM4SrMP3Hjqtmz4akIFkQHRS0rB?usp=sharing' },
            { type: 'Seção', title: 'BNCC Computação — Vídeos Explicativos', desc: 'Playlist e aulas práticas de formação', url: '#bncc-videos' },
            { type: 'Glossário', title: 'Glossário de Educação Digital e Midiática', desc: 'Algoritmo, Decomposição, ECA Digital, LGPD e mais', url: '#glossario' },
            { type: 'Seção', title: 'Inclusão, Acessibilidade e LGPD', desc: 'Tecnologias assistivas, Marco Civil e cultura antibullying', url: '#inclusao' }
        ];

        const newsItems = getStoredNews().map(n => ({
            type: 'Notícia',
            title: n.titulo,
            desc: `${n.categoria} • ${n.data}`,
            url: n.url
        }));

        const bnccItems = BNCC_HABILIDADES.map(h => ({
            type: `BNCC ${h.ano}`,
            title: `${h.codigo} — ${h.eixo}`,
            desc: h.descricao,
            url: '#busca-bncc',
            bnccCode: h.codigo
        }));

        return [...quickItems, ...newsItems, ...bnccItems];
    };

    const closePalette = () => {
        modal.classList.remove('active');
        modal.setAttribute('aria-hidden', 'true');
    };

    const openPalette = () => {
        modal.classList.add('active');
        modal.setAttribute('aria-hidden', 'false');
        input.value = '';
        selectedIdx = 0;
        renderResults('');
        requestAnimationFrame(() => input.focus());
    };

    const navigateToItem = (item) => {
        if (!item) return;
        closePalette();
        const safeUrl = sanitizeUrl(item.url);

        if (item.bnccCode) {
            const bnccInput = document.getElementById('bncc-search-input');
            if (bnccInput) {
                bnccInput.value = item.bnccCode;
                bnccInput.dispatchEvent(new Event('input', { bubbles: true }));
            }
        }

        if (safeUrl.startsWith('#')) {
            const target = document.getElementById(safeUrl.slice(1));
            if (target) {
                const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
                target.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
            }
        } else if (safeUrl !== '#') {
            window.open(safeUrl, '_blank', 'noopener,noreferrer');
        }
    };

    const updateSelection = () => {
        resultsEl.querySelectorAll('.cmd-item').forEach((el, idx) => {
            el.classList.toggle('selected', idx === selectedIdx);
            if (idx === selectedIdx) el.scrollIntoView({ block: 'nearest' });
        });
    };

    const renderResults = (query) => {
        const term = query.trim().toLowerCase();
        const items = buildIndex();
        currentMatches = items
            .filter(i => !term || `${i.type} ${i.title} ${i.desc}`.toLowerCase().includes(term))
            .slice(0, 10);

        selectedIdx = 0;

        if (currentMatches.length === 0) {
            resultsEl.innerHTML = '<div class="cmd-empty">Nenhum resultado encontrado para sua busca.</div>';
            return;
        }

        resultsEl.innerHTML = currentMatches.map((item, idx) => `
            <button type="button" class="cmd-item${idx === 0 ? ' selected' : ''}" data-idx="${idx}">
                <span class="cmd-tag">${escapeHtml(item.type)}</span>
                <span class="cmd-item-text">
                    <strong>${escapeHtml(item.title)}</strong>
                    <small>${escapeHtml(item.desc.length > 110 ? item.desc.slice(0, 110) + '...' : item.desc)}</small>
                </span>
            </button>
        `).join('');

        resultsEl.querySelectorAll('.cmd-item').forEach(btn => {
            btn.addEventListener('click', () => {
                const idx = Number(btn.getAttribute('data-idx'));
                navigateToItem(currentMatches[idx]);
            });
        });
    };

    if (openBtn) openBtn.addEventListener('click', openPalette);
    if (closeBtn) closeBtn.addEventListener('click', closePalette);
    modal.addEventListener('click', (e) => {
        if (e.target === modal) closePalette();
    });

    input.addEventListener('input', () => renderResults(input.value));
    input.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowDown') {
            e.preventDefault();
            if (currentMatches.length) {
                selectedIdx = (selectedIdx + 1) % currentMatches.length;
                updateSelection();
            }
        } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            if (currentMatches.length) {
                selectedIdx = (selectedIdx - 1 + currentMatches.length) % currentMatches.length;
                updateSelection();
            }
        } else if (e.key === 'Enter') {
            e.preventDefault();
            if (currentMatches[selectedIdx]) navigateToItem(currentMatches[selectedIdx]);
        }
    });

    document.addEventListener('keydown', (e) => {
        if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
            e.preventDefault();
            if (modal.classList.contains('active')) closePalette();
            else openPalette();
        }
    });
}

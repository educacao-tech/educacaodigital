import { BNCC_HABILIDADES } from '../data/bnccSkills.js';
import { escapeHtml } from '../utils/security.js';
import { copyToClipboard, showToast } from './toast.js';
import { trackEvent } from '../services/analytics.js';

const BNCC_PAGE_SIZE = 9;

export function initBnccSearch() {
    const bnccSearchInput = document.getElementById('bncc-search-input');
    const bnccSearchClear = document.getElementById('bncc-search-clear');
    const bnccCardsGrid = document.getElementById('bncc-cards-grid');
    const bnccFilterChips = document.getElementById('bncc-filter-chips');
    const bnccCountVisible = document.getElementById('bncc-count-visible');
    const bnccCountTotal = document.getElementById('bncc-count-total');
    const bnccPagination = document.getElementById('bncc-pagination');
    const bnccPrintBtn = document.getElementById('bncc-print-btn');

    // Montador de Plano de Aula
    const planBar = document.getElementById('bncc-plan-builder-bar');
    const planCountEl = document.getElementById('bncc-plan-selected-count');
    const openPlanBtn = document.getElementById('bncc-open-plan-btn');
    const clearPlanBtn = document.getElementById('bncc-clear-plan-btn');
    const planModal = document.getElementById('lesson-plan-modal');
    const planCloseBtn = document.getElementById('lesson-plan-close');
    const planCancelBtn = document.getElementById('lesson-plan-cancel-btn');
    const planPreviewArea = document.getElementById('lesson-plan-preview');
    const planCopyBtn = document.getElementById('lesson-plan-copy-btn');
    const planPrintBtn = document.getElementById('lesson-plan-print-btn');
    const planSchoolInput = document.getElementById('plan-school-input');
    const planTopicInput = document.getElementById('plan-topic-input');
    const planBimestreSelect = document.getElementById('plan-bimestre-select');

    if (!bnccCardsGrid) return;

    let activeFilter = 'all';
    let currentPage = 1;
    let lastFiltered = BNCC_HABILIDADES;
    const selectedCodes = new Set();

    const updatePlanBar = () => {
        if (!planBar || !planCountEl) return;
        const count = selectedCodes.size;
        planCountEl.textContent = String(count);
        planBar.classList.toggle('is-hidden', count === 0);
    };

    const buildLessonPlanText = () => {
        const chosen = BNCC_HABILIDADES.filter(h => selectedCodes.has(h.codigo));
        const escola = (planSchoolInput?.value || '').trim() || 'EMEB ___________________________';
        const tema = (planTopicInput?.value || '').trim() || 'Educação Digital e Midiática na Prática';
        const bimestre = planBimestreSelect?.value || '1º Bimestre';
        const anos = [...new Set(chosen.map(h => h.ano))].join(', ') || 'EF1';
        const eixos = [...new Set(chosen.map(h => h.eixo))].join(' • ') || 'BNCC Computação';

        const skillsBlock = chosen.map((h, i) =>
            `${i + 1}. [${h.codigo}] (${h.ano} — ${h.eixo})\n   ${h.descricao}\n   Sugestão prática: ${h.exemplo}`
        ).join('\n\n');

        return [
            'PREFEITURA MUNICIPAL DA ESTÂNCIA TURÍSTICA DE BATATAIS',
            'SECRETARIA MUNICIPAL DE EDUCAÇÃO — EDUCAÇÃO DIGITAL E MIDIÁTICA',
            '================================================================',
            `PLANO DE AULA — ${tema.toUpperCase()}`,
            `Escola: ${escola}`,
            `Ano(s)/Turma: ${anos} | Período: ${bimestre}`,
            `Eixo(s) BNCC: ${eixos}`,
            '',
            '1. HABILIDADES DA BNCC COMPUTAÇÃO SELECIONADAS',
            '----------------------------------------------------------------',
            skillsBlock || '(Nenhuma habilidade selecionada)',
            '',
            '2. OBJETIVOS DE APRENDIZAGEM',
            '----------------------------------------------------------------',
            '- Desenvolver as competências digitais e de pensamento computacional previstas nas habilidades acima.',
            '- Promover uso crítico, ético, criativo e seguro das tecnologias no ambiente escolar.',
            '',
            '3. METODOLOGIA / DESENVOLVIMENTO DA AULA',
            '----------------------------------------------------------------',
            '- Acolhimento e problematização inicial (10 min)',
            '- Atividade prática / desplugada ou em laboratório (25 min)',
            '- Socialização das soluções e fechamento coletivo (15 min)',
            '',
            '4. RECURSOS DIDÁTICOS',
            '----------------------------------------------------------------',
            '- Materiais impressos/desplugados, lousa, tablets ou computadores da escola.',
            '',
            '5. AVALIAÇÃO',
            '----------------------------------------------------------------',
            '- Observação da participação, resolução colaborativa de problemas e registro das produções dos estudantes.'
        ].join('\n');
    };

    const refreshPlanPreview = () => {
        if (planPreviewArea) planPreviewArea.value = buildLessonPlanText();
    };

    const renderPagination = (totalItems) => {
        if (!bnccPagination) return;
        const totalPages = Math.ceil(totalItems / BNCC_PAGE_SIZE);
        if (totalPages <= 1) {
            bnccPagination.innerHTML = '';
            bnccPagination.style.display = 'none';
            return;
        }
        bnccPagination.style.display = 'flex';

        let htmlBtns = `<button type="button" class="bncc-page-btn" data-page="${currentPage - 1}" ${currentPage === 1 ? 'disabled' : ''} aria-label="Página anterior">← Anterior</button>`;
        for (let p = 1; p <= totalPages; p++) {
            const activeClass = p === currentPage ? ' active' : '';
            const ariaCurrent = p === currentPage ? ' aria-current="page"' : '';
            htmlBtns += `<button type="button" class="bncc-page-btn${activeClass}" data-page="${p}"${ariaCurrent}>${p}</button>`;
        }
        htmlBtns += `<button type="button" class="bncc-page-btn" data-page="${currentPage + 1}" ${currentPage === totalPages ? 'disabled' : ''} aria-label="Próxima página">Próxima →</button>`;

        bnccPagination.innerHTML = htmlBtns;
        bnccPagination.querySelectorAll('.bncc-page-btn:not([disabled])').forEach(btn => {
            btn.addEventListener('click', () => {
                const targetPage = Number(btn.getAttribute('data-page'));
                if (targetPage >= 1 && targetPage <= totalPages) {
                    currentPage = targetPage;
                    renderCards();
                    const section = document.getElementById('busca-bncc');
                    if (section) {
                        const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
                        section.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
                    }
                }
            });
        });
    };

    const renderCards = () => {
        const query = (bnccSearchInput ? bnccSearchInput.value : '').toLowerCase().trim();
        const filtered = BNCC_HABILIDADES.filter(item => {
            const matchesFilter = activeFilter === 'all' || item.ano === activeFilter || item.eixo === activeFilter;
            if (!matchesFilter) return false;
            if (!query) return true;
            return (
                item.codigo.toLowerCase().includes(query) ||
                item.ano.toLowerCase().includes(query) ||
                item.eixo.toLowerCase().includes(query) ||
                item.descricao.toLowerCase().includes(query) ||
                item.exemplo.toLowerCase().includes(query)
            );
        });

        if (bnccCountTotal) bnccCountTotal.textContent = String(BNCC_HABILIDADES.length);
        if (bnccCountVisible) bnccCountVisible.textContent = String(filtered.length);
        lastFiltered = filtered;

        const totalPages = Math.max(1, Math.ceil(filtered.length / BNCC_PAGE_SIZE));
        if (currentPage > totalPages) currentPage = 1;

        if (filtered.length === 0) {
            renderPagination(0);
            bnccCardsGrid.innerHTML = `
                <div style="grid-column: 1 / -1; text-align: center; padding: 3rem 1rem; background: var(--white); border-radius: var(--radius-lg); border: 1px dashed var(--border-color);">
                    <span style="font-size: 2.5rem; display: block; margin-bottom: 0.5rem;">🔍</span>
                    <h3 style="margin-bottom: 0.5rem;">Nenhuma habilidade encontrada</h3>
                    <p style="color: #64748b; font-size: 0.9rem;">Tente pesquisar por outros termos como "EF01CO01", "algoritmos", "segurança" ou selecione outro ano.</p>
                </div>
            `;
            return;
        }

        const startIdx = (currentPage - 1) * BNCC_PAGE_SIZE;
        const paginated = filtered.slice(startIdx, startIdx + BNCC_PAGE_SIZE);
        renderPagination(filtered.length);

        bnccCardsGrid.innerHTML = paginated.map(item => {
            const isSelected = selectedCodes.has(item.codigo);
            const eixoKey = item.eixo === 'Pensamento Computacional' ? 'pc' : (item.eixo === 'Mundo Digital' ? 'md' : 'cd');
            return `
            <div class="bncc-skill-card${isSelected ? ' is-selected-for-plan' : ''}" data-eixo="${eixoKey}">
                <div>
                    <div class="bncc-card-header">
                        <span class="bncc-code-tag">${escapeHtml(item.codigo)}</span>
                        <span class="bncc-ano-tag">${escapeHtml(item.ano)}</span>
                    </div>
                    <div class="bncc-eixo-badge">
                        <span>• ${escapeHtml(item.eixo)}</span>
                    </div>
                    <h4>${escapeHtml(item.descricao)}</h4>
                    <div class="bncc-skill-exemplo">
                        <strong>Exemplo prático:</strong> ${escapeHtml(item.exemplo)}
                    </div>
                </div>
                <div class="bncc-card-footer bncc-card-actions">
                    <button type="button" class="btn-select-plan${isSelected ? ' active' : ''}" data-select-code="${escapeHtml(item.codigo)}" aria-pressed="${isSelected ? 'true' : 'false'}" title="Incluir habilidade no Montador de Plano de Aula">
                        ${isSelected ? '✓ No Plano' : '+ Plano'}
                    </button>
                    <button type="button" class="btn-copy-code" data-copy-text="${escapeHtml(item.codigo)}" title="Copiar apenas o código">
                        <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>
                        Código
                    </button>
                    <button type="button" class="btn-copy-code btn-copy-full" data-copy-text="${escapeHtml(item.codigo + ' - ' + item.descricao)}" title="Copiar código e descrição completa">
                        <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
                        Copiar
                    </button>
                </div>
            </div>
        `;
        }).join('');

        bnccCardsGrid.querySelectorAll('.btn-select-plan').forEach(btn => {
            btn.addEventListener('click', () => {
                const code = btn.getAttribute('data-select-code');
                if (!code) return;
                if (selectedCodes.has(code)) {
                    selectedCodes.delete(code);
                } else {
                    selectedCodes.add(code);
                    showToast(`${code} adicionada ao Plano de Aula!`, '📝');
                }
                updatePlanBar();
                renderCards();
            });
        });

        bnccCardsGrid.querySelectorAll('.btn-copy-code').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const buttonEl = e.currentTarget;
                const copyText = buttonEl.getAttribute('data-copy-text');
                if (copyText) {
                    copyToClipboard(copyText, 'Habilidade copiada para o plano de aula!');
                    trackEvent('copy_bncc_skill', { code: copyText.slice(0, 8) });
                    const originalText = buttonEl.innerHTML;
                    buttonEl.innerHTML = '✅ Copiado!';
                    buttonEl.style.background = '#16a34a';
                    buttonEl.style.color = '#ffffff';
                    setTimeout(() => {
                        buttonEl.innerHTML = originalText;
                        buttonEl.style.background = '';
                        buttonEl.style.color = '';
                    }, 1800);
                }
            });
        });
    };

    // Eventos do Montador de Plano de Aula
    const closePlanModal = () => {
        if (!planModal) return;
        planModal.classList.remove('active');
        planModal.setAttribute('aria-hidden', 'true');
    };

    if (openPlanBtn && planModal) {
        openPlanBtn.addEventListener('click', () => {
            refreshPlanPreview();
            trackEvent('generate_lesson_plan', { skills_count: selectedCodes.size });
            planModal.classList.add('active');
            planModal.setAttribute('aria-hidden', 'false');
        });
    }
    if (clearPlanBtn) {
        clearPlanBtn.addEventListener('click', () => {
            selectedCodes.clear();
            updatePlanBar();
            renderCards();
            showToast('Seleção do plano de aula limpa.', '🧹');
        });
    }
    if (planCloseBtn) planCloseBtn.addEventListener('click', closePlanModal);
    if (planCancelBtn) planCancelBtn.addEventListener('click', closePlanModal);
    [planSchoolInput, planTopicInput, planBimestreSelect].forEach(el => {
        if (el) el.addEventListener('input', refreshPlanPreview);
    });
    if (planCopyBtn && planPreviewArea) {
        planCopyBtn.addEventListener('click', () => copyToClipboard(planPreviewArea.value, 'Plano de Aula copiado! Cole direto no Docs ou Word.'));
    }
    if (planPrintBtn && planPreviewArea) {
        planPrintBtn.addEventListener('click', () => {
            const win = window.open('', '_blank', 'width=850,height=700');
            if (!win) return;
            win.document.write(`<!DOCTYPE html><html lang="pt-BR"><head><meta charset="UTF-8"><title>Plano de Aula — EduMídia Batatais</title><style>body{font-family:Arial,sans-serif;padding:28px;color:#1f2937;line-height:1.55;white-space:pre-wrap;font-size:13px;}</style></head><body>${escapeHtml(planPreviewArea.value)}</body></html>`);
            win.document.close();
            win.focus();
            win.print();
        });
    }

    if (bnccSearchInput) {
        bnccSearchInput.addEventListener('input', () => {
            if (bnccSearchClear) bnccSearchClear.style.display = bnccSearchInput.value.length > 0 ? 'block' : 'none';
            currentPage = 1;
            renderCards();
        });
    }

    if (bnccSearchClear) {
        bnccSearchClear.addEventListener('click', () => {
            if (bnccSearchInput) bnccSearchInput.value = '';
            bnccSearchClear.style.display = 'none';
            currentPage = 1;
            renderCards();
            if (bnccSearchInput) bnccSearchInput.focus();
        });
    }

    if (bnccFilterChips) {
        bnccFilterChips.addEventListener('click', (e) => {
            const chip = e.target.closest('.bncc-chip');
            if (!chip) return;
            bnccFilterChips.querySelectorAll('.bncc-chip').forEach(c => c.classList.remove('active'));
            chip.classList.add('active');
            activeFilter = chip.getAttribute('data-filter') || 'all';
            currentPage = 1;
            renderCards();
        });
    }

    if (bnccPrintBtn) {
        bnccPrintBtn.addEventListener('click', () => {
            trackEvent('print_bncc', { filter: activeFilter, count: lastFiltered.length });
            const printWin = window.open('', '_blank', 'width=900,height=700');
            if (!printWin) return;
            const filterLabel = activeFilter === 'all' ? 'Todos os Anos (1º ao 5º Ano EF1)' : activeFilter;
            const rowsHtml = lastFiltered.map(item => `
                <div class="skill">
                    <div class="meta"><strong>${escapeHtml(item.codigo)}</strong> • ${escapeHtml(item.ano)} • ${escapeHtml(item.eixo)}</div>
                    <p class="desc">${escapeHtml(item.descricao)}</p>
                    <p class="ex"><em>Exemplo prático:</em> ${escapeHtml(item.exemplo)}</p>
                </div>
            `).join('');

            printWin.document.write(`<!DOCTYPE html><html lang="pt-BR"><head><meta charset="UTF-8"><title>Habilidades BNCC Computação — Batatais</title>
            <style>
                body { font-family: Arial, sans-serif; color: #1f2937; padding: 24px; line-height: 1.5; }
                header { border-bottom: 3px solid #383d7f; padding-bottom: 12px; margin-bottom: 18px; }
                h1 { font-size: 18px; color: #383d7f; margin: 0 0 4px; text-transform: uppercase; }
                .sub { font-size: 12px; color: #4d4d4d; margin: 0; }
                .skill { border: 1px solid #dadada; border-left: 4px solid #913032; border-radius: 6px; padding: 10px 14px; margin-bottom: 10px; page-break-inside: avoid; }
                .meta { font-size: 12px; color: #383d7f; margin-bottom: 4px; }
                .desc { font-size: 13px; margin: 0 0 4px; }
                .ex { font-size: 12px; color: #4d4d4d; margin: 0; }
            </style></head><body>
            <header>
                <h1>Prefeitura Municipal de Batatais — Educação Digital e Midiática</h1>
                <p class="sub">BNCC Computação • Filtro: ${escapeHtml(filterLabel)} • Total: ${lastFiltered.length} habilidade(s)</p>
            </header>
            ${rowsHtml}
            </body></html>`);
            printWin.document.close();
            printWin.focus();
            printWin.print();
        });
    }

    updatePlanBar();
    renderCards();
}

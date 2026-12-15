import { showToast } from './toast.js';
import { trackEvent } from '../services/analytics.js';

const STORAGE_KEY = 'edumidia_my_grade';

/**
 * Seletor "Minha Turma" (1º ao 5º Ano) salvo no localStorage.
 * Abre automaticamente o ano escolhido em Planejamentos/Atividades e pré-filtra a Busca BNCC.
 */
export function initMyGrade() {
    const bar = document.getElementById('my-grade-bar');
    if (!bar) return;

    const buttons = bar.querySelectorAll('.my-grade-btn');

    const applyGradePreference = (grade, notify = false) => {
        buttons.forEach(btn => {
            const isSelected = btn.getAttribute('data-grade') === grade;
            btn.classList.toggle('active', isSelected);
            btn.setAttribute('aria-pressed', isSelected ? 'true' : 'false');
        });

        // Abre apenas o ano escolhido em Planejamentos e Atividades
        ['planejamentos', 'atividades'].forEach(sectionId => {
            const section = document.getElementById(sectionId);
            if (!section) return;
            section.querySelectorAll('.accordion-item').forEach(item => {
                const content = item.querySelector('.accordion-content');
                const matches = grade !== 'all' && item.getAttribute('data-ano') === grade;
                if (matches) {
                    item.setAttribute('open', '');
                    item.classList.add('is-open');
                    if (content) content.style.maxHeight = 'none';
                } else {
                    item.removeAttribute('open');
                    item.classList.remove('is-open');
                    if (content) content.style.maxHeight = '0px';
                }
            });
        });

        // Sincroniza filtro na Busca BNCC
        const bnccChips = document.getElementById('bncc-filter-chips');
        if (bnccChips) {
            const targetFilter = grade === 'all' ? 'all' : `${grade}º Ano`;
            const targetChip = bnccChips.querySelector(`.bncc-chip[data-filter="${targetFilter}"]`);
            if (targetChip) targetChip.click();
        }

        if (notify) {
            const msg = grade === 'all'
                ? 'Exibindo todos os anos (1º ao 5º Ano).'
                : `Turma preferida definida: ${grade}º Ano (salvo no navegador).`;
            showToast(msg, '🎓');
        }
    };

    buttons.forEach(btn => {
        btn.addEventListener('click', () => {
            const grade = btn.getAttribute('data-grade') || 'all';
            localStorage.setItem(STORAGE_KEY, grade);
            trackEvent('select_my_grade', { grade });
            applyGradePreference(grade, true);
        });
    });

    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved && saved !== 'all') {
        applyGradePreference(saved, false);
    }
}

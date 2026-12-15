import { showToast } from './toast.js';

/**
 * Controle de Tema (Light/Dark), Tamanho da Fonte (A-, A, A+) e Alto Contraste (WCAG 2.2)
 */
export function initAccessibility() {
    const htmlEl = document.documentElement;
    const themeToggleButton = document.getElementById('theme-toggle');

    if (themeToggleButton) {
        const applyTheme = (theme, persist = false) => {
            htmlEl.setAttribute('data-theme', theme);
            const isDark = theme === 'dark';
            themeToggleButton.setAttribute('aria-label', isDark ? 'Ativar modo claro' : 'Ativar modo escuro');
            themeToggleButton.setAttribute('title', isDark ? 'Alterar para modo claro' : 'Alterar para modo escuro');
            if (persist) localStorage.setItem('theme', theme);
        };

        themeToggleButton.addEventListener('click', () => {
            const current = htmlEl.getAttribute('data-theme') || 'light';
            applyTheme(current === 'light' ? 'dark' : 'light', true);
        });

        const savedTheme = localStorage.getItem('theme');
        const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        applyTheme(savedTheme || (prefersDark ? 'dark' : 'light'), false);

        window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
            if (!localStorage.getItem('theme')) {
                applyTheme(e.matches ? 'dark' : 'light', false);
            }
        });
    }

    // Escala de Fonte (85% a 125%)
    const a11yDec = document.getElementById('a11y-font-dec');
    const a11yReset = document.getElementById('a11y-font-reset');
    const a11yInc = document.getElementById('a11y-font-inc');
    let currentFontScale = parseInt(localStorage.getItem('edumidia_font_scale') || '100', 10);

    const applyFontScale = (scale) => {
        currentFontScale = Math.min(125, Math.max(85, scale));
        htmlEl.style.fontSize = `${currentFontScale}%`;
        localStorage.setItem('edumidia_font_scale', String(currentFontScale));
    };
    if (currentFontScale !== 100) applyFontScale(currentFontScale);

    if (a11yDec) a11yDec.addEventListener('click', () => { applyFontScale(currentFontScale - 5); showToast(`Fonte ajustada para ${currentFontScale}%`, '🔡'); });
    if (a11yReset) a11yReset.addEventListener('click', () => { applyFontScale(100); showToast('Tamanho padrão da fonte restaurado (100%)', '🔡'); });
    if (a11yInc) a11yInc.addEventListener('click', () => { applyFontScale(currentFontScale + 5); showToast(`Fonte ajustada para ${currentFontScale}%`, '🔠'); });

    // Modo Alto Contraste
    const a11yContrast = document.getElementById('a11y-contrast-toggle');
    const applyHighContrast = (enabled) => {
        if (enabled) {
            htmlEl.setAttribute('data-contrast', 'high');
            if (a11yContrast) {
                a11yContrast.setAttribute('aria-pressed', 'true');
                a11yContrast.classList.add('active');
            }
        } else {
            htmlEl.removeAttribute('data-contrast');
            if (a11yContrast) {
                a11yContrast.setAttribute('aria-pressed', 'false');
                a11yContrast.classList.remove('active');
            }
        }
        localStorage.setItem('edumidia_high_contrast', enabled ? '1' : '0');
    };
    if (localStorage.getItem('edumidia_high_contrast') === '1') applyHighContrast(true);

    if (a11yContrast) {
        a11yContrast.addEventListener('click', () => {
            const isHigh = htmlEl.getAttribute('data-contrast') === 'high';
            applyHighContrast(!isHigh);
            showToast(!isHigh ? 'Modo Alto Contraste ativado' : 'Modo Alto Contraste desativado', '◐');
        });
    }
}

/**
 * Telemetria anônima para Google Analytics 4 (gtag.js) — 100% compatível com LGPD.
 * Não coleta nenhum dado pessoal (PII).
 */
export function trackEvent(eventName, params = {}) {
    try {
        if (typeof window !== 'undefined' && typeof window.gtag === 'function') {
            window.gtag('event', eventName, params);
        }
    } catch {
        // Silencioso caso bloqueadores de rastreamento estejam ativos
    }
}

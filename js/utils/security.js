/**
 * Utilitários puros de segurança (Prevenção de Stored XSS & validação de URLs)
 */
export function escapeHtml(value) {
    return String(value ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

export function sanitizeUrl(rawUrl, baseOrigin = 'https://localhost') {
    const trimmed = String(rawUrl ?? '').trim();
    if (!trimmed || trimmed === '#') return '#';
    if (trimmed.startsWith('#')) {
        return /^#[a-zA-Z0-9_-]+$/.test(trimmed) ? trimmed : '#';
    }
    try {
        const origin = typeof window !== 'undefined' && window.location ? window.location.origin : baseOrigin;
        const parsed = new URL(trimmed, origin);
        return ['http:', 'https:', 'mailto:'].includes(parsed.protocol) ? parsed.href : '#';
    } catch {
        return '#';
    }
}

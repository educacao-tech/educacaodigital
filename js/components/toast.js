/**
 * Sistema de Notificações Toast (XSS-safe com textContent) e Cópia para Clipboard
 */
export function showToast(message, icon = '📋') {
    let toast = document.getElementById('edumidia-toast');
    if (!toast) {
        toast = document.createElement('div');
        toast.id = 'edumidia-toast';
        toast.className = 'toast-notification';
        toast.setAttribute('role', 'status');
        toast.setAttribute('aria-live', 'polite');
        document.body.appendChild(toast);
    }

    toast.textContent = '';
    const iconSpan = document.createElement('span');
    iconSpan.textContent = String(icon ?? '📋');
    const msgSpan = document.createElement('span');
    msgSpan.textContent = String(message ?? '');
    toast.append(iconSpan, document.createTextNode(' '), msgSpan);
    toast.classList.add('show');

    clearTimeout(toast._timeout);
    toast._timeout = setTimeout(() => {
        toast.classList.remove('show');
    }, 3200);
}

export async function copyToClipboard(text, successMessage = 'Link copiado para a área de transferência!') {
    try {
        if (navigator.clipboard && window.isSecureContext) {
            await navigator.clipboard.writeText(text);
        } else {
            const textArea = document.createElement('textarea');
            textArea.value = text;
            textArea.style.position = 'fixed';
            textArea.style.opacity = '0';
            document.body.appendChild(textArea);
            textArea.focus();
            textArea.select();
            document.execCommand('copy');
            document.body.removeChild(textArea);
        }
        showToast(successMessage, '📋');
        return true;
    } catch (err) {
        console.error('Erro ao copiar:', err);
        showToast('Não foi possível copiar o link.', '⚠️');
        return false;
    }
}

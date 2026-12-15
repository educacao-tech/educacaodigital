/**
 * Modal de confirmação acessível (WCAG 2.2 alertdialog) substituindo window.confirm()
 */
export function confirmDialog({
    title = 'Confirmar ação',
    message = 'Tem certeza que deseja continuar?',
    confirmLabel = 'Confirmar',
    cancelLabel = 'Cancelar'
} = {}) {
    return new Promise((resolve) => {
        const previousFocus = document.activeElement;
        const overlay = document.createElement('div');
        overlay.className = 'admin-modal-overlay active';
        overlay.setAttribute('role', 'alertdialog');
        overlay.setAttribute('aria-modal', 'true');
        overlay.setAttribute('aria-labelledby', 'confirm-dialog-title');
        overlay.setAttribute('aria-describedby', 'confirm-dialog-message');

        const box = document.createElement('div');
        box.className = 'admin-modal-box confirm-dialog-box';

        const heading = document.createElement('h3');
        heading.id = 'confirm-dialog-title';
        heading.textContent = title;

        const desc = document.createElement('p');
        desc.id = 'confirm-dialog-message';
        desc.className = 'modal-desc';
        desc.textContent = message;

        const actions = document.createElement('div');
        actions.className = 'modal-actions-end';

        const cancelBtn = document.createElement('button');
        cancelBtn.type = 'button';
        cancelBtn.className = 'btn-admin-cancel';
        cancelBtn.textContent = cancelLabel;

        const confirmBtn = document.createElement('button');
        confirmBtn.type = 'button';
        confirmBtn.className = 'btn-admin-danger';
        confirmBtn.textContent = confirmLabel;

        actions.append(cancelBtn, confirmBtn);
        box.append(heading, desc, actions);
        overlay.appendChild(box);

        const cleanup = (result) => {
            document.removeEventListener('keydown', onKeydown);
            overlay.remove();
            if (previousFocus && typeof previousFocus.focus === 'function') {
                previousFocus.focus();
            }
            resolve(result);
        };

        const onKeydown = (e) => {
            if (e.key === 'Escape') {
                e.preventDefault();
                cleanup(false);
            }
        };

        cancelBtn.addEventListener('click', () => cleanup(false));
        confirmBtn.addEventListener('click', () => cleanup(true));
        overlay.addEventListener('click', (e) => {
            if (e.target === overlay) cleanup(false);
        });
        document.addEventListener('keydown', onKeydown);

        document.body.appendChild(overlay);
        confirmBtn.focus();
    });
}

/**
 * Focus Trap, fechamento via ESC e restauração de foco para todos os modais (WCAG 2.2)
 */
export function initModalFocusTrap() {
    const focusableSelector = 'button:not([disabled]), [href], input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
    let activeModalEl = null;
    let lastFocusedBeforeModal = null;

    const handleModalKeydown = (e) => {
        if (!activeModalEl) return;
        if (e.key === 'Escape') {
            const closeBtn = activeModalEl.querySelector('.admin-modal-close');
            if (closeBtn) closeBtn.click();
            return;
        }
        if (e.key !== 'Tab') return;

        const focusables = [...activeModalEl.querySelectorAll(focusableSelector)]
            .filter(el => el.offsetParent !== null);
        if (focusables.length === 0) return;

        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
            e.preventDefault();
            last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
            e.preventDefault();
            first.focus();
        }
    };

    const modalObserver = new MutationObserver((mutations) => {
        for (const mutation of mutations) {
            const modal = mutation.target;
            const isOpen = modal.classList.contains('active');
            if (isOpen && activeModalEl !== modal) {
                if (!activeModalEl) lastFocusedBeforeModal = document.activeElement;
                activeModalEl = modal;
                document.body.style.overflow = 'hidden';
                document.addEventListener('keydown', handleModalKeydown);
                requestAnimationFrame(() => {
                    const firstFocusable = [...modal.querySelectorAll(focusableSelector)]
                        .find(el => el.offsetParent !== null);
                    if (firstFocusable) firstFocusable.focus();
                });
            } else if (!isOpen && activeModalEl === modal) {
                const stillOpen = document.querySelector('.admin-modal-overlay.active');
                if (stillOpen) {
                    activeModalEl = stillOpen;
                } else {
                    activeModalEl = null;
                    document.body.style.overflow = '';
                    document.removeEventListener('keydown', handleModalKeydown);
                    if (lastFocusedBeforeModal && typeof lastFocusedBeforeModal.focus === 'function') {
                        lastFocusedBeforeModal.focus();
                        lastFocusedBeforeModal = null;
                    }
                }
            }
        }
    });

    document.querySelectorAll('.admin-modal-overlay').forEach(modal => {
        modalObserver.observe(modal, { attributes: true, attributeFilter: ['class'] });
    });
}

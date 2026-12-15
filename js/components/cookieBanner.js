const STORAGE_KEY = 'edumidia_lgpd_accepted';

/**
 * Banner discreto de aviso de cookies estatísticos anônimos (LGPD / padrão batatais.sp.gov.br)
 */
export function initCookieBanner() {
    if (localStorage.getItem(STORAGE_KEY) === '1') return;

    const banner = document.createElement('aside');
    banner.id = 'lgpd-cookie-banner';
    banner.className = 'lgpd-cookie-banner';
    banner.setAttribute('role', 'region');
    banner.setAttribute('aria-label', 'Aviso de privacidade e cookies');

    const text = document.createElement('p');
    text.className = 'lgpd-cookie-text';
    text.textContent = 'Este portal utiliza cookies estatísticos anônimos (Google Analytics) para aprimorar os recursos pedagógicos da rede municipal, em conformidade com a ';

    const lgpdLink = document.createElement('a');
    lgpdLink.href = '#inclusao';
    lgpdLink.className = 'lgpd-cookie-link';
    lgpdLink.textContent = 'LGPD';
    text.append(lgpdLink, '.');

    const acceptBtn = document.createElement('button');
    acceptBtn.type = 'button';
    acceptBtn.className = 'lgpd-cookie-btn';
    acceptBtn.textContent = 'Entendi';

    acceptBtn.addEventListener('click', () => {
        localStorage.setItem(STORAGE_KEY, '1');
        banner.classList.add('is-closing');
        setTimeout(() => banner.remove(), 220);
    });

    banner.append(text, acceptBtn);
    document.body.appendChild(banner);
}

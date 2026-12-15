import { setStoredMaterials, setStoredActivities } from './storageService.js';

const postWithFallback = async (endpoint, payload) => {
    const headers = { 'Content-Type': 'application/json' };
    const token = sessionStorage.getItem('edumidia_admin_token');
    if (token) headers['X-Admin-Token'] = token;

    for (const url of [endpoint, `http://localhost:3000${endpoint}`]) {
        try {
            const res = await fetch(url, {
                method: 'POST',
                headers,
                body: JSON.stringify(payload)
            });
            if (res.ok) return await res.json();
        } catch {
            // Tenta próximo endpoint local
        }
    }
    return { success: false, message: 'Servidor Node local (server.js) não está em execução no momento.' };
};

export const loadRemoteLinksData = async (onUpdated) => {
    try {
        let res = await fetch('/api/links');
        if (!res.ok) res = await fetch('data/links.json');
        if (res.ok) {
            const data = await res.json();
            if (Array.isArray(data.planejamentos)) setStoredMaterials(data.planejamentos);
            if (Array.isArray(data.atividades)) setStoredActivities(data.atividades);
            if (typeof onUpdated === 'function') onUpdated();
        }
    } catch {
        console.log('ℹ️ data/links.json ou /api/links não puderam ser carregados remotamente, usando dados locais.');
    }
};

export const saveSingleLinkToApi = (payload) => postWithFallback('/api/save-link', payload);
export const saveBatchLinksToApi = (payload) => postWithFallback('/api/save-batch', payload);

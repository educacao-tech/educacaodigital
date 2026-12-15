import {
    DEFAULT_MATERIALS,
    DEFAULT_ACTIVITIES,
    DEFAULT_MOSTRA_URL,
    DEFAULT_NEWS
} from '../data/defaultPortalData.js';

const mergeWithDefaults = (key, defaults) => {
    const raw = localStorage.getItem(key);
    if (!raw) return defaults.map(item => ({ ...item }));
    try {
        const parsed = JSON.parse(raw);
        if (!Array.isArray(parsed)) return defaults.map(item => ({ ...item }));
        return defaults.map(def => {
            const found = parsed.find(item => item.ano === def.ano && item.bimestre === def.bimestre);
            return found ? { ...found } : { ...def };
        });
    } catch {
        return defaults.map(item => ({ ...item }));
    }
};

export const getStoredMaterials = () => mergeWithDefaults('edumidia_materials', DEFAULT_MATERIALS);
export const setStoredMaterials = (materials) => localStorage.setItem('edumidia_materials', JSON.stringify(materials));

export const getStoredActivities = () => mergeWithDefaults('edumidia_activities', DEFAULT_ACTIVITIES);
export const setStoredActivities = (activities) => localStorage.setItem('edumidia_activities', JSON.stringify(activities));

export const getAdminPassword = () => localStorage.getItem('edumidia_admin_password') || 'admin123';
export const setAdminPassword = (newPass) => localStorage.setItem('edumidia_admin_password', newPass);

export const getStoredMostraUrl = () => localStorage.getItem('edumidia_mostra_url') || DEFAULT_MOSTRA_URL;
export const setStoredMostraUrl = (url) => localStorage.setItem('edumidia_mostra_url', url);

export const getStoredNews = () => {
    const raw = localStorage.getItem('edumidia_news');
    if (!raw) return DEFAULT_NEWS.map(n => ({ ...n }));
    try {
        const parsed = JSON.parse(raw);
        return Array.isArray(parsed) && parsed.length > 0 ? parsed : DEFAULT_NEWS.map(n => ({ ...n }));
    } catch {
        return DEFAULT_NEWS.map(n => ({ ...n }));
    }
};

export const setStoredNews = (list) => localStorage.setItem('edumidia_news', JSON.stringify(list));
export const resetStoredNews = () => localStorage.removeItem('edumidia_news');

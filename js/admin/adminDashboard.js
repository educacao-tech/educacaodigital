import { DEFAULT_MATERIALS, DEFAULT_ACTIVITIES, DEFAULT_NEWS } from '../data/defaultPortalData.js';
import {
    getStoredMaterials,
    setStoredMaterials,
    getStoredActivities,
    setStoredActivities,
    getAdminPassword,
    setAdminPassword,
    getStoredMostraUrl,
    setStoredMostraUrl,
    getStoredNews,
    setStoredNews,
    resetStoredNews
} from '../services/storageService.js';
import { saveSingleLinkToApi, saveBatchLinksToApi } from '../services/apiClient.js';
import { renderDynamicMaterials, renderDynamicActivities } from '../components/accordions.js';
import { applyMostraUrl, renderNewsSection } from '../components/news.js';
import { showToast, copyToClipboard } from '../components/toast.js';
import { confirmDialog } from '../components/confirmDialog.js';
import { escapeHtml, sanitizeUrl } from '../utils/security.js';

export function initAdminDashboard() {
    let currentAdminType = 'planejamentos';
    let currentAdminFilter = 'all';

    const getActiveStore = () => (currentAdminType === 'atividades' ? getStoredActivities() : getStoredMaterials());
    const saveActiveStore = (items) => {
        if (currentAdminType === 'atividades') {
            setStoredActivities(items);
            renderDynamicActivities();
        } else {
            setStoredMaterials(items);
            renderDynamicMaterials();
        }
    };

    // Referências principais
    const openLoginBtns = document.querySelectorAll('#open-admin-login-btn, #open-admin-login-btn-header');
    const loginModal = document.getElementById('admin-login-modal');
    const loginCloseBtn = document.getElementById('admin-login-close');
    const loginCancelBtn = document.getElementById('admin-login-cancel-btn');
    const loginForm = document.getElementById('admin-login-form');
    const loginError = document.getElementById('admin-login-error');

    const dashboardModal = document.getElementById('admin-dashboard-modal');
    const dashboardCloseBtn = document.getElementById('admin-dashboard-close');

    const materialForm = document.getElementById('admin-material-form');
    const selectAno = document.getElementById('admin-select-ano');
    const selectBimestre = document.getElementById('admin-select-bimestre');
    const inputUrl = document.getElementById('admin-drive-url');
    const selectStatus = document.getElementById('admin-select-status');
    const clearBtn = document.getElementById('admin-form-clear-btn');
    const testLinkBtn = document.getElementById('admin-test-link-btn');
    const statusFeedback = document.getElementById('admin-form-status-feedback');

    const updateAdminProgress = () => {
        const textEl = document.getElementById('admin-progress-text');
        const fillEl = document.getElementById('admin-progress-fill');
        if (!textEl || !fillEl) return;

        const materials = getActiveStore();
        const activeCount = materials.filter(m => m.status === 'active' && m.url && m.url !== '#').length;
        const totalCount = materials.length;
        const percentage = totalCount > 0 ? Math.round((activeCount / totalCount) * 100) : 0;
        const storeName = currentAdminType === 'atividades' ? 'Atividades Práticas' : 'Planejamentos';

        textEl.textContent = `${storeName}: ${activeCount} de ${totalCount} bimestres configurados (${percentage}%)`;
        fillEl.style.width = `${percentage}%`;
    };

    const loadSelectedMaterialToForm = () => {
        if (!selectAno || !selectBimestre || !inputUrl || !selectStatus) return;
        const ano = parseInt(selectAno.value, 10);
        const bimestre = parseInt(selectBimestre.value, 10);
        const mat = getActiveStore().find(m => m.ano === ano && m.bimestre === bimestre);

        if (mat && mat.url && mat.url !== '#') {
            inputUrl.value = mat.url;
            selectStatus.value = mat.status || 'active';
            if (statusFeedback) {
                const statusLabel = mat.status === 'active' ? '🟢 Ativo' : '🟠 Em breve';
                statusFeedback.innerHTML = `<span style="color: #15803d; background: #dcfce7; padding: 0.25rem 0.68rem; border-radius: 50px; font-weight: 600; font-size: 0.82rem;">✅ Link Cadastrado (${statusLabel})</span>`;
            }
        } else {
            inputUrl.value = '';
            selectStatus.value = 'soon';
            if (statusFeedback) {
                statusFeedback.innerHTML = `<span style="color: #b45309; background: #fef3c7; padding: 0.25rem 0.68rem; border-radius: 50px; font-weight: 600; font-size: 0.82rem;">⚠️ Nenhum link cadastrado</span>`;
            }
        }
    };

    const renderCoverageMatrix = () => {
        const matrixGrid = document.getElementById('admin-matrix-grid');
        const summaryEl = document.getElementById('admin-pending-summary');
        if (!matrixGrid || !summaryEl) return;

        const materials = getActiveStore();
        const seriesList = [
            { ano: 1, label: '1º Ano' },
            { ano: 2, label: '2º Ano' },
            { ano: 3, label: '3º Ano' },
            { ano: 4, label: '4º Ano' },
            { ano: 5, label: '5º Ano' }
        ];
        if (currentAdminType === 'atividades') {
            seriesList.push({ ano: 6, label: '📚 1º a 5º Geral' });
        }

        const totalBimestresCount = seriesList.length * 4;
        matrixGrid.innerHTML = '';
        const pendingBySeries = [];

        seriesList.forEach(s => {
            const row = document.createElement('div');
            row.className = 'admin-matrix-row';

            const labelSpan = document.createElement('span');
            labelSpan.className = 'admin-matrix-label';
            labelSpan.textContent = s.label;
            row.appendChild(labelSpan);

            const chipsDiv = document.createElement('div');
            chipsDiv.className = 'admin-matrix-chips';
            const missingBimestres = [];

            for (let b = 1; b <= 4; b++) {
                const mat = materials.find(m => m.ano === s.ano && m.bimestre === b);
                const isActive = mat && mat.status === 'active' && mat.url && mat.url !== '#';

                const chip = document.createElement('span');
                chip.className = `admin-matrix-chip ${isActive ? 'active' : 'soon'}`;
                chip.textContent = isActive ? `✅ ${b}º Bim` : `🔴 ${b}º Bim`;
                chip.title = isActive ? `${s.label} (${b}º Bimestre): Link Cadastrado` : `${s.label} (${b}º Bimestre): Clique para cadastrar!`;
                chip.addEventListener('click', () => {
                    if (selectAno) selectAno.value = String(s.ano);
                    if (selectBimestre) selectBimestre.value = String(b);
                    loadSelectedMaterialToForm();
                    if (inputUrl) inputUrl.focus();
                });

                chipsDiv.appendChild(chip);
                if (!isActive) missingBimestres.push(`${b}º Bimestre`);
            }

            row.appendChild(chipsDiv);
            matrixGrid.appendChild(row);
            if (missingBimestres.length > 0) pendingBySeries.push({ label: s.label, missing: missingBimestres });
        });

        const storeName = currentAdminType === 'atividades' ? 'Atividades Práticas' : 'Planejamentos';
        if (pendingBySeries.length === 0) {
            summaryEl.innerHTML = `<h4>🎉 Parabéns! Todos os ${totalBimestresCount} bimestres de ${storeName} estão com links ativos!</h4>`;
            summaryEl.style.background = '#dcfce7';
            summaryEl.style.color = '#15803d';
            summaryEl.style.borderColor = '#bbf7d0';
        } else {
            summaryEl.style.background = '';
            summaryEl.style.color = '';
            summaryEl.style.borderColor = '';
            const totalMissing = pendingBySeries.reduce((acc, curr) => acc + curr.missing.length, 0);
            let html = `<h4>⚠️ Relatório de Pendências - ${storeName} (${totalMissing} de ${totalBimestresCount} bimestres faltantes):</h4><ul>`;
            pendingBySeries.forEach(p => {
                html += `<li><strong>${escapeHtml(p.label)}:</strong> Faltam ${escapeHtml(p.missing.join(', '))}</li>`;
            });
            html += '</ul>';
            summaryEl.innerHTML = html;
        }
    };

    const renderAdminTable = () => {
        const tbody = document.getElementById('admin-materials-tbody');
        if (!tbody) return;

        let materials = getActiveStore().sort((a, b) => a.ano - b.ano || a.bimestre - b.bimestre);
        if (currentAdminFilter === 'active') {
            materials = materials.filter(m => m.status === 'active' && m.url && m.url !== '#');
        } else if (currentAdminFilter === 'soon') {
            materials = materials.filter(m => m.status === 'soon' || !m.url || m.url === '#');
        } else if (currentAdminFilter.startsWith('ano-')) {
            const targetAno = parseInt(currentAdminFilter.replace('ano-', ''), 10);
            materials = materials.filter(m => m.ano === targetAno);
        }

        tbody.innerHTML = '';
        if (materials.length === 0) {
            tbody.innerHTML = '<tr><td colspan="5" style="text-align: center; color: #94a3b8; padding: 1.5rem;">Nenhum material encontrado para este filtro.</td></tr>';
            return;
        }

        materials.forEach(mat => {
            const tr = document.createElement('tr');
            const isSoon = mat.status === 'soon' || !mat.url || mat.url === '#';
            const statusBadge = isSoon
                ? '<span class="admin-badge-status soon">Em breve</span>'
                : '<span class="admin-badge-status active">Ativo</span>';

            const safeUrl = sanitizeUrl(mat.url);
            const hasValidUrl = safeUrl !== '#';
            const escapedUrl = escapeHtml(safeUrl);
            const displayUrl = hasValidUrl
                ? `<a href="${escapedUrl}" target="_blank" rel="noopener noreferrer" style="color: var(--primary-color); word-break: break-all;">${escapeHtml(safeUrl.substring(0, 45))}...</a>`
                : '<span style="color: #94a3b8;">Nenhum link cadastrado</span>';

            const anoNum = Number(mat.ano);
            const bimNum = Number(mat.bimestre);
            const anoLabel = anoNum === 6 ? '📚 1º ao 5º Geral' : `${anoNum}º Ano`;

            tr.innerHTML = `
                <td><strong>${escapeHtml(anoLabel)}</strong></td>
                <td>${escapeHtml(bimNum)}º Bimestre</td>
                <td>${statusBadge}</td>
                <td>${displayUrl}</td>
                <td>
                    <div class="admin-table-actions">
                        <button class="btn-admin-table btn-edit" data-ano="${escapeHtml(anoNum)}" data-bimestre="${escapeHtml(bimNum)}">✏️ Editar</button>
                        <button class="btn-admin-table btn-toggle" data-ano="${escapeHtml(anoNum)}" data-bimestre="${escapeHtml(bimNum)}">🔄 Alternar</button>
                        ${hasValidUrl ? `
                            <button class="btn-admin-table btn-copy-table" data-url="${escapedUrl}" data-label="${escapeHtml(anoLabel)} - ${escapeHtml(bimNum)}º Bim">📋 Copiar</button>
                            <button class="btn-admin-table btn-open" data-url="${escapedUrl}">🔗 Testar</button>
                        ` : ''}
                    </div>
                </td>
            `;
            tbody.appendChild(tr);
        });

        tbody.querySelectorAll('.btn-copy-table').forEach(btn => {
            btn.addEventListener('click', () => copyToClipboard(btn.getAttribute('data-url'), `Link (${btn.getAttribute('data-label')}) copiado!`));
        });
        tbody.querySelectorAll('.btn-edit').forEach(btn => {
            btn.addEventListener('click', () => {
                if (selectAno) selectAno.value = btn.getAttribute('data-ano');
                if (selectBimestre) selectBimestre.value = btn.getAttribute('data-bimestre');
                loadSelectedMaterialToForm();
                if (inputUrl) inputUrl.focus();
            });
        });
        tbody.querySelectorAll('.btn-toggle').forEach(btn => {
            btn.addEventListener('click', () => {
                const ano = parseInt(btn.getAttribute('data-ano'), 10);
                const bimestre = parseInt(btn.getAttribute('data-bimestre'), 10);
                const allMats = getActiveStore();
                const idx = allMats.findIndex(m => m.ano === ano && m.bimestre === bimestre);
                if (idx !== -1) {
                    allMats[idx].status = allMats[idx].status === 'active' ? 'soon' : 'active';
                    saveActiveStore(allMats);
                    refreshAll();
                    saveSingleLinkToApi({ type: currentAdminType, ...allMats[idx] });
                }
            });
        });
        tbody.querySelectorAll('.btn-open').forEach(btn => {
            btn.addEventListener('click', () => {
                const url = sanitizeUrl(btn.getAttribute('data-url'));
                if (url !== '#') window.open(url, '_blank', 'noopener,noreferrer');
            });
        });
    };

    const renderAdminPortalPanel = () => {
        const mostraInput = document.getElementById('admin-mostra-url');
        if (mostraInput) mostraInput.value = getStoredMostraUrl();

        const listEl = document.getElementById('admin-news-list');
        if (!listEl) return;
        const newsList = getStoredNews();
        listEl.innerHTML = newsList.map(item => `
            <div class="admin-news-row">
                <div>
                    <span class="news-category" style="margin-right: 0.4rem;">${escapeHtml(item.categoria)}</span>
                    <small style="opacity: 0.7;">${escapeHtml(item.data)}</small>
                    <div style="font-weight: 700; margin-top: 0.2rem;">${escapeHtml(item.titulo)}</div>
                </div>
                <button type="button" class="btn-admin-danger admin-delete-news-btn" data-id="${escapeHtml(item.id)}" style="padding: 0.35rem 0.7rem; font-size: 0.78rem;">Remover</button>
            </div>
        `).join('');

        listEl.querySelectorAll('.admin-delete-news-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const id = btn.getAttribute('data-id');
                const updated = getStoredNews().filter(n => n.id !== id);
                setStoredNews(updated.length > 0 ? updated : DEFAULT_NEWS);
                renderNewsSection();
                renderAdminPortalPanel();
                showToast('Notícia removida do portal.', '🗑️');
            });
        });
    };

    const refreshAll = () => {
        updateAdminProgress();
        renderCoverageMatrix();
        renderAdminTable();
        loadSelectedMaterialToForm();
    };

    const openDashboardModal = () => {
        if (!dashboardModal) return;
        dashboardModal.classList.add('active');
        dashboardModal.setAttribute('aria-hidden', 'false');
        refreshAll();
    };

    const closeDashboardModal = () => {
        if (!dashboardModal) return;
        dashboardModal.classList.remove('active');
        dashboardModal.setAttribute('aria-hidden', 'true');
    };

    // Login Admin
    if (openLoginBtns.length > 0 && loginModal) {
        openLoginBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                loginModal.classList.add('active');
                loginModal.setAttribute('aria-hidden', 'false');
                const passInput = document.getElementById('admin-password');
                if (passInput) passInput.value = '';
                if (loginError) loginError.style.display = 'none';
            });
        });

        const closeLoginModal = () => {
            loginModal.classList.remove('active');
            loginModal.setAttribute('aria-hidden', 'true');
        };
        if (loginCloseBtn) loginCloseBtn.addEventListener('click', closeLoginModal);
        if (loginCancelBtn) loginCancelBtn.addEventListener('click', closeLoginModal);
        if (loginForm) {
            loginForm.addEventListener('submit', (e) => {
                e.preventDefault();
                const passInput = document.getElementById('admin-password');
                if (passInput && passInput.value === getAdminPassword()) {
                    closeLoginModal();
                    openDashboardModal();
                } else if (loginError) {
                    loginError.style.display = 'block';
                }
            });
        }
    }

    if (dashboardCloseBtn) dashboardCloseBtn.addEventListener('click', closeDashboardModal);

    // Abas (Planejamentos / Atividades / Mostra & Notícias)
    const typeTabsContainer = document.getElementById('admin-type-tabs');
    if (typeTabsContainer) {
        typeTabsContainer.querySelectorAll('.admin-tab-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                typeTabsContainer.querySelectorAll('.admin-tab-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                currentAdminType = btn.getAttribute('data-type');

                const materialsPanel = document.getElementById('admin-materials-panel');
                const portalPanel = document.getElementById('admin-portal-panel');
                if (currentAdminType === 'portal') {
                    if (materialsPanel) materialsPanel.style.display = 'none';
                    if (portalPanel) portalPanel.style.display = 'block';
                    renderAdminPortalPanel();
                    return;
                }
                if (materialsPanel) materialsPanel.style.display = 'block';
                if (portalPanel) portalPanel.style.display = 'none';

                const formTitle = document.getElementById('admin-form-title');
                if (formTitle) {
                    formTitle.textContent = currentAdminType === 'atividades'
                        ? '➕ Inserir / Atualizar Atividade Prática'
                        : '➕ Inserir / Atualizar Planejamento';
                }
                refreshAll();
            });
        });
    }

    // Formulário de Link Único
    if (selectAno && selectBimestre) {
        selectAno.addEventListener('change', loadSelectedMaterialToForm);
        selectBimestre.addEventListener('change', loadSelectedMaterialToForm);
    }
    if (inputUrl && selectStatus) {
        inputUrl.addEventListener('input', () => {
            const val = inputUrl.value.trim();
            if (val && val !== '#' && (val.startsWith('http') || val.length > 5)) selectStatus.value = 'active';
        });
    }
    if (testLinkBtn && inputUrl) {
        testLinkBtn.addEventListener('click', () => {
            const safeUrl = sanitizeUrl(inputUrl.value);
            if (safeUrl !== '#') window.open(safeUrl, '_blank', 'noopener,noreferrer');
            else showToast('Digite ou cole uma URL válida para testar.', '⚠️');
        });
    }
    if (materialForm) {
        materialForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const ano = parseInt(selectAno.value, 10);
            const bimestre = parseInt(selectBimestre.value, 10);
            let url = sanitizeUrl(inputUrl.value);
            let status = selectStatus.value;

            if (url !== '#') {
                status = 'active';
                selectStatus.value = 'active';
            } else {
                status = 'soon';
                selectStatus.value = 'soon';
            }

            const materials = getActiveStore();
            const idx = materials.findIndex(m => m.ano === ano && m.bimestre === bimestre);
            if (idx !== -1) {
                materials[idx].url = url;
                materials[idx].status = status;
            } else {
                materials.push({ id: `${currentAdminType === 'atividades' ? 'a' : 'm'}-${ano}-${bimestre}`, ano, bimestre, url, status });
            }

            saveActiveStore(materials);
            refreshAll();

            saveSingleLinkToApi({ type: currentAdminType, ano, bimestre, url, status }).then(data => {
                showToast(data.success ? 'Link salvo e publicado no GitHub!' : `Link salvo no navegador. (${data.message})`, data.success ? '✅' : 'ℹ️');
            });
        });

        if (clearBtn) {
            clearBtn.addEventListener('click', () => {
                inputUrl.value = '';
                selectStatus.value = 'soon';
                loadSelectedMaterialToForm();
            });
        }
    }

    // Filtros da tabela admin
    const filterContainer = document.getElementById('admin-table-filters');
    if (filterContainer) {
        filterContainer.querySelectorAll('.admin-filter-pill').forEach(pill => {
            pill.addEventListener('click', () => {
                filterContainer.querySelectorAll('.admin-filter-pill').forEach(p => p.classList.remove('active'));
                pill.classList.add('active');
                currentAdminFilter = pill.getAttribute('data-filter');
                renderAdminTable();
            });
        });
    }

    // Modal Exportar HTML
    const htmlModal = document.getElementById('admin-html-modal');
    const exportHtmlBtn = document.getElementById('admin-export-html-btn');
    const htmlCloseBtn = document.getElementById('admin-html-close');
    const htmlCancelBtn = document.getElementById('admin-html-cancel-btn');
    const copyHtmlBtn = document.getElementById('admin-copy-html-btn');
    const htmlArea = document.getElementById('admin-html-code-area');
    if (exportHtmlBtn && htmlModal) {
        exportHtmlBtn.addEventListener('click', () => {
            const section = document.getElementById(currentAdminType === 'atividades' ? 'atividades' : 'planejamentos');
            if (section && htmlArea) htmlArea.value = section.outerHTML;
            htmlModal.classList.add('active');
            htmlModal.setAttribute('aria-hidden', 'false');
        });
        const closeHtml = () => { htmlModal.classList.remove('active'); htmlModal.setAttribute('aria-hidden', 'true'); };
        if (htmlCloseBtn) htmlCloseBtn.addEventListener('click', closeHtml);
        if (htmlCancelBtn) htmlCancelBtn.addEventListener('click', closeHtml);
        if (copyHtmlBtn && htmlArea) copyHtmlBtn.addEventListener('click', () => copyToClipboard(htmlArea.value, 'Código HTML copiado!'));
    }

    // Modal Colar em Lote
    const batchModal = document.getElementById('admin-batch-modal');
    const batchModalBtn = document.getElementById('admin-batch-modal-btn');
    const batchCloseBtn = document.getElementById('admin-batch-close');
    const batchCancelBtn = document.getElementById('admin-batch-cancel-btn');
    const batchSaveBtn = document.getElementById('admin-batch-save-btn');
    const batchAnoSelect = document.getElementById('admin-batch-select-ano');
    const batchArea = document.getElementById('admin-batch-urls-area');
    if (batchModalBtn && batchModal) {
        batchModalBtn.addEventListener('click', () => {
            batchModal.classList.add('active');
            batchModal.setAttribute('aria-hidden', 'false');
            if (batchArea) batchArea.value = '';
        });
        const closeBatch = () => { batchModal.classList.remove('active'); batchModal.setAttribute('aria-hidden', 'true'); };
        if (batchCloseBtn) batchCloseBtn.addEventListener('click', closeBatch);
        if (batchCancelBtn) batchCancelBtn.addEventListener('click', closeBatch);
        if (batchSaveBtn && batchAnoSelect && batchArea) {
            batchSaveBtn.addEventListener('click', () => {
                const targetAno = parseInt(batchAnoSelect.value, 10);
                const lines = batchArea.value.split('\n').map(l => sanitizeUrl(l)).filter(u => u !== '#');
                if (lines.length === 0) return showToast('Cole pelo menos uma URL válida.', '⚠️');

                const materials = getActiveStore();
                const batchItems = [];
                lines.slice(0, 4).forEach((url, i) => {
                    const bimestre = i + 1;
                    const idx = materials.findIndex(m => m.ano === targetAno && m.bimestre === bimestre);
                    if (idx !== -1) { materials[idx].url = url; materials[idx].status = 'active'; }
                    batchItems.push({ ano: targetAno, bimestre, url, status: 'active' });
                });

                saveActiveStore(materials);
                refreshAll();
                closeBatch();

                const catName = currentAdminType === 'atividades' ? 'Atividades Práticas' : 'Planejamentos';
                const anoName = targetAno === 6 ? '1º ao 5º Ano Geral' : `${targetAno}º Ano`;
                saveBatchLinksToApi({ type: currentAdminType, items: batchItems, label: `${catName} - ${anoName}` }).then(data => {
                    showToast(data.success ? 'Lote salvo e publicado no GitHub!' : `Lote salvo no navegador. (${data.message})`, data.success ? '✅' : 'ℹ️');
                });
            });
        }
    }

    // Modal Alterar Senha
    const passwordModal = document.getElementById('admin-password-modal');
    const changePasswordBtn = document.getElementById('admin-change-password-btn');
    const passwordCloseBtn = document.getElementById('admin-password-close');
    const passwordCancelBtn = document.getElementById('admin-password-cancel-btn');
    const changePasswordForm = document.getElementById('admin-change-password-form');
    const passwordError = document.getElementById('admin-password-error');
    if (changePasswordBtn && passwordModal) {
        changePasswordBtn.addEventListener('click', () => {
            passwordModal.classList.add('active');
            passwordModal.setAttribute('aria-hidden', 'false');
            if (passwordError) passwordError.style.display = 'none';
            if (changePasswordForm) changePasswordForm.reset();
        });
        const closePass = () => { passwordModal.classList.remove('active'); passwordModal.setAttribute('aria-hidden', 'true'); };
        if (passwordCloseBtn) passwordCloseBtn.addEventListener('click', closePass);
        if (passwordCancelBtn) passwordCancelBtn.addEventListener('click', closePass);
        if (changePasswordForm) {
            changePasswordForm.addEventListener('submit', (e) => {
                e.preventDefault();
                const newPass = document.getElementById('admin-new-password').value.trim();
                const confirmPass = document.getElementById('admin-confirm-password').value.trim();
                if (newPass.length < 4) return showToast('A senha deve ter pelo menos 4 caracteres.', '⚠️');
                if (newPass !== confirmPass) { if (passwordError) passwordError.style.display = 'block'; return; }
                setAdminPassword(newPass);
                closePass();
                showToast('Senha administrativa alterada com sucesso!', '🔐');
            });
        }
    }

    // Backup JSON / Importar / Resetar
    const exportBtn = document.getElementById('admin-export-json-btn');
    const importBtn = document.getElementById('admin-import-json-btn');
    const fileInput = document.getElementById('admin-import-file-input');
    const resetBtn = document.getElementById('admin-reset-default-btn');

    if (exportBtn) {
        exportBtn.addEventListener('click', () => {
            const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(getActiveStore(), null, 2));
            const a = document.createElement('a');
            a.setAttribute('href', dataStr);
            a.setAttribute('download', `${currentAdminType}_educacao_digital_${new Date().toISOString().slice(0, 10)}.json`);
            document.body.appendChild(a);
            a.click();
            a.remove();
        });
    }
    if (importBtn && fileInput) {
        importBtn.addEventListener('click', () => fileInput.click());
        fileInput.addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (!file) return;
            const reader = new FileReader();
            reader.onload = (ev) => {
                try {
                    const parsed = JSON.parse(ev.target.result);
                    if (Array.isArray(parsed)) {
                        saveActiveStore(parsed);
                        refreshAll();
                        showToast('Backup importado com sucesso!', '📤');
                    } else {
                        showToast('Formato JSON inválido.', '⚠️');
                    }
                } catch {
                    showToast('Erro ao ler arquivo JSON.', '⚠️');
                }
            };
            reader.readAsText(file);
        });
    }
    if (resetBtn) {
        resetBtn.addEventListener('click', async () => {
            const ok = await confirmDialog({
                title: 'Restaurar padrão original',
                message: `Deseja restaurar a lista padrão de ${currentAdminType === 'atividades' ? 'Atividades Práticas' : 'Planejamentos'}?`,
                confirmLabel: 'Restaurar'
            });
            if (ok) {
                saveActiveStore(currentAdminType === 'atividades' ? DEFAULT_ACTIVITIES : DEFAULT_MATERIALS);
                refreshAll();
                showToast('Links padrão restaurados!', '🔄');
            }
        });
    }

    // Aba Portal: Mostra & Notícias
    const mostraForm = document.getElementById('admin-mostra-form');
    if (mostraForm) {
        mostraForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const safeUrl = sanitizeUrl(document.getElementById('admin-mostra-url')?.value);
            if (safeUrl !== '#') {
                setStoredMostraUrl(safeUrl);
                applyMostraUrl(safeUrl);
                showToast('Link da Mostra de Atividades atualizado em todo o portal!', '🎨');
            } else {
                showToast('URL inválida. Utilize um link https:// válido.', '⚠️');
            }
        });
    }

    const newsForm = document.getElementById('admin-news-form');
    if (newsForm) {
        newsForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const categoria = document.getElementById('admin-news-category').value.trim();
            const data = document.getElementById('admin-news-date').value.trim();
            const titulo = document.getElementById('admin-news-title').value.trim();
            const resumo = document.getElementById('admin-news-summary').value.trim();
            const rawUrl = document.getElementById('admin-news-url').value.trim();
            const safeNewsUrl = sanitizeUrl(rawUrl);
            if (!titulo || (safeNewsUrl === '#' && !rawUrl.startsWith('#'))) {
                return showToast('Informe título e URL válida (https:// ou #secao).', '⚠️');
            }

            const current = getStoredNews();
            current.unshift({
                id: `n-${Date.now()}`,
                categoria: categoria || 'Comunicado',
                data: data || new Date().toLocaleDateString('pt-BR'),
                titulo,
                resumo,
                url: safeNewsUrl,
                cta: 'Leia mais'
            });
            setStoredNews(current);
            renderNewsSection();
            newsForm.reset();
            renderAdminPortalPanel();
            showToast('Nova notícia publicada no portal!', '📰');
        });
    }

    const newsResetBtn = document.getElementById('admin-news-reset-btn');
    if (newsResetBtn) {
        newsResetBtn.addEventListener('click', async () => {
            const ok = await confirmDialog({
                title: 'Restaurar notícias padrão',
                message: 'As notícias personalizadas serão substituídas pelos comunicados padrão do portal.',
                confirmLabel: 'Restaurar'
            });
            if (ok) {
                resetStoredNews();
                renderNewsSection();
                renderAdminPortalPanel();
                showToast('Notícias padrão restauradas!', '🔄');
            }
        });
    }
}

document.addEventListener('DOMContentLoaded', () => {
    
    // Controle do Menu Mobile
    const menuIcon = document.getElementById('mobile-menu');
    const navLinks = document.getElementById('nav-links');

    if (menuIcon && navLinks) {
        // Função auxiliar para fechar o menu (princípio DRY)
        const closeMenu = () => {
            if (navLinks.classList.contains('active')) {
                navLinks.classList.remove('active');
                menuIcon.classList.remove('is-active');
                menuIcon.setAttribute('aria-expanded', 'false');
                menuIcon.setAttribute('aria-label', 'Abrir menu');
            }
        };

        menuIcon.addEventListener('click', () => {
            navLinks.classList.toggle('active');
            menuIcon.classList.toggle('is-active'); // Adiciona classe ao ícone para animação
            const isExpanded = navLinks.classList.contains('active');
            menuIcon.setAttribute('aria-expanded', isExpanded);
            menuIcon.setAttribute('aria-label', isExpanded ? 'Fechar menu' : 'Abrir menu');
        });

        // Fechar o menu mobile ao clicar em um link
        navLinks.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', (e) => {
                const href = link.getAttribute('href');
                
                // Lógica de navegação inteligente para Google Sites
                if (href.includes('#')) {
                    const id = href.split('#')[1];
                    const targetElement = document.getElementById(id);
                    
                    if (targetElement) {
                        // Se a seção existe nesta página, faz scroll suave e evita reload
                        e.preventDefault();
                        targetElement.scrollIntoView({ behavior: 'smooth' });
                        window.history.pushState(null, null, `#${id}`);
                    }
                }
                
                closeMenu();
            });
        });

        // Fechar o menu ao clicar fora dele
        document.addEventListener('click', (e) => {
            const isClickInsideMenu = navLinks.contains(e.target);
            const isClickOnIcon = menuIcon.contains(e.target);
            if (!isClickInsideMenu && !isClickOnIcon && navLinks.classList.contains('active')) {
                closeMenu();
            }
        });

        // Fechar menu com a tecla ESC
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && navLinks.classList.contains('active')) {
                closeMenu();
                menuIcon.focus();
            }
        });
    }

    // Controle do Acordeão (para abrir um por vez com animação)
    const accordions = document.querySelectorAll('.accordion-item');
    if (accordions.length > 0) {
        accordions.forEach(accordion => {
            const summary = accordion.querySelector('summary');
            const content = accordion.querySelector('.accordion-content');

            summary.addEventListener('click', (e) => {
                e.preventDefault();

                // Se já estiver animando, ignora o clique para evitar bugs
                if (accordion.classList.contains('is-animating')) return;

                // Fecha outros acordeões abertos (estilo sanfona)
                accordions.forEach(otherAccordion => {
                    if (otherAccordion !== accordion && otherAccordion.open) {
                        const otherContent = otherAccordion.querySelector('.accordion-content');
                        otherAccordion.classList.add('is-animating');
                        
                        otherContent.style.maxHeight = otherContent.scrollHeight + 'px';
                        // Força um reflow para o navegador registrar a altura antes de animar para 0
                        otherContent.offsetHeight; 
                        otherAccordion.classList.remove('is-open');
                        otherContent.style.maxHeight = '0px';

                        otherContent.addEventListener('transitionend', () => {
                            otherAccordion.removeAttribute('open');
                            otherAccordion.classList.remove('is-animating');
                        }, { once: true });
                    }
                });

                // Alterna o acordeão clicado
                if (accordion.open) {
                    accordion.classList.remove('is-open');
                    accordion.classList.add('is-animating');
                    content.style.maxHeight = content.scrollHeight + 'px';
                    content.offsetHeight;
                    requestAnimationFrame(() => content.style.maxHeight = '0px');

                    content.addEventListener('transitionend', () => {
                        accordion.removeAttribute('open');
                        accordion.classList.remove('is-animating');
                    }, { once: true });
                } else {
                    accordion.classList.add('is-animating');
                    accordion.setAttribute('open', '');
                    accordion.classList.add('is-open');
                    
                    requestAnimationFrame(() => {
                        content.style.maxHeight = (content.scrollHeight + 60) + 'px';
                    });

                    content.addEventListener('transitionend', () => {
                        accordion.classList.remove('is-animating');
                        content.style.maxHeight = 'none'; // Libera a altura para evitar corte de conteúdo ao dobrar linha
                    }, { once: true });
                }
            });
        });
    }

    // Ativa/Desativa botões de bimestre e gerencia ícones automaticamente
    const bimestreButtons = document.querySelectorAll('.btn-bimestre');
    bimestreButtons.forEach(button => {
        const link = button.getAttribute('href');
        const isInactive = !link || link.trim() === '#';

        if (isInactive) {
            button.classList.add('disabled');
            button.setAttribute('aria-disabled', 'true');
            button.setAttribute('tabindex', '-1');
            button.querySelector('svg')?.remove();
        } else {
            button.setAttribute('target', '_blank');
            button.setAttribute('rel', 'noopener noreferrer');
        }
    });

    // Segurança: Configura automaticamente links externos
    document.querySelectorAll('a[href^="http"]').forEach(link => {
        // Se o link for externo (host diferente do atual)
        if (link.hostname !== window.location.hostname) {
            link.setAttribute('target', '_blank');
            if (!link.hasAttribute('rel')) link.setAttribute('rel', 'noopener noreferrer');
        }
    });

    // Atualização dinâmica do ano no rodapé
    const yearElement = document.getElementById('current-year');
    if (yearElement) {
        yearElement.textContent = new Date().getFullYear();
    }

    // Previne pulo de página apenas se o link for efetivamente desabilitado ou apontar para "#"
    document.addEventListener('click', (e) => {
        const link = e.target.closest('a');
        if (link) {
            const href = link.getAttribute('href');
            if (href === '#' || link.classList.contains('disabled')) {
                e.preventDefault();
            }
        }
    });

    // Controle do Botão "Voltar ao Topo"
    const backToTopButton = document.getElementById('back-to-top');
    if (backToTopButton) {
        let isScrolling = false;

        window.addEventListener('scroll', () => {
            if (!isScrolling) {
                window.requestAnimationFrame(() => {
                    // Toggle classe baseado na posição (mais performático)
                    backToTopButton.classList.toggle('visible', window.scrollY > 300);
                    isScrolling = false;
                });
                isScrolling = true;
            }
        });

        // Ação de clique para voltar ao topo
        backToTopButton.addEventListener('click', (e) => {
            e.preventDefault();
            window.scrollTo({
                top: 0,
                behavior: 'smooth'
            });
        });
    }

    // Animação de entrada suave para cards, seções e acordeões
    const revealElements = document.querySelectorAll('.section-title, .card, .accordion-item, .video-card, .inclusao-card, .mostra-destaque-card');
    if (revealElements.length > 0) {
        if ('IntersectionObserver' in window) {
            const revealObserver = new IntersectionObserver((entries, observer) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('is-visible');
                        observer.unobserve(entry.target);
                    }
                });
            }, {
                root: null,
                threshold: 0.05
            });

            revealElements.forEach(el => revealObserver.observe(el));
        } else {
            revealElements.forEach(el => el.classList.add('is-visible'));
        }
    }

    // ScrollSpy: Destacar menu ativo
    const sections = document.querySelectorAll('section[id]');
    const navLinksItems = document.querySelectorAll('.nav-links a:not(.btn-cta)');

    // O ScrollSpy só deve ser ativado se as seções existirem na página atual.
    // Isso evita erros em subpáginas do Google Sites onde o menu é fixo mas o conteúdo varia.
    const isMainPage = sections.length > 0;

    // Cache de links para performance
    const navLinksMap = {};
    navLinksItems.forEach(link => {
        const href = link.getAttribute('href').split('#')[1];
        if (href) navLinksMap[href] = link;
    });

    if (isMainPage && navLinksItems.length > 0) {
        const observerOptions = {
            root: null, // Observa em relação ao viewport
            rootMargin: '-150px 0px -50% 0px', // [top, right, bottom, left] - Offset para o header e para ativar na metade superior da tela
            threshold: 0
        };

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const id = entry.target.getAttribute('id');
                    
                    // Remove a classe 'active' de todos os links
                    navLinksItems.forEach(link => {
                        link.classList.remove('active');
                    });

                    // Adiciona a classe 'active' usando o cache
                    const activeLink = navLinksMap[id];
                    if (activeLink) {
                        activeLink.classList.add('active');
                    }
                }
            });
        }, observerOptions);

        sections.forEach(section => observer.observe(section));
    }

    // Controle do Tema (Dark/Light Mode)
    const themeToggleButton = document.getElementById('theme-toggle');
    const htmlElement = document.documentElement;

    if (themeToggleButton && htmlElement) {
        // Função para aplicar o tema
        const applyTheme = (theme, persist = false) => {
            htmlElement.setAttribute('data-theme', theme);
            if (theme === 'dark') {
                themeToggleButton.setAttribute('aria-label', 'Ativar modo claro');
                themeToggleButton.setAttribute('title', 'Alterar para modo claro');
            } else {
                themeToggleButton.setAttribute('aria-label', 'Ativar modo escuro');
                themeToggleButton.setAttribute('title', 'Alterar para modo escuro');
            }
            
            // Apenas salva no localStorage se for uma ação explícita do usuário
            if (persist) {
                localStorage.setItem('theme', theme);
            }
        };

        // Evento de clique no botão
        themeToggleButton.addEventListener('click', () => {
            const currentTheme = htmlElement.getAttribute('data-theme') || 'light';
            const newTheme = currentTheme === 'light' ? 'dark' : 'light';
            applyTheme(newTheme, true); // true = persistir escolha
        });

        // Verifica preferência do sistema e tema salvo no localStorage
        const savedTheme = localStorage.getItem('theme');
        const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;

        if (savedTheme) {
            // Usa o tema salvo se existir
            applyTheme(savedTheme, false);
        } else if (prefersDark) {
            // Usa a preferência do sistema se não houver tema salvo
            applyTheme('dark', false);
        } else {
            applyTheme('light', false); // Padrão para light
        }

        // Monitora mudanças no tema do sistema em tempo real
        window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', e => {
            if (!localStorage.getItem('theme')) { // Apenas se o usuário não definiu manualmente
                applyTheme(e.matches ? 'dark' : 'light', false);
            }
        });

        // Fecha o menu automaticamente se a tela for redimensionada (com debounce simples)
        let resizeTimer;
        window.addEventListener('resize', () => {
            clearTimeout(resizeTimer);
            resizeTimer = setTimeout(() => {
                if (window.innerWidth > 768 && navLinks.classList.contains('active')) {
                    closeMenu();
                }
            }, 250);
        });
    }

    // --- LÓGICA DA ÁREA ADMINISTRATIVA E GESTÃO DE LINKS ---
    const DEFAULT_MATERIALS = [
        // 1º Ano
        { id: "m-1-1", ano: 1, bimestre: 1, url: "https://docs.google.com/document/d/1Yap9AJU2w4FlBpXHMqNaRo4miaqiYMAX/edit?usp=sharing&ouid=105490380319692087161&rtpof=true&sd=true", status: "active" },
        { id: "m-1-2", ano: 1, bimestre: 2, url: "https://docs.google.com/document/d/1xrtDpPec3h6yzkN8uqB-TX6gZMGlA6Xo/edit?usp=sharing&ouid=105490380319692087161&rtpof=true&sd=true", status: "active" },
        { id: "m-1-3", ano: 1, bimestre: 3, url: "https://docs.google.com/document/d/1NnYmYy91THy3S_S9xti01I7-uodaN3mq/edit?usp=sharing&ouid=105490380319692087161&rtpof=true&sd=true", status: "active" },
        { id: "m-1-4", ano: 1, bimestre: 4, url: "#", status: "soon" },
        // 2º Ano
        { id: "m-2-1", ano: 2, bimestre: 1, url: "https://docs.google.com/document/d/1kMJxrP_-snqlOaO3NiIUPd0WyFiGIv23/edit?usp=sharing&ouid=105490380319692087161&rtpof=true&sd=true", status: "active" },
        { id: "m-2-2", ano: 2, bimestre: 2, url: "https://docs.google.com/document/d/1a8Kyf0DlwlfVISwTOat0YMhsqdd5dNNb/edit?usp=sharing&ouid=105490380319692087161&rtpof=true&sd=true", status: "active" },
        { id: "m-2-3", ano: 2, bimestre: 3, url: "https://docs.google.com/document/d/1RkSNVmdUl2pUe1R3dnuf8hMTGtv6M4tG/edit?usp=drive_link&ouid=105490380319692087161&rtpof=true&sd=true", status: "active" },
        { id: "m-2-4", ano: 2, bimestre: 4, url: "#", status: "soon" },
        // 3º Ano
        { id: "m-3-1", ano: 3, bimestre: 1, url: "https://docs.google.com/document/d/15mv2PLWIofSjykP1Htj5tALmpmhcOfIr/edit?usp=sharing&ouid=105490380319692087161&rtpof=true&sd=true", status: "active" },
        { id: "m-3-2", ano: 3, bimestre: 2, url: "https://docs.google.com/document/d/1w4AdxPuXF0QpY_iKUUCXLCt9DG7YeriX/edit?usp=sharing&ouid=105490380319692087161&rtpof=true&sd=true", status: "active" },
        { id: "m-3-3", ano: 3, bimestre: 3, url: "https://docs.google.com/document/d/1WbxnVyeVB_cbCR3-KeZOY4fbsNrEpaJE/edit?usp=sharing&ouid=105490380319692087161&rtpof=true&sd=true", status: "active" },
        { id: "m-3-4", ano: 3, bimestre: 4, url: "#", status: "soon" },
        // 4º Ano
        { id: "m-4-1", ano: 4, bimestre: 1, url: "https://docs.google.com/document/d/1Gb1KxdgwZmd1afpzB70JcXEpoXv5Bx0o/edit?usp=drive_link&ouid=105490380319692087161&rtpof=true&sd=true", status: "active" },
        { id: "m-4-2", ano: 4, bimestre: 2, url: "https://docs.google.com/document/d/1rBlNC-1iRzlSdaqTOtt0GmbqDF15ADy9/edit?usp=sharing&ouid=105490380319692087161&rtpof=true&sd=true", status: "active" },
        { id: "m-4-3", ano: 4, bimestre: 3, url: "https://docs.google.com/document/d/1eoSuejeAicffwc4iZueqw2rGMI-RBnFi/edit?usp=sharing&ouid=105490380319692087161&rtpof=true&sd=true", status: "active" },
        { id: "m-4-4", ano: 4, bimestre: 4, url: "#", status: "soon" },
        // 5º Ano
        { id: "m-5-1", ano: 5, bimestre: 1, url: "https://docs.google.com/document/d/1nTNyjvjkbR6pbNYuNhHkC8eOeBxWJ1lD/edit?usp=drive_link&ouid=105490380319692087161&rtpof=true&sd=true", status: "active" },
        { id: "m-5-2", ano: 5, bimestre: 2, url: "https://docs.google.com/document/d/1BMmrFi28vyWUC65kh-j58yoiVsb8KHDi/edit?usp=sharing&ouid=105490380319692087161&rtpof=true&sd=true", status: "active" },
        { id: "m-5-3", ano: 5, bimestre: 3, url: "https://docs.google.com/document/d/1XUBNH05jTNyxdLDHSpr-cf80XeYe8zAl/edit?usp=sharing&ouid=105490380319692087161&rtpof=true&sd=true", status: "active" },
        { id: "m-5-4", ano: 5, bimestre: 4, url: "#", status: "soon" }
    ];

    const DEFAULT_ACTIVITIES = [
        // 1º Ano
        { id: "a-1-1", ano: 1, bimestre: 1, url: "#", status: "soon" },
        { id: "a-1-2", ano: 1, bimestre: 2, url: "#", status: "soon" },
        { id: "a-1-3", ano: 1, bimestre: 3, url: "#", status: "soon" },
        { id: "a-1-4", ano: 1, bimestre: 4, url: "#", status: "soon" },
        // 2º Ano
        { id: "a-2-1", ano: 2, bimestre: 1, url: "https://drive.google.com/drive/folders/13jyFSO2ewcOAF9jYGLYEx6xRvGRF7o9-?usp=sharing", status: "active" },
        { id: "a-2-2", ano: 2, bimestre: 2, url: "#", status: "soon" },
        { id: "a-2-3", ano: 2, bimestre: 3, url: "#", status: "soon" },
        { id: "a-2-4", ano: 2, bimestre: 4, url: "#", status: "soon" },
        // 3º Ano
        { id: "a-3-1", ano: 3, bimestre: 1, url: "#", status: "soon" },
        { id: "a-3-2", ano: 3, bimestre: 2, url: "https://drive.google.com/drive/folders/1pUjVDb9GyJIEaTaZ4IY-m807ApamEYsC?usp=sharing", status: "active" },
        { id: "a-3-3", ano: 3, bimestre: 3, url: "#", status: "soon" },
        { id: "a-3-4", ano: 3, bimestre: 4, url: "#", status: "soon" },
        // 4º Ano
        { id: "a-4-1", ano: 4, bimestre: 1, url: "https://drive.google.com/drive/folders/1E7nrhcV8AxaS92d0HS0wiNNvfwL8x1sn?usp=drive_link", status: "active" },
        { id: "a-4-2", ano: 4, bimestre: 2, url: "#", status: "soon" },
        { id: "a-4-3", ano: 4, bimestre: 3, url: "#", status: "soon" },
        { id: "a-4-4", ano: 4, bimestre: 4, url: "#", status: "soon" },
        // 5º Ano
        { id: "a-5-1", ano: 5, bimestre: 1, url: "https://drive.google.com/drive/folders/1srF9D3WW-WsWEH5WrDUspiAinBfjEE2_?usp=drive_link", status: "active" },
        { id: "a-5-2", ano: 5, bimestre: 2, url: "#", status: "soon" },
        { id: "a-5-3", ano: 5, bimestre: 3, url: "#", status: "soon" },
        { id: "a-5-4", ano: 5, bimestre: 4, url: "#", status: "soon" },
        // 1º ao 5º Ano (Geral)
        { id: "a-6-1", ano: 6, bimestre: 1, url: "#", status: "soon" },
        { id: "a-6-2", ano: 6, bimestre: 2, url: "#", status: "soon" },
        { id: "a-6-3", ano: 6, bimestre: 3, url: "https://drive.google.com/drive/folders/1HbSmBeQSGio4k3Jer942hrqQD9-uiU8x?usp=sharing", status: "active" },
        { id: "a-6-4", ano: 6, bimestre: 4, url: "#", status: "soon" }
    ];

    let currentAdminType = 'planejamentos'; // 'planejamentos' ou 'atividades'

    const getStoredMaterials = () => {
        const data = localStorage.getItem('edumidia_materials');
        if (!data) return DEFAULT_MATERIALS;
        try {
            const parsed = JSON.parse(data);
            if (!Array.isArray(parsed)) return DEFAULT_MATERIALS;
            return DEFAULT_MATERIALS.map(def => {
                const found = parsed.find(item => item.ano === def.ano && item.bimestre === def.bimestre);
                return found ? found : def;
            });
        } catch(e) {
            return DEFAULT_MATERIALS;
        }
    };

    const saveStoredMaterials = (materials) => {
        localStorage.setItem('edumidia_materials', JSON.stringify(materials));
        renderDynamicMaterials();
    };

    const getStoredActivities = () => {
        const data = localStorage.getItem('edumidia_activities');
        if (!data) return DEFAULT_ACTIVITIES;
        try {
            const parsed = JSON.parse(data);
            if (!Array.isArray(parsed)) return DEFAULT_ACTIVITIES;
            return DEFAULT_ACTIVITIES.map(def => {
                const found = parsed.find(item => item.ano === def.ano && item.bimestre === def.bimestre);
                return found ? found : def;
            });
        } catch(e) {
            return DEFAULT_ACTIVITIES;
        }
    };

    const saveStoredActivities = (activities) => {
        localStorage.setItem('edumidia_activities', JSON.stringify(activities));
        renderDynamicActivities();
    };

    const getActiveStore = () => {
        return currentAdminType === 'atividades' ? getStoredActivities() : getStoredMaterials();
    };

    const saveActiveStore = (items) => {
        if (currentAdminType === 'atividades') {
            saveStoredActivities(items);
        } else {
            saveStoredMaterials(items);
        }
    };

    // Comunicação e carregamento dinâmico de dados do data/links.json
    const loadRemoteLinksData = async () => {
        try {
            let res = await fetch('/api/links');
            if (!res.ok) {
                res = await fetch('data/links.json');
            }
            if (res.ok) {
                const data = await res.json();
                if (data.planejamentos && Array.isArray(data.planejamentos)) {
                    localStorage.setItem('edumidia_materials', JSON.stringify(data.planejamentos));
                }
                if (data.atividades && Array.isArray(data.atividades)) {
                    localStorage.setItem('edumidia_activities', JSON.stringify(data.atividades));
                }
                renderDynamicMaterials();
                renderDynamicActivities();
            }
        } catch (e) {
            console.log('ℹ️ data/links.json ou /api/links não puderam ser carregados remotamente, usando dados locais.');
        }
    };

    // Comunicação com a API do servidor Node para gravação física no data/links.json e publicação automática no GitHub
    const saveSingleLinkToApi = async (payload) => {
        try {
            let res = await fetch('/api/save-link', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
            if (res.ok) return await res.json();
        } catch(e) {}

        try {
            let res = await fetch('http://localhost:3000/api/save-link', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
            if (res.ok) return await res.json();
        } catch(e) {}

        return { success: false, message: 'Servidor Node local (server.js) não está em execução no momento.' };
    };

    const saveBatchLinksToApi = async (payload) => {
        try {
            let res = await fetch('/api/save-batch', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
            if (res.ok) return await res.json();
        } catch(e) {}

        try {
            let res = await fetch('http://localhost:3000/api/save-batch', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
            if (res.ok) return await res.json();
        } catch(e) {}

        return { success: false, message: 'Servidor Node local (server.js) não está em execução no momento.' };
    };

    // Sistema de Notificações Toast e Cópia para Área de Transferência
    const showToast = (message, icon = '📋') => {
        let toast = document.getElementById('edumidia-toast');
        if (!toast) {
            toast = document.createElement('div');
            toast.id = 'edumidia-toast';
            toast.className = 'toast-notification';
            document.body.appendChild(toast);
        }
        toast.innerHTML = `<span>${icon}</span> <span>${message}</span>`;
        toast.classList.add('show');

        clearTimeout(toast._timeout);
        toast._timeout = setTimeout(() => {
            toast.classList.remove('show');
        }, 3200);
    };

    const copyToClipboard = async (text, successMessage = 'Link copiado para a área de transferência!') => {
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
    };

    const setupBimestreCopyButton = (btn, url, isAvailable, labelInfo) => {
        let parent = btn.parentElement;
        if (!parent || !parent.classList.contains('bimestre-group')) {
            parent = document.createElement('div');
            parent.className = 'bimestre-group';
            btn.parentNode.insertBefore(parent, btn);
            parent.appendChild(btn);
        }

        let copyBtn = parent.querySelector('.btn-copy-link');
        if (!copyBtn) {
            copyBtn = document.createElement('button');
            copyBtn.className = 'btn-copy-link';
            copyBtn.setAttribute('type', 'button');
            copyBtn.innerHTML = `<svg class="copy-icon" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>`;
            parent.appendChild(copyBtn);
        }

        if (isAvailable && url && url !== '#') {
            copyBtn.style.display = 'inline-flex';
            copyBtn.setAttribute('title', `Copiar link do ${labelInfo} para WhatsApp`);
            copyBtn.setAttribute('aria-label', `Copiar link do ${labelInfo}`);
            
            copyBtn.onclick = async (e) => {
                e.preventDefault();
                e.stopPropagation();
                const copied = await copyToClipboard(url, `Link do ${labelInfo} copiado! Pronto para colar no WhatsApp.`);
                if (copied) {
                    copyBtn.classList.add('copied');
                    copyBtn.innerHTML = `<svg class="check-icon" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>`;
                    setTimeout(() => {
                        copyBtn.classList.remove('copied');
                        copyBtn.innerHTML = `<svg class="copy-icon" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>`;
                    }, 2000);
                }
            };
        } else {
            copyBtn.style.display = 'none';
        }
    };

    const DOWNLOAD_SVG_ICON = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>`;

    const updateBimestreButtonState = (btn, isAvailable, url) => {
        if (isAvailable) {
            btn.classList.remove('disabled');
            btn.setAttribute('href', url);
            btn.setAttribute('target', '_blank');
            btn.setAttribute('rel', 'noopener noreferrer');
            btn.removeAttribute('tabindex');
            btn.removeAttribute('aria-disabled');
            if (!btn.querySelector('svg')) {
                btn.insertAdjacentHTML('beforeend', DOWNLOAD_SVG_ICON);
            }
        } else {
            btn.classList.add('disabled');
            btn.setAttribute('href', '#');
            btn.setAttribute('aria-disabled', 'true');
            btn.setAttribute('tabindex', '-1');
            btn.removeAttribute('target');
            btn.removeAttribute('rel');
            btn.querySelector('svg')?.remove();
        }
    };

    const renderDynamicMaterials = () => {
        const materials = getStoredMaterials();
        const container = document.querySelector('#planejamentos .accordion-container');
        if (!container) return;

        const accordionItems = container.querySelectorAll('.accordion-item');
        accordionItems.forEach((item, index) => {
            const attrAno = item.getAttribute('data-ano');
            const anoNum = attrAno ? parseInt(attrAno, 10) : (index + 1);
            const buttons = item.querySelectorAll('.btn-bimestre');

            buttons.forEach((btn, bIndex) => {
                const bimestreNum = bIndex + 1;
                const mat = materials.find(m => m.ano === anoNum && m.bimestre === bimestreNum);
                const labelInfo = `Planejamento ${anoNum}º Ano (${bimestreNum}º Bimestre)`;
                
                if (mat) {
                    const isAvailable = mat.status === 'active' && mat.url && mat.url !== '#';
                    updateBimestreButtonState(btn, isAvailable, mat.url);
                    setupBimestreCopyButton(btn, mat.url, isAvailable, labelInfo);
                }
            });
        });
    };

    const renderDynamicActivities = () => {
        const activities = getStoredActivities();
        const container = document.querySelector('#atividades .accordion-container');
        if (!container) return;

        const accordionItems = container.querySelectorAll('.accordion-item');
        accordionItems.forEach((item, index) => {
            const attrAno = item.getAttribute('data-ano');
            const anoNum = attrAno ? parseInt(attrAno, 10) : (index + 1);
            const buttons = item.querySelectorAll('.btn-bimestre');

            buttons.forEach((btn, bIndex) => {
                const bimestreNum = bIndex + 1;
                const act = activities.find(a => a.ano === anoNum && a.bimestre === bimestreNum);
                const labelInfo = `Atividade ${anoNum}º Ano (${bimestreNum}º Bimestre)`;
                
                if (act) {
                    const isAvailable = act.status === 'active' && act.url && act.url !== '#';
                    updateBimestreButtonState(btn, isAvailable, act.url);
                    setupBimestreCopyButton(btn, act.url, isAvailable, labelInfo);
                }
            });
        });
    };

    // Renderiza inicialmente na carga da página e tenta carregar data/links.json remoto
    renderDynamicMaterials();
    renderDynamicActivities();
    loadRemoteLinksData();

    // Modais e Login Admin
    const openLoginBtns = document.querySelectorAll('#open-admin-login-btn, #open-admin-login-btn-header, .admin-toggle, .btn-admin-access');
    const loginModal = document.getElementById('admin-login-modal');
    const loginCloseBtn = document.getElementById('admin-login-close');
    const loginCancelBtn = document.getElementById('admin-login-cancel-btn');
    const loginForm = document.getElementById('admin-login-form');
    const loginError = document.getElementById('admin-login-error');

    const dashboardModal = document.getElementById('admin-dashboard-modal');
    const dashboardCloseBtn = document.getElementById('admin-dashboard-close');

    // Senha de Acesso Admin (com suporte a alteração salva no localStorage)
    const getAdminPassword = () => localStorage.getItem('edumidia_admin_password') || "admin123";
    const setAdminPassword = (newPass) => localStorage.setItem('edumidia_admin_password', newPass);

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
                } else {
                    if (loginError) loginError.style.display = 'block';
                }
            });
        }
    }

    const openDashboardModal = () => {
        if (dashboardModal) {
            dashboardModal.classList.add('active');
            dashboardModal.setAttribute('aria-hidden', 'false');
            updateAdminProgress();
            renderCoverageMatrix();
            renderAdminTable();
            loadSelectedMaterialToForm();
        }
    };

    const closeDashboardModal = () => {
        if (dashboardModal) {
            dashboardModal.classList.remove('active');
            dashboardModal.setAttribute('aria-hidden', 'true');
        }
    };

    if (dashboardCloseBtn) {
        dashboardCloseBtn.addEventListener('click', closeDashboardModal);
    }

    // Formulário de Cadastro/Edição de Links no Dashboard
    const materialForm = document.getElementById('admin-material-form');
    const selectAno = document.getElementById('admin-select-ano');
    const selectBimestre = document.getElementById('admin-select-bimestre');
    const inputUrl = document.getElementById('admin-drive-url');
    const selectStatus = document.getElementById('admin-select-status');
    const clearBtn = document.getElementById('admin-form-clear-btn');
    const testLinkBtn = document.getElementById('admin-test-link-btn');
    const statusFeedback = document.getElementById('admin-form-status-feedback');

    // Botão Testar Link
    if (testLinkBtn && inputUrl) {
        testLinkBtn.addEventListener('click', () => {
            const url = inputUrl.value.trim();
            if (url && url !== '#') {
                window.open(url, '_blank');
            } else {
                alert('Digite ou cole uma URL válida para testar.');
            }
        });
    }

    // Manipulador das Abas de Tipo (Planejamentos vs Atividades Práticas)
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
                    if (typeof renderAdminPortalPanel === 'function') renderAdminPortalPanel();
                    return;
                } else {
                    if (materialsPanel) materialsPanel.style.display = 'block';
                    if (portalPanel) portalPanel.style.display = 'none';
                }

                const formTitle = document.getElementById('admin-form-title');
                if (formTitle) {
                    formTitle.textContent = currentAdminType === 'atividades' 
                        ? '➕ Inserir / Atualizar Atividade Prática' 
                        : '➕ Inserir / Atualizar Planejamento';
                }

                updateAdminProgress();
                renderCoverageMatrix();
                renderAdminTable();
                loadSelectedMaterialToForm();
            });
        });
    }

    const loadSelectedMaterialToForm = () => {
        if (!selectAno || !selectBimestre || !inputUrl || !selectStatus) return;
        const ano = parseInt(selectAno.value, 10);
        const bimestre = parseInt(selectBimestre.value, 10);
        const materials = getActiveStore();
        const mat = materials.find(m => m.ano === ano && m.bimestre === bimestre);

        if (mat && mat.url && mat.url !== '#') {
            inputUrl.value = mat.url;
            selectStatus.value = mat.status || 'active';
            if (statusFeedback) {
                const statusLabel = (mat.status === 'active') ? '🟢 Ativo' : '🟠 Em breve';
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

    if (selectAno && selectBimestre) {
        selectAno.addEventListener('change', loadSelectedMaterialToForm);
        selectBimestre.addEventListener('change', loadSelectedMaterialToForm);
    }

    if (inputUrl && selectStatus) {
        inputUrl.addEventListener('input', () => {
            const val = inputUrl.value.trim();
            if (val && val !== '#' && (val.startsWith('http') || val.length > 5)) {
                selectStatus.value = 'active';
            }
        });
    }

    if (materialForm) {
        materialForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const ano = parseInt(selectAno.value, 10);
            const bimestre = parseInt(selectBimestre.value, 10);
            let url = inputUrl.value.trim();
            let status = selectStatus.value;

            // Se inseriu uma URL válida, ativa automaticamente o status
            if (url && url !== '#' && (url.startsWith('http') || url.length > 5)) {
                status = 'active';
                selectStatus.value = 'active';
            } else {
                // Se deixou em branco ou limpou, reseta o link e desabilita o status
                url = '#';
                status = 'soon';
                selectStatus.value = 'soon';
            }

            let materials = getActiveStore();
            const index = materials.findIndex(m => m.ano === ano && m.bimestre === bimestre);

            if (index !== -1) {
                materials[index].url = url;
                materials[index].status = status;
            } else {
                materials.push({
                    id: `${currentAdminType === 'atividades' ? 'a' : 'm'}-${ano}-${bimestre}`,
                    ano,
                    bimestre,
                    url,
                    status
                });
            }

            saveActiveStore(materials);
            updateAdminProgress();
            renderCoverageMatrix();
            renderAdminTable();
            loadSelectedMaterialToForm();

            const categoryLabel = currentAdminType === 'atividades' ? 'Atividade Prática' : 'Planejamento';
            const anoLabel = ano === 6 ? '1º ao 5º Ano Geral' : `${ano}º Ano`;

            // Enviar para a API local para gravar no arquivo físico script.js e disparar git push no GitHub
            const payload = { type: currentAdminType, ano, bimestre, url, status };
            saveSingleLinkToApi(payload).then(data => {
                if (data.success) {
                    alert(`✅ Link de ${categoryLabel} (${anoLabel} - ${bimestre}º Bimestre) gravado e publicado automaticamente no GitHub!`);
                } else {
                    alert(`⚠️ Link salvo no seu navegador.\n(${data.message})`);
                }
            });
        });

        if (clearBtn) {
            clearBtn.addEventListener('click', () => {
                inputUrl.value = '';
                selectStatus.value = 'soon';
                if (statusFeedback) {
                    statusFeedback.innerHTML = `<span style="color: #b45309; background: #fef3c7; padding: 0.25rem 0.68rem; border-radius: 50px; font-weight: 600; font-size: 0.82rem;">⚠️ Nenhum link cadastrado</span>`;
                }
            });
        }
    }

    // Matriz de Cobertura Visual de Links
    const renderCoverageMatrix = () => {
        const matrixGrid = document.getElementById('admin-matrix-grid');
        const summaryEl = document.getElementById('admin-pending-summary');
        if (!matrixGrid || !summaryEl) return;

        const materials = getActiveStore();
        const seriesList = [
            { ano: 1, label: "1º Ano" },
            { ano: 2, label: "2º Ano" },
            { ano: 3, label: "3º Ano" },
            { ano: 4, label: "4º Ano" },
            { ano: 5, label: "5º Ano" }
        ];

        if (currentAdminType === 'atividades') {
            seriesList.push({ ano: 6, label: "📚 1º a 5º Geral" });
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
                chip.innerHTML = isActive ? `✅ ${b}º Bim` : `🔴 ${b}º Bim`;
                chip.title = isActive ? `${s.label} (${b}º Bimestre): Link Cadastrado` : `${s.label} (${b}º Bimestre): Clique para cadastrar!`;

                chip.addEventListener('click', () => {
                    selectAno.value = s.ano;
                    selectBimestre.value = b;
                    loadSelectedMaterialToForm();
                    inputUrl.focus();
                });

                chipsDiv.appendChild(chip);

                if (!isActive) {
                    missingBimestres.push(`${b}º Bimestre`);
                }
            }

            row.appendChild(chipsDiv);
            matrixGrid.appendChild(row);

            if (missingBimestres.length > 0) {
                pendingBySeries.push({ label: s.label, missing: missingBimestres });
            }
        });

        // Renderiza o resumo de pendências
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
                html += `<li><strong>${p.label}:</strong> Faltam ${p.missing.join(', ')}</li>`;
            });
            html += `</ul>`;
            summaryEl.innerHTML = html;
        }
    };

    // Atualização da Barra de Progresso do Admin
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

    // Estado e Manipulação dos Filtros de Tabela
    let currentAdminFilter = 'all';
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

    // Tabela Administrativa
    const renderAdminTable = () => {
        const tbody = document.getElementById('admin-materials-tbody');
        if (!tbody) return;

        let materials = getActiveStore();
        materials.sort((a, b) => a.ano - b.ano || a.bimestre - b.bimestre);

        // Aplica o filtro selecionado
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
            tbody.innerHTML = `<tr><td colspan="5" style="text-align: center; color: #94a3b8; padding: 1.5rem;">Nenhum material encontrado para este filtro.</td></tr>`;
            return;
        }

        materials.forEach(mat => {
            const tr = document.createElement('tr');
            
            const isSoon = mat.status === 'soon' || !mat.url || mat.url === '#';
            const statusBadge = isSoon 
                ? `<span class="admin-badge-status soon">Em breve</span>` 
                : `<span class="admin-badge-status active">Ativo</span>`;

            const displayUrl = mat.url && mat.url !== '#' 
                ? `<a href="${mat.url}" target="_blank" style="color: var(--primary-color); word-break: break-all;">${mat.url.substring(0, 45)}...</a>` 
                : `<span style="color: #94a3b8;">Nenhum link cadastrado</span>`;

            const anoLabel = mat.ano === 6 ? '📚 1º ao 5º Geral' : `${mat.ano}º Ano`;

            tr.innerHTML = `
                <td><strong>${anoLabel}</strong></td>
                <td>${mat.bimestre}º Bimestre</td>
                <td>${statusBadge}</td>
                <td>${displayUrl}</td>
                <td>
                    <div class="admin-table-actions">
                        <button class="btn-admin-table btn-edit" data-ano="${mat.ano}" data-bimestre="${mat.bimestre}">✏️ Editar</button>
                        <button class="btn-admin-table btn-toggle" data-ano="${mat.ano}" data-bimestre="${mat.bimestre}">🔄 Alternar</button>
                        ${mat.url && mat.url !== '#' ? `
                            <button class="btn-admin-table btn-copy-table" data-url="${mat.url}" data-label="${anoLabel} - ${mat.bimestre}º Bim">📋 Copiar</button>
                            <button class="btn-admin-table btn-open" data-url="${mat.url}">🔗 Testar</button>
                        ` : ''}
                    </div>
                </td>
            `;

            tbody.appendChild(tr);
        });

        // Eventos nos botões da tabela
        tbody.querySelectorAll('.btn-copy-table').forEach(btn => {
            btn.addEventListener('click', () => {
                const url = btn.getAttribute('data-url');
                const label = btn.getAttribute('data-label');
                copyToClipboard(url, `Link (${label}) copiado para a área de transferência!`);
            });
        });

        tbody.querySelectorAll('.btn-edit').forEach(btn => {
            btn.addEventListener('click', () => {
                const ano = parseInt(btn.getAttribute('data-ano'), 10);
                const bimestre = parseInt(btn.getAttribute('data-bimestre'), 10);
                const mat = materials.find(m => m.ano === ano && m.bimestre === bimestre);
                if (mat) {
                    selectAno.value = mat.ano;
                    selectBimestre.value = mat.bimestre;
                    loadSelectedMaterialToForm();
                    inputUrl.focus();
                }
            });
        });

        tbody.querySelectorAll('.btn-toggle').forEach(btn => {
            btn.addEventListener('click', () => {
                const ano = parseInt(btn.getAttribute('data-ano'), 10);
                const bimestre = parseInt(btn.getAttribute('data-bimestre'), 10);
                let allMats = getActiveStore();
                const index = allMats.findIndex(m => m.ano === ano && m.bimestre === bimestre);
                if (index !== -1) {
                    allMats[index].status = allMats[index].status === 'active' ? 'soon' : 'active';
                    saveActiveStore(allMats);
                    updateAdminProgress();
                    renderCoverageMatrix();
                    renderAdminTable();

                    // Dispara a sincronização do novo status no GitHub
                    const mat = allMats[index];
                    saveSingleLinkToApi({
                        type: currentAdminType,
                        ano: mat.ano,
                        bimestre: mat.bimestre,
                        url: mat.url,
                        status: mat.status
                    });
                }
            });
        });

        tbody.querySelectorAll('.btn-open').forEach(btn => {
            btn.addEventListener('click', () => {
                const url = btn.getAttribute('data-url');
                if (url && url !== '#') window.open(url, '_blank');
            });
        });
    };

    // Modal Exportar Código HTML
    const htmlModal = document.getElementById('admin-html-modal');
    const exportHtmlBtn = document.getElementById('admin-export-html-btn');
    const htmlCloseBtn = document.getElementById('admin-html-close');
    const htmlCancelBtn = document.getElementById('admin-html-cancel-btn');
    const copyHtmlBtn = document.getElementById('admin-copy-html-btn');
    const htmlArea = document.getElementById('admin-html-code-area');

    if (exportHtmlBtn && htmlModal) {
        exportHtmlBtn.addEventListener('click', () => {
            const sectionId = currentAdminType === 'atividades' ? 'atividades' : 'planejamentos';
            const accordionSection = document.getElementById(sectionId);
            if (accordionSection && htmlArea) {
                htmlArea.value = accordionSection.outerHTML;
            }
            htmlModal.classList.add('active');
            htmlModal.setAttribute('aria-hidden', 'false');
        });

        const closeHtmlModal = () => {
            htmlModal.classList.remove('active');
            htmlModal.setAttribute('aria-hidden', 'true');
        };

        if (htmlCloseBtn) htmlCloseBtn.addEventListener('click', closeHtmlModal);
        if (htmlCancelBtn) htmlCancelBtn.addEventListener('click', closeHtmlModal);

        if (copyHtmlBtn && htmlArea) {
            copyHtmlBtn.addEventListener('click', () => {
                navigator.clipboard.writeText(htmlArea.value).then(() => {
                    alert('Código HTML copiado para a área de transferência com sucesso!');
                }).catch(() => {
                    htmlArea.select();
                    document.execCommand('copy');
                    alert('Código HTML copiado!');
                });
            });
        }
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

        const closeBatchModal = () => {
            batchModal.classList.remove('active');
            batchModal.setAttribute('aria-hidden', 'true');
        };

        if (batchCloseBtn) batchCloseBtn.addEventListener('click', closeBatchModal);
        if (batchCancelBtn) batchCancelBtn.addEventListener('click', closeBatchModal);

        if (batchSaveBtn && batchAnoSelect && batchArea) {
            batchSaveBtn.addEventListener('click', () => {
                const targetAno = parseInt(batchAnoSelect.value, 10);
                const lines = batchArea.value.split('\n').map(l => l.trim()).filter(l => l.length > 0);

                if (lines.length === 0) {
                    alert('Cole pelo menos uma URL válida.');
                    return;
                }

                let materials = getActiveStore();
                lines.forEach((url, i) => {
                    if (i < 4) {
                        const bimestre = i + 1;
                        const idx = materials.findIndex(m => m.ano === targetAno && m.bimestre === bimestre);
                        if (idx !== -1) {
                            materials[idx].url = url;
                            materials[idx].status = 'active';
                        }
                    }
                });

                saveActiveStore(materials);
                updateAdminProgress();
                renderCoverageMatrix();
                renderAdminTable();
                loadSelectedMaterialToForm();
                closeBatchModal();

                const batchItems = [];
                lines.forEach((url, i) => {
                    if (i < 4) {
                        batchItems.push({
                            ano: targetAno,
                            bimestre: i + 1,
                            url: url,
                            status: 'active'
                        });
                    }
                });

                const catName = currentAdminType === 'atividades' ? 'Atividades Práticas' : 'Planejamentos';
                const anoName = targetAno === 6 ? '1º ao 5º Ano Geral' : `${targetAno}º Ano`;

                saveBatchLinksToApi({
                    type: currentAdminType,
                    items: batchItems,
                    label: `${catName} - ${anoName}`
                }).then(data => {
                    if (data.success) {
                        alert(`✅ Links em lote para o ${anoName} salvos em script.js e publicados no GitHub automaticamente!`);
                    } else {
                        alert(`⚠️ Links salvos no seu navegador.\n(${data.message})`);
                    }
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
    const newPassInput = document.getElementById('admin-new-password');
    const confirmPassInput = document.getElementById('admin-confirm-password');
    const passwordError = document.getElementById('admin-password-error');

    if (changePasswordBtn && passwordModal) {
        changePasswordBtn.addEventListener('click', () => {
            passwordModal.classList.add('active');
            passwordModal.setAttribute('aria-hidden', 'false');
            if (newPassInput) newPassInput.value = '';
            if (confirmPassInput) confirmPassInput.value = '';
            if (passwordError) passwordError.style.display = 'none';
        });

        const closePasswordModal = () => {
            passwordModal.classList.remove('active');
            passwordModal.setAttribute('aria-hidden', 'true');
        };

        if (passwordCloseBtn) passwordCloseBtn.addEventListener('click', closePasswordModal);
        if (passwordCancelBtn) passwordCancelBtn.addEventListener('click', closePasswordModal);

        if (changePasswordForm) {
            changePasswordForm.addEventListener('submit', (e) => {
                e.preventDefault();
                const newPass = newPassInput.value.trim();
                const confirmPass = confirmPassInput.value.trim();

                if (newPass.length < 4) {
                    alert('A nova senha deve ter pelo menos 4 caracteres.');
                    return;
                }

                if (newPass !== confirmPass) {
                    if (passwordError) passwordError.style.display = 'block';
                    return;
                }

                setAdminPassword(newPass);
                closePasswordModal();
                alert('Senha administrativa alterada com sucesso!');
            });
        }
    }

    // Ferramentas de Backup (Exportar / Importar / Resetar)
    const exportBtn = document.getElementById('admin-export-json-btn');
    const importBtn = document.getElementById('admin-import-json-btn');
    const fileInput = document.getElementById('admin-import-file-input');
    const resetBtn = document.getElementById('admin-reset-default-btn');

    if (exportBtn) {
        exportBtn.addEventListener('click', () => {
            const data = getActiveStore();
            const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(data, null, 2));
            const downloadAnchor = document.createElement('a');
            downloadAnchor.setAttribute("href", dataStr);
            downloadAnchor.setAttribute("download", `${currentAdminType}_educacao_digital_${new Date().toISOString().slice(0,10)}.json`);
            document.body.appendChild(downloadAnchor);
            downloadAnchor.click();
            downloadAnchor.remove();
        });
    }

    if (importBtn && fileInput) {
        importBtn.addEventListener('click', () => fileInput.click());

        fileInput.addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (!file) return;

            const reader = new FileReader();
            reader.onload = (event) => {
                try {
                    const importedData = JSON.parse(event.target.result);
                    if (Array.isArray(importedData)) {
                        saveActiveStore(importedData);
                        updateAdminProgress();
                        renderCoverageMatrix();
                        renderAdminTable();
                        alert('Backup importado com sucesso!');
                    } else {
                        alert('Formato de arquivo JSON inválido.');
                    }
                } catch (err) {
                    alert('Erro ao carregar o arquivo JSON. Verifique se o formato está correto.');
                }
            };
            reader.readAsText(file);
        });
    }

    if (resetBtn) {
        resetBtn.addEventListener('click', () => {
            if (confirm(`Tem certeza que deseja restaurar a lista padrão de ${currentAdminType === 'atividades' ? 'Atividades Práticas' : 'Planejamentos'}?`)) {
                if (currentAdminType === 'atividades') {
                    saveStoredActivities(DEFAULT_ACTIVITIES);
                } else {
                    saveStoredMaterials(DEFAULT_MATERIALS);
                }
                updateAdminProgress();
                renderCoverageMatrix();
                renderAdminTable();
                alert('Links padrão restaurados com sucesso!');
            }
        });
    }

    // ==========================================
    // Busca Rápida de Habilidades BNCC Computação (1º ao 5º Ano Completo)
    // ==========================================
    const bnccHabilidadesData = [
        // 1º ANO (EF01CO01 - EF01CO07)
        { codigo: 'EF01CO01', ano: '1º Ano', eixo: 'Pensamento Computacional', icone: '🧩', descricao: 'Organizar objetos físicos ou digitais considerando diferentes características para esta organização, explicitando semelhanças (padrões) e diferenças.', exemplo: 'Classificar blocos lógicos, figuras ou ícones por cor, forma ou tamanho.' },
        { codigo: 'EF01CO02', ano: '1º Ano', eixo: 'Pensamento Computacional', icone: '📋', descricao: 'Identificar e seguir sequências de passos aplicados no dia a dia para resolver problemas.', exemplo: 'Ordenar cartões com os passos de escovar os dentes ou seguir uma receita simples.' },
        { codigo: 'EF01CO03', ano: '1º Ano', eixo: 'Pensamento Computacional', icone: '🤖', descricao: 'Reorganizar e criar sequências de passos em meios físicos ou digitais, relacionando essas sequências à palavra "Algoritmos".', exemplo: 'Criar um trajeto no chão da sala com setas para guiar um colega até o destino.' },
        { codigo: 'EF01CO04', ano: '1º Ano', eixo: 'Mundo Digital', icone: '💾', descricao: 'Reconhecer o que é a informação, que ela pode ser armazenada, transmitida como mensagem por diversos meios e descrita em várias linguagens.', exemplo: 'Comparar um recado falado, escrito no papel e enviado por áudio ou imagem.' },
        { codigo: 'EF01CO05', ano: '1º Ano', eixo: 'Mundo Digital', icone: '💻', descricao: 'Representar informação usando diferentes codificações.', exemplo: 'Usar símbolos, cores ou desenhos para representar o clima do dia ou emoções.' },
        { codigo: 'EF01CO06', ano: '1º Ano', eixo: 'Cultura Digital', icone: '📱', descricao: 'Reconhecer e explorar artefatos computacionais voltados a atender necessidades pessoais ou coletivas.', exemplo: 'Identificar tablets, computadores, lousas digitais e sensores no ambiente escolar.' },
        { codigo: 'EF01CO07', ano: '1º Ano', eixo: 'Cultura Digital', icone: '🛡️', descricao: 'Conhecer as possibilidades de uso seguro das tecnologias computacionais para proteção dos dados pessoais e para garantir a própria segurança.', exemplo: 'Roda de conversa sobre pedir ajuda a um adulto antes de clicar em links ou baixar jogos.' },

        // 2º ANO (EF02CO01 - EF02CO06)
        { codigo: 'EF02CO01', ano: '2º Ano', eixo: 'Pensamento Computacional', icone: '🧩', descricao: 'Criar e comparar modelos (representações) de objetos, identificando padrões e atributos essenciais.', exemplo: 'Desenhar o mapa da sala de aula destacando apenas os elementos essenciais.' },
        { codigo: 'EF02CO02', ano: '2º Ano', eixo: 'Pensamento Computacional', icone: '🔄', descricao: 'Criar e simular algoritmos representados em linguagem oral, escrita ou pictográfica, construídos como sequências com repetições simples.', exemplo: 'Usar setas com indicação "3x para frente" em um tabuleiro desplugado.' },
        { codigo: 'EF02CO03', ano: '2º Ano', eixo: 'Mundo Digital', icone: '🖥️', descricao: 'Identificar que máquinas diferentes executam conjuntos próprios de instruções e que podem ser usadas para definir algoritmos.', exemplo: 'Comparar comandos de um robô de brinquedo com os de um aplicativo de desenho.' },
        { codigo: 'EF02CO04', ano: '2º Ano', eixo: 'Mundo Digital', icone: '⚙️', descricao: 'Diferenciar componentes físicos (hardware) e programas que fornecem as instruções (software) para o hardware.', exemplo: 'Jogo de associação: teclado/mouse/tela (hardware) vs editor de texto/jogos (software).' },
        { codigo: 'EF02CO05', ano: '2º Ano', eixo: 'Cultura Digital', icone: '🌐', descricao: 'Reconhecer as características e usos das tecnologias computacionais no cotidiano dentro e fora da escola.', exemplo: 'Mapear tecnologias usadas na padaria, no hospital, em casa e na escola.' },
        { codigo: 'EF02CO06', ano: '2º Ano', eixo: 'Cultura Digital', icone: '🔑', descricao: 'Analisar os diferentes usos da tecnologia, identificando os impactos na saúde e nas relações pessoais e sociais.', exemplo: 'Combinar hábitos saudáveis de tempo de tela e respeito nas interações digitais.' },

        // 3º ANO (EF03CO01 - EF03CO09)
        { codigo: 'EF03CO01', ano: '3º Ano', eixo: 'Pensamento Computacional', icone: '⚖️', descricao: 'Associar os valores "verdadeiro" e "falso" a sentenças lógicas que dizem respeito a situações do dia a dia, fazendo uso de termos que indicam negação.', exemplo: 'Jogo de cartas lógicas: "O animal NÃO tem asas" -> Verdadeiro ou Falso.' },
        { codigo: 'EF03CO02', ano: '3º Ano', eixo: 'Pensamento Computacional', icone: '🔀', descricao: 'Criar e simular algoritmos representados em linguagem oral, escrita ou pictográfica, que incluam sequências e repetições simples com condição.', exemplo: 'Algoritmo no pátio: "Enquanto não chegar na linha, dê um passo à frente".' },
        { codigo: 'EF03CO03', ano: '3º Ano', eixo: 'Pensamento Computacional', icone: '🔍', descricao: 'Aplicar a estratégia de decomposição para resolver problemas complexos, dividindo esse problema em partes menores, resolvendo-as e combinando suas soluções.', exemplo: 'Planejar uma festa da turma dividindo em tarefas menores: convite, música, decoração.' },
        { codigo: 'EF03CO04', ano: '3º Ano', eixo: 'Mundo Digital', icone: '🖼️', descricao: 'Relacionar o conceito de informação com o de dado.', exemplo: 'Mostrar como números isolados (dados) viram placar ou temperatura (informação).' },
        { codigo: 'EF03CO05', ano: '3º Ano', eixo: 'Mundo Digital', icone: '🎬', descricao: 'Compreender que dados são estruturados em formatos específicos dependendo da informação armazenada.', exemplo: 'Identificar extensões e formatos: texto (.doc), imagem (.jpg), áudio (.mp3) e vídeo (.mp4).' },
        { codigo: 'EF03CO06', ano: '3º Ano', eixo: 'Mundo Digital', icone: '🖱️', descricao: 'Reconhecer que, para um computador realizar tarefas, ele se comunica com o mundo exterior com o uso de interfaces físicas (dispositivos de entrada e saída).', exemplo: 'Classificar microfone e teclado (entrada) versus caixa de som e monitor (saída).' },
        { codigo: 'EF03CO07', ano: '3º Ano', eixo: 'Cultura Digital', icone: '🔎', descricao: 'Utilizar diferentes navegadores e ferramentas de busca para pesquisar e acessar informações.', exemplo: 'Realizar pesquisa guiada na internet usando palavras-chave precisas.' },
        { codigo: 'EF03CO08', ano: '3º Ano', eixo: 'Cultura Digital', icone: '🎨', descricao: 'Usar ferramentas computacionais em situações didáticas para se expressar em diferentes formatos digitais.', exemplo: 'Criar um cartaz digital ou história em quadrinhos ilustrada sobre um tema estudado.' },
        { codigo: 'EF03CO09', ano: '3º Ano', eixo: 'Cultura Digital', icone: '🤝', descricao: 'Reconhecer o potencial impacto do compartilhamento de informações pessoais ou de seus pares em ambiente virtual.', exemplo: 'Debate sobre pedir autorização antes de publicar fotos de colegas.' },

        // 4º ANO (EF04CO01 - EF04CO08)
        { codigo: 'EF04CO01', ano: '4º Ano', eixo: 'Pensamento Computacional', icone: '📊', descricao: 'Reconhecer objetos do mundo real e/ou digital que podem ser representados através de matrizes que estabelecem uma organização na qual cada componente está em uma posição definida por coordenadas.', exemplo: 'Jogo de Batalha Naval ou desenho em malha quadriculada (pixel art) por coordenadas.' },
        { codigo: 'EF04CO02', ano: '4º Ano', eixo: 'Pensamento Computacional', icone: '📝', descricao: 'Reconhecer objetos do mundo real e/ou digital que podem ser representados através de registros que estabelecem uma organização na qual cada componente é identificado por um nome.', exemplo: 'Criar fichas de catálogo de livros ou animais com campos (Nome, Habitat, Peso).' },
        { codigo: 'EF04CO03', ano: '4º Ano', eixo: 'Pensamento Computacional', icone: '🔄', descricao: 'Criar e simular algoritmos representados em linguagem oral, escrita ou pictográfica, que incluam sequências e repetições simples e aninhadas.', exemplo: 'Programar em blocos um personagem para desenhar vários quadrados usando laços.' },
        { codigo: 'EF04CO04', ano: '4º Ano', eixo: 'Mundo Digital', icone: '🔢', descricao: 'Entender que para guardar, manipular e transmitir dados deve-se codificá-los de alguma forma que seja compreendida pela máquina (formato digital).', exemplo: 'Atividade desplugada de código binário com cartões de pontos (0 e 1).' },
        { codigo: 'EF04CO05', ano: '4º Ano', eixo: 'Mundo Digital', icone: '✉️', descricao: 'Codificar diferentes informações para representação em computador (binária, ASCII, RGB etc.).', exemplo: 'Escrever as iniciais do próprio nome usando uma tabela simplificada de códigos.' },
        { codigo: 'EF04CO06', ano: '4º Ano', eixo: 'Cultura Digital', icone: '🛠️', descricao: 'Usar diferentes ferramentas computacionais para criação de conteúdo (textos, apresentações, vídeos etc.).', exemplo: 'Produzir uma apresentação de slides em grupo sobre a história de Batatais.' },
        { codigo: 'EF04CO07', ano: '4º Ano', eixo: 'Cultura Digital', icone: '💬', descricao: 'Demonstrar postura ética nas atividades de coleta, transferência, guarda e uso de dados.', exemplo: 'Citar a fonte das imagens e textos usados em trabalhos escolares.' },
        { codigo: 'EF04CO08', ano: '4º Ano', eixo: 'Cultura Digital', icone: '🛡️', descricao: 'Reconhecer a importância de verificar a confiabilidade das fontes de informações obtidas na Internet.', exemplo: 'Oficina de checagem de fatos comparando manchetes verdadeiras e fake news.' },

        // 5º ANO (EF05CO01 - EF05CO11)
        { codigo: 'EF05CO01', ano: '5º Ano', eixo: 'Pensamento Computacional', icone: '📑', descricao: 'Reconhecer objetos do mundo real e/ou digital que podem ser representados através de listas que estabelecem uma organização na qual há um número variável de itens dispostos em sequência.', exemplo: 'Organizar listas de tarefas, playlists ou filas de atendimento em algoritmos.' },
        { codigo: 'EF05CO02', ano: '5º Ano', eixo: 'Pensamento Computacional', icone: '🕸️', descricao: 'Reconhecer objetos do mundo real e digital que podem ser representados através de grafos que estabelecem uma organização com uma quantidade variável de vértices conectados por arestas.', exemplo: 'Desenhar o mapa de conexões entre bairros, escolas ou redes de amizades.' },
        { codigo: 'EF05CO03', ano: '5º Ano', eixo: 'Pensamento Computacional', icone: '🧠', descricao: 'Realizar operações de negação, conjunção e disjunção sobre sentenças lógicas e valores "verdadeiro" e "falso".', exemplo: 'Usar condições compostas com "E" e "OU" em jogos de lógica ou Scratch.' },
        { codigo: 'EF05CO04', ano: '5º Ano', eixo: 'Pensamento Computacional', icone: '⚙️', descricao: 'Criar e simular algoritmos representados em linguagem oral, escrita ou pictográfica, que incluam sequências, repetições e seleções condicionais para resolver problemas de forma independente e em colaboração.', exemplo: 'Desenvolver um quiz ou jogo interativo no Scratch usando blocos "Se... Então... Senão".' },
        { codigo: 'EF05CO05', ano: '5º Ano', eixo: 'Mundo Digital', icone: '💾', descricao: 'Identificar os componentes principais de um computador (dispositivos de entrada/saída, processadores e armazenamento).', exemplo: 'Montar um diagrama explicando o papel da CPU, memória RAM, HD/SSD e periféricos.' },
        { codigo: 'EF05CO06', ano: '5º Ano', eixo: 'Mundo Digital', icone: '📂', descricao: 'Reconhecer que os dados podem ser armazenados em diferentes dispositivos locais ou remotos (nuvem).', exemplo: 'Comparar salvar um trabalho no pendrive versus no Google Drive.' },
        { codigo: 'EF05CO07', ano: '5º Ano', eixo: 'Mundo Digital', icone: '🌐', descricao: 'Reconhecer a necessidade de um sistema operacional para gerenciar recursos de hardware e executar programas.', exemplo: 'Identificar sistemas como Windows, Android, Linux e ChromeOS nos dispositivos da escola.' },
        { codigo: 'EF05CO08', ano: '5º Ano', eixo: 'Cultura Digital', icone: '🔎', descricao: 'Acessar as informações na Internet de forma crítica para distinguir os conteúdos confiáveis de não confiáveis.', exemplo: 'Analisar URLs, datas, autoria e evidências antes de compartilhar uma notícia.' },
        { codigo: 'EF05CO09', ano: '5º Ano', eixo: 'Cultura Digital', icone: '🤝', descricao: 'Usar a Internet de acordo com o comportamento ético e responsável, respeitando direitos autorais e privacidade.', exemplo: 'Construir um código de ética digital da turma contra o cyberbullying.' },
        { codigo: 'EF05CO10', ano: '5º Ano', eixo: 'Cultura Digital', icone: '⚖️', descricao: 'Expressar-se crítica e criativamente na compreensão das mudanças tecnológicas no mundo do trabalho e sobre a evolução da sociedade.', exemplo: 'Debate sobre profissões do futuro, automação e uso ético da Inteligência Artificial.' },
        { codigo: 'EF05CO11', ano: '5º Ano', eixo: 'Cultura Digital', icone: '🔐', descricao: 'Identificar a adequação de diferentes tecnologias computacionais na resolução de problemas, considerando privacidade e proteção de dados (LGPD).', exemplo: 'Analisar quais dados um aplicativo pede e por que devemos proteger dados pessoais.' }
    ];

    const bnccSearchInput = document.getElementById('bncc-search-input');
    const bnccSearchClear = document.getElementById('bncc-search-clear');
    const bnccCardsGrid = document.getElementById('bncc-cards-grid');
    const bnccFilterChips = document.getElementById('bncc-filter-chips');
    const bnccCountVisible = document.getElementById('bncc-count-visible');

    let activeBnccFilter = 'all';

    function renderBnccCards() {
        if (!bnccCardsGrid) return;

        const query = (bnccSearchInput ? bnccSearchInput.value : '').toLowerCase().trim();

        const filtered = bnccHabilidadesData.filter(item => {
            const matchesFilter = (activeBnccFilter === 'all') ||
                (item.ano === activeBnccFilter) ||
                (item.eixo === activeBnccFilter);

            if (!matchesFilter) return false;

            if (!query) return true;

            const inCodigo = item.codigo.toLowerCase().includes(query);
            const inAno = item.ano.toLowerCase().includes(query);
            const inEixo = item.eixo.toLowerCase().includes(query);
            const inDesc = item.descricao.toLowerCase().includes(query);
            const inEx = item.exemplo.toLowerCase().includes(query);

            return inCodigo || inAno || inEixo || inDesc || inEx;
        });

        const bnccCountTotal = document.getElementById('bncc-count-total');
        if (bnccCountTotal) {
            bnccCountTotal.textContent = bnccHabilidadesData.length;
        }
        if (bnccCountVisible) {
            bnccCountVisible.textContent = filtered.length;
        }

        if (filtered.length === 0) {
            bnccCardsGrid.innerHTML = `
                <div style="grid-column: 1 / -1; text-align: center; padding: 3rem 1rem; background: var(--white); border-radius: var(--radius-lg); border: 1px dashed var(--border-color);">
                    <span style="font-size: 2.5rem; display: block; margin-bottom: 0.5rem;">🔍</span>
                    <h3 style="margin-bottom: 0.5rem;">Nenhuma habilidade encontrada</h3>
                    <p style="color: #64748b; font-size: 0.9rem;">Tente pesquisar por outros termos como "EF01CO01", "algoritmos", "segurança" ou selecione outro ano.</p>
                </div>
            `;
            return;
        }

        bnccCardsGrid.innerHTML = filtered.map(item => `
            <div class="bncc-skill-card">
                <div>
                    <div class="bncc-card-header">
                        <span class="bncc-code-tag">${item.icone} ${item.codigo}</span>
                        <span class="bncc-ano-tag">${item.ano}</span>
                    </div>
                    <div class="bncc-eixo-badge">
                        <span>• ${item.eixo}</span>
                    </div>
                    <h4>${item.descricao}</h4>
                    <div class="bncc-skill-exemplo">
                        <strong>💡 Exemplo prático:</strong> ${item.exemplo}
                    </div>
                </div>
                <div class="bncc-card-footer" style="display: flex; gap: 0.5rem; flex-wrap: wrap;">
                    <button type="button" class="btn-copy-code" data-copy-text="${item.codigo}" title="Copiar apenas o código">
                        📋 Código
                    </button>
                    <button type="button" class="btn-copy-code btn-copy-full" data-copy-text="${item.codigo} - ${item.descricao.replace(/"/g, '&quot;')}" title="Copiar código e descrição completa para o plano de aula">
                        📝 Copiar Habilidade
                    </button>
                </div>
            </div>
        `).join('');

        bnccCardsGrid.querySelectorAll('.btn-copy-code').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const buttonEl = e.currentTarget;
                const copyText = buttonEl.getAttribute('data-copy-text');
                if (copyText) {
                    copyToClipboard(copyText, 'Habilidade copiada para o plano de aula!');
                    const originalText = buttonEl.innerHTML;
                    buttonEl.innerHTML = '✅ Copiado!';
                    buttonEl.style.background = '#16a34a';
                    buttonEl.style.color = '#ffffff';
                    setTimeout(() => {
                        buttonEl.innerHTML = originalText;
                        buttonEl.style.background = '';
                        buttonEl.style.color = '';
                    }, 1800);
                }
            });
        });
    }

    if (bnccSearchInput) {
        bnccSearchInput.addEventListener('input', () => {
            if (bnccSearchClear) {
                bnccSearchClear.style.display = bnccSearchInput.value.length > 0 ? 'block' : 'none';
            }
            renderBnccCards();
        });
    }

    if (bnccSearchClear) {
        bnccSearchClear.addEventListener('click', () => {
            if (bnccSearchInput) bnccSearchInput.value = '';
            bnccSearchClear.style.display = 'none';
            renderBnccCards();
            if (bnccSearchInput) bnccSearchInput.focus();
        });
    }

    if (bnccFilterChips) {
        bnccFilterChips.addEventListener('click', (e) => {
            const chip = e.target.closest('.bncc-chip');
            if (!chip) return;

            bnccFilterChips.querySelectorAll('.bncc-chip').forEach(c => c.classList.remove('active'));
            chip.classList.add('active');

            activeBnccFilter = chip.getAttribute('data-filter') || 'all';
            renderBnccCards();
        });
    }

    renderBnccCards();

    // --- CONTROLE DO CARROSSEL DE DESTAQUES ---
    const carouselContainer = document.getElementById('destaques-carousel');
    const carouselTrack = document.getElementById('carousel-track');

    if (carouselContainer && carouselTrack) {
        const slides = carouselTrack.querySelectorAll('.carousel-slide');
        const prevBtn = document.getElementById('carousel-prev-btn');
        const nextBtn = document.getElementById('carousel-next-btn');
        const dots = document.querySelectorAll('.carousel-dot');
        const currentIndexDisplay = document.getElementById('carousel-current-index');
        const totalSlides = slides.length;

        let currentIndex = 0;
        let autoplayTimer = null;
        let isHovered = false;

        const updateCarousel = (newIndex) => {
            if (newIndex < 0) {
                currentIndex = totalSlides - 1;
            } else if (newIndex >= totalSlides) {
                currentIndex = 0;
            } else {
                currentIndex = newIndex;
            }

            // Animação de deslizamento
            carouselTrack.style.transform = `translateX(-${currentIndex * 100}%)`;

            // Atualização dos indicadores (dots)
            dots.forEach((dot, idx) => {
                const isActive = idx === currentIndex;
                dot.classList.toggle('active', isActive);
                dot.setAttribute('aria-selected', isActive ? 'true' : 'false');
            });

            // Atualização do contador visual
            if (currentIndexDisplay) {
                currentIndexDisplay.textContent = currentIndex + 1;
            }
        };

        const startAutoplay = () => {
            stopAutoplay();
            autoplayTimer = setInterval(() => {
                if (!isHovered) {
                    updateCarousel(currentIndex + 1);
                }
            }, 6000); // 6 segundos por slide
        };

        const stopAutoplay = () => {
            if (autoplayTimer) {
                clearInterval(autoplayTimer);
                autoplayTimer = null;
            }
        };

        const resetAutoplay = () => {
            stopAutoplay();
            startAutoplay();
        };

        // Eventos dos botões de navegação
        if (prevBtn) {
            prevBtn.addEventListener('click', () => {
                updateCarousel(currentIndex - 1);
                resetAutoplay();
            });
        }

        if (nextBtn) {
            nextBtn.addEventListener('click', () => {
                updateCarousel(currentIndex + 1);
                resetAutoplay();
            });
        }

        // Eventos dos dots
        dots.forEach(dot => {
            dot.addEventListener('click', () => {
                const targetIndex = parseInt(dot.getAttribute('data-index'), 10);
                if (!isNaN(targetIndex)) {
                    updateCarousel(targetIndex);
                    resetAutoplay();
                }
            });
        });

        // Pausa no hover do mouse para leitura confortável
        carouselContainer.addEventListener('mouseenter', () => {
            isHovered = true;
        });

        carouselContainer.addEventListener('mouseleave', () => {
            isHovered = false;
        });

        // Suporte para acessibilidade via teclado (Setas Esquerda / Direita)
        carouselContainer.setAttribute('tabindex', '0');
        carouselContainer.addEventListener('keydown', (e) => {
            if (e.key === 'ArrowLeft') {
                e.preventDefault();
                updateCarousel(currentIndex - 1);
                resetAutoplay();
            } else if (e.key === 'ArrowRight') {
                e.preventDefault();
                updateCarousel(currentIndex + 1);
                resetAutoplay();
            }
        });

        // Suporte a Touch Swipe (arrastar no celular)
        let touchStartX = 0;
        let touchEndX = 0;

        carouselContainer.addEventListener('touchstart', (e) => {
            touchStartX = e.changedTouches[0].screenX;
            isHovered = true;
        }, { passive: true });

        carouselContainer.addEventListener('touchend', (e) => {
            touchEndX = e.changedTouches[0].screenX;
            isHovered = false;
            const swipeDistance = touchEndX - touchStartX;

            if (Math.abs(swipeDistance) > 40) {
                if (swipeDistance < 0) {
                    // Swipe para a esquerda (próximo slide)
                    updateCarousel(currentIndex + 1);
                } else {
                    // Swipe para a direita (slide anterior)
                    updateCarousel(currentIndex - 1);
                }
                resetAutoplay();
            }
        }, { passive: true });

        // Inicia o carrossel
        updateCarousel(0);
        startAutoplay();
    }


    // ==========================================
    // 1. BARRA DE ACESSIBILIDADE (A-, A, A+, ALTO CONTRASTE)
    // ==========================================
    const a11yDec = document.getElementById('a11y-font-dec');
    const a11yReset = document.getElementById('a11y-font-reset');
    const a11yInc = document.getElementById('a11y-font-inc');
    const a11yContrast = document.getElementById('a11y-contrast-toggle');

    let currentFontScale = parseInt(localStorage.getItem('edumidia_font_scale') || '100', 10);
    const applyFontScale = (scale) => {
        currentFontScale = Math.min(125, Math.max(85, scale));
        document.documentElement.style.fontSize = currentFontScale + '%';
        localStorage.setItem('edumidia_font_scale', String(currentFontScale));
    };
    if (currentFontScale !== 100) applyFontScale(currentFontScale);

    if (a11yDec) a11yDec.addEventListener('click', () => { applyFontScale(currentFontScale - 5); showToast(`Fonte ajustada para ${currentFontScale}%`, '🔡'); });
    if (a11yReset) a11yReset.addEventListener('click', () => { applyFontScale(100); showToast('Tamanho padrão da fonte restaurado (100%)', '🔡'); });
    if (a11yInc) a11yInc.addEventListener('click', () => { applyFontScale(currentFontScale + 5); showToast(`Fonte ajustada para ${currentFontScale}%`, '🔠'); });

    const applyHighContrast = (enabled) => {
        if (enabled) {
            document.documentElement.setAttribute('data-contrast', 'high');
            if (a11yContrast) {
                a11yContrast.setAttribute('aria-pressed', 'true');
                a11yContrast.classList.add('active');
            }
        } else {
            document.documentElement.removeAttribute('data-contrast');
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
            const isHigh = document.documentElement.getAttribute('data-contrast') === 'high';
            applyHighContrast(!isHigh);
            showToast(!isHigh ? 'Modo Alto Contraste ativado' : 'Modo Alto Contraste desativado', '◐');
        });
    }

    // ==========================================
    // 2. FILTRO RÁPIDO POR BIMESTRE (PLANEJAMENTOS E ATIVIDADES)
    // ==========================================
    document.querySelectorAll('.bimestre-filter-bar').forEach(bar => {
        const targetId = bar.getAttribute('data-target-section');
        const targetSection = document.getElementById(targetId);
        if (!targetSection) return;

        bar.querySelectorAll('.bimestre-filter-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                bar.querySelectorAll('.bimestre-filter-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');

                const selectedBim = btn.getAttribute('data-bimestre');
                const items = targetSection.querySelectorAll('.accordion-item');

                items.forEach(item => {
                    const content = item.querySelector('.accordion-content');
                    const groups = content ? content.querySelectorAll('.bimestre-group, > a.btn-bimestre') : [];

                    if (selectedBim === 'all') {
                        groups.forEach(el => { el.style.display = ''; });
                        item.removeAttribute('open');
                        item.classList.remove('is-open');
                        if (content) content.style.maxHeight = '0px';
                    } else {
                        let idx = 0;
                        groups.forEach(el => {
                            idx++;
                            const text = el.textContent || '';
                            const matches = text.includes(`${selectedBim}º Bimestre`) || idx === parseInt(selectedBim, 10);
                            el.style.display = matches ? '' : 'none';
                        });
                        item.setAttribute('open', '');
                        item.classList.add('is-open');
                        if (content) content.style.maxHeight = 'none';
                    }
                });
            });
        });
    });

    // ==========================================
    // 3. ÚLTIMAS NOTÍCIAS E COMUNICADOS + GESTÃO ADMIN (MOSTRA & NOTÍCIAS)
    // ==========================================
    const DEFAULT_MOSTRA_URL = 'https://drive.google.com/drive/folders/17K0vWQ3Tig3z-Sfs5t7bcgv_N4NwkkxC?usp=sharing';
    const DEFAULT_NEWS = [
        {
            id: 'n-1',
            categoria: 'Formação Continuada',
            data: '08/12/2026',
            titulo: 'Mostra de Atividades do Encontro Formativo já está disponível no portal',
            resumo: 'Educadores da rede municipal de Batatais já podem consultar os registros, dinâmicas e produções compartilhadas nos encontros de Educação Digital e Midiática.',
            url: DEFAULT_MOSTRA_URL,
            cta: 'Acessar Mostra'
        },
        {
            id: 'n-2',
            categoria: 'Currículo 2026',
            data: '04/11/2026',
            titulo: 'Planejamentos do 1º ao 3º Bimestre liberados para todas as turmas do EF1',
            resumo: 'Roteiros pedagógicos alinhados à BNCC Computação disponíveis para download e cópia rápida por ano e bimestre.',
            url: '#planejamentos',
            cta: 'Ver Planejamentos'
        },
        {
            id: 'n-3',
            categoria: 'BNCC Computação',
            data: '27/10/2026',
            titulo: 'Banco completo de habilidades BNCC Computação (1º ao 5º Ano) no ar',
            resumo: 'Pesquise por código, eixo ou palavra-chave e copie a descrição completa diretamente para o seu plano de aula.',
            url: '#busca-bncc',
            cta: 'Explorar BNCC'
        },
        {
            id: 'n-4',
            categoria: 'Materiais Didáticos',
            data: '15/10/2026',
            titulo: 'Acervo de Livros Didáticos e Guia Oficial do Currículo EF1',
            resumo: 'Consulte a pasta oficial com coleções didáticas e o documento orientador de Educação Digital para os Anos Iniciais.',
            url: 'https://drive.google.com/drive/folders/177WODrM4SrMP3Hjqtmz4akIFkQHRS0rB?usp=sharing',
            cta: 'Abrir Acervo'
        },
        {
            id: 'n-5',
            categoria: 'Atividades Práticas',
            data: '02/10/2026',
            titulo: 'Novas atividades práticas e desplugadas para o 3º Bimestre',
            resumo: 'Sugestões prontas para sala de aula e laboratório de informática voltadas ao Pensamento Computacional.',
            url: '#atividades',
            cta: 'Ver Atividades'
        },
        {
            id: 'n-6',
            categoria: 'Comunidade',
            data: '20/09/2026',
            titulo: 'Acompanhe os projetos das escolas municipais no @educacaodig',
            resumo: 'Bastidores das oficinas, robótica, atividades desplugadas e comunicados oficiais no Instagram da Educação Digital.',
            url: 'https://www.instagram.com/educacaodig/',
            cta: 'Seguir Perfil'
        }
    ];

    const getStoredMostraUrl = () => localStorage.getItem('edumidia_mostra_url') || DEFAULT_MOSTRA_URL;
    const applyMostraUrl = (url) => {
        const finalUrl = url || DEFAULT_MOSTRA_URL;
        document.querySelectorAll('[data-mostra-link="true"]').forEach(link => {
            link.setAttribute('href', finalUrl);
        });
    };
    applyMostraUrl(getStoredMostraUrl());

    const getStoredNews = () => {
        const raw = localStorage.getItem('edumidia_news');
        if (!raw) return DEFAULT_NEWS;
        try {
            const parsed = JSON.parse(raw);
            return Array.isArray(parsed) && parsed.length > 0 ? parsed : DEFAULT_NEWS;
        } catch (e) {
            return DEFAULT_NEWS;
        }
    };
    const saveStoredNews = (list) => {
        localStorage.setItem('edumidia_news', JSON.stringify(list));
        renderNewsSection();
    };

    const renderNewsSection = () => {
        const grid = document.getElementById('news-editorial-grid');
        if (!grid) return;
        const newsList = getStoredNews();

        grid.innerHTML = newsList.map((item, idx) => {
            const isExternal = item.url.startsWith('http');
            const targetAttr = isExternal ? ' target="_blank" rel="noopener noreferrer"' : '';
            const featuredClass = idx === 0 ? ' news-card-featured' : '';
            return `
                <article class="news-card${featuredClass}">
                    <div class="news-card-meta">
                        <span class="news-category">${item.categoria}</span>
                        <span class="news-date">${item.data}</span>
                    </div>
                    <h3 class="news-title">${item.titulo}</h3>
                    <p class="news-summary">${item.resumo}</p>
                    <a href="${item.url}"${targetAttr} class="news-link">
                        ${item.cta || 'Leia mais'} →
                    </a>
                </article>
            `;
        }).join('');
    };
    renderNewsSection();

    // Painel Admin: Aba Mostra & Notícias
    window.renderAdminPortalPanel = () => {
        const mostraInput = document.getElementById('admin-mostra-url');
        if (mostraInput) mostraInput.value = getStoredMostraUrl();

        const listEl = document.getElementById('admin-news-list');
        if (!listEl) return;
        const newsList = getStoredNews();
        listEl.innerHTML = newsList.map(item => `
            <div class="admin-news-row">
                <div>
                    <span class="news-category" style="margin-right: 0.4rem;">${item.categoria}</span>
                    <small style="opacity: 0.7;">${item.data}</small>
                    <div style="font-weight: 700; margin-top: 0.2rem;">${item.titulo}</div>
                </div>
                <button type="button" class="btn-admin-danger admin-delete-news-btn" data-id="${item.id}" style="padding: 0.35rem 0.7rem; font-size: 0.78rem;">Remover</button>
            </div>
        `).join('');

        listEl.querySelectorAll('.admin-delete-news-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const id = btn.getAttribute('data-id');
                const updated = getStoredNews().filter(n => n.id !== id);
                saveStoredNews(updated.length > 0 ? updated : DEFAULT_NEWS);
                window.renderAdminPortalPanel();
                showToast('Notícia removida do portal.', '🗑️');
            });
        });
    };

    const mostraForm = document.getElementById('admin-mostra-form');
    if (mostraForm) {
        mostraForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const input = document.getElementById('admin-mostra-url');
            const url = input ? input.value.trim() : '';
            if (url) {
                localStorage.setItem('edumidia_mostra_url', url);
                applyMostraUrl(url);
                showToast('Link da Mostra de Atividades atualizado em todo o portal!', '🎨');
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
            const url = document.getElementById('admin-news-url').value.trim();
            if (!titulo || !url) return;

            const current = getStoredNews();
            current.unshift({
                id: 'n-' + Date.now(),
                categoria: categoria || 'Comunicado',
                data: data || new Date().toLocaleDateString('pt-BR'),
                titulo,
                resumo,
                url,
                cta: 'Leia mais'
            });
            saveStoredNews(current);
            newsForm.reset();
            window.renderAdminPortalPanel();
            showToast('Nova notícia publicada no portal!', '📰');
        });
    }

    const newsResetBtn = document.getElementById('admin-news-reset-btn');
    if (newsResetBtn) {
        newsResetBtn.addEventListener('click', () => {
            if (confirm('Deseja restaurar as notícias padrão do portal?')) {
                localStorage.removeItem('edumidia_news');
                renderNewsSection();
                window.renderAdminPortalPanel();
                showToast('Notícias padrão restauradas!', '🔄');
            }
        });
    }

});

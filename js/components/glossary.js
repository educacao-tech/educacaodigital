import { escapeHtml } from '../utils/security.js';

export const GLOSSARY_TERMS = [
    { termo: 'Algoritmo', eixo: 'Pensamento Computacional', definicao: 'Sequência finita e organizada de passos ou instruções para resolver um problema ou realizar uma tarefa do dia a dia.' },
    { termo: 'Decomposição', eixo: 'Pensamento Computacional', definicao: 'Estratégia de dividir um problema complexo em partes menores e mais fáceis de resolver separadamente.' },
    { termo: 'Reconhecimento de Padrões', eixo: 'Pensamento Computacional', definicao: 'Identificação de semelhanças, regularidades ou repetições em objetos, dados ou problemas para reutilizar soluções.' },
    { termo: 'Abstração', eixo: 'Pensamento Computacional', definicao: 'Focar apenas nas informações essenciais de um problema, descartando detalhes irrelevantes naquele momento.' },
    { termo: 'Computação Desplugada', eixo: 'Prática Pedagógica', definicao: 'Ensino de conceitos de computação e lógica sem uso de computadores, por meio de jogos, cartões, malhas e atividades corporais.' },
    { termo: 'Hardware e Software', eixo: 'Mundo Digital', definicao: 'Hardware é a parte física do dispositivo (tela, teclado, processador); software são os programas e aplicativos que dão instruções a ele.' },
    { termo: 'Codificação Digital', eixo: 'Mundo Digital', definicao: 'Forma como textos, imagens, sons e vídeos são convertidos em representações digitais (como bits 0 e 1) para armazenamento e transmissão.' },
    { termo: 'Letramento Midiático', eixo: 'Cultura Digital', definicao: 'Capacidade de ler, analisar criticamente, checar fontes e produzir conteúdos em diferentes mídias com responsabilidade.' },
    { termo: 'Cultura Digital', eixo: 'Cultura Digital', definicao: 'Conjunto de práticas, valores, ética e cidadania construídos na convivência em ambientes digitais e redes conectadas.' },
    { termo: 'ECA Digital', eixo: 'Legislação & Segurança', definicao: 'Aplicação dos princípios do Estatuto da Criança e do Adolescente para proteção integral de menores no ambiente online.' },
    { termo: 'LGPD na Escola', eixo: 'Legislação & Segurança', definicao: 'Lei Geral de Proteção de Dados: garante cuidado rigoroso com dados pessoais, imagens e informações de estudantes e famílias.' },
    { termo: 'IA na Educação', eixo: 'Inovação & Ética', definicao: 'Uso pedagógico, crítico e ético de ferramentas de Inteligência Artificial como apoio ao aprendizado, sempre com mediação docente.' }
];

export function initGlossary() {
    const grid = document.getElementById('glossary-grid');
    const searchInput = document.getElementById('glossary-search-input');
    if (!grid) return;

    const render = (query = '') => {
        const q = query.trim().toLowerCase();
        const items = GLOSSARY_TERMS.filter(item =>
            !q ||
            item.termo.toLowerCase().includes(q) ||
            item.eixo.toLowerCase().includes(q) ||
            item.definicao.toLowerCase().includes(q)
        );

        if (items.length === 0) {
            grid.innerHTML = '<div class="glossary-empty">Nenhum termo encontrado no glossário.</div>';
            return;
        }

        grid.innerHTML = items.map(item => `
            <article class="glossary-card">
                <span class="glossary-tag">${escapeHtml(item.eixo)}</span>
                <h3>${escapeHtml(item.termo)}</h3>
                <p>${escapeHtml(item.definicao)}</p>
            </article>
        `).join('');
    };

    if (searchInput) {
        searchInput.addEventListener('input', () => render(searchInput.value));
    }
    render('');
}

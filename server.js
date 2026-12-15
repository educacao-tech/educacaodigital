import http from 'node:http';
import fs from 'node:fs';
import fsp from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import zlib from 'node:zlib';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { fileURLToPath } from 'node:url';

const execFileAsync = promisify(execFile);
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const PUBLIC_ROOT = path.resolve(__dirname);
const DATA_FILE_PATH = path.join(PUBLIC_ROOT, 'data', 'links.json');
const MAX_BODY_BYTES = 64 * 1024; // 64 KB
const ADMIN_TOKEN = process.env.ADMIN_TOKEN || '';

const ALLOWED_ORIGINS = new Set([
    `http://localhost:${PORT}`,
    `http://127.0.0.1:${PORT}`,
    'http://localhost:5500',
    'http://127.0.0.1:5500',
    'http://localhost:5501',
    'http://127.0.0.1:5501'
]);

const ALLOWED_STATIC_EXTENSIONS = new Set([
    '.html', '.css', '.js', '.json', '.webmanifest', '.xml', '.txt', '.png', '.jpg', '.jpeg', '.webp', '.svg', '.ico'
]);

const COMPRESSIBLE_EXTENSIONS = new Set([
    '.html', '.css', '.js', '.json', '.webmanifest', '.xml', '.txt', '.svg'
]);

const BLOCKED_ROOT_FILES = new Set([
    'server.js', 'package.json', 'package-lock.json', '.gitignore'
]);

const MIME_TYPES = {
    '.html': 'text/html; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.js': 'text/javascript; charset=utf-8',
    '.json': 'application/json; charset=utf-8',
    '.webmanifest': 'application/manifest+json; charset=utf-8',
    '.xml': 'application/xml; charset=utf-8',
    '.txt': 'text/plain; charset=utf-8',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.webp': 'image/webp',
    '.svg': 'image/svg+xml',
    '.ico': 'image/x-icon'
};

// ==========================================
// Validadores de Domínio & Segurança
// ==========================================
export const isSafeHttpUrl = (rawUrl) => {
    if (typeof rawUrl !== 'string') return false;
    const trimmed = rawUrl.trim();
    if (trimmed === '#') return true;
    try {
        const parsed = new URL(trimmed);
        return parsed.protocol === 'https:' || parsed.protocol === 'http:';
    } catch {
        return false;
    }
};

export const isValidLinkPayload = (item) => {
    if (!item || typeof item !== 'object') return false;
    const ano = Number(item.ano);
    const bimestre = Number(item.bimestre);
    const validAno = Number.isInteger(ano) && ano >= 1 && ano <= 6;
    const validBim = Number.isInteger(bimestre) && bimestre >= 1 && bimestre <= 4;
    const validStatus = !item.status || item.status === 'active' || item.status === 'soon';
    return validAno && validBim && validStatus && isSafeHttpUrl(item.url);
};

const isAuthorizedAdmin = (req) => {
    if (ADMIN_TOKEN) {
        const provided = String(req.headers['x-admin-token'] || '');
        const expectedBuf = Buffer.from(ADMIN_TOKEN, 'utf8');
        const providedBuf = Buffer.from(provided, 'utf8');
        if (expectedBuf.length !== providedBuf.length) return false;
        return crypto.timingSafeEqual(expectedBuf, providedBuf);
    }

    const origin = req.headers.origin;
    if (origin && !ALLOWED_ORIGINS.has(origin)) {
        return false;
    }
    return true;
};

// ==========================================
// Repositório de Links (DRY / SRP)
// ==========================================
const getLinksData = () => {
    try {
        if (fs.existsSync(DATA_FILE_PATH)) {
            const raw = fs.readFileSync(DATA_FILE_PATH, 'utf8');
            const parsed = JSON.parse(raw);
            return {
                planejamentos: Array.isArray(parsed.planejamentos) ? parsed.planejamentos : [],
                atividades: Array.isArray(parsed.atividades) ? parsed.atividades : []
            };
        }
    } catch (err) {
        console.error('❌ Erro ao ler data/links.json:', err.message);
    }
    return { planejamentos: [], atividades: [] };
};

const saveLinksDataToFile = (data) => {
    const dir = path.dirname(DATA_FILE_PATH);
    if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(DATA_FILE_PATH, JSON.stringify(data, null, 2), 'utf8');
};

const upsertLinks = (type, items) => {
    const data = getLinksData();
    const category = type === 'atividades' ? 'atividades' : 'planejamentos';
    const prefix = type === 'atividades' ? 'a' : 'm';

    for (const item of items) {
        const ano = Number(item.ano);
        const bimestre = Number(item.bimestre);
        const targetId = `${prefix}-${ano}-${bimestre}`;
        const index = data[category].findIndex(
            existing => existing.id === targetId || (Number(existing.ano) === ano && Number(existing.bimestre) === bimestre)
        );
        const updatedItem = {
            id: targetId,
            ano,
            bimestre,
            url: item.url.trim(),
            status: item.status === 'soon' ? 'soon' : 'active'
        };

        if (index >= 0) {
            data[category][index] = updatedItem;
        } else {
            data[category].push(updatedItem);
        }
    }

    saveLinksDataToFile(data);
    return true;
};

// ==========================================
// Publicação Git Segura (Sem Shell — Previne Command Injection CWE-78)
// ==========================================
const autoPublishToGit = async (rawCommitMsg = 'Atualizar links em data/links.json') => {
    const safeMsg = String(rawCommitMsg)
        .replace(/[\r\n\0]/g, ' ')
        .trim()
        .slice(0, 120) || 'Atualizar links em data/links.json';

    try {
        await execFileAsync('git', ['add', 'data/links.json'], { cwd: PUBLIC_ROOT });
        await execFileAsync('git', ['commit', '-m', safeMsg], { cwd: PUBLIC_ROOT });
        await execFileAsync('git', ['push', 'origin', 'main'], { cwd: PUBLIC_ROOT });
        console.log('✅ Publicado no GitHub com sucesso.');
        return { success: true, message: 'Publicado no GitHub com sucesso!' };
    } catch (error) {
        const combined = `${error.stdout || ''} ${error.stderr || ''} ${error.message || ''}`;
        if (/nothing to commit|working tree clean|Sem alteracoes/i.test(combined)) {
            console.log('ℹ️ Nenhuma alteração pendente para commit no Git.');
            return { success: true, message: 'Nenhuma alteração pendente no Git.' };
        }
        console.error('❌ Erro ao publicar no Git:', error.message);
        return { success: false, message: 'Aviso do Git Push: verifique credenciais ou estado do repositório.' };
    }
};

// ==========================================
// Utilitários HTTP (Limite de Payload + Respostas JSON)
// ==========================================
const readJsonBody = (req) => {
    return new Promise((resolve, reject) => {
        let totalBytes = 0;
        const chunks = [];

        req.on('data', (chunk) => {
            totalBytes += chunk.length;
            if (totalBytes > MAX_BODY_BYTES) {
                req.destroy();
                return reject(Object.assign(new Error('Payload excede o limite de 64 KB.'), { statusCode: 413 }));
            }
            chunks.push(chunk);
        });

        req.on('end', () => {
            try {
                const raw = Buffer.concat(chunks).toString('utf8');
                resolve(JSON.parse(raw));
            } catch {
                reject(Object.assign(new Error('Corpo JSON inválido.'), { statusCode: 400 }));
            }
        });

        req.on('error', () => {
            reject(Object.assign(new Error('Erro ao ler requisição.'), { statusCode: 400 }));
        });
    });
};

const sendJson = (res, statusCode, payload) => {
    res.writeHead(statusCode, {
        'Content-Type': 'application/json; charset=utf-8',
        'X-Content-Type-Options': 'nosniff'
    });
    res.end(JSON.stringify(payload));
};

// ==========================================
// Servidor de Arquivos Estáticos Seguro + Brotli/Gzip + ETag
// ==========================================
const serveStaticFile = async (req, res) => {
    const reqUrl = req.url || '/';
    let decodedPath;
    try {
        decodedPath = decodeURIComponent(reqUrl.split('?')[0]);
    } catch {
        res.writeHead(400, { 'Content-Type': 'text/plain; charset=utf-8' });
        return res.end('400 Bad Request');
    }

    const relativePath = decodedPath === '/' ? 'index.html' : decodedPath.replace(/^\/+/, '');
    const resolvedPath = path.resolve(PUBLIC_ROOT, relativePath);
    const isInsideRoot = resolvedPath.startsWith(PUBLIC_ROOT + path.sep);
    const segments = relativePath.split(/[\\/]/).filter(Boolean);
    const ext = path.extname(resolvedPath).toLowerCase();

    const hasHiddenSegment = segments.some(seg => seg.startsWith('.'));
    const isBlockedFile = segments.length === 1 && BLOCKED_ROOT_FILES.has(segments[0].toLowerCase());

    if (!isInsideRoot || hasHiddenSegment || isBlockedFile || !ALLOWED_STATIC_EXTENSIONS.has(ext)) {
        res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
        return res.end('403 Forbidden');
    }

    try {
        const content = await fsp.readFile(resolvedPath);
        const etag = `"${crypto.createHash('sha1').update(content).digest('base64url').slice(0, 16)}"`;
        if (req.headers['if-none-match'] === etag) {
            res.writeHead(304, { ETag: etag });
            return res.end();
        }

        const isBinaryAsset = ['.png', '.jpg', '.jpeg', '.webp', '.svg', '.ico'].includes(ext);
        const headers = {
            'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
            'ETag': etag,
            'Cache-Control': isBinaryAsset ? 'public, max-age=604800' : 'no-cache',
            'X-Content-Type-Options': 'nosniff',
            'Referrer-Policy': 'strict-origin-when-cross-origin',
            'Vary': 'Accept-Encoding'
        };

        const acceptEncoding = String(req.headers['accept-encoding'] || '');
        if (COMPRESSIBLE_EXTENSIONS.has(ext) && acceptEncoding.includes('br')) {
            headers['Content-Encoding'] = 'br';
            res.writeHead(200, headers);
            return res.end(zlib.brotliCompressSync(content));
        }
        if (COMPRESSIBLE_EXTENSIONS.has(ext) && acceptEncoding.includes('gzip')) {
            headers['Content-Encoding'] = 'gzip';
            res.writeHead(200, headers);
            return res.end(zlib.gzipSync(content));
        }

        res.writeHead(200, headers);
        return res.end(content);
    } catch (err) {
        if (err.code === 'ENOENT' || err.code === 'EISDIR') {
            res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
            return res.end('404 Not Found');
        }
        res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
        return res.end('500 Internal Server Error');
    }
};

// ==========================================
// Servidor HTTP Principal
// ==========================================
export const server = http.createServer(async (req, res) => {
    const origin = req.headers.origin;
    if (origin && ALLOWED_ORIGINS.has(origin)) {
        res.setHeader('Access-Control-Allow-Origin', origin);
        res.setHeader('Vary', 'Origin');
        res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
        res.setHeader('Access-Control-Allow-Headers', 'Content-Type, X-Admin-Token');
    }

    if (req.method === 'OPTIONS') {
        res.writeHead(204);
        return res.end();
    }

    const cleanUrl = (req.url || '/').split('?')[0];

    if (req.method === 'GET' && cleanUrl === '/api/links') {
        return sendJson(res, 200, getLinksData());
    }

    if (req.method === 'POST' && cleanUrl === '/api/save-link') {
        if (!isAuthorizedAdmin(req)) {
            return sendJson(res, 401, { success: false, message: 'Não autorizado.' });
        }
        try {
            const body = await readJsonBody(req);
            const { type, ano, bimestre, url, status } = body;

            if (!isValidLinkPayload({ ano, bimestre, url, status })) {
                return sendJson(res, 400, { success: false, message: 'Dados ou URL inválidos.' });
            }

            upsertLinks(type, [{ ano, bimestre, url, status }]);
            const label = type === 'atividades' ? 'Atividade Prática' : 'Planejamento';
            const commitMsg = `Atualizar link: ${label} - ${Number(ano)}º Ano (${Number(bimestre)}º Bimestre)`;
            const gitResult = await autoPublishToGit(commitMsg);

            return sendJson(res, 200, {
                success: true,
                publishedToGit: gitResult.success,
                message: gitResult.success
                    ? 'Link gravado com sucesso em data/links.json e publicado no GitHub!'
                    : `Link salvo em data/links.json local (${gitResult.message})`
            });
        } catch (err) {
            return sendJson(res, err.statusCode || 500, { success: false, message: err.message });
        }
    }

    if (req.method === 'POST' && cleanUrl === '/api/save-batch') {
        if (!isAuthorizedAdmin(req)) {
            return sendJson(res, 401, { success: false, message: 'Não autorizado.' });
        }
        try {
            const body = await readJsonBody(req);
            const { type, items, label } = body;

            if (!type || !Array.isArray(items) || items.length === 0 || items.length > 24 || !items.every(isValidLinkPayload)) {
                return sendJson(res, 400, { success: false, message: 'Dados em lote inválidos.' });
            }

            upsertLinks(type, items);
            const safeLabel = String(label || type).replace(/[^\p{L}\p{N}\s\-()ºª]/gu, '').slice(0, 60);
            const commitMsg = `Atualizar links em lote: ${safeLabel}`;
            const gitResult = await autoPublishToGit(commitMsg);

            return sendJson(res, 200, {
                success: true,
                publishedToGit: gitResult.success,
                message: gitResult.success
                    ? 'Links em lote atualizados em data/links.json e publicados no GitHub!'
                    : `Links salvos em data/links.json local (${gitResult.message})`
            });
        } catch (err) {
            return sendJson(res, err.statusCode || 500, { success: false, message: err.message });
        }
    }

    if (req.method === 'GET' || req.method === 'HEAD') {
        return serveStaticFile(req, res);
    }

    res.writeHead(405, { 'Content-Type': 'text/plain; charset=utf-8' });
    return res.end('405 Method Not Allowed');
});

const isDirectRun = process.argv[1] && path.resolve(process.argv[1]) === __filename;
if (isDirectRun) {
    server.listen(PORT, '127.0.0.1', () => {
        console.log(`\n🚀 Servidor Educação Digital rodando em: http://localhost:${PORT}`);
        if (!ADMIN_TOKEN) {
            console.log('ℹ️ Dica de segurança: defina a variável de ambiente ADMIN_TOKEN para exigir token nas rotas POST /api/*.');
        }
    });
}

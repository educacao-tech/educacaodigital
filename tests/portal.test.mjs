import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import zlib from 'node:zlib';
import { EventEmitter } from 'node:events';

import { escapeHtml, sanitizeUrl } from '../js/utils/security.js';
import { BNCC_HABILIDADES } from '../js/data/bnccSkills.js';
import { DEFAULT_MATERIALS, DEFAULT_ACTIVITIES, DEFAULT_NEWS } from '../js/data/defaultPortalData.js';
import { GLOSSARY_TERMS } from '../js/components/glossary.js';
import { server, isSafeHttpUrl, isValidLinkPayload } from '../server.js';

function mockRequest({ method = 'GET', url = '/', headers = {}, body = '' }) {
    return new Promise((resolve) => {
        const req = new EventEmitter();
        req.method = method;
        req.url = url;
        req.headers = headers;
        req.destroy = () => {};

        const resHeaders = {};
        const chunks = [];
        let statusCode = 200;

        const res = {
            setHeader(k, v) { resHeaders[k.toLowerCase()] = v; },
            getHeader(k) { return resHeaders[k.toLowerCase()]; },
            writeHead(code, hdrs = {}) {
                statusCode = code;
                for (const [k, v] of Object.entries(hdrs)) resHeaders[k.toLowerCase()] = v;
            },
            end(data) {
                if (data !== undefined) chunks.push(Buffer.isBuffer(data) ? data : Buffer.from(String(data)));
                resolve({ status: statusCode, headers: resHeaders, body: Buffer.concat(chunks) });
            }
        };

        server.emit('request', req, res);
        process.nextTick(() => {
            if (body) req.emit('data', Buffer.from(body));
            req.emit('end');
        });
    });
}

test('Segurança Frontend: escapeHtml e sanitizeUrl bloqueiam XSS', () => {
    assert.equal(escapeHtml('<script>alert("x")</script>'), '&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt;');
    assert.equal(sanitizeUrl('javascript:alert(1)'), '#');
    assert.equal(sanitizeUrl('data:text/html,<h1>x</h1>'), '#');
    assert.equal(sanitizeUrl('#planejamentos'), '#planejamentos');
    assert.equal(sanitizeUrl('https://www.batatais.sp.gov.br'), 'https://www.batatais.sp.gov.br/');
});

test('Base de Dados: 41 habilidades BNCC, 12 termos do Glossário e dados padrão íntegros', () => {
    assert.equal(BNCC_HABILIDADES.length, 41);
    assert.equal(GLOSSARY_TERMS.length, 12);
    assert.equal(DEFAULT_MATERIALS.length, 20);
    assert.equal(DEFAULT_ACTIVITIES.length, 24);
    assert.ok(DEFAULT_NEWS.length >= 6);
});

test('Segurança Backend: validadores, Path Traversal, CSRF e limite de payload', async () => {
    assert.equal(isSafeHttpUrl('https://drive.google.com/file/d/123'), true);
    assert.equal(isSafeHttpUrl('javascript:alert(1)'), false);
    assert.equal(isValidLinkPayload({ ano: 1, bimestre: 2, url: 'https://example.com', status: 'active' }), true);
    assert.equal(isValidLinkPayload({ ano: 9, bimestre: 1, url: 'https://example.com' }), false);

    for (const badPath of ['/../package.json', '/.git/config', '/server.js', '/package.json']) {
        const res = await mockRequest({ url: badPath });
        assert.equal(res.status, 403);
    }

    const csrfRes = await mockRequest({
        method: 'POST',
        url: '/api/save-link',
        headers: { 'content-type': 'application/json', origin: 'https://evil.example' },
        body: JSON.stringify({ type: 'planejamentos', ano: 1, bimestre: 1, url: 'https://example.com' })
    });
    assert.equal(csrfRes.status, 401);

    const hugeRes = await mockRequest({
        method: 'POST',
        url: '/api/save-link',
        headers: { 'content-type': 'application/json' },
        body: 'x'.repeat(70 * 1024)
    });
    assert.equal(hugeRes.status, 413);
});

test('Performance Backend: Compressão Brotli/Gzip e ETag (304 Not Modified)', async () => {
    const brRes = await mockRequest({ url: '/style.css', headers: { 'accept-encoding': 'br, gzip' } });
    assert.equal(brRes.status, 200);
    assert.equal(brRes.headers['content-encoding'], 'br');
    assert.ok(brRes.headers['etag']);
    const decompressedBr = zlib.brotliDecompressSync(brRes.body).toString('utf8');
    assert.ok(decompressedBr.includes('@layer'));

    const notModifiedRes = await mockRequest({
        url: '/style.css',
        headers: { 'if-none-match': brRes.headers['etag'] }
    });
    assert.equal(notModifiedRes.status, 304);

    const gzRes = await mockRequest({ url: '/js/main.js', headers: { 'accept-encoding': 'gzip' } });
    assert.equal(gzRes.status, 200);
    assert.equal(gzRes.headers['content-encoding'], 'gzip');
    assert.ok(zlib.gunzipSync(gzRes.body).toString('utf8').includes('initGlossary'));
});

test('Arquitetura SaaS, PWA, Montador de Plano, Glossário, WhatsApp e CI', () => {
    const html = fs.readFileSync('index.html', 'utf8');
    const css = fs.readFileSync('style.css', 'utf8');
    const tokens = fs.readFileSync('css/tokens.css', 'utf8');
    const adminJs = fs.readFileSync('js/admin/adminDashboard.js', 'utf8');
    const accordionsJs = fs.readFileSync('js/components/accordions.js', 'utf8');
    const manifest = JSON.parse(fs.readFileSync('manifest.json', 'utf8'));

    assert.equal(fs.existsSync('script.js'), false, 'script.js legado deve ser removido');
    assert.equal(fs.existsSync('sw.js'), true, 'sw.js PWA ausente');
    assert.equal(fs.existsSync('.github/workflows/ci.yml'), true, 'CI GitHub Actions ausente');
    assert.equal(manifest.theme_color, '#383d7f');
    assert.ok(!/\bconfirm\s*\(/.test(adminJs), 'confirm() nativo ainda presente');
    assert.ok(accordionsJs.includes('https://wa.me/?text='), 'Compartilhamento WhatsApp ausente');
    assert.equal((css.match(/\{/g) || []).length, (css.match(/\}/g) || []).length);
    assert.equal((tokens.match(/\{/g) || []).length, (tokens.match(/\}/g) || []).length);
    assert.ok(html.includes('id="reading-progress-bar"'));
    assert.ok(html.includes('id="bncc-plan-builder-bar"'));
    assert.ok(html.includes('id="lesson-plan-modal"'));
    assert.ok(html.includes('id="glossario"'));
    assert.ok(html.includes('id="cmd-palette-modal"'));
});

import { notFoundPage } from '../worker/studio/not-found.js';
import { createServer } from 'node:http';
import { isIP } from 'node:net';
import { readFile } from 'node:fs/promises';
import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import { assertLessonTopic, lessonGenerationRoute, prepareLessonRequest } from '../worker/lesson-topic.js';
import { createAppApi } from './app-api.js';
import { pptRunnerURL as pptRunner } from './ppt-config.js';
import { createPptWake } from './ppt-wake.js';
import { createSupabaseStores, migrationKey } from './supabase-store.js';

const legacyBackend = 'https://qizhi-wuhaozhe.netlify.app';
const databaseEnabled = process.env.QIZHI_DATA_BACKEND === 'supabase';
const readOnly = process.env.QIZHI_MIGRATION_READ_ONLY === '1';
const warmPptRunner = createPptWake(pptRunner);
let verifiedApi;
let verification;
let retryAfter = 0;

let activeStore;
async function verifyCloudStorage() {
  const vaultSecret = process.env.USER_MODEL_VAULT_SECRET;
  if (!vaultSecret || vaultSecret.length < 24) throw Error('缺少个人密钥保险箱配置');
  const stores = createSupabaseStores(process.env);
  // Retry only a transient, read-only probe. Do not repeat writes or generation.
  let migration;
  try { migration=await stores.cloudStore.get(migrationKey); }
  catch(error){
    if(error.status!==503)throw error;
    await new Promise(resolve=>setTimeout(resolve,800));
    migration=await stores.cloudStore.get(migrationKey);
  }
  if (migration?.verified !== true || !/^[a-f0-9]{64}$/.test(migration.manifest)) throw Error('旧数据导入尚未验证，拒绝切换正式接口');
  activeStore=stores.cloudStore;
  return createAppApi({ ...stores, vaultSecret, model: process.env.LLM_MODEL || 'deepseek-flash',
    sponsoredTrial:readOnly?null:{key:process.env.QIZHI_TRIAL_KEY,limit:process.env.QIZHI_TRIAL_LIMIT},
    requestPptWake: readOnly ? undefined : warmPptRunner });
}

// Serve the homepage immediately. Cloud requests still require a verified
// migration, and must never be sent to the legacy store during an outage.
async function getVerifiedApi() {
  if (verifiedApi) return verifiedApi;
  if (Date.now() < retryAfter) return null;
  verification ??= verifyCloudStorage()
    .then(handler => { verifiedApi = handler; return handler; })
    .catch((error) => {
      const code=String(error?.cause?.code||error?.cause?.status||error.name);
      if(/^[A-Za-z0-9_]{1,32}$/.test(code))console.warn('Cloud verification reason:',code);
      retryAfter = Date.now() + 5000;
      console.warn('Supabase storage verification unavailable. Cloud routes will retry.');
      return null;
    })
    .finally(() => { verification = undefined; });
  return verification;
}

const port = Number(process.env.PORT || 10000);
const origin = new URL(process.env.RENDER_EXTERNAL_URL || 'http://localhost:' + port).origin;
const apiRoute = /^\/api\/(?:status$|chat$|lesson(?:\/|$)|cloud\/|deck\/|ppt\/)/;
import {extras} from '../worker/studio/files.js';
const assets = new Map([
  ...['voice-worker','video','film'].map(n=>['/vendor/voice/'+n+'.js',['vendor/voice/'+n+'.js','text/javascript']]),
  ...extras.map(([name,type])=>['/'+name,[name,type]]),
  ['/downloads/portable.zip',['portable.zip','application/zip']],
  ['/sw.js',['sw.js','text/javascript; charset=utf-8']],
  ['/', ['index.html', 'text/html; charset=utf-8']],
  ['/design-preview', ['design-preview.html', 'text/html; charset=utf-8']],
  ['/vendor/pptx.js', ['vendor/pptx.js', 'text/javascript; charset=utf-8']],
  ['/vendor/docx.js', ['vendor/docx.js', 'text/javascript; charset=utf-8']],
  ['/vendor/zip.js', ['vendor/zip.js', 'text/javascript; charset=utf-8']],
  ['/vendor/office-preview.js', ['vendor/office-preview.js', 'text/javascript; charset=utf-8']],
  ['/office-preview.html', ['office-preview.html', 'text/html; charset=utf-8']],
  ['/media/classroom-cover.jpg', ['media/classroom-cover.jpg', 'image/jpeg']],
]);
for (const [path, [file, type]] of assets) {
  assets.set(path, [await readFile(new URL('../public/' + file, import.meta.url)), type]);
}

function json(res, status, data) {
  res.writeHead(status, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' });
  res.end(JSON.stringify(data));
}

function bodyLimit(path) {
  if(path==='/api/cloud/templates/file')return 48*1024*1024;
  if (path.startsWith('/api/ppt/worker/')) return 5200000;
  if (path.startsWith('/api/cloud/')) return 1500000;
  if (path.startsWith('/api/ppt/')) return 180000;
  return 90000;
}

async function forwardApi(req, res, url, localApi) {
  const overflowJob = /^\/api\/ppt\/jobs\/r-[a-f0-9]{32}(?:\/(?:cancel|wake|file\/(?:deck\.pptx|page-\d{2}\.png|audit\.json)))?$/.test(url.pathname);
  const headers = new Headers();
  for (const name of ['content-type', 'accept']) {
    if (typeof req.headers[name] === 'string') headers.set(name, req.headers[name]);
  }
  const session = req.headers.cookie?.split(';')
    .map(part => part.trim()).filter(part => /^qizhi_session=[a-f0-9]{64}$/.test(part) ||
      (url.pathname.startsWith('/api/ppt/') && /^qizhi_ppt_visitor=[a-f0-9]{64}$/.test(part)));
  if (session?.length) headers.set('cookie', session.join('; '));
  const worker = url.pathname.startsWith('/api/ppt/worker/');
  const clientIp = String(req.headers['x-forwarded-for'] || '').split(',').at(-1).trim();
  if (localApi && isIP(clientIp)) headers.set('x-nf-client-connection-ip', clientIp);
  if (worker && typeof req.headers.authorization === 'string') headers.set('authorization', req.headers.authorization);
  let body, lessonRequest;
  if (req.method === 'POST') {
    if (!worker && req.headers.origin !== origin) return json(res, 403, { error: '来源不匹配' });
    if (readOnly && url.pathname !== '/api/cloud/team/get') return json(res, 503, { error: '正在迁移数据，请稍后重试' });
    if (!worker) headers.set('origin', overflowJob || localApi ? origin : legacyBackend);
    const limit = bodyLimit(url.pathname);
    const chunks = [];
    let size = 0;
    for await (const chunk of req.iterator({ destroyOnReturn: false })) {
      size += chunk.length;
      if (size > limit) {
        req.resume();
        return json(res, 413, { error: '输入过长' });
      }
      chunks.push(chunk);
    }
    body = Buffer.concat(chunks, size);
    if (lessonGenerationRoute.test(url.pathname)) {
      try {
        lessonRequest = prepareLessonRequest(JSON.parse(body));
        if (lessonRequest.outline) assertLessonTopic(lessonRequest.outline, lessonRequest.brief);
        if (lessonRequest.previous) assertLessonTopic(lessonRequest.previous, lessonRequest.brief);
        body = JSON.stringify(lessonRequest);
      } catch (error) {
        return json(res, 400, { error: error instanceof SyntaxError ? '备课请求格式无效' : error.message });
      }
    }
  }

  const draftFile = req.method === 'GET' && /^\/api\/ppt\/drafts\/[a-f0-9]{32}(?:\/(?:deck\.pptx|page-\d{2}\.png|audit\.json))?$/.test(url.pathname);
  let basicJob=false;
  if(req.method==='POST'&&url.pathname==='/api/ppt/jobs'){
    try{basicJob=JSON.parse(body)?.mode==='basic';}catch{}
  }
  if(basicJob)headers.set('origin',origin);
  const runnerRequest = basicJob || draftFile || overflowJob;
  const target = basicJob ? pptRunner + '/api/ppt/overflow/jobs' : (runnerRequest ? pptRunner : legacyBackend) + url.pathname + url.search;
  let response = localApi && !runnerRequest
    ? await localApi(new Request(url, { method: req.method, headers, body }))
    : await fetch(target, { method: req.method, headers, body, redirect: 'manual', signal: AbortSignal.timeout(90000) });
  if (!basicJob && req.method === 'POST' && url.pathname === '/api/ppt/jobs' && response.status === 429) {
    const oldLimit = await response.clone().json().catch(() => null);
    if (oldLimit?.error === '任务较多，请稍后再试') {
      headers.set('origin', origin);
      response = await fetch(pptRunner + '/api/ppt/overflow/jobs', {
        method: 'POST', headers, body, redirect: 'error', signal: AbortSignal.timeout(90000),
      });
    }
  }
  if (response.status >= 300 && response.status < 400) {
    return json(res, 502, { error: '后端暂不可用，请稍后重试' });
  }
  if (response.ok && lessonRequest) {
    const data = await response.json();
    try {
      assertLessonTopic(data.lesson ?? data.result, lessonRequest.brief, {
        checkTitle: url.pathname === '/api/lesson' || url.pathname === '/api/lesson/outline',
      });
    } catch (error) {
      return json(res, 502, { error: error.message });
    }
    return json(res, response.status, data);
  }
  if (!localApi && !readOnly && response.ok && req.method === 'POST' &&
      (url.pathname === '/api/ppt/jobs' || /^\/api\/ppt\/jobs\/[a-f0-9]{32}\/wake$/.test(url.pathname))) warmPptRunner();
  const documentFile = url.pathname === '/api/cloud/team/document/file';
  const output = { 'cache-control': draftFile || overflowJob || documentFile ? 'private, no-store' : 'no-store', 'x-content-type-options': 'nosniff' };
  for (const name of ['content-type', 'content-disposition']) {
    const value = response.headers.get(name);
    if (value) output[name] = value;
  }
  if (documentFile && localApi && response.headers.has('content-length')) {
    output['content-length'] = response.headers.get('content-length');
  }
  const cookies = response.headers.getSetCookie()
    .filter(cookie => (cookie.startsWith('qizhi_session=') ||
      (url.pathname === '/api/ppt/jobs' && /^qizhi_ppt_visitor=[a-f0-9]{64}(?:;|$)/.test(cookie))) &&
      !/(?:^|;)\s*domain=/i.test(cookie));
  if (cookies.length) output['set-cookie'] = cookies;
  res.writeHead(response.status, output);
  if (response.body) await pipeline(Readable.fromWeb(response.body), res);
  else res.end();
}

createServer(async (req, res) => {
  try {
    const url = new URL(req.url, origin);
    if (url.origin !== origin) return json(res, 400, { error: '请求地址无效' });
    if (!['GET', 'HEAD', 'POST'].includes(req.method)) return json(res, 405, { error: '不支持的请求方法' });
    if (req.method === 'GET' && url.pathname === '/healthz') {
      return json(res, 200, {
        ok: true,
        dataBackend: databaseEnabled ? 'supabase' : 'netlify',
        storageVerified: databaseEnabled ? Boolean(verifiedApi) : undefined,
        writesPaused: readOnly,
      });
    }
    if(req.method==='GET' && ['/readyz','/ppt-readyz'].includes(url.pathname)){
      const target=url.pathname==='/readyz'?'storage':'ppt';
      let ok=false;
      try{
        if(target==='ppt'){
          const r=await fetch(pptRunner+'/health',{signal:AbortSignal.timeout(8000),redirect:'error'});
          ok=r.ok&&(await r.json()).integrity===true;
        }else if(databaseEnabled&&await getVerifiedApi()){
          const record=await activeStore.get(migrationKey);
          ok=record?.verified===true&&/^[a-f0-9]{64}$/.test(record.manifest);
        }
      }catch{}
      return json(res,ok?200:503,{ok,target});
    }
    const worker = url.pathname.startsWith('/api/ppt/worker/');
    if (apiRoute.test(url.pathname) && (!worker || (databaseEnabled && req.method === 'POST'))) {
      const localApi = databaseEnabled ? await getVerifiedApi() : undefined;
      if (databaseEnabled && !localApi) {
        return json(res, 503, { error: '云端存储暂不可用，请稍后重试' });
      }
      return await forwardApi(req, res, url, localApi);
    }
    const asset = assets.get(url.pathname);
    if(!asset&&req.headers.accept?.includes('text/html')&&req.method==='GET'){
      res.writeHead(404,{'content-type':'text/html; charset=utf-8'});
      return res.end(notFoundPage);
    }
    if (!asset || req.method === 'POST') return json(res, 404, { error: '页面不存在' });
    res.writeHead(200, {
      'content-type': asset[1],
      'content-length': asset[0].length,
      'cache-control': asset[1].startsWith('text/html') || url.pathname==='/sw.js' ? 'no-cache' : url.pathname.endsWith('.onnx') || url.pathname.endsWith('.wasm') ? 'public, max-age=604800' : 'public, max-age=300',
      'x-content-type-options': 'nosniff',
      'referrer-policy': 'same-origin',
      'content-security-policy': url.pathname === '/office-preview.html'
        ? "default-src 'none'; script-src 'self'; style-src 'unsafe-inline'; img-src data: blob:; font-src data: blob:; base-uri 'none'; form-action 'none'; frame-ancestors 'self'; sandbox allow-scripts"
        : "default-src 'self'; script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval'; worker-src 'self'; media-src 'self' blob:; style-src 'unsafe-inline' 'self'; img-src 'self' data:; connect-src 'self' " + new URL(pptRunner).origin + "; object-src 'none'; base-uri 'self'; frame-ancestors 'self'",
    });
    res.end(req.method === 'HEAD' ? undefined : asset[0]);
  } catch {
    if (!res.headersSent) json(res, 502, { error: '后端暂不可用，请稍后重试' });
    else res.destroy();
  }
}).listen(port, '0.0.0.0');

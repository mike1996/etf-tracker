/* ETF 份额动向追踪 · Service Worker
 * 路径基准取 self.registration.scope，自动适配 /etf-tracker/ 等任意子路径部署。
 * 缓存策略按数据特性分级：
 *   - 导航页 / charts 数据分片 → network-first（保证 T+1 数据新鲜，离线回退缓存）
 *   - echarts / 图标 / manifest 等静态资源 → cache-first
 */
const VERSION = 'etf-v1';
const SHELL = VERSION + '-shell';
const DATA = VERSION + '-data';

const SHELL_ASSETS = [
  './',
  './国家队站/',
  './行业站/',
  './manifest.webmanifest',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/apple-touch-icon.png'
];

const abs = (p) => new URL(p, self.registration.scope).href;

self.addEventListener('install', (e) => {
  e.waitUntil((async () => {
    const c = await caches.open(SHELL);
    await Promise.allSettled(SHELL_ASSETS.map((p) => c.add(abs(p))));
    await c.add(abs('./icons/icon-maskable-512.png')).catch(() => {});
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    const keep = new Set([SHELL, DATA]);
    for (const key of await caches.keys()) {
      if (key.startsWith('etf-') && !keep.has(key)) await caches.delete(key);
    }
    await self.clients.claim();
  })());
});

self.addEventListener('message', (e) => {
  if (e.data === 'SKIP_WAITING') self.skipWaiting();
});

function isStatic(url) {
  const p = url.pathname;
  return /\/echarts\.min\.js$/.test(p) ||
         /\/icons\//.test(p) ||
         /\.webmanifest$/.test(p);
}

async function networkFirst(req, cacheName) {
  const c = await caches.open(cacheName);
  try {
    const res = await fetch(req);
    if (res && res.status === 200) c.put(req, res.clone()).catch(() => {});
    return res;
  } catch (err) {
    const hit = await c.match(req);
    if (hit) return hit;
    if (req.mode === 'navigate') {
      const shell = await c.match(abs('./'));
      if (shell) return shell;
    }
    throw err;
  }
}

async function cacheFirst(req) {
  const hit = await caches.match(req);
  if (hit) return hit;
  const res = await fetch(req);
  if (res && res.status === 200) {
    const c = await caches.open(SHELL);
    c.put(req, res.clone()).catch(() => {});
  }
  return res;
}

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  if (isStatic(url)) {
    e.respondWith(cacheFirst(req));
  } else if (req.mode === 'navigate' || /\/charts\/.*\.js$/.test(url.pathname)) {
    e.respondWith(networkFirst(req, DATA));
  } else {
    e.respondWith(networkFirst(req, DATA));
  }
});

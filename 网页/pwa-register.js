/* PWA 注册器：从本脚本自身 URL 反推站点根路径，自动适配任意子路径部署。
 * 各页面只需按层级引用本脚本（入口 ./pwa-register.js，子站 ../pwa-register.js）。
 */
(function () {
  if (!('serviceWorker' in navigator)) return;
  var here = document.currentScript && document.currentScript.src;
  if (!here) return;
  // 用 URL 规范化 '..'：脚本自身位于站点根，其所在目录即 scope 根。
  // 入口页 src=./pwa-register.js、子站 src=../pwa-register.js，
  // 两者 new URL('./', here) 都得到干净的根路径（不受中文目录编码影响）。
  var root = new URL('./', here).href;

  if ('caches' in window) {
    document.querySelector('link[rel="manifest"]') ||
      (function () {
        var l = document.createElement('link');
        l.rel = 'manifest';
        l.href = root + 'manifest.webmanifest';
        document.head.appendChild(l);
      })();
    var al = document.querySelector('link[rel="apple-touch-icon"]') ||
      (function () {
        var l = document.createElement('link');
        l.rel = 'apple-touch-icon';
        l.href = root + 'icons/apple-touch-icon.png';
        document.head.appendChild(l);
      })();
    var ml = document.querySelector('meta[name="theme-color"]') ||
      (function () {
        var m = document.createElement('meta');
        m.name = 'theme-color';
        m.content = '#1f6feb';
        document.head.appendChild(m);
      })();
  }

  window.addEventListener('load', function () {
    navigator.serviceWorker.register(root + 'sw.js').catch(function () {});
  });
})();

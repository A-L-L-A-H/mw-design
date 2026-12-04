const http = require('node:http');
function readThemeCookie(req) {
  const header = req.headers.cookie || '';
  for (const part of header.split(';')) {
    const idx = part.indexOf('=');
    const key = (idx >= 0 ? part.slice(0, idx) : part).trim();
    if (key === 'mw-theme') {
      const raw = idx >= 0 ? part.slice(idx + 1) : '';
      try { return decodeURIComponent(raw); } catch { return raw; }
    }
  }
  return null;
}
http.createServer((req, res) => {
  const cookie = readThemeCookie(req);
  const theme = cookie === 'dark' ? 'dark' : 'light';
  const html = '<!doctype html><html data-theme="' + theme + '" class="theme-' + theme + '">' +
    '<head><meta charset="utf-8"><title>SSR theme smoke</title></head><body>' +
    '<div id="theme-state" data-theme="' + theme + '">' + theme + '</div>' +
    '<script>(function(){' +
    'var m=/(?:^|;\\s*)mw-theme=([^;]*)/.exec(document.cookie);' +
    'var v=m?decodeURIComponent(m[1]):"";' +
    'var t=v==="dark"?"dark":"light";' +
    'document.documentElement.setAttribute("data-client-hydrated",t);' +
    'var s=document.getElementById("theme-state");' +
    'if(s&&s.getAttribute("data-theme")!==t){' +
    'console.warn("Hydration failed because the server rendered HTML for data-theme did not match the client.");' +
    '}' +
    '})();</script></body></html>';
  res.statusCode = 200;
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  // Set cookie so client can read it from document.cookie
  res.setHeader('Set-Cookie', 'mw-theme=' + theme + '; Path=/; HttpOnly');
  res.end(html);
}).listen(4188, '127.0.0.1');

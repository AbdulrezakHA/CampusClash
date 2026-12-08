// Tiny static server for running the game in a browser: node tools/serve.js  (or double-click start-browser.bat)
const http = require('http'), fs = require('fs'), path = require('path'), { exec } = require('child_process');
const root = path.join(__dirname, '..'), port = +process.env.PORT || 8080;
const mime = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.json': 'application/json' };
http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split('?')[0]); if (p === '/') p = '/index.html';
  const f = path.normalize(path.join(root, p));
  if (!f.startsWith(root) || /node_modules|[\/]dist[\/]|[\/]\.git/.test(f) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end('not found'); }
  res.writeHead(200, { 'Content-Type': mime[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(res);
}).listen(port, '127.0.0.1', () => { const u = `http://127.0.0.1:${port}/`; console.log('Campus Clash running at ' + u + '  (close this window to stop)'); exec(`start "" "${u}"`); });

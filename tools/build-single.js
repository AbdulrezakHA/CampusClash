// Builds ONE self-contained HTML file for the browser (all images + fonts embedded): dist/CampusClash-browser.html
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const mime = { '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2' };
const dataUrl = f => 'data:' + mime[path.extname(f)] + ';base64,' + fs.readFileSync(path.join(root, f)).toString('base64');

let assets = fs.readFileSync(path.join(root, 'assets/assets.js'), 'utf8');
assets = assets.replace(/"(assets\/[^"]+\.(?:webp|png|jpg))"/g, (m, f) => JSON.stringify(dataUrl(f)));
let css = fs.readFileSync(path.join(root, 'css/style.css'), 'utf8');
css = css.replace(/url\(\.\.\/(assets\/fonts\/[^)]+)\)/g, (m, f) => `url(${dataUrl(f)})`);
const js = fs.readFileSync(path.join(root, 'js/game.js'), 'utf8');
let html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const esc = s => s.replace(/<\/script/gi, '<\/script');
html = html.replace('<link rel="stylesheet" href="css/style.css">', () => '<style>\n' + css + '</style>')
  .replace('<script src="assets/assets.js"></script>', () => '<script>' + esc(assets) + '</script>')
  .replace('<script src="js/game.js"></script>', () => '<script>' + esc(js) + '</script>');
fs.mkdirSync(path.join(root, 'dist'), { recursive: true });
const out = path.join(root, 'dist', 'CampusClash-browser.html');
fs.writeFileSync(out, html);
console.log('wrote', out, (fs.statSync(out).size / 1048576).toFixed(1) + ' MB');

// Campus Clash desktop wrapper: opens the game fullscreen, offline, with sound working from a controller press.
const { app, BrowserWindow, protocol, net, Menu, ipcMain } = require('electron');
const path = require('path');
const { pathToFileURL } = require('url');

const ROOT = path.join(__dirname, '..');

// Browsers block audio until a mouse/keyboard press; a gamepad press does not count. Allow it in the app.
app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');

// Serve the game from app://game/ instead of file:// so images are same-origin and canvas pixel effects
// (mirror-match palette swap, fighter art importer) keep working.
protocol.registerSchemesAsPrivileged([
  { scheme: 'app', privileges: { standard: true, secure: true, supportFetchAPI: true, stream: true } }
]);

function createWindow() {
  const win = new BrowserWindow({
    width: 1280, height: 720, fullscreen: true, backgroundColor: '#05030b',
    title: 'Campus Clash', autoHideMenuBar: true, show: false,
    icon: path.join(ROOT, 'assets', 'icon.png'),
    webPreferences: { backgroundThrottling: false, contextIsolation: true, nodeIntegration: false, preload: path.join(__dirname, 'preload.js') }
  });
  win.once('ready-to-show', () => { win.show(); win.focus(); });
  win.webContents.once('did-finish-load', () => { win.show(); win.focus(); win.webContents.focus(); });
  win.loadURL('app://game/index.html');
  // F11 = toggle fullscreen, Ctrl+Q = quit, F12 = dev tools (Esc stays the in-game pause key)
  win.webContents.on('before-input-event', (e, input) => {
    if (input.type !== 'keyDown') return;
    if (input.key === 'F11') { win.setFullScreen(!win.isFullScreen()); e.preventDefault(); }
    else if (input.key === 'F12') { win.webContents.toggleDevTools(); e.preventDefault(); }
    else if (input.control && input.key.toLowerCase() === 'q') { app.quit(); }
  });
}

ipcMain.on('cc-quit', () => app.quit());

app.whenReady().then(() => {
  Menu.setApplicationMenu(null);
  protocol.handle('app', req => {
    const rel = decodeURIComponent(new URL(req.url).pathname).replace(/^\/+/, '');
    const file = path.normalize(path.join(ROOT, rel));
    if (!file.startsWith(ROOT)) return new Response('forbidden', { status: 403 });
    return net.fetch(pathToFileURL(file).toString());
  });
  createWindow();
});
app.on('window-all-closed', () => app.quit());

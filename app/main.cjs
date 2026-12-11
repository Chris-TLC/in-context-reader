const path = require('node:path');
const { app, BrowserWindow, Menu, nativeTheme, session } = require('electron');

function openReader() {
  const reader = new BrowserWindow({
    title: 'In Context Reader',
    width: 1180,
    height: 830,
    minWidth: 480,
    minHeight: 440,
    backgroundColor: nativeTheme.shouldUseDarkColors ? '#181c1a' : '#faf9f4',
    show: false,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: true
    }
  });
  reader.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  reader.webContents.on('will-navigate', event => event.preventDefault());
  reader.once('ready-to-show', () => reader.show());
  reader.loadFile(path.join(__dirname, 'reader', 'index.html'));
}

app.whenReady().then(() => {
  session.defaultSession.setPermissionRequestHandler((_contents, _permission, respond) => respond(false));
  const menus = [
    { role: 'editMenu' },
    { label: '显示', submenu: [{ role: 'resetZoom' }, { role: 'zoomIn' }, { role: 'zoomOut' }, { type: 'separator' }, { role: 'togglefullscreen' }] },
    { role: 'windowMenu' }
  ];
  if (process.platform === 'darwin') menus.unshift({ role: 'appMenu' });
  Menu.setApplicationMenu(Menu.buildFromTemplate(menus));
  openReader();
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) openReader();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

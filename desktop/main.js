// Desktop wrapper for the standalone LostKeys.html game.
const { app, BrowserWindow, Menu, dialog, session, screen, ipcMain } = require('electron');
const fs = require('node:fs');
const path = require('node:path');

app.setName('Chezburber');
app.setAppUserModelId('com.chezburber.lostkeys');
if (process.env.CHEZBURBER_USER_DATA) {
  app.setPath('userData', process.env.CHEZBURBER_USER_DATA);
  app.setPath('sessionData', process.env.CHEZBURBER_USER_DATA);
}

const boundsFile = () => path.join(app.getPath('userData'), 'window.json');

function savedState() {
  const state = { fullscreen: true, bounds: null };
  try {
    const b = JSON.parse(fs.readFileSync(boundsFile(), 'utf8'));
    if (b && b.fullscreen === false) state.fullscreen = false;
    const area = screen.getPrimaryDisplay().workArea;
    if (b && Number.isFinite(b.width) && Number.isFinite(b.height) && b.width >= 760 && b.height >= 520
        && b.x >= area.x - 200 && b.y >= area.y - 50) {
      state.bounds = { x: b.x, y: b.y, width: Math.min(b.width, area.width), height: Math.min(b.height, area.height) };
    }
  } catch {}
  return state;
}

let win;
const gameFile = path.join(__dirname, 'app', 'LostKeys.html');

if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (win) {
      if (win.isMinimized()) win.restore();
      win.focus();
    }
  });

  app.whenReady().then(() => {
    // The game is fully offline. Block any network request and permissions.
    session.defaultSession.webRequest.onBeforeRequest((details, cb) => {
      cb({ cancel: !details.url.startsWith('file:') && !details.url.startsWith('data:') && !details.url.startsWith('blob:') && !details.url.startsWith('devtools:') });
    });
    session.defaultSession.setPermissionRequestHandler((_wc, _p, cb) => cb(false));
    ipcMain.on('quit-game', event => {
      if (win && event.sender === win.webContents) app.quit();
    });
    ipcMain.on('toggle-fullscreen', event => {
      if (win && event.sender === win.webContents) win.setFullScreen(!win.isFullScreen());
    });
    // Only one print or PDF dialog at a time.
    let awardBusy = false;
    ipcMain.on('print-certificate', event => {
      if (!win || event.sender !== win.webContents) return;
      if (awardBusy) {
        try { event.sender.send('print-result', 'another print or save is already open') } catch {}
        return;
      }
      awardBusy = true;
      win.webContents.print({ silent: false, printBackground: true }, (ok, reason) => {
        awardBusy = false;
        try { event.sender.send('print-result', ok ? null : reason || 'no printer is available') } catch {}
      });
    });
    ipcMain.on('save-certificate-pdf', async (event, suggested) => {
      if (!win || event.sender !== win.webContents) return;
      const reply = res => { try { event.sender.send('pdf-result', res) } catch {} };
      if (awardBusy) return reply({ ok: false, reason: 'another print or save is already open' });
      let name = String(suggested || 'Chezburber-certificate.pdf').replace(/[\\/:*?"<>|]+/g, '').replace(/\s+/g, ' ').trim().slice(0, 80) || 'Chezburber-certificate';
      if (!/\.pdf$/i.test(name)) name += '.pdf';
      awardBusy = true;
      try {
        const pick = await dialog.showSaveDialog(win, {
          title: 'Save certificate as PDF',
          defaultPath: path.join(app.getPath('documents'), name),
          filters: [{ name: 'PDF', extensions: ['pdf'] }],
        });
        if (pick.canceled || !pick.filePath) return reply({ canceled: true });
        const target = /\.pdf$/i.test(pick.filePath) ? pick.filePath : pick.filePath + '.pdf';
        const pdf = await win.webContents.printToPDF({ printBackground: true, pageSize: 'A4' });
        fs.writeFileSync(target, pdf);
        reply({ ok: true, path: target });
      } catch (err) {
        reply({ ok: false, reason: err && err.message ? err.message : 'could not write the PDF' });
      } finally {
        awardBusy = false;
      }
    });

    if (!fs.existsSync(gameFile)) {
      dialog.showErrorBox('Chezburber and the Lost Keys',
        'The game file is missing.\n\nRun "python3 build.py" in the project folder, then start the game again.');
      app.quit();
      return;
    }

    const state = savedState();
    const b = state.bounds;
    win = new BrowserWindow({
      width: b ? b.width : 1280,
      height: b ? b.height : 800,
      ...(b ? { x: b.x, y: b.y } : {}),
      fullscreen: state.fullscreen,
      minWidth: 760,
      minHeight: 520,
      title: 'Chezburber and the Lost Keys',
      icon: path.join(__dirname, 'assets', 'icon.png'),
      backgroundColor: '#101d2b',
      autoHideMenuBar: true,
      show: false,
      webPreferences: {
        preload: path.join(__dirname, 'preload.js'),
        contextIsolation: true,
        nodeIntegration: false,
        sandbox: true,
        spellcheck: false,
      },
    });
    Menu.setApplicationMenu(null);

    win.once('ready-to-show', () => win.show());
    win.loadFile(gameFile);

    // Ctrl+Q quits. F11 is sent by the page through the preload bridge.
    win.webContents.on('before-input-event', (event, input) => {
      if (input.type !== 'keyDown') return;
      if (input.key.toLowerCase() === 'q' && input.control) app.quit();
    });

    // Keep the game self-contained: no new windows and no external pages.
    win.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
    win.webContents.on('will-navigate', (event, url) => {
      if (url !== win.webContents.getURL()) event.preventDefault();
    });

    let saveTimer;
    const persistState = () => {
      if (!win || win.isDestroyed() || win.isMinimized()) return;
      const normal = win.isFullScreen() || win.isMaximized() ? win.getNormalBounds() : win.getBounds();
      try { fs.writeFileSync(boundsFile(), JSON.stringify({ ...normal, fullscreen: win.isFullScreen() })); } catch {}
    };
    const saveBounds = () => {
      // Ignore resize events while fullscreen or maximized: on startup they can
      // arrive before the compositor reports the fullscreen state.
      if (!win || win.isDestroyed() || win.isFullScreen() || win.isMaximized() || win.isMinimized()) return;
      clearTimeout(saveTimer);
      saveTimer = setTimeout(persistState, 400);
    };
    win.on('resize', saveBounds);
    win.on('move', saveBounds);
    win.on('enter-full-screen', () => { clearTimeout(saveTimer); persistState(); });
    win.on('leave-full-screen', () => { clearTimeout(saveTimer); persistState(); });
    win.on('close', () => { clearTimeout(saveTimer); persistState(); });
    win.on('closed', () => { win = null; });
  });

  app.on('window-all-closed', () => app.quit());
}

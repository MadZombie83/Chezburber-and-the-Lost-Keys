// Tests the main-process print and Save as PDF handlers with a mocked Electron module.
const Module = require('node:module'), path = require('node:path'), fs = require('node:fs'), os = require('node:os'), assert = require('node:assert');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'lk-pdf-check-'));
const sent = [], handlers = {}, dialogCalls = [];
let win, pdfArgs = null, pdfCalls = 0, savePick = { canceled: true };
const noop = () => {};
const fakeWindow = () => {
  const w = {
    webContents: {
      send: (channel, payload) => sent.push([channel, payload]),
      print: (opts, cb) => cb(false, 'cancelled'),
      printToPDF: async opts => { pdfArgs = opts; pdfCalls++; return Buffer.from('%PDF-test') },
      on: noop, setWindowOpenHandler: noop, getURL: () => 'file://game', session: {},
    },
    once(ev, cb) { if (ev === 'ready-to-show') cb() },
    on: noop, loadFile: async () => {}, setFullScreen: noop, isFullScreen: () => true,
    getNormalBounds: () => ({ x: 0, y: 0, width: 1280, height: 800 }),
    getBounds: () => ({ x: 0, y: 0, width: 1280, height: 800 }),
    isMaximized: () => false, isMinimized: () => false, isDestroyed: () => false, show: noop,
  };
  return w;
};
const electron = {
  app: {
    setName: noop, setAppUserModelId: noop, getPath: () => tmp, requestSingleInstanceLock: () => true,
    on: noop, whenReady: () => Promise.resolve(), quit: noop, getVersion: () => '12.0.0',
  },
  BrowserWindow: class { constructor() { win = fakeWindow(); return win } },
  Menu: { setApplicationMenu: noop },
  dialog: { showErrorBox: noop, showSaveDialog: async (w, opts) => { dialogCalls.push(opts); return savePick } },
  session: { defaultSession: { webRequest: { onBeforeRequest: noop }, setPermissionRequestHandler: noop } },
  screen: { getPrimaryDisplay: () => ({ workArea: { x: 0, y: 0, width: 1920, height: 1080 } }) },
  ipcMain: { on: (channel, fn) => { handlers[channel] = fn }, handle: noop },
};
const load = Module._load;
Module._load = function (request, parent, isMain) {
  return request === 'electron' ? electron : load.apply(this, arguments);
};
require(path.join(__dirname, 'main.js'));
Module._load = load;
const tick = () => new Promise(r => setTimeout(r, 0));
(async () => {
  await tick(); await tick();
  const save = handlers['save-certificate-pdf'], print = handlers['print-certificate'];
  assert(save && print, 'IPC handlers registered');
  const ev = { sender: win.webContents }, last = () => sent[sent.length - 1];

  // Sender mismatch is ignored.
  await save({ sender: { send: () => { throw Error('must not reply') } } }, 'x.pdf');
  assert.equal(dialogCalls.length, 0);

  // Bad characters are removed, a missing extension is added, and Cancel is reported.
  savePick = { canceled: true };
  await save(ev, 'bad/na:me*?');
  assert.equal(dialogCalls.length, 1);
  assert.equal(path.dirname(dialogCalls[0].defaultPath), tmp);
  assert.equal(path.basename(dialogCalls[0].defaultPath), 'badname.pdf');
  assert.deepEqual(last(), ['pdf-result', { canceled: true }]);
  assert.equal(pdfCalls, 0);

  // Saving writes the PDF bytes, appends .pdf, and uses the print options.
  savePick = { filePath: path.join(tmp, 'cert') };
  await save(ev, 'Chezburber-Explorer-Stage-Certificate-Ben.pdf');
  assert.deepEqual(pdfArgs, { printBackground: true, pageSize: 'A4' });
  assert.equal(fs.readFileSync(path.join(tmp, 'cert.pdf'), 'utf8'), '%PDF-test');
  assert.deepEqual(last(), ['pdf-result', { ok: true, path: path.join(tmp, 'cert.pdf') }]);

  // A write error is reported, not thrown.
  savePick = { filePath: path.join(tmp, 'missing-dir', 'x.pdf') };
  await save(ev, 'x.pdf');
  assert.equal(last()[0], 'pdf-result'); assert.equal(last()[1].ok, false); assert(last()[1].reason);

  // A second request while a save dialog is open is rejected.
  let release;
  savePick = new Promise(r => { release = r });
  const first = save(ev, 'one.pdf');
  await tick();
  const before = dialogCalls.length;
  await save(ev, 'two.pdf');
  assert.equal(dialogCalls.length, before, 'no second save dialog while busy');
  assert.deepEqual(last(), ['pdf-result', { ok: false, reason: 'another print or save is already open' }]);
  release({ canceled: true });
  await first;
  assert.deepEqual(last(), ['pdf-result', { canceled: true }]);

  // The handlers accept requests again once idle, and Print reports its result.
  savePick = { canceled: true };
  await save(ev, 'again.pdf');
  assert.deepEqual(last(), ['pdf-result', { canceled: true }]);
  print(ev);
  assert.deepEqual(last(), ['print-result', 'cancelled']);

  fs.rmSync(tmp, { recursive: true, force: true });
  console.log('Pass: desktop print and PDF handlers, filename cleanup, cancel, save, write error and busy guard');
})().catch(err => { try { fs.rmSync(tmp, { recursive: true, force: true }) } catch {} console.error(err); process.exit(1) });

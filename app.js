/* A30 Label - free label maker for the Phomemo A30 (P12 protocol family)
   Everything is client side. No accounts, no subscription, no network after load. */

'use strict';

const DOTS_PER_MM = 8;                    // 203 dpi
const TAPE_BYTES = { 12: 12, 15: 15 };    // print head width in bytes (96 / 120 dots)

/* ---------------------------------------------------------------- state */
const state = {
  tapeMm: 12,
  autoLength: true,
  lengthMm: 40,
  density: 3,
  copies: 1,
  flip180: false,
  elements: [],
  selected: null,
  zoom: 4,
};

let dotCanvas, dotCtx;     // exact dot-resolution render target
let viewCanvas, viewCtx;   // on-screen, scaled

/* ---------------------------------------------------------------- helpers */
const $ = (s) => document.querySelector(s);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

function log(msg) {
  const el = $('#log');
  if (!el) return;
  const t = new Date().toLocaleTimeString();
  el.textContent = `[${t}] ${msg}\n` + el.textContent;
  el.parentElement.open = true;
}

function tapeDots() { return TAPE_BYTES[state.tapeMm] * 8; }   // 96 or 120
function headBytes() { return TAPE_BYTES[state.tapeMm]; }

/* Measure every element before any geometry decision, so a font that loads late
   can never make the label shorter than its own content. */
function measureAll() {
  if (!dotCtx) {
    dotCanvas = document.createElement('canvas');
    dotCtx = dotCanvas.getContext('2d', { willReadFrequently: true });
  }
  for (const el of state.elements) measure(dotCtx, el);
}

function labelDots() {
  const H = tapeDots();
  measureAll();
  if (!state.autoLength) return { W: Math.round(state.lengthMm * DOTS_PER_MM), H };
  let maxX = 24 * DOTS_PER_MM;                                 // minimum 24 mm
  for (const el of state.elements) maxX = Math.max(maxX, Math.ceil(el.x + el.w + 4 * DOTS_PER_MM));
  return { W: Math.round(maxX), H };
}

/* ---------------------------------------------------------------- elements */
function newId() { return Math.random().toString(36).slice(2, 9); }

/* Place a new element after whatever is already on the label, so nothing lands on top. */
function nextX() {
  let right = 0;
  for (const el of state.elements) right = Math.max(right, el.x + el.w);
  return right ? Math.round(right + 8) : 16;
}

function addText(text) {
  const H = tapeDots();
  const size = Math.round(H * 0.5);
  state.elements.push({
    id: newId(), type: 'text', text: text || 'Label text',
    x: nextX(), y: Math.round((H - size * 1.2) / 2), w: 0, h: 0,
    size, bold: false, italic: false, align: 'left', rot: 0,
  });
  select(state.elements[state.elements.length - 1].id);
}

function addQR() {
  const H = tapeDots();
  const size = Math.round(H - 12);
  state.elements.push({
    id: newId(), type: 'qr', data: 'https://example.com',
    x: nextX(), y: 6, w: size, h: size, size, rot: 0,
  });
  select(state.elements[state.elements.length - 1].id);
}

function addBarcode() {
  const H = tapeDots();
  state.elements.push({
    id: newId(), type: 'bar', data: 'A30-0001',
    x: nextX(), y: 10, w: 0, h: Math.round(H * 0.6), mod: 2, rot: 0,
  });
  select(state.elements[state.elements.length - 1].id);
}

function addBox() {
  const H = tapeDots();
  state.elements.push({
    id: newId(), type: 'box', x: nextX(), y: 8, w: 160, h: H - 16, lw: 2, rot: 0,
  });
  select(state.elements[state.elements.length - 1].id);
}

function addLine() {
  const H = tapeDots();
  state.elements.push({ id: newId(), type: 'line', x: nextX(), y: Math.round(H / 2), w: 120, h: 2, rot: 0 });
  select(state.elements[state.elements.length - 1].id);
}

function select(id) { state.selected = id; renderPanel(); render(); }

function selectedEl() { return state.elements.find(e => e.id === state.selected) || null; }

function deleteSelected() {
  state.elements = state.elements.filter(e => e.id !== state.selected);
  state.selected = null;
  renderPanel(); render();
}

/* ------------------------------------------- code 128B (subset C not needed) */
const C128 = ['212222','222122','222221','121223','121322','131222','122213','122312','132212','221213',
'221312','231212','112232','122132','122231','113222','123122','123221','223211','221132','221231',
'213212','223112','312131','311222','321122','321221','312212','322112','322211','212123','212321',
'232121','111323','131123','131321','112313','132113','132311','211313','231113','231311','112133',
'112331','132131','113123','113321','133121','313121','211331','231131','213113','213311','213131',
'311123','311321','331121','312113','312311','332111','314111','221411','431111','111224','111422',
'121124','121421','141122','141221','112214','112412','122114','122411','142112','142211','241211',
'221114','413111','241112','134111','111242','121142','121241','114212','124112','124211','411212',
'421112','421211','212141','214121','412121','111143','111341','131141','114113','114311','411113',
'411311','113141','114131','311141','411131','211412','211214','211232','2331112'];

function code128Modules(text) {
  // Code B; char value = charCode - 32
  const codes = [104];                                  // start B
  for (const ch of text) {
    const v = ch.charCodeAt(0) - 32;
    if (v < 0 || v > 94) continue;                      // skip non-ASCII
    codes.push(v);
  }
  let sum = codes[0];
  for (let i = 1; i < codes.length; i++) sum += codes[i] * i;
  codes.push(sum % 103);                                // checksum
  codes.push(106);                                      // stop
  let bits = '';
  for (const c of codes) {
    const pat = C128[c];
    for (let i = 0; i < pat.length; i++) {
      bits += (i % 2 === 0 ? '1' : '0').repeat(parseInt(pat[i], 10));
    }
  }
  return bits;
}

/* ---------------------------------------------------------------- drawing */
function fontFor(el) {
  return `${el.italic ? 'italic ' : ''}${el.bold ? 'bold ' : ''}${el.size}px ui-monospace, "Roboto Mono", monospace`;
}

/* Measure every element and update its w/h so hit tests and auto length work. */
function measure(ctx, el) {
  if (el.type === 'text') {
    ctx.font = fontFor(el);
    const lines = String(el.text || '').split('\n');
    let w = 0;
    for (const l of lines) w = Math.max(w, ctx.measureText(l).width);
    el.w = Math.ceil(w);
    el.h = Math.ceil(lines.length * el.size * 1.18);
  } else if (el.type === 'qr') {
    el.w = el.size; el.h = el.size;
  } else if (el.type === 'bar') {
    const bits = code128Modules(String(el.data || ''));
    el.w = bits.length * el.mod;
  }
}

function drawElement(ctx, el) {
  ctx.save();
  ctx.translate(el.x + el.w / 2, el.y + el.h / 2);
  ctx.rotate((el.rot || 0) * Math.PI / 180);
  const x0 = -el.w / 2, y0 = -el.h / 2;
  ctx.fillStyle = '#000';
  ctx.strokeStyle = '#000';

  if (el.type === 'text') {
    ctx.font = fontFor(el);
    ctx.textBaseline = 'top';
    const lines = String(el.text || '').split('\n');
    const lh = el.size * 1.18;
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      let lx = x0;
      if (el.align === 'center') lx = x0 + (el.w - ctx.measureText(line).width) / 2;
      else if (el.align === 'right') lx = x0 + (el.w - ctx.measureText(line).width);
      ctx.fillText(line, Math.round(lx), Math.round(y0 + i * lh));
    }
  } else if (el.type === 'qr') {
    const qr = qrcode(0, 'M');
    qr.addData(String(el.data || ' '));
    qr.make();
    const n = qr.getModuleCount();
    const m = Math.max(1, Math.floor(el.size / n));
    const off = Math.round((el.size - n * m) / 2);
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        if (qr.isDark(r, c)) ctx.fillRect(x0 + off + c * m, y0 + off + r * m, m, m);
      }
    }
  } else if (el.type === 'bar') {
    const bits = code128Modules(String(el.data || ''));
    for (let i = 0; i < bits.length; i++) {
      if (bits[i] === '1') ctx.fillRect(x0 + i * el.mod, y0, el.mod, el.h);
    }
  } else if (el.type === 'box') {
    ctx.lineWidth = el.lw;
    const h = el.lw / 2;
    ctx.strokeRect(x0 + h, y0 + h, el.w - el.lw, el.h - el.lw);
  } else if (el.type === 'line') {
    ctx.fillRect(x0, y0, el.w, el.h);
  }
  ctx.restore();
}

/* point inside the (possibly rotated) element box? */
function hit(el, px, py) {
  const cx = el.x + el.w / 2, cy = el.y + el.h / 2;
  const a = -(el.rot || 0) * Math.PI / 180;
  const dx = px - cx, dy = py - cy;
  const lx = dx * Math.cos(a) - dy * Math.sin(a);
  const ly = dx * Math.sin(a) + dy * Math.cos(a);
  return Math.abs(lx) <= el.w / 2 + 6 && Math.abs(ly) <= el.h / 2 + 6;
}

/* ---------------------------------------------------------------- render */
function ensureDotCanvas(W, H) {
  if (!dotCanvas) {
    dotCanvas = document.createElement('canvas');
    dotCtx = dotCanvas.getContext('2d', { willReadFrequently: true });
  }
  dotCanvas.width = W; dotCanvas.height = H;
  dotCtx.fillStyle = '#fff';
  dotCtx.fillRect(0, 0, W, H);
  dotCtx.imageSmoothingEnabled = false;
}

/* returns the packed 1bpp raster of the whole label, head-oriented */
function buildInk() {
  const { W, H } = labelDots();
  ensureDotCanvas(W, H);
  for (const el of state.elements) { measure(dotCtx, el); drawElement(dotCtx, el); }
  const img = dotCtx.getImageData(0, 0, W, H).data;
  const ink = new Uint8Array(W * H);
  for (let i = 0, p = 0; i < img.length; i += 4, p++) {
    const lum = 0.299 * img[i] + 0.587 * img[i + 1] + 0.114 * img[i + 2];
    if (lum < 128) ink[p] = 1;
  }
  return { ink, W, H };
}

function render() {
  const { W, H } = labelDots();
  const { ink } = buildInk();

  const wrap = $('#stage');
  const avail = Math.max(180, wrap.clientWidth - 24);
  state.zoom = clamp(Math.floor(avail / W) || 1, 1, 8);

  viewCanvas.width = W * state.zoom;
  viewCanvas.height = H * state.zoom;
  viewCtx.imageSmoothingEnabled = false;
  viewCtx.fillStyle = '#fff';
  viewCtx.fillRect(0, 0, viewCanvas.width, viewCanvas.height);

  // draw the 1bpp result exactly as the printer will burn it
  const id = viewCtx.createImageData(W, H);
  for (let i = 0; i < W * H; i++) {
    const v = ink[i] ? 0 : 255;
    id.data[i * 4] = v; id.data[i * 4 + 1] = v; id.data[i * 4 + 2] = v; id.data[i * 4 + 3] = 255;
  }
  const tmp = document.createElement('canvas');
  tmp.width = W; tmp.height = H;
  tmp.getContext('2d').putImageData(id, 0, 0);
  viewCtx.drawImage(tmp, 0, 0, viewCanvas.width, viewCanvas.height);

  // selection box
  const sel = selectedEl();
  if (sel) {
    viewCtx.save();
    viewCtx.strokeStyle = '#2b8cff';
    viewCtx.lineWidth = 2;
    viewCtx.setLineDash([6, 4]);
    const cx = (sel.x + sel.w / 2) * state.zoom, cy = (sel.y + sel.h / 2) * state.zoom;
    viewCtx.translate(cx, cy);
    viewCtx.rotate((sel.rot || 0) * Math.PI / 180);
    viewCtx.strokeRect(-sel.w * state.zoom / 2 - 2, -sel.h * state.zoom / 2 - 2,
                        sel.w * state.zoom + 4, sel.h * state.zoom + 4);
    viewCtx.restore();
  }
  $('#lenRead').textContent = `${(W / DOTS_PER_MM).toFixed(0)} mm long, ${state.tapeMm} mm tape, ${headBytes()} bytes x ${(W / DOTS_PER_MM * DOTS_PER_MM)} rows`;
}

/* ---------------------------------------------------------------- panel */
function field(label, input) {
  const d = document.createElement('label');
  d.className = 'field';
  d.innerHTML = `<span>${label}</span>`;
  d.appendChild(input);
  return d;
}

function renderPanel() {
  const p = $('#panel');
  p.innerHTML = '';
  const el = selectedEl();
  if (!el) {
    p.innerHTML = '<p class="hint">Tap something on the label to edit it, or add an element above.</p>';
    return;
  }
  if (el.type === 'text') {
    const ta = document.createElement('textarea');
    ta.value = el.text; ta.rows = 2;
    ta.addEventListener('input', () => { el.text = ta.value; render(); });
    p.appendChild(field('Text', ta));

    const sizeRow = document.createElement('div');
    sizeRow.className = 'rowline';
    const rng = document.createElement('input');
    rng.type = 'range'; rng.min = 8; rng.max = Math.round(tapeDots() * 1.4); rng.value = el.size;
    rng.addEventListener('input', () => { el.size = +rng.value; render(); });
    const num = document.createElement('input');
    num.type = 'number'; num.min = 8; num.max = 300; num.value = el.size; num.className = 'mini';
    num.addEventListener('input', () => { el.size = +num.value; rng.value = num.value; render(); });
    sizeRow.append(document.createTextNode('Size'), rng, num);
    p.appendChild(sizeRow);

    const toggles = document.createElement('div');
    toggles.className = 'rowline';
    const b = document.createElement('button');
    b.textContent = 'B'; b.className = 'tog' + (el.bold ? ' on' : '');
    b.onclick = () => { el.bold = !el.bold; renderPanel(); render(); };
    const i = document.createElement('button');
    i.textContent = 'I'; i.className = 'tog' + (el.italic ? ' on' : '');
    i.onclick = () => { el.italic = !el.italic; renderPanel(); render(); };
    toggles.append(b, i);
    for (const al of ['left', 'center', 'right']) {
      const ab = document.createElement('button');
      ab.textContent = al === 'left' ? 'L' : al === 'center' ? 'C' : 'R';
      ab.className = 'tog' + (el.align === al ? ' on' : '');
      ab.onclick = () => { el.align = al; renderPanel(); render(); };
      toggles.appendChild(ab);
    }
    p.appendChild(toggles);
  } else if (el.type === 'qr') {
    const inp = document.createElement('input');
    inp.type = 'text'; inp.value = el.data;
    inp.addEventListener('input', () => { el.data = inp.value; render(); });
    p.appendChild(field('QR content', inp));

    const rng = document.createElement('input');
    rng.type = 'range'; rng.min = 24; rng.max = tapeDots() - 4; rng.value = el.size;
    rng.addEventListener('input', () => { el.size = +rng.value; render(); });
    p.appendChild(field('Size', rng));
  } else if (el.type === 'bar') {
    const inp = document.createElement('input');
    inp.type = 'text'; inp.value = el.data;
    inp.addEventListener('input', () => { el.data = inp.value; render(); });
    p.appendChild(field('Code 128 text', inp));

    const rng = document.createElement('input');
    rng.type = 'range'; rng.min = 1; rng.max = 4; rng.value = el.mod;
    rng.addEventListener('input', () => { el.mod = +rng.value; render(); });
    p.appendChild(field('Bar thickness', rng));

    const hr = document.createElement('input');
    hr.type = 'range'; hr.min = 8; hr.max = tapeDots(); hr.value = el.h;
    hr.addEventListener('input', () => { el.h = +hr.value; render(); });
    p.appendChild(field('Height', hr));
  } else if (el.type === 'box') {
    const lw = document.createElement('input');
    lw.type = 'range'; lw.min = 1; lw.max = 6; lw.value = el.lw;
    lw.addEventListener('input', () => { el.lw = +lw.value; render(); });
    p.appendChild(field('Border thickness', lw));
  }

  const row = document.createElement('div');
  row.className = 'rowline';
  const rot = document.createElement('button');
  rot.textContent = 'Rotate 90\u00b0';
  rot.onclick = () => { el.rot = ((el.rot || 0) + 90) % 360; renderPanel(); render(); };
  const dup = document.createElement('button');
  dup.textContent = 'Duplicate';
  dup.onclick = () => {
    const c = JSON.parse(JSON.stringify(el)); c.id = newId();
    c.x = Math.min(c.x + 12, labelDots().W - 12); c.y = Math.min(c.y + 10, tapeDots() - 12);
    state.elements.push(c); select(c.id);
  };
  const del = document.createElement('button');
  del.textContent = 'Delete'; del.className = 'danger';
  del.onclick = deleteSelected;
  row.append(rot, dup, del);
  p.appendChild(row);
}

/* ---------------------------------------------------------------- dragging */
let drag = null;

function canvasPoint(ev) {
  const r = viewCanvas.getBoundingClientRect();
  const x = (ev.clientX - r.left) / state.zoom;
  const y = (ev.clientY - r.top) / state.zoom;
  return { x, y };
}

function onDown(ev) {
  const { x, y } = canvasPoint(ev);
  const list = [...state.elements].reverse();
  const hitEl = list.find(e => hit(e, x, y));
  if (hitEl) {
    select(hitEl.id);
    drag = { el: hitEl, dx: x - hitEl.x, dy: y - hitEl.y };
    viewCanvas.setPointerCapture(ev.pointerId);
  } else {
    state.selected = null; renderPanel(); render();
  }
}

function onMove(ev) {
  if (!drag) return;
  const { x, y } = canvasPoint(ev);
  const H = tapeDots();
  drag.el.x = Math.max(0, Math.round(x - drag.dx));
  drag.el.y = clamp(Math.round(y - drag.dy), 0, Math.max(0, H - drag.el.h));
  render();
}

function onUp() { drag = null; }

/* ---------------------------------------------------------------- bluetooth */
let ble = null;   // { device, server, writeChar, notifyChar, pending }

async function connect() {
  if (!navigator.bluetooth) {
    log('This browser has no Bluetooth support. Use Chrome on Android, opened over https.');
    alert('Open this page in Chrome on Android. Bluetooth printing is not available in this browser.');
    return;
  }
  try {
    log('Opening the Bluetooth picker - choose the entry named A30...');
    const device = await navigator.bluetooth.requestDevice({
      filters: [
        { namePrefix: 'A30' }, { namePrefix: 'A' }, { namePrefix: 'P' }, { namePrefix: 'M' },
        { namePrefix: 'D' }, { namePrefix: 'Q' }, { namePrefix: 'T' }, { namePrefix: 'Phomemo' },
      ],
      optionalServices: [0xff00, 0xffe0, 0xae30,
        '49535343-fe7d-4ae5-8fa9-9fafd205e455',
        '0000ff00-0000-1000-8000-00805f9b34fb'],
    });
    log('Device picked: ' + (device.name || '(no name)'));
    device.addEventListener('gattserverdisconnected', () => {
      log('Disconnected.');
      ble = null;
      setConn('not connected');
    });
    const server = await device.gatt.connect();
    let service = null;
    for (const u of [0xff00, 0xffe0, 0xae30, '49535343-fe7d-4ae5-8fa9-9fafd205e455']) {
      try { service = await server.getPrimaryService(u); break; } catch (e) { /* try next */ }
    }
    if (!service) throw new Error('no known printer service on this device');
    const writeChar = await service.getCharacteristic(0xff02);
    let notifyChar = null;
    try {
      notifyChar = await service.getCharacteristic(0xff03);
      await notifyChar.startNotifications();
      notifyChar.addEventListener('characteristicvaluechanged', () => {
        if (ble && ble.pending) { const r = ble.pending; ble.pending = null; r(); }
      });
    } catch (e) {
      log('Printer reports no status channel; using fixed delays instead.');
    }
    ble = { device, server, writeChar, notifyChar, pending: null };
    setConn('connected: ' + (device.name || 'printer'));
    log('Connected. Ready to print.');
  } catch (e) {
    log('Connect failed: ' + e.message);
    alert('Could not connect: ' + e.message);
  }
}

function setConn(t) {
  const el = $('#conn');
  el.textContent = t;
  el.className = 'pill' + (t.startsWith('connected') ? ' ok' : '');
}

function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

function waitResponse(ms) {
  if (!ble || !ble.notifyChar) return sleep(ms);
  return new Promise((resolve) => {
    let done = false;
    const finish = () => { if (!done) { done = true; resolve(); } };
    ble.pending = finish;
    setTimeout(finish, ms);
  });
}

async function send(bytes) {
  const c = ble.writeChar;
  try {
    if (c.properties && c.properties.writeWithoutResponse) await c.writeValueWithoutResponse(bytes);
    else await c.writeValue(bytes);
  } catch (e) {
    // some stacks only accept the other flavour; try once with response
    await c.writeValue(bytes);
  }
}

async function printOnce() {
  const { ink, W, H } = buildInk();
  const packed = packRaster(ink, W, H);                       // canvas orientation
  let rot = rotate90CW(packed.data, packed.widthBytes, packed.heightLines);  // head orientation
  if (state.flip180) rot = rotate180(rot.data, rot.widthBytes, rot.heightLines);
  log(`Raster: ${rot.widthBytes} bytes x ${rot.heightLines} rows (${rot.data.length} bytes)`);

  for (const pkt of p12InitSequence()) {
    await send(pkt);
    await waitResponse(400);
  }
  log('Init sequence sent.');

  await send(p12Density(state.density));
  await sleep(60);

  await send(p12Header(rot.widthBytes, rot.heightLines));
  log('Header sent.');

  const chunks = chunkData(rot.data, 128);
  for (let i = 0; i < chunks.length; i++) {
    await send(chunks[i]);
    await sleep(20);
    const pct = Math.round((i + 1) / chunks.length * 100);
    $('#progress').style.width = pct + '%';
  }
  await sleep(120);
  await send(p12Feed());
  await sleep(60);
  await send(p12Feed());
  log('Feed sent. Label out.');
}

async function printLabel() {
  if (!ble) { alert('Connect to the printer first.'); return; }
  const btn = $('#btnPrint');
  btn.disabled = true;
  try {
    for (let i = 1; i <= state.copies; i++) {
      log(`Printing copy ${i} of ${state.copies}...`);
      await printOnce();
      if (i < state.copies) await sleep(600);
    }
  } catch (e) {
    log('Print failed: ' + e.message);
    alert('Print failed: ' + e.message);
  } finally {
    btn.disabled = false;
    $('#progress').style.width = '0%';
  }
}

/* ---------------------------------------------------------------- storage */
function saveLabel() {
  const name = prompt('Save label as:', 'label ' + new Date().toLocaleDateString());
  if (!name) return;
  const all = JSON.parse(localStorage.getItem('a30_labels') || '{}');
  all[name] = {
    tapeMm: state.tapeMm, autoLength: state.autoLength, lengthMm: state.lengthMm,
    density: state.density, flip180: state.flip180, elements: state.elements,
  };
  localStorage.setItem('a30_labels', JSON.stringify(all));
  log('Saved as "' + name + '".');
}

function loadLabel() {
  const all = JSON.parse(localStorage.getItem('a30_labels') || '{}');
  const names = Object.keys(all);
  if (!names.length) { alert('No saved labels yet.'); return; }
  const name = prompt('Load which label?\n\n' + names.map((n, i) => `${i + 1}. ${n}`).join('\n') + '\n\nType the number:');
  if (!name) return;
  const pick = names[parseInt(name, 10) - 1] || name;
  const l = all[pick];
  if (!l) { alert('No label called ' + name); return; }
  state.tapeMm = l.tapeMm; state.autoLength = l.autoLength; state.lengthMm = l.lengthMm;
  state.density = l.density; state.flip180 = !!l.flip180; state.elements = l.elements; state.selected = null;
  syncControls(); renderPanel(); render();
  log('Loaded "' + pick + '".');
}

/* ---------------------------------------------------------------- install */
let deferredInstall = null;

function wireInstall() {
  const btn = $('#btnInstall');
  if (!btn) return;
  const standalone = window.matchMedia('(display-mode: standalone)').matches ||
                     window.navigator.standalone === true;
  if (standalone) { btn.hidden = true; return; }

  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredInstall = e;
    btn.hidden = false;
  });

  btn.onclick = async () => {
    if (deferredInstall) {
      deferredInstall.prompt();
      const choice = await deferredInstall.userChoice.catch(() => null);
      log('Install prompt: ' + (choice ? choice.outcome : 'dismissed'));
      deferredInstall = null;
      btn.hidden = true;
    } else {
      alert('To install: tap the Chrome menu (three dots) then "Add to Home screen".');
    }
  };

  window.addEventListener('appinstalled', () => {
    btn.hidden = true;
    log('Installed to the home screen.');
  });
}

/* ---------------------------------------------------------------- wiring */
function syncControls() {
  $('#tape').value = String(state.tapeMm);
  $('#len').value = state.lengthMm;
  $('#len').disabled = state.autoLength;
  $('#autolen').checked = state.autoLength;
  $('#density').value = String(state.density);
  $('#copies').value = state.copies;
  $('#flip').checked = state.flip180;
}

function testLabel() {
  state.elements = [];
  state.autoLength = false;
  state.lengthMm = 40;
  const H = tapeDots();
  state.elements.push({ id: newId(), type: 'box', x: 4, y: 4, w: 312, h: H - 8, lw: 2, rot: 0 });
  state.elements.push({ id: newId(), type: 'text', text: 'A30 TEST', x: 14, y: 10, w: 0, h: 0,
    size: Math.round(H * 0.34), bold: true, italic: false, align: 'left', rot: 0 });
  state.elements.push({ id: newId(), type: 'text', text: new Date().toLocaleDateString(), x: 14,
    y: Math.round(H * 0.58), w: 0, h: 0, size: Math.round(H * 0.26), bold: false, italic: false,
    align: 'left', rot: 0 });
  syncControls(); renderPanel(); render();
}

function boot() {
  viewCanvas = $('#view');
  viewCtx = viewCanvas.getContext('2d');
  viewCanvas.addEventListener('pointerdown', onDown);
  viewCanvas.addEventListener('pointermove', onMove);
  viewCanvas.addEventListener('pointerup', onUp);
  viewCanvas.addEventListener('pointercancel', onUp);

  $('#btnConnect').onclick = connect;
  $('#btnPrint').onclick = printLabel;
  $('#btnTest').onclick = testLabel;
  $('#btnSave').onclick = saveLabel;
  $('#btnLoad').onclick = loadLabel;
  $('#btnClear').onclick = () => { state.elements = []; state.selected = null; renderPanel(); render(); };
  for (const btn of document.querySelectorAll('[data-add]')) {
    btn.onclick = () => ({ text: addText, qr: addQR, bar: addBarcode, box: addBox, line: addLine })[btn.dataset.add]();
  }
  $('#tape').onchange = (e) => { state.tapeMm = +e.target.value; renderPanel(); render(); };
  $('#len').oninput = (e) => { state.lengthMm = clamp(+e.target.value || 10, 10, 300); render(); };
  $('#autolen').onchange = (e) => { state.autoLength = e.target.checked; $('#len').disabled = state.autoLength; render(); };
  $('#density').onchange = (e) => { state.density = +e.target.value; };
  $('#copies').onchange = (e) => { state.copies = clamp(+e.target.value || 1, 1, 20); };
  $('#flip').onchange = (e) => { state.flip180 = e.target.checked; };

  window.addEventListener('resize', () => render());

  wireInstall();

  addText('Hello');
  syncControls();
  renderPanel();
  render();

  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  }
}

if (document.readyState !== 'loading') boot();
else document.addEventListener('DOMContentLoaded', boot);

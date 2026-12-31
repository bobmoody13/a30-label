/* A30 Label - free label maker for the Phomemo A30 (P12 protocol family)
   Everything is client side. No accounts, no subscription, no network after load. */

'use strict';

const DOTS_PER_MM = 8;                    // 203 dpi

/* Fonts vendored in fonts/ (SIL Open Font License), no CDN at runtime. */
const FONTS = [
  { key: 'mono',       label: 'Mono (default)',        css: 'ui-monospace, "Roboto Mono", monospace', plain: true },
  { key: 'sans',       label: 'Sans',                  css: 'system-ui, Roboto, sans-serif', plain: true },
  { key: 'caveat',     label: 'Caveat (handwriting)',  css: '"Caveat"' },
  { key: 'pacifico',   label: 'Pacifico (script)',     css: '"Pacifico"' },
  { key: 'greatvibes', label: 'Great Vibes (fancy)',   css: '"Great Vibes"' },
  { key: 'dancing',    label: 'Dancing Script',        css: '"Dancing Script"' },
  { key: 'satisfy',    label: 'Satisfy',               css: '"Satisfy"' },
  { key: 'pinyon',     label: 'Pinyon Script (ornate)', css: '"Pinyon Script"' },
  { key: 'righteous',  label: 'Righteous',             css: '"Righteous"' },
  { key: 'anton',      label: 'Anton (tall caps)',     css: '"Anton"' },
  { key: 'bebas',      label: 'Bebas Neue (caps)',     css: '"Bebas Neue"' },
  { key: 'playfair',   label: 'Playfair (serif)',      css: '"Playfair Display"' },
  { key: 'oswald', label: 'Oswald (tall sans)', css: '"Oswald"' },
  { key: 'montserrat', label: 'Montserrat (clean sans)', css: '"Montserrat"' },
  { key: 'poppins', label: 'Poppins (round sans)', css: '"Poppins"' },
  { key: 'robotoslab', label: 'Roboto Slab (serif)', css: '"Roboto Slab"' },
  { key: 'lora', label: 'Lora (book serif)', css: '"Lora"' },
  { key: 'quicksand', label: 'Quicksand (soft round)', css: '"Quicksand"' },
  { key: 'fredoka', label: 'Fredoka (chunky round)', css: '"Fredoka"' },
  { key: 'patrickhand', label: 'Patrick Hand (neat hand)', css: '"Patrick Hand"' },
  { key: 'marker', label: 'Permanent Marker (marker)', css: '"Permanent Marker"' },
  { key: 'alfaslab', label: 'Alfa Slab One (heavy slab)', css: '"Alfa Slab One"' },
  { key: 'archivo', label: 'Archivo Black (heavy sans)', css: '"Archivo Black"' },
  { key: 'bungee', label: 'Bungee (signage)', css: '"Bungee"' },
  { key: 'staatliches', label: 'Staatliches (poster caps)', css: '"Staatliches"' },
  { key: 'cinzel', label: 'Cinzel (engraved caps)', css: '"Cinzel"' },
  { key: 'cormorant', label: 'Cormorant (fine serif)', css: '"Cormorant Garamond"' },
  { key: 'spacemono', label: 'Space Mono (techy)', css: '"Space Mono"' },
  { key: 'jetbrains', label: 'JetBrains Mono (code)', css: '"JetBrains Mono"' },
  { key: 'pressstart', label: 'Press Start 2P (arcade)', css: '"Press Start 2P"' },
  { key: 'typewriter', label: 'Special Elite (typewriter)', css: '"Special Elite"' },
  { key: 'amatic', label: 'Amatic SC (thin hand)', css: '"Amatic SC"' },
  { key: 'allura', label: 'Allura (wedding script)', css: '"Allura"' },
  { key: 'italianno', label: 'Italianno (fine script)', css: '"Italianno"' },
  { key: 'berkshire', label: 'Berkshire Swash (label script)', css: '"Berkshire Swash"' },
  { key: 'chewy', label: 'Chewy (playful)', css: '"Chewy"' },
];

function fontCss(key) {
  const f = FONTS.find(x => x.key === key) || FONTS[0];
  return f.css;
}

/* a web font must be loaded before the canvas can measure it */
function ensureFont(key) {
  const f = FONTS.find(x => x.key === key);
  if (!f || f.plain) return;
  if (document.fonts && document.fonts.load) {
    document.fonts.load(`40px ${f.css}`).then(() => render()).catch(() => {});
  }
}

const EMOJI = [
  // party
  '\u{1F942}','\u{1F37E}','\u{1F389}','\u{1F38A}','\u{1F388}','\u{1F382}','\u{1F381}','\u{1F386}','\u{1F387}',
  '\u2728','\u2B50','\u{1F320}','\u{1F308}','\u{1F38E}','\u2764\uFE0F','\u{1F3B5}','\u{1F3B6}','\u{1F3B8}',
  '\u{1F973}','\u{1F929}','\u{1F970}','\u{1F60D}','\u{1F60E}','\u{1F601}','\u{1F602}','\u{1F609}','\u{1F618}',
  '\u{1F60A}','\u{1F600}','\u{1F44D}','\u{1F44F}','\u{1F64C}','\u{1F4AF}','\u2705','\u2764',
  // celebrations and gifts
  '\u{1F56F}\uFE0F','\u{1F9E1}','\u{1F496}','\u{1F49B}','\u{1F49A}','\u{1F499}','\u{1F49C}','\u{1F4A5}','\u{1F4AB}',
  '\u{1F451}','\u{1F478}','\u{1F3C6}','\u{1F947}','\u{1F3AF}','\u{1F3AD}','\u{1F3AA}','\u{1F3A0}','\u{1F3A1}',
  // food and drink
  '\u{1F355}','\u{1F96B}','\u{1F382}','\u{1F9C1}','\u2615','\u{1F375}','\u{1F377}','\u{1F37A}','\u{1F36A}',
  '\u{1F34E}','\u{1F353}','\u{1F9FA}','\u{1F4E6}',
  // home, garden and every day
  '\u{1F3F7}\uFE0F','\u{1F4CC}','\u{1F4E7}','\u{1F4DE}','\u{1F512}','\u26A0\uFE0F','\u{1F6AB}','\u{1F527}',
  '\u{1F33F}','\u{1F338}','\u{1F33B}','\u{1F340}','\u{1F41E}','\u{1F431}','\u{1F436}','\u{1F697}','\u{1F4A7}'
];
const TAPE_BYTES = { 12: 12, 15: 15 };    // print head width in bytes (96 / 120 dots)

/* The printer burns black dots only; the colour comes from the tape roll itself.
   Picking a ribbon here changes what the preview looks like and, on dark tape,
   lifts the ink away so the letters show as the tape colour. */
const RIBBONS = [
  { key: 'white',     name: 'White',            hex: '#ffffff', dark: false },
  { key: 'cream',     name: 'Cream',            hex: '#f4efe3', dark: false },
  { key: 'kraft',     name: 'Kraft brown',      hex: '#d9b98a', dark: false },
  { key: 'gold',      name: 'Gold',             hex: '#c8a231', dark: false },
  { key: 'silver',    name: 'Silver',           hex: '#c2c6c9', dark: false },
  { key: 'yellow',    name: 'Yellow',           hex: '#ffe14d', dark: false },
  { key: 'orange',    name: 'Orange',           hex: '#ff9a3c', dark: false },
  { key: 'pink',      name: 'Pink',             hex: '#ff9ec4', dark: false },
  { key: 'peach',     name: 'Peach',            hex: '#ffc9a3', dark: false },
  { key: 'lblue',     name: 'Light blue',       hex: '#9ed7f2', dark: false },
  { key: 'lgreen',    name: 'Light green',      hex: '#bfe6c4', dark: false },
  { key: 'red',       name: 'Red',              hex: '#e0323c', dark: true },
  { key: 'darkred',   name: 'Dark red',         hex: '#8e1f2a', dark: true },
  { key: 'navy',      name: 'Navy blue',        hex: '#1f3a93', dark: true },
  { key: 'green',     name: 'Green',            hex: '#2f9e57', dark: true },
  { key: 'purple',    name: 'Purple',           hex: '#6b3fa0', dark: true },
  { key: 'black',     name: 'Black',            hex: '#101010', dark: true },
];

/* Cartridges sold for the A30/P12 are a ribbon colour on a tape colour, so the
   roll sets both what prints and what sits behind it. */
const CARTRIDGES = [
  { name: 'Black on white',   print: 'black',  tape: 'white' },
  { name: 'Gold on white',    print: 'gold',   tape: 'white' },
  { name: 'Silver on white',  print: 'silver', tape: 'white' },
  { name: 'Gold on black',    print: 'gold',   tape: 'black' },
  { name: 'Silver on black',  print: 'silver', tape: 'black' },
  { name: 'White on black',   print: 'white',  tape: 'black' },
  { name: 'Black on gold',    print: 'black',  tape: 'gold' },
  { name: 'Black on silver',  print: 'black',  tape: 'silver' },
  { name: 'Black on pink',    print: 'black',  tape: 'pink' },
  { name: 'White on navy',    print: 'white',  tape: 'navy' },
  { name: 'Gold on navy',     print: 'gold',   tape: 'navy' },
  { name: 'Black on kraft',   print: 'black',  tape: 'kraft' },
  { name: 'Black on yellow',  print: 'black',  tape: 'yellow' },
  { name: 'White on purple',  print: 'white',  tape: 'purple' },
  { name: 'Gold on dark red', print: 'gold',   tape: 'darkred' },
  { name: 'Black on light blue', print: 'black', tape: 'lblue' },
];

function applyCartridge(printKey, tapeKey) {
  state.printColour = printKey || 'black';
  state.ribbon = tapeKey || 'white';
  syncControls();
  render();
}

const LEARN_KEY = 'a30.cartridgeMap';

function learnedMap() {
  try { return JSON.parse(localStorage.getItem(LEARN_KEY) || '{}'); } catch (e) { return {}; }
}

function cartridgeCode() {
  const p = printerInfoRaw;
  const parts = [(p.serial || '').trim(), p.chip == null ? '' : p.chip, p.label == null ? '' : p.label];
  return parts.join('/');
}

function ribbon() {
  return RIBBONS.find(r => r.key === state.ribbon) || RIBBONS[0];
}

/* ---------------------------------------------------------------- state */
const state = {
  tapeMm: 12,
  autoLength: true,
  lengthMm: 40,
  density: 3,
  copies: 1,
  flip180: false,
  edge: 5,                   // 1..9 edge weight: 5 is faithful, higher is bolder
  preview: 'smooth',         // 'smooth' looks like the printed label, 'dots' shows the burn pattern
  grid: 0,                   // 0 off, otherwise grid step in mm
  snap: false,               // snap dragging to the grid
  margin: true,              // show where the printer cannot reach
  marginMm: 2,               // unprintable lead and tail, in mm
  ribbon: 'white',           // background: the tape in the cartridge
  printColour: 'black',      // the ribbon in the cartridge: what the head lays down
  bg: 0,                     // 1 = flood the label with ink, letters knocked out
  serialStart: 1,
  serialStep: 1,
  batch: '',                 // one label per line, {item} is replaced by each line
  elements: [],
  selected: null,
  zoom: 4,
  zoomMode: 'fit',           // 'fit' = show the whole label, or a fixed number
};

/* what the current print/render pass is filling in for {n}, {item}, {date}... */
let printCtx = { index: 0, item: '' };

function pad2(n) { return String(n).padStart(2, '0'); }

function dateText(offsetDays) {
  const d = new Date();
  d.setDate(d.getDate() + (offsetDays || 0));
  return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
}

/* Resolve {n} {item} {date} {date+30} {time} inside a text string. */
function resolveTokens(str) {
  const s = String(str == null ? '' : str);
  if (s.indexOf('{') < 0) return s;
  return s
    .replace(/\{n\}/gi, String(state.serialStart + printCtx.index * state.serialStep))
    .replace(/\{item\}/gi, printCtx.item || '')
    .replace(/\{date\s*([+-])\s*(\d+)\}/gi, (m, sign, days) => dateText(sign === '-' ? -(+days) : +days))
    .replace(/\{date\}/gi, dateText(0))
    .replace(/\{time\}/gi, (() => { const d = new Date(); return pad2(d.getHours()) + ':' + pad2(d.getMinutes()); })());
}

function elementText(el) { return resolveTokens(el.text || ''); }

function batchLines() {
  return String(state.batch || '').split('\n').map(s => s.trim()).filter(s => s.length > 0);
}

/* How many labels one Print press makes, and what fills {n} / {item} for each. */
function printJobs() {
  const lines = batchLines();
  const jobs = [];
  const copies = clamp(Math.round(state.copies) || 1, 1, 20);
  if (lines.length) {
    lines.forEach((line, li) => {
      for (let c = 0; c < copies; c++) jobs.push({ index: jobs.length, item: line });
    });
  } else {
    for (let c = 0; c < copies; c++) jobs.push({ index: c, item: '' });
  }
  return jobs;
}

const ZOOM_STEPS = [0.25, 0.33, 0.5, 0.67, 0.75, 1, 1.5, 2, 3, 4, 6, 8];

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

/* ---------------------------------------------------------------- undo */
/* History is unlimited: it keeps going back as far as the session has gone.
   Snapshots hold plain copies of the item settings and share the picture data
   instead of copying it, so a step costs a few hundred bytes, not a few hundred
   kilobytes, and a thousand steps stay cheap. */
let undoStack = [], redoStack = [];

const ELEMENT_RUNTIME = { _img: 1, _bmp: 1, _bmpKey: 1, _imgReady: 1, _sw: 1, _gap: 1, _n: 1 };

function copyElement(e2) {
  const c = {};
  for (const k in e2) {
    if (ELEMENT_RUNTIME[k]) continue;
    const v = e2[k];
    c[k] = (v && typeof v === 'object') ? JSON.parse(JSON.stringify(v)) : v;
  }
  return c;
}

function snapshotState() {
  return {
    elements: state.elements.map(copyElement),
    lengthMm: state.lengthMm, autoLength: state.autoLength,
    ribbon: state.ribbon, printColour: state.printColour, bg: state.bg,
    selected: state.selected,
  };
}

function sameSnapshot(a2, b2) {
  try { return JSON.stringify(a2) === JSON.stringify(b2); } catch (e) { return false; }
}

function applySnapshot(d) {
  if (!d) return;
  state.elements = (d.elements || []).map(copyElement);
  state.lengthMm = d.lengthMm == null ? state.lengthMm : d.lengthMm;
  state.autoLength = !!d.autoLength;
  state.ribbon = d.ribbon || state.ribbon;
  state.printColour = d.printColour || state.printColour;
  state.bg = d.bg ? 1 : 0;
  state.selected = state.elements.some(e2 => e2.id === (d.selected || state.selected))
    ? (d.selected || state.selected) : null;
  syncControls(); renderPanel(); render(); updateHistoryButtons();
}

function pushUndo() {
  undoStack.push(snapshotState());
  redoStack.length = 0;
  updateHistoryButtons();
}

/* record a step that has already happened, skipping no-op clicks */
function recordStep(before) {
  if (!before) return;
  if (sameSnapshot(before, snapshotState())) return;
  undoStack.push(before);
  redoStack.length = 0;
  updateHistoryButtons();
}

function undo() {
  if (!undoStack.length) { log('Nothing left to undo.'); return; }
  redoStack.push(snapshotState());
  applySnapshot(undoStack.pop());
  updateHistoryButtons();
  log('Undo. ' + undoStack.length + ' step' + (undoStack.length === 1 ? '' : 's') + ' still back.');
}

function redo() {
  if (!redoStack.length) { log('Nothing to redo.'); return; }
  undoStack.push(snapshotState());
  applySnapshot(redoStack.pop());
  updateHistoryButtons();
}

/* how far back you can still go, shown on the buttons */
function updateHistoryButtons() {
  const u = $('#btnUndo'), r2 = $('#btnRedo');
  if (u) {
    u.textContent = undoStack.length ? 'Undo (' + undoStack.length + ')' : 'Undo';
    u.title = undoStack.length
      ? 'Step back one change. ' + undoStack.length + ' step' + (undoStack.length === 1 ? '' : 's') + ' in history.'
      : 'Nothing to undo yet.';
  }
  if (r2) {
    r2.textContent = redoStack.length ? 'Redo (' + redoStack.length + ')' : 'Redo';
    r2.title = redoStack.length ? 'Step forward again.' : 'Nothing to redo.';
  }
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
  pushUndo();
  const H = tapeDots();
  const size = Math.round(H * 0.5);
  state.elements.push({
    id: newId(), type: 'text', text: text || 'Label text',
    x: nextX(), y: Math.round((H - size * 1.2) / 2), w: 0, h: 0,
    size, bold: false, italic: false, align: 'left', rot: 0, font: 'mono',
  });
  select(state.elements[state.elements.length - 1].id);
}

function addQR() {
  pushUndo();
  const H = tapeDots();
  const size = Math.round(H - 12);
  state.elements.push({
    id: newId(), type: 'qr', data: 'https://example.com',
    x: nextX(), y: 6, w: size, h: size, size, rot: 0,
  });
  select(state.elements[state.elements.length - 1].id);
}

function addBarcode() {
  pushUndo();
  const H = tapeDots();
  state.elements.push({
    id: newId(), type: 'bar', data: 'A30-0001',
    x: nextX(), y: 10, w: 0, h: Math.round(H * 0.6), mod: 2, rot: 0,
  });
  select(state.elements[state.elements.length - 1].id);
}

/* ---------------------------------------------------------------- icons */
/* Tabler Icons (MIT, see LICENSE-tabler-icons.txt) - the set is a separate file
   so it is only fetched when the icon picker is opened. */
let iconsLoading = null;
function loadIcons() {
  if (window.ICONS) return Promise.resolve(window.ICONS);
  if (iconsLoading) return iconsLoading;
  iconsLoading = new Promise((resolve, reject) => {
    const s2 = document.createElement('script');
    s2.src = 'icons.js';
    s2.onload = () => resolve(window.ICONS || []);
    s2.onerror = () => { iconsLoading = null; reject(new Error('the icon set could not be loaded')); };
    document.head.appendChild(s2);
  });
  return iconsLoading;
}

let ICON_MAP = null;
let ICON_ORDER = [];
function iconIndex() {
  if (ICON_MAP) return ICON_MAP;
  ICON_MAP = {};
  for (const ic of (window.ICONS || [])) ICON_MAP[ic.k] = ic;
  return ICON_MAP;
}

/* draw one icon on a canvas at the size the printer will use */
function iconCanvas(key, px, weight) {
  const ic = iconIndex()[key];
  if (!ic) return null;
  const side = Math.max(8, Math.round(px));
  const c = document.createElement('canvas');
  c.width = side; c.height = side;
  const g = c.getContext('2d');
  g.strokeStyle = '#000'; g.fillStyle = '#000';
  g.lineWidth = weight || 2;
  g.lineCap = 'round'; g.lineJoin = 'round';
  g.scale(side / 24, side / 24);
  g.stroke(new Path2D(ic.p));
  return c;
}

function addIcon(key, displaySize) {
  const ic = iconIndex()[key];
  if (!ic) return;
  pushUndo();
  const H = tapeDots();
  const side = displaySize || Math.round(H * 0.75);
  const c = iconCanvas(key, side * 3, 2);
  const el = {
    id: newId(), type: 'img', src: c.toDataURL('image/png'), icon: key,
    x: nextX(), y: Math.round((H - side) / 2), w: side, h: side,
    mode: 'logo', cutoff: 128, rot: 0,
  };
  state.elements.push(el);
  select(el.id);
}

/* ---------------------------------------------------------------- pictures */
function imgFor(el) {
  if (el._img && el._imgReady) return el._img;
  if (!el._img && el.src) {
    const im = new Image();
    im.onload = () => { el._imgReady = true; el._bmp = null; render(); };
    im.src = el.src;
    el._img = im;
  }
  return null;
}

/* 1-bit the picture at exact dot size. Photo mode dithers, logo mode just cuts. */
function imgBitmap(el, img) {
  const w = Math.max(4, Math.round(el.w)), h = Math.max(4, Math.round(el.h));
  const key = [w, h, el.mode, el.cutoff, el.ink ? 1 : 0].join('|');
  if (el._bmp && el._bmpKey === key) return el._bmp;

  // render the picture at 3x the printer grid, then average each dot's area
  const IS = 3;
  const c = document.createElement('canvas');
  c.width = w * IS; c.height = h * IS;
  const g = c.getContext('2d', { willReadFrequently: true });
  g.imageSmoothingEnabled = true;
  g.imageSmoothingQuality = 'high';
  g.drawImage(img, 0, 0, w * IS, h * IS);
  const d = g.getImageData(0, 0, w * IS, h * IS);
  const fine = new Float32Array(w * IS * h * IS);
  for (let i = 0, p = 0; i < d.data.length; i += 4, p++) {
    const a = d.data[i + 3] / 255;
    const r = d.data[i] * a + 255 * (1 - a);
    const gg = d.data[i + 1] * a + 255 * (1 - a);
    const bb = d.data[i + 2] * a + 255 * (1 - a);
    fine[p] = 0.299 * r + 0.587 * gg + 0.114 * bb;
  }
  const gray = new Float32Array(w * h);
  const area = IS * IS;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      let sum = 0;
      for (let dy = 0; dy < IS; dy++) {
        const row = (y * IS + dy) * w * IS + x * IS;
        for (let dx = 0; dx < IS; dx++) sum += fine[row + dx];
      }
      gray[y * w + x] = sum / area;
    }
  }

  const cutoff = el.cutoff == null ? 128 : el.cutoff;
  const out = g.createImageData(w, h);
  if (el.mode === 'logo') {
    for (let p = 0; p < gray.length; p++) {
      const v = gray[p] < cutoff ? 0 : 255;
      out.data[p * 4] = out.data[p * 4 + 1] = out.data[p * 4 + 2] = v;
      out.data[p * 4 + 3] = 255;
    }
  } else {
    // Floyd-Steinberg
    const buf = Float32Array.from(gray);
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const i = y * w + x;
        const old = buf[i];
        const nw = old < cutoff ? 0 : 255;
        buf[i] = nw;
        const err = old - nw;
        if (x + 1 < w) buf[i + 1] += err * 7 / 16;
        if (y + 1 < h) {
          if (x > 0) buf[i + w - 1] += err * 3 / 16;
          buf[i + w] += err * 5 / 16;
          if (x + 1 < w) buf[i + w + 1] += err * 1 / 16;
        }
      }
    }
    for (let p = 0; p < buf.length; p++) {
      const v = buf[p] < 128 ? 0 : 255;
      out.data[p * 4] = out.data[p * 4 + 1] = out.data[p * 4 + 2] = v;
      out.data[p * 4 + 3] = 255;
    }
  }
  if (el.ink) {                                 // inverted picture (white on black)
    for (let p = 0; p < out.data.length; p += 4) {
      const v = 255 - out.data[p];
      out.data[p] = out.data[p + 1] = out.data[p + 2] = v;
    }
  }
  const shell = document.createElement('canvas');
  shell.width = w; shell.height = h;
  shell.getContext('2d').putImageData(out, 0, 0);
  el._bmp = shell; el._bmpKey = key;
  return shell;
}

function addImageFromFile(file) {
  if (!file) return;
  const fr = new FileReader();
  fr.onload = () => {
    const src = String(fr.result);
    const probe = new Image();
    probe.onload = () => {
      const H = tapeDots();
      const h = Math.min(H - 8, 240);
      const ratio = probe.width / Math.max(1, probe.height);
      state.elements.push({
        id: newId(), type: 'img', src, x: nextX(), y: Math.round((H - h) / 2),
        w: Math.max(8, Math.round(h * ratio)), h, mode: 'photo', cutoff: 128, rot: 0,
      });
      const el = state.elements[state.elements.length - 1];
      el._img = probe; el._imgReady = true;
      select(el.id);
    };
    probe.src = src;
  };
  fr.readAsDataURL(file);
}

/* A frame is a box that hugs the whole label, so the border follows the tape. */
function addFrame() {
  pushUndo();
  const { W, H } = labelDots();
  const m = Math.round((state.marginMm || 0) * DOTS_PER_MM) + 2;
  state.elements.push({
    id: newId(), type: 'box', x: m, y: m, w: Math.max(16, W - 2 * m), h: Math.max(10, H - 2 * m),
    lw: 2, style: 'rounded', radius: 8, rot: 0,
  });
  select(state.elements[state.elements.length - 1].id);
}

function addBox() {
  pushUndo();
  const H = tapeDots();
  state.elements.push({
    id: newId(), type: 'box', x: nextX(), y: 8, w: 160, h: H - 16, lw: 2, rot: 0,
  });
  select(state.elements[state.elements.length - 1].id);
}

function addLine() {
  pushUndo();
  const H = tapeDots();
  state.elements.push({ id: newId(), type: 'line', x: nextX(), y: Math.round(H / 2), w: 120, h: 2, rot: 0 });
  select(state.elements[state.elements.length - 1].id);
}

function select(id) { state.selected = id; renderPanel(); render(); }

function selectedEl() { return state.elements.find(e => e.id === state.selected) || null; }

function deleteSelected() {
  pushUndo();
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
  return `${el.italic ? 'italic ' : ''}${el.bold ? 'bold ' : ''}${el.size}px ${fontCss(el.font)}`;
}

/* letter spacing, when the browser supports it on canvas */
function applySpacing(ctx, el) {
  ctx.letterSpacing = (el.spacing ? el.spacing : 0) + 'px';
}

function platePad(el) { return el.platePad == null ? 5 : el.platePad; }

/* colour of the element's own ink: normal = contrast with the label background */
function inkColor(el) { return (state.bg ^ (el.ink ? 1 : 0)) ? '#fff' : '#000'; }
function paperColor(el) { return (state.bg ^ (el.ink ? 1 : 0)) ? '#000' : '#fff'; }

/* An element can be given a colour from the tape palette. The head still only
   burns black, so a coloured element is drawn as a plate of ink with its own
   marks left bare: the marks then show the tape colour. The preview paints the
   marks in the chosen colour so you can see what it will look like. */
let drawTarget = 'ink';                    // 'ink' = burns, 'tint' = colour layer
function elementColoured(el) { return !!(el.color && el.color !== 'ink'); }
function markColor(el) {
  if (!elementColoured(el)) return inkColor(el);
  return drawTarget === 'ink' ? '#fff' : '#000';
}
function plateColor(el) {
  if (!elementColoured(el)) return paperColor(el);
  return drawTarget === 'ink' ? '#000' : '#fff';
}
function colourLabel(key) {
  const r = RIBBONS.find(x2 => x2.key === key);
  return r ? r.name : String(key);
}
function colourHex(key) {
  const r = RIBBONS.find(x2 => x2.key === key);
  return r ? r.hex : '#000000';
}

/* text along an arc: bend > 0 arches up, bend < 0 dips down */
function drawArcText(ctx, text, el, x0, y0, colour) {
  const chars = Array.from(text);
  const widths = chars.map(c => ctx.measureText(c).width);
  const total = widths.reduce((a2, b2) => a2 + b2, 0) || 1;
  const theta = (Math.abs(el.bend) / 100) * Math.PI;             // 100 -> half circle
  const R = Math.max(14, total / Math.max(0.25, theta));
  const s = el.bend > 0 ? 1 : -1;
  const baseY = y0 + (el.plate ? platePad(el) : 0) + el.size * 0.82;
  const centerX = x0 + (el.plate ? platePad(el) : 0) + total / 2;
  const centerY = baseY + s * R;
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = colour;
  let acc = 0;
  for (let i = 0; i < chars.length; i++) {
    const w = widths[i];
    const ang = (acc + w / 2 - total / 2) / R;
    acc += w;
    const px = centerX + R * Math.sin(ang);
    const py = centerY - s * R * Math.cos(ang);
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(s * ang);
    ctx.fillText(chars[i], 0, 0);
    ctx.restore();
  }
  ctx.restore();
}

/* Measure every element and update its w/h so hit tests and auto length work. */
/* horizontal gap between repeated copies of the same text */
function repeatGap(el) {
  const g = el.gap == null ? Math.round(el.size * 0.35) : el.gap;
  return Math.max(0, Math.round(g));
}

/* Real ink box of one line, relative to the draw point at the baseline.
   Cached by font+text; lets text fill the tape exactly instead of guessing. */
const INK_CACHE = new Map();
function inkBounds(text, fontStr) {
  const key = fontStr + '\u0000' + text;
  if (INK_CACHE.has(key)) return INK_CACHE.get(key);
  const W = 1400, H = 700, BX = 200, BY = 450;
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const g = c.getContext('2d', { willReadFrequently: true });
  g.font = fontStr; g.textBaseline = 'alphabetic'; g.fillStyle = '#000';
  g.fillText(text, BX, BY);
  const d = g.getImageData(0, 0, W, H).data;
  let top = H, bot = -1, left = W, right = -1;
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      if (d[(y * W + x) * 4 + 3] > 128) {
        if (y < top) top = y;
        if (y > bot) bot = y;
        if (x < left) left = x;
        if (x > right) right = x;
      }
    }
  }
  const out = bot < 0 ? null : { top: top - BY, bottom: bot - BY, left: left - BX, right: right - BX };
  if (INK_CACHE.size > 400) INK_CACHE.clear();
  INK_CACHE.set(key, out);
  return out;
}

/* Largest ink height of the lines at the element's current font. */
function inkHeightOf(ctx, el, lines) {
  ctx.font = fontFor(el);
  let h = 0;
  for (const l of lines) {
    const b = inkBounds(l || ' ', ctx.font);
    if (b) h = Math.max(h, b.bottom - b.top);
  }
  return h;
}

/* Font size that makes the tallest line fill targetH dots of tape. */
function fitSizeFor(ctx, el, targetH) {
  const lines = elementText(el).split('\n');
  const per = targetH / Math.max(1, lines.length);
  const saved = el.size;
  el.size = 100;
  const ref = inkHeightOf(ctx, el, lines);
  if (!ref) { el.size = saved; return saved; }
  let size = clamp(Math.round(100 * per / ref), 6, 400);
  el.size = size;
  const got = inkHeightOf(ctx, el, lines);
  if (got > 0 && got !== per) size = clamp(Math.round(size * per / got), 6, 400);
  el.size = saved;
  return size;
}

/* How many copies fit from el.x to `limit`, and the gap that spreads them edge to edge. */
function repeatLayout(el, sw, limit) {
  const g = Math.max(1, repeatGap(el));
  if (el.repeatFill) {
    const avail = Math.max(sw, (limit == null ? el.x + sw : limit) - el.x);
    let n = Math.max(1, Math.floor((avail + g) / (sw + g)));
    let gap = n > 1 ? (avail - n * sw) / (n - 1) : 0;
    while (n > 1 && gap < 0) { n--; gap = (avail - n * sw) / (n - 1); }
    return { n: clamp(n, 1, 200), gap: Math.max(0, gap || 0), avail: avail };
  }
  return { n: clamp(Math.round(el.repeat || 1), 1, 200), gap: repeatGap(el), avail: null };
}

function repeatCount(el, sw, limit) { return repeatLayout(el, sw, limit).n; }

/* Lines of a text item after optional wrapping to a chosen width. */
function textLines(ctx, el) {
  const raw = elementText(el).split('\n');
  if (!el.wrapMm) return raw;
  ctx.font = fontFor(el);
  const maxW = el.wrapMm * DOTS_PER_MM;
  const out = [];
  for (const line of raw) {
    const words = line.split(' ');
    let cur = '';
    for (const w of words) {
      const test = cur ? cur + ' ' + w : w;
      if (cur && ctx.measureText(test).width > maxW) { out.push(cur); cur = w; }
      else cur = test;
    }
    out.push(cur);
  }
  return out;
}

function lineHeightOf(el) { return el.size * (el.lineH || 1.18); }

function measure(ctx, el) {
  if (el.type === 'text') {
    const fitPad = el.pad == null ? 3 : el.pad;
    if (el.boxMode) {                              // the user owns the box: type fills its height
      el.w = Math.max(8, Math.round(el.w || 40));
      el.h = Math.max(6, Math.round(el.h || tapeDots() - 2 * fitPad));
    }
    const boxH = el.boxMode ? Math.max(6, el.h - 2 * fitPad) : Math.max(8, tapeDots() - 2 * fitPad);
    if (el.fitHeight || el.boxMode) {              // auto size so the type fills the height
      el.size = fitSizeFor(ctx, el, boxH);
    }
    ctx.font = fontFor(el);
    applySpacing(ctx, el);
    const lines = textLines(ctx, el);
    let w = 0;
    for (const l of lines) w = Math.max(w, ctx.measureText(l).width);
    const sw = Math.ceil(w);
    el._sw = sw;
    if (el.boxMode) {                              // the box is the user's, so keep it
      el._n = 1; el._gap = 0;
      if (!el.stretch) {                           // shrink the type until it fits the box width
        const availW = Math.max(8, el.w - 2 * fitPad);
        for (let guard = 0; guard < 14 && el._sw > availW && el.size > 6; guard++) {
          el.size = Math.max(6, Math.round(el.size * availW / el._sw * 0.98));
          ctx.font = fontFor(el);
          applySpacing(ctx, el);
          let w2 = 0;
          for (const l of lines) w2 = Math.max(w2, ctx.measureText(l).width);
          el._sw = Math.ceil(w2);
        }
      }
      return;
    }
    if (el.stretch) {                              // stretch to the Length box
      const limit = Math.round(state.lengthMm * DOTS_PER_MM);
      el.w = Math.max(sw, limit - el.x);
      el._n = 1; el._gap = 0;
    } else if (el.repeatFill) {                    // length comes from the Length box
      const limit = Math.round(state.lengthMm * DOTS_PER_MM);
      const lay = repeatLayout(el, sw, limit);
      el.w = lay.avail;
      el._n = lay.n; el._gap = lay.gap;
    } else {
      const lay = repeatLayout(el, sw, null);
      el.w = lay.n > 1 ? lay.n * sw + (lay.n - 1) * lay.gap : sw;
      el._n = lay.n; el._gap = lay.gap;
    }
    if (el.plate || elementColoured(el)) el.w = Math.ceil(el.w + 2 * platePad(el));
    if (el.fitHeight) {
      el.h = Math.ceil(lines.length * (tapeDots() - 2 * fitPad) / Math.max(1, lines.length));
    } else {
      el.h = Math.ceil(lines.length * lineHeightOf(el));
    }
    if (el.plate || elementColoured(el)) el.h = Math.ceil(el.h + 2 * platePad(el));
    if (el.bend && Math.abs(el.bend) > 4) el.h = Math.ceil(el.h * 1.7);
  } else if (el.type === 'qr') {
    el.w = el.size; el.h = el.size;
  } else if (el.type === 'bar') {
    const bits = code128Modules(String(el.data || ''));
    el.w = bits.length * el.mod;
  } else if (el.type === 'img') {
    el.w = Math.max(4, Math.round(el.w));
    el.h = Math.max(4, Math.round(el.h));
  }
}

function drawElement(ctx, el) {
  ctx.save();
  ctx.translate(el.x + el.w / 2, el.y + el.h / 2);
  ctx.rotate((el.rot || 0) * Math.PI / 180);
  const x0 = -el.w / 2, y0 = -el.h / 2;
  ctx.fillStyle = markColor(el);
  ctx.strokeStyle = markColor(el);

  if (el.type === 'text') {
    // plain items: the plate (if any) is ink and the letters are cut out of it.
    // coloured items: the plate is the ink and the letters are the bare tape.
    const coloured = elementColoured(el);
    const colour = coloured ? plateColor(el) : markColor(el);
    const paper = coloured ? markColor(el) : plateColor(el);
    ctx.font = fontFor(el);
    applySpacing(ctx, el);
    ctx.textBaseline = 'top';
    const lines = textLines(ctx, el);
    let lh = lineHeightOf(el);

    const needsPlate = el.plate || elementColoured(el);
    if (needsPlate) {                      // a coloured plate with contrast text
      const pad = platePad(el);
      const rr = Math.min(el.radius || 0, Math.min(el.w, el.h) / 2);
      ctx.fillStyle = colour;
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(x0, y0, el.w, el.h, rr);
      else ctx.rect(x0, y0, el.w, el.h);
      ctx.fill();
      ctx.fillStyle = paper;
      ctx.strokeStyle = paper;
    } else {
      ctx.fillStyle = colour;
      ctx.strokeStyle = colour;
    }

    const ox = needsPlate ? platePad(el) : 0;
    const oy = needsPlate ? platePad(el) : 0;
    const bx = x0 + ox, by = y0 + oy;      // top-left of the text area

    const paint = (line, lx, ly) => {
      if (el.outline) {
        ctx.lineWidth = el.outline;
        ctx.lineJoin = 'round';
        ctx.strokeText(line, lx, ly);
      }
      ctx.fillText(line, lx, ly);
    };

    if (el.bend && Math.abs(el.bend) > 4 && lines.length === 1) {
      drawArcText(ctx, lines[0], el, bx, by, ctx.fillStyle);
      ctx.restore();
      return;
    }

    if (el.fitHeight || el.boxMode) {      // ink fills the ribbon, or the box the user set
      const pad = el.pad == null ? 3 : el.pad;
      const availH = (el.boxMode ? el.h : tapeDots()) - 2 * pad;
      const per = availH / Math.max(1, lines.length);
      lh = per;
      ctx.textBaseline = 'alphabetic';
      const inks = lines.map(l => inkBounds(l || ' ', ctx.font) || { top: 0, left: 0, right: el.size });
      const inkW = Math.max(1, ...inks.map(b2 => b2.right - b2.left));
      for (let i = 0; i < lines.length; i++) {
        const line = lines[i] || ' ';
        const b = inks[i];
        const inkTop = by + pad + i * per;
        if (el.stretch) {
          const sx = (el.w - 2 * ox) / inkW;
          ctx.save();
          ctx.translate(bx - b.left * sx, inkTop - b.top);
          ctx.scale(sx, 1);
          paint(line, 0, 0);
          ctx.restore();
        } else {
          let lx = bx;
          if (el.align === 'center') lx = bx + ((el.w - 2 * ox) - ctx.measureText(line).width) / 2;
          else if (el.align === 'right') lx = bx + ((el.w - 2 * ox) - ctx.measureText(line).width);
          paint(line, Math.round(lx), Math.round(inkTop - b.top));
        }
      }
      ctx.restore();
      return;
    }

    if (el.stretch && (el._sw || 0) > 0) { // stretch sideways to the Length box
      const bounds = lines.map(l => inkBounds(l || ' ', ctx.font) || { top: 0, left: 0, right: el.size });
      const inkW = Math.max(1, ...bounds.map(b => b.right - b.left));
      const sx = (el.w - 2 * ox) / inkW;
      ctx.textBaseline = 'alphabetic';
      for (let i = 0; i < lines.length; i++) {
        const b = bounds[i];
        ctx.save();
        ctx.translate(bx - b.left * sx, by + i * lh - b.top);
        ctx.scale(sx, 1);
        paint(lines[i] || ' ', 0, 0);
        ctx.restore();
      }
      ctx.restore();
      return;
    }

    if (el.repeatFill || (el.repeat || 1) > 1) {
      const sw = el._sw || el.w;
      const g = el._gap == null ? repeatGap(el) : el._gap;
      const n = el._n || repeatCount(el, sw, ctx.canvas ? ctx.canvas.width : el.x + sw);
      for (let k = 0; k < n; k++) {
        for (let i = 0; i < lines.length; i++) {
          paint(lines[i], Math.round(bx + k * (sw + g)), Math.round(by + i * lh));
        }
      }
      ctx.restore();
      return;
    }

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      let lx = bx;
      const areaW = el.w - 2 * ox;
      if (el.align === 'center') lx = bx + (areaW - ctx.measureText(line).width) / 2;
      else if (el.align === 'right') lx = bx + (areaW - ctx.measureText(line).width);
      paint(line, Math.round(lx), Math.round(by + i * lh));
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
  } else if (el.type === 'img') {
    const im = imgFor(el);
    if (im) {
      const bmp = imgBitmap(el, im);
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(bmp, x0, y0, el.w, el.h);
    }
  } else if (el.type === 'box') {
    const lw = el.lw || 2;
    const style = el.style || 'solid';
    const rr = Math.min(el.radius || 0, Math.min(el.w, el.h) / 2);
    ctx.lineWidth = lw;
    if (style === 'dashed') ctx.setLineDash([Math.max(2, lw * 3), Math.max(2, lw * 2)]);
    else if (style === 'dotted') ctx.setLineDash([1, Math.max(2, lw * 2)]);
    const strokeOnce = (inset) => {
      const w2 = el.w - inset, h2 = el.h - inset;
      if (w2 <= 0 || h2 <= 0) return;
      ctx.beginPath();
      if (rr > 0 && ctx.roundRect) ctx.roundRect(x0 + inset / 2, y0 + inset / 2, w2, h2, Math.max(0, rr - inset / 2));
      else ctx.rect(x0 + inset / 2, y0 + inset / 2, w2, h2);
      ctx.stroke();
    };
    if (style === 'double') {
      strokeOnce(lw);
      strokeOnce(Math.max(lw * 3, 6));
    } else {
      strokeOnce(lw);
    }
    ctx.setLineDash([]);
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
  dotCtx.fillStyle = state.bg ? '#000' : '#fff';
  dotCtx.fillRect(0, 0, W, H);
  dotCtx.imageSmoothingEnabled = false;
}

/* returns the packed 1bpp raster of the whole label, head-oriented */
/* The art is drawn at SS times the printer grid and then averaged down, so a
   curve lands on whole dots by how much of each dot it covers. That is what
   makes the letters, emoji and edges smoother than a 1:1 threshold. */
let SUPERSAMPLE = true;
const SS = 4;
let artCanvas = null, artCtx = null;
const tintPool = new Map();          // colour key -> {canvas, ctx}

function tintCtxFor(key, W, H, fresh) {
  let e = tintPool.get(key);
  if (!e) {
    const canvas = document.createElement('canvas');
    e = { canvas: canvas, ctx: canvas.getContext('2d', { willReadFrequently: true }) };
    tintPool.set(key, e);
  }
  if (e.canvas.width !== W * SS || e.canvas.height !== H * SS) {
    e.canvas.width = W * SS; e.canvas.height = H * SS;
    fresh = true;
  }
  if (fresh) {
    e.ctx.setTransform(1, 0, 0, 1, 0, 0);
    e.ctx.fillStyle = '#fff';
    e.ctx.fillRect(0, 0, W * SS, H * SS);
  }
  e.ctx.setTransform(SS, 0, 0, SS, 0, 0);
  e.ctx.imageSmoothingEnabled = false;
  return e.ctx;
}

function ensureArtCanvas(W, H) {
  if (!artCanvas) {
    artCanvas = document.createElement('canvas');
    artCtx = artCanvas.getContext('2d', { willReadFrequently: true });
  }
  artCanvas.width = W * SS; artCanvas.height = H * SS;
  artCtx.setTransform(SS, 0, 0, SS, 0, 0);
  artCtx.imageSmoothingEnabled = false;     // pictures keep their burnt dots
  artCtx.fillStyle = state.bg ? '#000' : '#fff';
  artCtx.fillRect(0, 0, W, H);
}

/* average a supersampled layer down to one bit per printer dot */
function layerMask(canvas, W, H) {
  const src = canvas.getContext('2d').getImageData(0, 0, W * SS, H * SS).data;
  const mask = new Uint8Array(W * H);
  const n = SS * SS;
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      let sum = 0;
      for (let dy = 0; dy < SS; dy++) {
        const row = ((y * SS + dy) * W * SS + x * SS) * 4;
        for (let dx = 0; dx < SS; dx++) {
          const i = row + dx * 4;
          sum += 0.299 * src[i] + 0.587 * src[i + 1] + 0.114 * src[i + 2];
        }
      }
      if (sum / n < 128) mask[y * W + x] = 1;
    }
  }
  return mask;
}

function edgeThreshold() { return 80 + (clamp(Math.round(state.edge || 5), 1, 9) - 1) * 12; }

let lastInk = null;

function buildInk() {
  const { W, H } = labelDots();
  ensureDotCanvas(W, H);
  const th = edgeThreshold();
  const ink = new Uint8Array(W * H);

  if (!SUPERSAMPLE) {                       // straight 1:1 threshold (kept for comparison)
    for (const el of state.elements) { measure(dotCtx, el); drawElement(dotCtx, el); }
    const img = dotCtx.getImageData(0, 0, W, H).data;
    for (let i = 0, p = 0; i < img.length; i += 4, p++) {
      const lum = 0.299 * img[i] + 0.587 * img[i + 1] + 0.114 * img[i + 2];
      if (lum < th) ink[p] = 1;
    }
    lastInk = { ink, W, H, tints: [] };
    return lastInk;
  }

  ensureArtCanvas(W, H);
  const usedTints = [];
  for (const el of state.elements) {
    measure(dotCtx, el);
    drawTarget = 'ink'; drawElement(artCtx, el);
    if (elementColoured(el)) {
      const fresh = !usedTints.includes(el.color);
      const tc = tintCtxFor(el.color, W, H, fresh);
      if (fresh) usedTints.push(el.color);
      drawTarget = 'tint'; drawElement(tc, el);
      drawTarget = 'ink';
    }
  }
  const src = artCtx.getImageData(0, 0, W * SS, H * SS).data;

  // average each dot's area, and note how much colour is in it (emoji are coloured)
  const lum = new Float32Array(W * H);
  const sat = new Float32Array(W * H);
  const n = SS * SS;
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      let r = 0, g = 0, b = 0;
      for (let dy = 0; dy < SS; dy++) {
        const row = ((y * SS + dy) * W * SS + x * SS) * 4;
        for (let dx = 0; dx < SS; dx++) {
          const i = row + dx * 4;
          r += src[i]; g += src[i + 1]; b += src[i + 2];
        }
      }
      r /= n; g /= n; b /= n;
      const p = y * W + x;
      lum[p] = 0.299 * r + 0.587 * g + 0.114 * b;
      sat[p] = Math.max(r, g, b) - Math.min(r, g, b);
    }
  }

  // plain art: a dot is burnt when more than half of it is covered.
  // coloured art (emoji): dithered, so a yellow face still reads as a face.
  const buf = Float32Array.from(lum);
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const p = y * W + x;
      if (sat[p] <= 45) { ink[p] = lum[p] < th ? 1 : 0; continue; }
      const old2 = buf[p];
      const dark = old2 < th ? 1 : 0;
      ink[p] = dark;
      const err = (old2 - (dark ? 0 : 255)) * 0.75;
      if (x + 1 < W) buf[p + 1] += err * 7 / 16;
      if (y + 1 < H) {
        if (x > 0) buf[p + W - 1] += err * 3 / 16;
        buf[p + W] += err * 5 / 16;
        if (x + 1 < W) buf[p + W + 1] += err * 1 / 16;
      }
    }
  }
  const tints = usedTints.map(k => ({ key: k, mask: layerMask(tintPool.get(k).canvas, W, H) }));
  lastInk = { ink, W, H, tints: tints };
  return lastInk;
}

/* Grid, ruler and the printer's dead zone, drawn on top of the label. */
function drawGuides(W, H) {
  const z = state.zoom;
  const cv = viewCanvas, g = viewCtx;
  if (state.margin) {
    const mW = state.marginMm * DOTS_PER_MM * z;
    const edge = 0.5 * DOTS_PER_MM * z;
    g.save();
    g.fillStyle = 'rgba(255, 70, 70, 0.20)';
    g.fillRect(0, 0, mW, cv.height);
    g.fillRect(cv.width - mW, 0, mW, cv.height);
    g.fillRect(0, 0, cv.width, edge);
    g.fillRect(0, cv.height - edge, cv.width, edge);
    g.strokeStyle = 'rgba(255, 60, 60, 0.7)';
    g.lineWidth = 1;
    g.setLineDash([4, 3]);
    g.beginPath();
    g.moveTo(mW, 0); g.lineTo(mW, cv.height);
    g.moveTo(cv.width - mW, 0); g.lineTo(cv.width - mW, cv.height);
    g.stroke();
    g.restore();
  }
  if (state.grid) {
    const step = state.grid * DOTS_PER_MM * z;
    g.save();
    g.strokeStyle = 'rgba(60, 120, 220, 0.45)';
    g.lineWidth = 1;
    g.beginPath();
    for (let x = step; x < cv.width; x += step) {
      g.moveTo(Math.round(x) + 0.5, 0); g.lineTo(Math.round(x) + 0.5, cv.height);
    }
    for (let y = step; y < cv.height; y += step) {
      g.moveTo(0, Math.round(y) + 0.5); g.lineTo(cv.width, Math.round(y) + 0.5);
    }
    g.stroke();
    g.fillStyle = 'rgba(20, 80, 200, 0.95)';
    g.font = '10px system-ui, sans-serif';
    g.textBaseline = 'top';
    for (let mm2 = 10; mm2 * DOTS_PER_MM * z <= cv.width; mm2 += 10) {
      const px = mm2 * DOTS_PER_MM * z;
      g.fillRect(px, 0, 1, 9);
      g.fillText(mm2 + 'mm', px + 2, 1);
    }
    g.restore();
  }
}

function render() {
  const { W, H } = labelDots();
  const { ink } = buildInk();

  const wrap = $('#stage');
  const avail = Math.max(120, wrap.clientWidth - 24);
  const fitZoom = clamp(avail / W, 0.25, 8);
  state.zoom = state.zoomMode === 'fit' ? fitZoom : clamp(state.zoomMode, 0.25, 8);
  const zoomLabel = $('#zoomLabel');
  if (zoomLabel) {
    zoomLabel.textContent = Math.round(state.zoom * 100) + '%' +
      (state.zoomMode === 'fit' ? ' (fit)' : '');
  }

  viewCanvas.width = Math.max(1, Math.round(W * state.zoom));
  viewCanvas.height = Math.max(1, Math.round(H * state.zoom));
  viewCtx.imageSmoothingEnabled = false;
  viewCtx.fillStyle = ribbon().hex;
  viewCtx.fillRect(0, 0, viewCanvas.width, viewCanvas.height);

  // draw the 1bpp result exactly as the printer will burn it
  const rb = ribbon();
  const id = viewCtx.createImageData(W, H);
  const rgb = [parseInt(rb.hex.slice(1, 3), 16), parseInt(rb.hex.slice(3, 5), 16), parseInt(rb.hex.slice(5, 7), 16)];
  // colours chosen for items show here; on paper they are bare tape
  const tints = (lastInk && lastInk.tints) ? lastInk.tints : [];
  const tintRGB = tints.map(t2 => {
    const h = colourHex(t2.key);
    return { mask: t2.mask, r: parseInt(h.slice(1, 3), 16), g: parseInt(h.slice(3, 5), 16), b: parseInt(h.slice(5, 7), 16) };
  });
  const pc = colourHex(state.printColour || 'black');
  const inkRGB = [parseInt(pc.slice(1, 3), 16), parseInt(pc.slice(3, 5), 16), parseInt(pc.slice(5, 7), 16)];
  for (let i = 0; i < W * H; i++) {
    let r = rgb[0], g = rgb[1], b = rgb[2];
    if (ink[i]) { r = inkRGB[0]; g = inkRGB[1]; b = inkRGB[2]; }
    else {
      for (let k2 = 0; k2 < tintRGB.length; k2++) {
        if (tintRGB[k2].mask[i]) { r = tintRGB[k2].r; g = tintRGB[k2].g; b = tintRGB[k2].b; break; }
      }
    }
    id.data[i * 4] = r; id.data[i * 4 + 1] = g; id.data[i * 4 + 2] = b; id.data[i * 4 + 3] = 255;
  }
  const tmp = document.createElement('canvas');
  tmp.width = W; tmp.height = H;
  tmp.getContext('2d').putImageData(id, 0, 0);
  const showDots = state.preview === 'dots';
  viewCanvas.style.imageRendering = showDots ? 'pixelated' : 'auto';
  viewCtx.imageSmoothingEnabled = !showDots;
  viewCtx.imageSmoothingQuality = 'high';
  // a touch of blur that grows with the zoom, so dots read as ink on paper
  if (!showDots && viewCtx.filter !== undefined) {
    viewCtx.filter = 'blur(' + Math.min(1.4, Math.max(0.35, state.zoom * 0.22)).toFixed(2) + 'px)';
  }
  viewCtx.drawImage(tmp, 0, 0, viewCanvas.width, viewCanvas.height);
  viewCtx.filter = 'none';
  viewCtx.imageSmoothingEnabled = false;

  drawGuides(W, H);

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

    // drag handles on the corners
    const pts = handlePoints(sel);
    viewCtx.save();
    viewCtx.fillStyle = '#2b8cff';
    viewCtx.strokeStyle = '#fff';
    viewCtx.lineWidth = 1.5;
    const hs = Math.max(4, 5) ;
    for (const k of ['nw', 'ne', 'sw', 'se']) {
      const px = pts[k].x * state.zoom, py = pts[k].y * state.zoom;
      viewCtx.beginPath();
      viewCtx.rect(px - hs, py - hs, hs * 2, hs * 2);
      viewCtx.fill();
      viewCtx.stroke();
    }
    viewCtx.restore();
  }
  $('#lenRead').textContent = `${(W / DOTS_PER_MM).toFixed(0)} mm long, ${state.tapeMm} mm tape, ${headBytes()} bytes x ${(W / DOTS_PER_MM * DOTS_PER_MM)} rows`
    + (marginHit(sel, W) ? '  -  part of this sits where the printer cannot print' : '');

  // exact position readout, in millimetres
  const read = $('#posRead');
  if (read) {
    if (sel) {
      let out = 'x ' + (sel.x / DOTS_PER_MM).toFixed(1) + ' mm   y ' + (sel.y / DOTS_PER_MM).toFixed(1) + ' mm'
        + '   ' + (sel.w / DOTS_PER_MM).toFixed(1) + ' x ' + (sel.h / DOTS_PER_MM).toFixed(1) + ' mm';
      if (sel.rot) out += '   rotated ' + Math.round(sel.rot) + '\u00b0';
      read.textContent = out;
    } else {
      read.textContent = 'Tap a word or picture to see and set its exact position.';
    }
  }
}

/* true when any part of the element falls in the unprintable band */
function marginHit(el, W) {
  if (!el || !state.margin) return false;
  const m = state.marginMm * DOTS_PER_MM;
  return el.x < m || el.x + el.w > W - m || el.y < 4 || el.y + el.h > tapeDots() - 4;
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
  // keep the page exactly where the user left it; rebuilding the panel must not jump
  const keepY = window.scrollY;
  const keepPanel = p.scrollTop;
  p.innerHTML = '';
  const el = selectedEl();
  if (!el) {
    p.innerHTML = '<p class="hint">Tap something on the label to edit it, or add an element above.</p>';
    window.scrollTo(0, keepY);
    return;
  }
  // a Done button so the panel is closed on purpose, never by accident
  const doneRow = document.createElement('div');
  doneRow.className = 'rowline';
  const doneBtn = document.createElement('button');
  doneBtn.textContent = 'Done editing';
  doneBtn.className = 'tog';
  doneBtn.onclick = () => { state.selected = null; renderPanel(); render(); };
  doneRow.appendChild(doneBtn);
  p.appendChild(doneRow);
  if (el.type === 'text') {
    const ta = document.createElement('textarea');
    ta.value = el.text; ta.rows = 2;
    ta.addEventListener('input', () => { el.text = ta.value; render(); });
    p.appendChild(field('Text', ta));

    const fsel = document.createElement('select');
    for (const f of FONTS) {
      const o = document.createElement('option');
      o.value = f.key; o.textContent = f.label;
      if ((el.font || 'mono') === f.key) o.selected = true;
      fsel.appendChild(o);
    }
    fsel.addEventListener('change', () => {
      el.font = fsel.value;
      el._bmp = null;
      ensureFont(el.font);
      render();
    });
    p.appendChild(field('Font', fsel));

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

    const fitWrap = document.createElement('div');
    fitWrap.className = 'rowline';
    const mkTog = (label, on, title, fn) => {
      const b2 = document.createElement('button');
      b2.type = 'button';
      b2.className = 'tog wide' + (on ? ' on' : '');
      b2.textContent = label;
      b2.title = title;
      b2.onclick = fn;
      return b2;
    };
    fitWrap.appendChild(mkTog('Fill ribbon height', !!el.fitHeight,
      'Grow the letters so they fill the full tape width',
      () => {
        el.fitHeight = !el.fitHeight;
        if (el.fitHeight) { render(); el.y = Math.round((tapeDots() - el.h) / 2); }
        renderPanel(); render();
      }));
    fitWrap.appendChild(mkTog('Stretch to length', !!el.stretch,
      'Stretch the letters sideways to fill the whole Length',
      () => {
        el.stretch = !el.stretch;
        if (el.stretch) {
          el.repeatFill = false; el.repeat = 1;
          state.autoLength = false;
          const need = Math.ceil((el.x + (el._sw || el.w)) / DOTS_PER_MM) + 4;
          if (state.lengthMm < need) state.lengthMm = need;
          syncControls();
        }
        renderPanel(); render();
      }));
    p.appendChild(fitWrap);

    const repWrap = document.createElement('div');
    repWrap.className = 'rowline';
    const repLbl = document.createElement('span');
    repLbl.textContent = 'Repeat';
    repLbl.className = 'lbl';
    const repNum = document.createElement('input');
    repNum.type = 'number'; repNum.min = 1; repNum.max = 50;
    repNum.value = Math.max(1, Math.round(el.repeat || 1));
    repNum.style.width = '64px';
    repNum.disabled = !!el.repeatFill;
    repNum.addEventListener('change', () => {
      el.repeat = clamp(Math.round(+repNum.value || 1), 1, 50);
      el.repeatFill = false;
      if (el.repeat > 1) el.stretch = false;
      render();
    });
    const fillLbl = document.createElement('label');
    fillLbl.className = 'tog wide' + (el.repeatFill ? ' on' : '');
    fillLbl.textContent = 'Fill length';
    fillLbl.title = 'Repeat this text until it fills the whole label length';
    fillLbl.onclick = () => {
      el.repeatFill = !el.repeatFill;
      if (el.repeatFill) {
        el.stretch = false;
        state.autoLength = false;                       // length comes from the box
        const need = Math.ceil((el.x + (el._sw || el.w)) / DOTS_PER_MM) + 4;
        if (state.lengthMm < need) state.lengthMm = need;
        syncControls();
      }
      renderPanel(); render();
    };
    repWrap.appendChild(repLbl); repWrap.appendChild(repNum); repWrap.appendChild(fillLbl);
    p.appendChild(repWrap);

    const styleWrap = document.createElement('div');
    styleWrap.className = 'rowline';
    styleWrap.appendChild(mkTog('Plate behind', !!el.plate,
      'Draw a solid plate behind the words with the opposite colour',
      () => { el.plate = !el.plate; renderPanel(); render(); }));
    styleWrap.appendChild(mkTog('Curve', !!(el.bend && Math.abs(el.bend) > 4),
      'Bend the line of text into an arc',
      () => { el.bend = (el.bend && Math.abs(el.bend) > 4) ? 0 : 45; renderPanel(); render(); }));
    p.appendChild(styleWrap);

    const outR = document.createElement('input');
    outR.type = 'range'; outR.min = 0; outR.max = 4; outR.step = 1; outR.value = el.outline || 0;
    outR.addEventListener('input', () => { el.outline = +outR.value; render(); });
    p.appendChild(field('Thicker strokes (' + (el.outline || 0) + ')', outR));

    const spR = document.createElement('input');
    spR.type = 'range'; spR.min = -2; spR.max = 14; spR.step = 1; spR.value = el.spacing || 0;
    spR.addEventListener('input', () => { el.spacing = +spR.value; render(); });
    p.appendChild(field('Letter spacing (' + (el.spacing || 0) + ')', spR));

    if (el.bend && Math.abs(el.bend) > 4) {
      const bR = document.createElement('input');
      bR.type = 'range'; bR.min = -100; bR.max = 100; bR.step = 5; bR.value = el.bend;
      bR.addEventListener('input', () => { el.bend = +bR.value; render(); });
      p.appendChild(field('Curve amount (' + el.bend + ')', bR));

      const padR = document.createElement('input');
      padR.type = 'range'; padR.min = 0; padR.max = 14; padR.step = 1;
      padR.value = el.pad == null ? 3 : el.pad;
      padR.addEventListener('input', () => { el.pad = +padR.value; render(); });
      p.appendChild(field('Margin from the edge (' + (el.pad == null ? 3 : el.pad) + ')', padR));
    }

    const emoWrap = document.createElement('div');
    emoWrap.className = 'rowline emoji';
    for (const e of EMOJI) {
      const eb = document.createElement('button');
      eb.type = 'button';
      eb.className = 'emo';
      eb.textContent = e;
      eb.onclick = () => {
        el.text = (el.text || '') + e;
        ta.value = el.text;
        render();
      };
      emoWrap.appendChild(eb);
    }
    p.appendChild(emoWrap);
  } else if (el.type === 'img') {
    const hint = document.createElement('p');
    hint.className = 'hint';
    hint.textContent = 'Picture at ' + Math.round(el.w) + ' x ' + Math.round(el.h) + ' dots';
    p.appendChild(hint);

    const wid = document.createElement('input');
    wid.type = 'range'; wid.min = 8; wid.max = 640; wid.value = Math.round(el.w);
    wid.addEventListener('input', () => {
      const ratio = el.h / Math.max(1, el.w);
      el.w = +wid.value;
      el.h = Math.max(4, Math.round(el.w * ratio));
      render();
    });
    p.appendChild(field('Width', wid));

    const mode = document.createElement('select');
    for (const m of [['photo', 'Photo (dithered)'], ['logo', 'Logo / line art (cut clean)']]) {
      const o = document.createElement('option');
      o.value = m[0]; o.textContent = m[1];
      if ((el.mode || 'photo') === m[0]) o.selected = true;
      mode.appendChild(o);
    }
    mode.addEventListener('change', () => { el.mode = mode.value; render(); });
    p.appendChild(field('Style', mode));

    const cut = document.createElement('input');
    cut.type = 'range'; cut.min = 40; cut.max = 220; cut.value = el.cutoff == null ? 128 : el.cutoff;
    cut.addEventListener('input', () => { el.cutoff = +cut.value; render(); });
    p.appendChild(field('Light / dark', cut));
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

    const st = document.createElement('select');
    for (const o of [['solid', 'Solid'], ['dashed', 'Dashed'], ['dotted', 'Dotted'],
                     ['double', 'Double'], ['rounded', 'Rounded corners']]) {
      const op = document.createElement('option');
      op.value = o[0]; op.textContent = o[1];
      if ((el.style || 'solid') === o[0]) op.selected = true;
      st.appendChild(op);
    }
    st.addEventListener('change', () => {
      el.style = st.value;
      if (el.style === 'rounded' && !el.radius) el.radius = 12;
      render();
    });
    p.appendChild(field('Border style', st));

    if (el.style === 'rounded' || el.radius) {
      const rd = document.createElement('input');
      rd.type = 'range'; rd.min = 2; rd.max = 40; rd.value = el.radius || 12;
      rd.addEventListener('input', () => { el.radius = +rd.value; render(); });
      p.appendChild(field('Corner roundness (' + (el.radius || 12) + ')', rd));
    }
  }

  // free placement: exact position sliders
  const posWrap = document.createElement('div');
  posWrap.className = 'rowline';
  const xr = document.createElement('input');
  xr.type = 'range'; xr.min = 0; xr.max = Math.max(300, state.lengthMm * DOTS_PER_MM); xr.step = 1;
  xr.value = el.x;
  xr.addEventListener('input', () => { el.x = Math.round(+xr.value); render(); });
  posWrap.appendChild(field('Across (' + Math.round(el.x) + ')', xr));
  const yr = document.createElement('input');
  yr.type = 'range'; yr.min = -(el.h - 8); yr.max = Math.max(0, tapeDots() - 8); yr.step = 1;
  yr.value = el.y;
  yr.addEventListener('input', () => { el.y = Math.round(+yr.value); render(); });
  posWrap.appendChild(field('Down (' + Math.round(el.y) + ')', yr));
  p.appendChild(posWrap);

  if (el.type === 'text') {
    const boxRow = document.createElement('div');
    boxRow.className = 'rowline';
    const boxBtn = document.createElement('button');
    boxBtn.className = 'tog wide' + (el.boxMode ? ' on' : '');
    boxBtn.textContent = el.boxMode ? 'Own box: drag the corners' : 'Own box: off (type sizes itself)';
    boxBtn.title = 'Turn this on and the box stays where you put it; the type grows or shrinks to fit inside';
    boxBtn.onclick = () => {
      el.boxMode = !el.boxMode;
      if (el.boxMode) {
        el.fitHeight = true;
        el.w = Math.max(8, Math.round(el._sw || el.w || 80));
        el.h = Math.max(6, Math.round(tapeDots() - 2 * (el.pad == null ? 3 : el.pad)));
      }
      renderPanel(); render();
    };
    boxRow.appendChild(boxBtn);
    p.appendChild(boxRow);
  }

  // colour picker: burn black, or leave the marks bare so the tape shows through
  const colRow = document.createElement('div');
  colRow.className = 'rowline';
  const colSel = document.createElement('select');
  const oInk = document.createElement('option');
  oInk.value = 'ink'; oInk.textContent = 'Black ink (prints)';
  colSel.appendChild(oInk);
  for (const rb2 of RIBBONS) {
    const o = document.createElement('option');
    o.value = rb2.key; o.textContent = rb2.name + ' (bare tape)';
    if (el.color === rb2.key) o.selected = true;
    colSel.appendChild(o);
  }
  if (!el.color || el.color === 'ink') colSel.value = 'ink';
  colSel.addEventListener('change', () => {
    el.color = colSel.value === 'ink' ? 'ink' : colSel.value;
    render();
    if (el.color !== 'ink') {
      log('Text colour ' + colourLabel(el.color) + ': the head leaves those dots blank, so '
          + 'the colour you see there is the tape roll. Load a ' + colourLabel(el.color) + ' roll for that look.');
    }
  });
  colRow.appendChild(field('Text colour', colSel));
  p.appendChild(colRow);

  if (el.color && el.color !== 'ink') {
    const note = document.createElement('p');
    note.className = 'hint';
    note.textContent = 'This item is drawn as a block of ink with the ' + colourLabel(el.color)
      + ' left bare. On paper that bare area is the tape, so use a ' + colourLabel(el.color) + ' roll.';
    p.appendChild(note);
  }

  const inkRow = document.createElement('div');
  inkRow.className = 'rowline';
  const inkBtn = document.createElement('button');
  const knockedOut = ((state.bg ^ (el.ink ? 1 : 0)) === 1);
  inkBtn.className = 'tog wide' + (knockedOut ? ' on' : '');
  inkBtn.textContent = knockedOut ? 'Ink: knocked out (shows ribbon)' : 'Ink: black';
  inkBtn.title = 'Black prints black ink. Knocked out prints nothing here, so the ribbon colour shows through.';
  inkBtn.onclick = () => { el.ink = el.ink ? 0 : 1; el._bmp = null; renderPanel(); render(); };
  inkRow.appendChild(inkBtn);
  p.appendChild(inkRow);

  // exact placement helpers
  const alignRow = document.createElement('div');
  alignRow.className = 'rowline';
  const mkAlign = (label, fn, title) => {
    const b2 = document.createElement('button');
    b2.className = 'tog'; b2.textContent = label; b2.title = title || '';
    b2.onclick = () => { pushUndo(); fn(); render(); };
    return b2;
  };
  alignRow.append(
    mkAlign('Centre on tape', () => { el.y = Math.round((tapeDots() - el.h) / 2); }, 'Middle of the tape'),
    mkAlign('Centre along', () => { el.x = Math.round((labelDots().W - el.w) / 2); }, 'Middle of the label'),
    mkAlign('Top', () => { el.y = 0; }),
    mkAlign('Bottom', () => { el.y = Math.round(tapeDots() - el.h); })
  );
  p.appendChild(alignRow);

  // free rotation
  const rotRow = document.createElement('div');
  rotRow.className = 'rowline';
  const rotR = document.createElement('input');
  rotR.type = 'range'; rotR.min = 0; rotR.max = 359; rotR.step = 1; rotR.value = Math.round(el.rot || 0);
  const rotLab = document.createElement('span');
  rotLab.textContent = Math.round(el.rot || 0) + '\u00b0';
  rotR.addEventListener('input', () => { el.rot = +rotR.value; rotLab.textContent = el.rot + '\u00b0'; render(); });
  rotR.addEventListener('change', () => { pushUndo(); renderPanel(); });
  rotRow.append(document.createTextNode('Rotation'), rotR, rotLab);
  p.appendChild(rotRow);

  if (el.type === 'text') {
    const lhRow = document.createElement('div');
    lhRow.className = 'rowline';
    const lhR = document.createElement('input');
    lhR.type = 'range'; lhR.min = 0.8; lhR.max = 2.4; lhR.step = 0.05;
    lhR.value = el.lineH || 1.18;
    const lhLab = document.createElement('span');
    lhLab.textContent = (el.lineH || 1.18).toFixed(2);
    lhR.addEventListener('input', () => {
      el.lineH = +lhR.value; lhLab.textContent = el.lineH.toFixed(2); render();
    });
    lhR.addEventListener('change', () => { pushUndo(); renderPanel(); });
    lhRow.append(document.createTextNode('Line spacing'), lhR, lhLab);
    p.appendChild(lhRow);

    const wrRow = document.createElement('div');
    wrRow.className = 'rowline';
    const wrR = document.createElement('input');
    wrR.type = 'range'; wrR.min = 0; wrR.max = 80; wrR.step = 1; wrR.value = el.wrapMm || 0;
    const wrLab = document.createElement('span');
    wrLab.textContent = el.wrapMm ? el.wrapMm + ' mm' : 'off';
    wrR.addEventListener('input', () => {
      el.wrapMm = +wrR.value; wrLab.textContent = el.wrapMm ? el.wrapMm + ' mm' : 'off'; render();
    });
    wrR.addEventListener('change', () => { pushUndo(); renderPanel(); });
    wrRow.append(document.createTextNode('Wrap lines at'), wrR, wrLab);
    p.appendChild(wrRow);

    const caseRow = document.createElement('div');
    caseRow.className = 'rowline';
    const mkCase = (label, fn) => {
      const b2 = document.createElement('button');
      b2.className = 'tog'; b2.textContent = label;
      b2.onclick = () => { pushUndo(); el.text = fn(el.text || ''); renderPanel(); render(); };
      return b2;
    };
    caseRow.append(
      mkCase('UPPER', s2 => s2.toUpperCase()),
      mkCase('lower', s2 => s2.toLowerCase()),
      mkCase('Title', s2 => s2.replace(/\b([a-z])(\w*)/g, (m, p1, p2) => p1.toUpperCase() + p2))
    );
    p.appendChild(caseRow);
  }

  const row = document.createElement('div');
  row.className = 'rowline';
  const rot = document.createElement('button');
  rot.textContent = 'Rotate 90\u00b0';
  rot.onclick = () => { pushUndo(); el.rot = ((el.rot || 0) + 90) % 360; renderPanel(); render(); };
  const dup = document.createElement('button');
  dup.textContent = 'Duplicate';
  dup.onclick = () => {
    pushUndo();
    const c = JSON.parse(JSON.stringify(el)); c.id = newId();
    c.x = Math.min(c.x + 12, labelDots().W - 12); c.y = Math.min(c.y + 10, tapeDots() - 12);
    state.elements.push(c); select(c.id);
  };
  const del = document.createElement('button');
  del.textContent = 'Delete'; del.className = 'danger';
  del.onclick = deleteSelected;
  row.append(rot, dup, del);
  p.appendChild(row);

  // put the view back exactly where it was, so nothing moves under the user's finger
  p.scrollTop = keepPanel;
  if (Math.abs(window.scrollY - keepY) > 1) window.scrollTo(0, keepY);
}

/* ---------------------------------------------------------------- dragging */
let drag = null;
let dragBefore = null;

function canvasPoint(ev) {
  const r = viewCanvas.getBoundingClientRect();
  const x = (ev.clientX - r.left) / state.zoom;
  const y = (ev.clientY - r.top) / state.zoom;
  return { x, y };
}

/* corners of the selection box, in label dots */
function handlePoints(el) {
  const cx = el.x + el.w / 2, cy = el.y + el.h / 2;
  const a = (el.rot || 0) * Math.PI / 180, ca = Math.cos(a), sa = Math.sin(a);
  const out = {};
  for (const [name, sx, sy] of [['nw', -1, -1], ['ne', 1, -1], ['sw', -1, 1], ['se', 1, 1]]) {
    const ox = sx * el.w / 2, oy = sy * el.h / 2;
    out[name] = { x: cx + ox * ca - oy * sa, y: cy + ox * sa + oy * ca };
  }
  return out;
}

const HANDLE_R = 9;    // how close the finger has to be, in label dots

function capturePointer(ev) {
  try { viewCanvas.setPointerCapture(ev.pointerId); } catch (e) { /* synthetic or stale pointer */ }
}

function onDown(ev) {
  const { x, y } = canvasPoint(ev);
  const sel = selectedEl();
  if (sel) {
    const pts = handlePoints(sel);
    for (const name of ['se', 'sw', 'ne', 'nw']) {
      const p = pts[name];
      if (Math.abs(x - p.x) <= HANDLE_R && Math.abs(y - p.y) <= HANDLE_R) {
        drag = { el: sel, mode: 'resize', corner: name,
                 x0: x, y0: y, w0: sel.w, h0: sel.h, size0: sel.size,
                 boxed: !!sel.boxMode, left0: sel.x, top0: sel.y };
        capturePointer(ev);
        return;
      }
    }
  }
  const list = [...state.elements].reverse();
  const hitEl = list.find(e => hit(e, x, y));
  if (hitEl) {
    select(hitEl.id);
    dragBefore = snapshotState();
    drag = { el: hitEl, mode: 'move', dx: x - hitEl.x, dy: y - hitEl.y };
    capturePointer(ev);
  } else {
    // keep the selection: the panel only closes on Done, so controls never vanish
    render();
  }
}

function onMove(ev) {
  if (!drag) return;
  const { x, y } = canvasPoint(ev);
  const el = drag.el;
  const H = tapeDots();

  if (drag.mode === 'resize') {
    const sx = (drag.corner === 'ne' || drag.corner === 'se') ? 1 : -1;
    const sy = (drag.corner === 'sw' || drag.corner === 'se') ? 1 : -1;
    const newW = Math.max(8, drag.w0 + sx * (x - drag.x0));
    const newH = Math.max(6, drag.h0 + sy * (y - drag.y0));
    if (el.type === 'text' && !drag.boxed && !el.fitHeight && !el.stretch) {
      // plain text scales instead of stretching its box
      const k = Math.min(newW / Math.max(1, drag.w0), newH / Math.max(1, drag.h0));
      el.size = clamp(Math.round(drag.size0 * k), 6, 400);
    } else if (el.type === 'img') {
      const k = Math.min(newW / Math.max(1, drag.w0), newH / Math.max(1, drag.h0));
      el.w = Math.max(4, Math.round(drag.w0 * k));
      el.h = Math.max(4, Math.round(drag.h0 * k));
    } else {
      el.boxMode = true;
      el.w = Math.round(newW);
      el.h = Math.round(newH);
      if (sx < 0) el.x = Math.round(drag.left0 + drag.w0 - el.w);
      if (sy < 0) el.y = Math.round(drag.top0 + drag.h0 - el.h);
    }
    render();
    return;
  }

  // move: the whole tape is free, the label just has to stay reachable
  let nx = Math.max(0, Math.round(x - drag.dx));
  let ny = clamp(Math.round(y - drag.dy), -(el.h - 8), H - 8);
  if (state.snap && state.grid) {
    const step = Math.round(state.grid * DOTS_PER_MM);
    nx = Math.round(nx / step) * step;
    ny = Math.round(ny / step) * step;
  }
  el.x = nx; el.y = ny;
  render();
}

function onUp() {
  if (!drag) return;
  drag = null;
  recordStep(dragBefore);
  dragBefore = null;
  renderPanel();
}

/* ---------------------------------------------------------------- bluetooth */
let ble = null;   // { device, server, writeChar, notifyChar, pending }

/* what the printer says about itself; the cartridge chip shows up here */
let printerInfoRaw = { battery: null, paper: null, cover: null, firmware: null, serial: null,
                       version: null, mac: null, power: null, label: null, chip: null, hot: null };

function hexBytes(arr) {
  return Array.from(arr).map(b => b.toString(16).padStart(2, '0')).join(' ');
}

/* Status replies are 1a <type> <value...> per the P12 family. */
function recordPrinterResponse(arr) {
  if (!arr || arr.length < 2) return;
  if (arr[0] !== 0x1a) {
    log('Printer said: ' + hexBytes(arr));
    return;
  }
  const type = arr[1];
  const v = arr[2];
  if (type === 0x03) printerInfoRaw.hot = v === 0xa9 ? -1 : (v === 0xa8 ? 0 : 1);
  else if (type === 0x04) printerInfoRaw.battery = v;
  else if (type === 0x05) printerInfoRaw.cover = v === 0x98 ? 'open' : 'closed';
  else if (type === 0x06) printerInfoRaw.paper = v === 0x88 ? 'out' : 'ok';
  else if (type === 0x07) printerInfoRaw.firmware = Array.from(arr.slice(2)).join('.');
  else if (type === 0x08) printerInfoRaw.serial = String.fromCharCode.apply(null, arr.slice(2));
  else if (type === 0x09) printerInfoRaw.power = v;
  else if (type === 0x0c) printerInfoRaw.label = v === 0x0b ? 0 : (v === 0x26 ? 3 : 2);
  else if (type === 0x0d) printerInfoRaw.mac = String.fromCharCode.apply(null, arr.slice(2));
  else if (type === 0x11) printerInfoRaw.version = Array.from(arr.slice(2)).join('.');
  else if (type === 0x17) printerInfoRaw.chip = v;
  log('Printer status: ' + hexBytes(arr));
}

const STATUS_QUERIES = {
  label: [0x1f, 0x11, 0x19],
  paper: [0x1f, 0x11, 0x11],
  serial: [0x1f, 0x11, 0x09],
  version: [0x1f, 0x11, 0x33],
  firmware: [0x1f, 0x11, 0x07],
  chip: [0x1f, 0x11, 0x17],
};

/* Ask the printer what is loaded. If that cartridge has been seen before the
   colours are applied automatically. */
async function readCartridge() {
  if (!ble) { alert('Connect to the printer first.'); return; }
  log('Reading the cartridge...');
  for (const k of Object.keys(STATUS_QUERIES)) {
    const wasPending = ble.pending;
    await send(new Uint8Array(STATUS_QUERIES[k]));
    await waitResponse(350);
    if (wasPending) ble.pending = null;
  }
  const code = cartridgeCode();
  const map = learnedMap();
  const known = map[code];
  log('Cartridge codes: serial=' + (printerInfoRaw.serial || '?')
      + ' label=' + printerInfoRaw.label + ' chip=' + printerInfoRaw.chip);
  if (known) {
    applyCartridge(known.print, known.tape);
    log('Cartridge recognised: ' + known.name + '. Colours set.');
  } else {
    log('This cartridge has not been seen before. Set Print colour and Background, then tap "Learn this cartridge".');
  }
  renderPanel();
}

function learnCartridge() {
  const code = cartridgeCode();
  const map = learnedMap();
  const found = CARTRIDGES.find(c => c.print === state.printColour && c.tape === state.ribbon);
  map[code] = {
    print: state.printColour, tape: state.ribbon,
    name: found ? found.name : (colourLabel(state.printColour) + ' on ' + colourLabel(state.ribbon)),
  };
  try { localStorage.setItem(LEARN_KEY, JSON.stringify(map)); } catch (e) { /* private mode */ }
  log('Learned cartridge ' + code + ' = ' + map[code].name);
}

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
      notifyChar.addEventListener('characteristicvaluechanged', (ev) => {
        try {
          const dv = ev.target.value;
          recordPrinterResponse(new Uint8Array(dv.buffer, dv.byteOffset, dv.byteLength));
        } catch (e) { /* ignore malformed notification */ }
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
    const jobs = printJobs();
    for (let i = 0; i < jobs.length; i++) {
      printCtx = jobs[i];
      log(`Printing label ${i + 1} of ${jobs.length}` + (jobs[i].item ? ` (${jobs[i].item})` : '') + '...');
      await printOnce();
      if (i < jobs.length - 1) await sleep(600);
    }
    printCtx = { index: 0, item: '' };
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
    density: state.density, flip180: state.flip180, bg: state.bg, ribbon: state.ribbon,
    edge: state.edge, preview: state.preview, printColour: state.printColour,
    serialStart: state.serialStart, serialStep: state.serialStep, batch: state.batch,
    elements: state.elements,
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
  state.density = l.density; state.flip180 = !!l.flip180; state.bg = l.bg ? 1 : 0;
  state.ribbon = l.ribbon || 'white';
  state.edge = l.edge == null ? 5 : clamp(l.edge, 1, 9);
  state.preview = l.preview === 'dots' ? 'dots' : 'smooth';
  state.printColour = l.printColour || 'black';
  state.serialStart = l.serialStart == null ? 1 : l.serialStart;
  state.serialStep = l.serialStep == null ? 1 : l.serialStep;
  state.batch = l.batch || '';
  state.elements = l.elements; state.selected = null;
  syncControls(); renderPanel(); render();
  log('Loaded "' + pick + '".');
}

/* ---------------------------------------------------------------- templates */
function tplBase() {
  state.elements = [];
  state.selected = null;
  state.autoLength = true;
  state.batch = '';
  state.bg = 0;
  state.ribbon = 'white';
  state.serialStart = 1; state.serialStep = 1;
}

const TEMPLATES = [
  { name: 'Party ribbon - fill the length', apply() {
    tplBase();
    state.autoLength = false; state.lengthMm = 60;
    state.elements.push({ id: newId(), type: 'text', text: '\u{1F942} CHEERS \u{1F37E} ', x: 0, y: 0,
      w: 0, h: 0, size: 20, bold: false, italic: false, align: 'left', rot: 0,
      font: 'greatvibes', fitHeight: true, repeat: 1, repeatFill: true });
  } },
  { name: 'Gift tag - name and date', apply() {
    tplBase();
    state.elements.push({ id: newId(), type: 'text', text: 'To: {item}', x: 12, y: 8, w: 0, h: 0,
      size: 40, bold: false, italic: false, align: 'left', rot: 0, font: 'caveat' });
    state.elements.push({ id: newId(), type: 'text', text: '{date}', x: 12, y: 56, w: 0, h: 0,
      size: 22, bold: false, italic: false, align: 'left', rot: 0, font: 'mono' });
  } },
  { name: 'Spice jar - rounded frame', apply() {
    tplBase();
    state.autoLength = false; state.lengthMm = 40;
    state.elements.push({ id: newId(), type: 'box', x: 4, y: 4, w: 312, h: 88, lw: 2,
      style: 'rounded', radius: 14, rot: 0 });
    state.elements.push({ id: newId(), type: 'text', text: 'PAPRIKA\n{date+180}', x: 0, y: 0, w: 0, h: 0,
      size: 20, bold: true, italic: false, align: 'center', rot: 0, font: 'bebas',
      fitHeight: true, pad: 12 });
  } },
  { name: 'Cable tag - reversed text', apply() {
    tplBase();
    state.elements.push({ id: newId(), type: 'text', text: ' LAN 4 ', x: 10, y: 18, w: 0, h: 0,
      size: 46, bold: true, italic: false, align: 'left', rot: 0, font: 'mono', plate: true });
  } },
  { name: 'Price tag - barcode', apply() {
    tplBase();
    state.elements.push({ id: newId(), type: 'text', text: '$4.99', x: 12, y: 8, w: 0, h: 0,
      size: 48, bold: true, italic: false, align: 'left', rot: 0, font: 'anton' });
    state.elements.push({ id: newId(), type: 'bar', data: '012345678905', x: 190, y: 12,
      w: 0, h: 72, mod: 2, rot: 0 });
  } },
  { name: 'Best before label', apply() {
    tplBase();
    state.elements.push({ id: newId(), type: 'text', text: '{item}', x: 12, y: 6, w: 0, h: 0,
      size: 34, bold: false, italic: false, align: 'left', rot: 0, font: 'sans' });
    state.elements.push({ id: newId(), type: 'text', text: 'Best before {date+60}', x: 12, y: 52,
      w: 0, h: 0, size: 24, bold: false, italic: false, align: 'left', rot: 0, font: 'mono' });
  } },
  { name: 'Address label', apply() {
    tplBase();
    state.autoLength = false; state.lengthMm = 70;
    state.elements.push({ id: newId(), type: 'text',
      text: 'JON SHAFT\n39A Lippincott St E\nToronto ON', x: 6, y: 0, w: 0, h: 0, size: 20,
      bold: false, italic: false, align: 'left', rot: 0, font: 'sans', fitHeight: true, pad: 6 });
  } },
  { name: 'Folder spine - sideways', apply() {
    tplBase();
    state.elements.push({ id: newId(), type: 'text', text: 'TAXES 2026', x: 20, y: 12, w: 0, h: 0,
      size: 44, bold: true, italic: false, align: 'left', rot: 90, font: 'bebas' });
  } },
];

function applyTemplate(i) {
  const tpl = TEMPLATES[i];
  if (!tpl) return;
  tpl.apply();
  syncControls();
  renderPanel();
  setZoom('fit');
  log('Template: ' + tpl.name);
}

/* ---------------------------------------------------------------- zoom */
function setZoom(mode) {
  state.zoomMode = mode === 'fit' ? 'fit' : clamp(mode, 0.25, 8);
  render();
}

function zoomStep(dir) {
  const cur = state.zoom;
  let idx = 0;
  if (dir > 0) { idx = ZOOM_STEPS.findIndex(z => z > cur + 0.001); if (idx < 0) idx = ZOOM_STEPS.length - 1; }
  else {
    for (let i = ZOOM_STEPS.length - 1; i >= 0; i--) { if (ZOOM_STEPS[i] < cur - 0.001) { idx = i; break; } }
  }
  setZoom(ZOOM_STEPS[idx]);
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
  if ($('#ribbonSel')) $('#ribbonSel').value = state.ribbon;
  if ($('#printCol')) $('#printCol').value = state.printColour || 'black';
  if ($('#cartSel')) {
    const hit = CARTRIDGES.find(c => c.print === (state.printColour || 'black') && c.tape === state.ribbon);
    $('#cartSel').value = hit ? hit.name : '';
  }
  if ($('#edge')) $('#edge').value = String(state.edge);
  if ($('#prevMode')) {
    $('#prevMode').textContent = state.preview === 'dots' ? 'Dots view' : 'Smooth view';
    $('#prevMode').classList.toggle('on', state.preview !== 'dots');
  }
  if ($('#bgSel')) $('#bgSel').checked = !!state.bg;
  if ($('#serStart')) $('#serStart').value = String(state.serialStart);
  if ($('#serStep')) $('#serStep').value = String(state.serialStep);
  if ($('#batch') && document.activeElement !== $('#batch')) $('#batch').value = state.batch;
  const tsel = $('#templSel');
  if (tsel) {
    TEMPLATES.forEach((tpl, i) => {
      const o = document.createElement('option');
      o.value = String(i); o.textContent = tpl.name;
      tsel.appendChild(o);
    });
    tsel.onchange = () => { applyTemplate(+tsel.value); };
  }

  const fontAll = $('#fontAll');
  if (fontAll) {
    const sel = state.elements.find(e => e.id === state.selected && e.type === 'text');
    fontAll.value = sel ? (sel.font || 'mono') : (fontAll.value || 'mono');
  }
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
    btn.onclick = () => ({ text: addText, qr: addQR, bar: addBarcode, box: addBox,
                           line: addLine, frame: addFrame,
                           img: () => $('#imgFile').click() })[btn.dataset.add]();
  }
  // icon picker: search the free Tabler set
  const iconBox = $('#iconBox');
  if (iconBox) {
    let shown = 0;
    const grid = $('#iconGrid'), search = $('#iconSearch'), catSel = $('#iconCat');
    const more = $('#iconMore'), count = $('#iconCount');
    const POPULAR = ['home', 'phone', 'star', 'heart', 'coffee', 'check', 'x', 'arrow-right',
      'mail', 'user', 'settings', 'trash', 'calendar', 'clock', 'camera', 'shopping-cart',
      'gift', 'tag', 'scissors', 'truck', 'wifi', 'printer', 'barcode', 'qrcode', 'bell',
      'bookmark', 'map-pin', 'search', 'pencil', 'note', 'box', 'package', 'tools', 'cup',
      'music', 'sun', 'cloud', 'tree', 'dog', 'cat', 'car', 'bike', 'plane', 'key',
      'lock', 'bulb', 'battery-full', 'plug', 'wash', 'temperature', 'snowflake', 'fire'];
    const rank = (ic) => {
      const i = POPULAR.indexOf(ic.k);
      if (i >= 0) return i;
      if (ic.c === 'System') return 900;
      if (ic.c === 'Development' || ic.c === 'Database') return 800;
      return 100;
    };
    ICON_ORDER = (window.ICONS || []).slice().sort((x2, y2) => rank(x2) - rank(y2) || x2.k.localeCompare(y2.k));
    const match = () => {
      if (!ICON_ORDER.length && (window.ICONS || []).length) {
        ICON_ORDER = (window.ICONS || []).slice().sort((x2, y2) => rank(x2) - rank(y2) || x2.k.localeCompare(y2.k));
      }
      const q = (search && search.value ? search.value : '').trim().toLowerCase();
      const cat = catSel ? catSel.value : '';
      const src = ICON_ORDER.length ? ICON_ORDER : (window.ICONS || []);
      if (cat === '__popular') return POPULAR.filter(k2 => src.some(ic => ic.k === k2)).map(k2 => src.find(ic => ic.k === k2));
      return src.filter(ic =>
        (!cat || ic.c === cat) && (!q || ic.k.indexOf(q) >= 0 || ic.c.toLowerCase().indexOf(q) >= 0));
    };
    const drawPage = (reset) => {
      if (!grid) return;
      if (reset) { grid.innerHTML = ''; shown = 0; }
      const list = match();
      const page = list.slice(shown, shown + 60);
      for (const ic of page) {
        const b2 = document.createElement('button');
        b2.className = 'icBtn';
        b2.title = ic.k;
        b2.innerHTML = '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" '
          + 'stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="' + ic.p + '"></path></svg>';
        b2.onclick = () => { addIcon(ic.k); log('Icon added: ' + ic.k); };
        grid.appendChild(b2);
      }
      shown += page.length;
      if (count) count.textContent = list.length
        ? ('showing ' + Math.min(shown, list.length) + ' of ' + list.length + ' icons')
        : 'no icons match that search';
      if (more) more.hidden = shown >= list.length;
    };
    const start = () => {
      loadIcons().then((list) => {
        if (catSel && !catSel.options.length) {
          const cats = Array.from(new Set(list.map(ic => ic.c).filter(Boolean))).sort();
          const all = document.createElement('option');
          all.value = ''; all.textContent = 'all categories';
          catSel.appendChild(all);
          const pop = document.createElement('option');
          pop.value = '__popular'; pop.textContent = 'most useful';
          catSel.appendChild(pop);
          for (const c of cats) {
            const o = document.createElement('option');
            o.value = c; o.textContent = c;
            catSel.appendChild(o);
          }
        }
        drawPage(true);
      }).catch((err) => { log('Icons: ' + err.message); });
    };
    iconBox.addEventListener('toggle', () => { if (iconBox.open) start(); });
    if (search) search.oninput = () => { if (window.ICONS) drawPage(true); };
    if (catSel) catSel.onchange = () => { if (window.ICONS) drawPage(true); };
    if (more) more.onclick = () => drawPage(false);
  }

  $('#batchFile').onchange = (e) => {
    const f = e.target.files && e.target.files[0];
    if (!f) return;
    const rd = new FileReader();
    rd.onload = () => {
      const rows = String(rd.result).split(/\r?\n/).filter(x2 => x2.trim());
      const items = rows.map(line => {
        // first column, quotes stripped: works for CSV straight out of Excel
        const m = line.match(/^\s*("([^"]*)"|[^,;\t]*)/);
        return (m ? (m[2] != null ? m[2] : m[1]) : line).trim();
      }).filter(Boolean);
      state.batch = items.join('\n');
      if ($('#batch')) $('#batch').value = state.batch;
      log('Imported ' + items.length + ' lines for batch printing.');
      render();
    };
    rd.readAsText(f);
    e.target.value = '';
  };
  $('#imgFile').onchange = (e) => {
    addImageFromFile(e.target.files && e.target.files[0]);
    e.target.value = '';
  };
  $('#zoomOut').onclick = () => zoomStep(-1);
  $('#zoomIn').onclick = () => zoomStep(1);
  $('#zoomFit').onclick = () => setZoom('fit');
  $('#zoomLabel').onclick = () => setZoom('fit');
  const tsel = $('#templSel');
  if (tsel) {
    TEMPLATES.forEach((tpl, i) => {
      const o = document.createElement('option');
      o.value = String(i); o.textContent = tpl.name;
      tsel.appendChild(o);
    });
    tsel.onchange = () => { applyTemplate(+tsel.value); };
  }

  const fontAll = $('#fontAll');
  if (fontAll) {
    for (const f of FONTS) {
      const o = document.createElement('option');
      o.value = f.key; o.textContent = f.label;
      fontAll.appendChild(o);
    }
    fontAll.onchange = () => {
      const sel = state.elements.find(e => e.id === state.selected && e.type === 'text');
      const targets = sel ? [sel] : state.elements.filter(e => e.type === 'text');
      for (const el of targets) { el.font = fontAll.value; el._bmp = null; }
      ensureFont(fontAll.value);
      renderPanel(); render();
      log('Font set to ' + fontAll.value + ' on ' + targets.length + ' text block(s)');
    };
  }

  $('#tape').onchange = (e) => { state.tapeMm = +e.target.value; renderPanel(); render(); };

  const rsel = $('#ribbonSel');
  if (rsel) {
    for (const r of RIBBONS) {
      const o = document.createElement('option');
      o.value = r.key; o.textContent = r.name;
      rsel.appendChild(o);
    }
    rsel.onchange = () => { state.ribbon = rsel.value; render(); };
  }
  const psel = $('#printCol');
  if (psel) {
    for (const r of RIBBONS) {
      const o = document.createElement('option');
      o.value = r.key; o.textContent = r.name;
      psel.appendChild(o);
    }
    psel.onchange = () => { state.printColour = psel.value; render(); };
  }
  const csel = $('#cartSel');
  if (csel) {
    for (const c of CARTRIDGES) {
      const o = document.createElement('option');
      o.value = c.name; o.textContent = c.name;
      csel.appendChild(o);
    }
    csel.onchange = () => {
      const c = CARTRIDGES.find(x2 => x2.name === csel.value);
      if (c) { applyCartridge(c.print, c.tape); log('Cartridge set: ' + c.name); }
    };
  }
  if ($('#gridSel')) {
    $('#gridSel').value = String(state.grid);
    $('#gridSel').onchange = () => { state.grid = +$('#gridSel').value; if (state.grid && !state.snap) { state.snap = true; $('#snapChk').checked = true; } render(); };
  }
  if ($('#snapChk')) {
    $('#snapChk').checked = !!state.snap;
    $('#snapChk').onchange = () => { state.snap = $('#snapChk').checked; };
  }
  if ($('#marginChk')) {
    $('#marginChk').checked = !!state.margin;
    $('#marginChk').onchange = () => { state.margin = $('#marginChk').checked; render(); };
  }
  if ($('#marginMm')) {
    $('#marginMm').value = String(state.marginMm);
    $('#marginMm').oninput = () => {
      state.marginMm = +$('#marginMm').value;
      if ($('#marginVal')) $('#marginVal').textContent = state.marginMm + ' mm';
      render();
    };
  }
  if ($('#btnUndo')) $('#btnUndo').onclick = () => undo();
  if ($('#btnRedo')) $('#btnRedo').onclick = () => redo();
  updateHistoryButtons();
  document.addEventListener('keydown', (ev) => {
    if (!(ev.ctrlKey || ev.metaKey)) return;
    const k = ev.key.toLowerCase();
    if (k === 'z' && !ev.shiftKey) { ev.preventDefault(); undo(); }
    else if ((k === 'z' && ev.shiftKey) || k === 'y') { ev.preventDefault(); redo(); }
  });
  if ($('#btnReadCart')) $('#btnReadCart').onclick = () => { readCartridge(); };
  if ($('#btnLearnCart')) $('#btnLearnCart').onclick = () => { learnCartridge(); };
  $('#bgSel').onchange = (e) => { state.bg = e.target.checked ? 1 : 0; render(); };
  if ($('#prevMode')) {
    $('#prevMode').onclick = () => {
      state.preview = state.preview === 'dots' ? 'smooth' : 'dots';
      syncControls();
      render();
    };
  }
  if ($('#edge')) {
    const syncEdge = () => { if ($('#edgeVal')) $('#edgeVal').textContent = String(state.edge); };
    $('#edge').oninput = (e) => { state.edge = clamp(Math.round(+e.target.value), 1, 9); syncEdge(); render(); };
    syncEdge();
  }
  $('#serStart').onchange = (e) => { state.serialStart = Math.round(+e.target.value || 0); render(); };
  $('#serStep').onchange = (e) => { state.serialStep = Math.round(+e.target.value || 1); render(); };
  $('#batch').oninput = (e) => { state.batch = e.target.value; render(); };
  $('#len').oninput = (e) => { state.lengthMm = clamp(+e.target.value || 10, 10, 300); render(); };
  $('#autolen').onchange = (e) => { state.autoLength = e.target.checked; $('#len').disabled = state.autoLength; render(); };
  $('#density').onchange = (e) => { state.density = +e.target.value; };
  $('#copies').onchange = (e) => { state.copies = clamp(+e.target.value || 1, 1, 20); };
  $('#flip').onchange = (e) => { state.flip180 = e.target.checked; };

  window.addEventListener('resize', () => render());

  wireInstall();

  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => render());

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

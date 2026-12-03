import { createStore } from './store.js';
import { extraerRecibo, extraerItems } from './recibo.js';

/* ================= Valores iniciales ================= */
const DEFAULT_SETTINGS = {
  base: 'USD',
  accounts: [
    { id: 'bs', n: 'Cuenta en Bs', cur: 'Bs', ini: 0, k: [] },
    { id: 'efbs', n: 'Efectivo Bs', cur: 'Bs', ini: 0, k: ['efectivo'] },
    { id: 'usd', n: 'Efectivo $', cur: 'USD', ini: 0, k: ['efectivo', 'cash'] },
    { id: 'us', n: 'Banco EE. UU.', cur: 'USD', ini: 0, k: ['zelle', 'banco', 'eeuu', 'usa', 'tarjeta', 'amazon', 'online', 'en linea'] },
    { id: 'ca', n: 'Banco Canadá', cur: 'CAD', ini: 0, k: ['canada'] },
    { id: 'usdt', n: 'Binance', cur: 'USDT', ini: 0, k: ['binance'] },
  ],
  cats: {
    mercado: { n: 'Mercado', c: '#2F8F5B', k: ['mercado', 'super', 'supermercado', 'carne', 'verdura', 'charcuteria', 'pollo', 'abasto', 'bodega', 'huevos', 'frutas'] },
    comida: { n: 'Comida fuera', c: '#D9822B', k: ['almuerzo', 'cena', 'pizza', 'panaderia', 'pan', 'cafe', 'helado', 'comida', 'delivery', 'hamburguesa', 'empanada'] },
    salud: { n: 'Salud', c: '#C2412D', k: ['farmacia', 'medicina', 'medico', 'doctor', 'consulta', 'examen', 'laboratorio', 'pastillas', 'odontologo'] },
    transporte: { n: 'Transporte', c: '#3D6FB6', k: ['gasolina', 'taxi', 'yummy', 'ridery', 'pasaje', 'carro', 'estacionamiento', 'mecanico', 'cauchos', 'aceite'] },
    servicios: { n: 'Servicios', c: '#7A5BB5', k: ['luz', 'agua', 'internet', 'cantv', 'telefono', 'gas', 'condominio', 'netflix', 'recarga', 'aseo'] },
    hogar: { n: 'Hogar', c: '#8C6D3F', k: ['ferreteria', 'limpieza', 'casa', 'hogar', 'detergente', 'plomero', 'electricista'] },
    educacion: { n: 'Educación', c: '#1E8A9A', k: ['colegio', 'escuela', 'utiles', 'curso', 'libros', 'mensualidad', 'inscripcion'] },
    personal: { n: 'Cuidado personal', c: '#C25B8A', k: ['peluqueria', 'unas', 'ropa', 'zapatos', 'maquillaje', 'perfume', 'barberia'] },
    otros: { n: 'Otros', c: '#7B847F', k: [] },
  },
  srcs: {
    esposo: { n: 'Aporte esposo', c: '#17865C', k: ['esposo', 'gordo', 'amor', 'marido'] },
    trabajo: { n: 'Trabajo', c: '#1E9A93', k: ['trabajo', 'sueldo', 'cliente', 'freelance', 'pago'] },
    ventas: { n: 'Ventas', c: '#D9822B', k: ['venta', 'vendi', 'ventas'] },
    otros: { n: 'Otra entrada', c: '#7B847F', k: ['deposito'] },
  },
  learned: {},
};
const DEFAULT_SUBS = {
  mercado: [
    { n: 'Carne', k: ['carne', 'pollo', 'pescado', 'cochino', 'cerdo', 'molida', 'chuleta', 'costilla'] },
    { n: 'Verduras', k: ['verdura', 'tomate', 'cebolla', 'papa', 'zanahoria', 'aji', 'pimenton', 'lechuga', 'cilantro', 'aguacate', 'platano', 'yuca', 'auyama'] },
    { n: 'Frutas', k: ['fruta', 'cambur', 'manzana', 'naranja', 'lechosa', 'patilla', 'melon', 'pina', 'fresa', 'mango', 'limon'] },
    { n: 'Queso y lácteos', k: ['queso', 'leche', 'yogurt', 'mantequilla', 'nata', 'suero'] },
    { n: 'Huevos', k: ['huevo', 'carton'] },
    { n: 'Charcutería', k: ['charcuteria', 'jamon', 'mortadela', 'salchicha', 'tocineta'] },
    { n: 'Víveres', k: ['harina', 'arroz', 'pasta', 'aceite', 'azucar', 'sal', 'granos', 'caraotas', 'lentejas', 'atun', 'sardina', 'salsa', 'mayonesa', 'viveres'] },
  ],
};
// Detalles para la categoría de vehículos (pedido de Yuya, 3 dic 2026).
const VEH_SUBS = [
  { n: 'Gasolina', k: ['gasolina', 'combustible', 'gasoil', 'surtir', 'tanque'] },
  { n: 'Cambio de aceite', k: ['cambio de aceite', 'aceite de motor', 'lubricante', 'filtro'] },
  { n: 'Reparación', k: ['mecanico', 'arreglo', 'reparacion', 'taller', 'latoneria', 'pintura', 'electroauto', 'mano de obra'] },
  { n: 'Repuestos', k: ['repuesto', 'bateria', 'bujia', 'pastillas', 'freno', 'correa', 'amortiguador'] },
  { n: 'Cauchos', k: ['caucho', 'neumatico', 'llanta', 'alineacion', 'balanceo', 'vulcanizadora'] },
  { n: 'Lavado', k: ['lavado', 'autolavado', 'lavar el carro'] },
  { n: 'Estacionamiento y peaje', k: ['estacionamiento', 'peaje', 'parking'] },
  { n: 'Seguro y papeles', k: ['seguro', 'poliza', 'impuesto', 'placa', 'revision', 'trimestre'] },
];
const isVehCat = cat => !!(cat && S.cats[cat] && S.cats[cat].veh);
const vehs = () => S.vehs || [];
const vehName = id => (vehs().find(v => v.id === id) || {}).n || '';
function vehOptions(sel) { return `<option value="">— ¿Qué vehículo? —</option>${vehs().map(v => `<option value="${v.id}" ${v.id === sel ? 'selected' : ''}>${esc(v.n)}</option>`).join('')}<option value="__newveh">+ Nuevo vehículo…</option>`; }
function addVeh() {
  let name = null; try { name = window.prompt('Nombre del vehículo (ej: Corolla gris, Moto)'); } catch (e) {}
  name = (name || '').trim(); if (!name) return null;
  const ex = vehs().find(v => norm(v.n) === norm(name)); if (ex) return ex.id;
  const id = 'v' + Date.now().toString(36);
  S.vehs = [...vehs(), { id, n: name }]; store.saveSettings(S); toast('Vehículo agregado');
  return id;
}
// Vehículo de un gasto: el que se nombra en el texto, o el último usado.
function guessVeh(text) { const t = norm(text || ''); const v = vehs().find(v => norm(v.n).split(/\s+/).some(w => w.length > 2 && t.includes(w))); return v ? v.id : (vehs().some(v => v.id === S.lastVeh) ? S.lastVeh : (vehs().length === 1 ? vehs()[0].id : null)); }
const subId = n => norm(n).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const subsOf = cat => (S.cats[cat] && S.cats[cat].subs) || [];
const subName = (cat, sid) => { const x = subsOf(cat).find(z => subId(z.n) === sid); return x ? x.n : ''; };
const kwHit = (s, w) => { w = norm(w); return w && (s.includes(w) || (w.length > 4 && s.includes(w.replace(/(es|s)$/, '')))); };
// Palabras extra para reconocer productos de una factura (no se guardan en Ajustes).
const ITEM_KW = {
  hogar: ['lavaplatos', 'lava platos', 'lavaloza', 'jabon en polvo', 'jabon liquido', 'cloro', 'desinfectante', 'suavizante', 'papel higienico', 'servilleta', 'esponja', 'bolsa', 'limpiador', 'ambientador', 'insecticida', 'escoba', 'coleto', 'detergente', 'papel aluminio', 'fosforo', 'bombillo', 'pila'],
  personal: ['champu', 'shampoo', 'acondicionador', 'crema dental', 'pasta dental', 'cepillo dental', 'desodorante', 'toalla sanitaria', 'toallas sanitarias', 'afeitar', 'jabon de bano', 'jabon de tocador'],
  salud: ['acetaminofen', 'ibuprofeno', 'vitamina', 'alcohol', 'curita'],
};
// ¿A qué categoría va un producto? Primero por los detalles (Charcutería, Queso…), luego por las palabras de cada categoría.
function itemCat(desc, def) {
  const s = norm(desc);
  if (def && def !== 'otros' && findSub(def, s)) return def;
  for (const k of Object.keys(S.cats)) if (findSub(k, s)) return k;
  for (const [k, c] of Object.entries(S.cats)) if (k !== 'otros' && [...(ITEM_KW[k] || []), c.n, ...(c.k || [])].some(w => w && kwHit(s, w))) return k;
  return def || 'otros';
}
// La categoría donde va la mayor parte de la factura.
// Lo que eliges para un producto se recuerda: la próxima factura con ese producto va directo ahí.
function learnItem(it) {
  const w = norm(it.desc).split(/[^a-zñ]+/).find(x => x.length >= 4); if (!w || !S.cats[it.cat]) return;
  const c = S.cats[it.cat];
  if (it.sub) { const subs = subsOf(it.cat).map(z => subId(z.n) === it.sub && !(z.k || []).includes(w) ? { ...z, k: [...(z.k || []), w] } : z); S.cats = { ...S.cats, [it.cat]: { ...c, subs } }; }
  else if (!(c.k || []).includes(w)) S.cats = { ...S.cats, [it.cat]: { ...c, k: [...(c.k || []), w] } };
  else return;
  store.saveSettings(S);
}
function mainCat(items) { const by = {}; items.forEach(it => by[it.cat] = (by[it.cat] || 0) + it.amt); return Object.entries(by).sort((a, b) => b[1] - a[1])[0][0]; }
// Partes de un gasto [{ cat, sub, f }] (f = fracción del monto). Una factura desglosada puede repartirse en varias categorías.
function partsOf(t) {
  if (t.split && t.split.length && t.amt) return t.split.map(x => ({ cat: x.cat || t.cat, sub: x.sub || null, f: x.amt / t.amt }));
  return [{ cat: t.cat, sub: t.sub || null, f: 1 }];
}
const partName = (cat, sub) => catOf(cat).n + (sub ? ' › ' + (subName(cat, sub) || sub) : '');
function findSub(cat, s) { const x = subsOf(cat).find(z => [z.n, ...(z.k || [])].some(w => kwHit(s, w))); return x ? subId(x.n) : null; }
const METHODS = { pm: 'Pago móvil', transf: 'Transferencia', efectivo: 'Efectivo', punto: 'Tarjeta / punto', zelle: 'Zelle', cripto: 'Cripto' };
const CURS = ['Bs', 'USD', 'USDT', 'CAD'];
const CURNAME = { Bs: 'Bolívares', USD: 'Dólares', USDT: 'USDT', CAD: 'Dólares canadienses' };
const CURCOL = { Bs: 'var(--bs)', USD: 'var(--usd)', USDT: 'var(--usdt)', CAD: 'var(--cad)' };
const PALETTE = ['#2F8F5B', '#D9822B', '#C2412D', '#3D6FB6', '#7A5BB5', '#8C6D3F', '#1E8A9A', '#C25B8A', '#5E7D2F', '#B5473A', '#7B847F'];

/* ================= Estado ================= */
let store, S = null, MOVS = [], RATES = {}, USER = null;
let photoQueue = [], photoTotal = 0, photoBusy = false;
// Páginas anteriores de la misma factura (texto ya leído), para juntar varias fotos en una sola factura.
let pageBase = '';
const PAGE_SEP = '\n----- otra página -----\n';
const hasTotalLine = text => String(text || '').split('\n').some(l => { const n = norm(l); return /\btotal\b/.test(n) && !/sub\s*-?\s*total/.test(n); });
let route = 'inicio', movFilter = 'todos', movAcct = null, period = 'mes', pOffset = 0, rFrom = '', rTo = '', draft = null, sessionLog = [], lastSaved = null;

/* ================= Utilidades ================= */
const $ = s => document.querySelector(s);
const view = $('#view'), slot = $('#composerSlot');
const pad = n => String(n).padStart(2, '0');
const iso = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const today = () => iso(new Date());
const addDays = (s, n) => { const d = new Date(s + 'T12:00:00'); d.setDate(d.getDate() + n); return iso(d); };
const fmt = (v, d = 2) => new Intl.NumberFormat('es-VE', { minimumFractionDigits: d, maximumFractionDigits: d }).format(v || 0);
const money = (v, cur) => cur === 'Bs' ? fmt(v, Math.abs(v) >= 1000 && Number.isInteger(v) ? 0 : 2) + ' Bs' : cur === 'USDT' ? fmt(v) + ' USDT' : cur === 'CAD' ? 'C$' + fmt(v) : '$' + fmt(v);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const norm = s => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
const initials = s => (s || '?').split(/\s+/).filter(Boolean).map(w => w[0]).join('').slice(0, 2).toUpperCase();
const MES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const DOW = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
const dshort = s => (+s.slice(8)) + ' ' + MES[+s.slice(5, 7) - 1].slice(0, 3);
const dlabel = s => { if (s === today()) return 'Hoy'; if (s === addDays(today(), -1)) return 'Ayer'; const d = new Date(s + 'T12:00:00'); return DOW[d.getDay()] + ' ' + dshort(s); };
const toast = msg => { const el = $('#toast'); el.textContent = msg; el.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.remove('on'), 2400); };
const acct = id => S.accounts.find(a => a.id === id) || { id, n: 'Cuenta borrada', cur: 'USD' };
const catOf = id => S.cats[id] || S.cats.otros || { n: 'Otros', c: '#7B847F' };
const srcOf = id => S.srcs[id] || S.srcs.otros || { n: 'Otra entrada', c: '#7B847F' };

/* ---------- Tasas ---------- */
function rateFor(date) {
  const keys = Object.keys(RATES).filter(k => RATES[k] && RATES[k].bs).sort();
  if (!keys.length) return null;
  let best = null;
  for (const k of keys) { if (k <= date) best = k; else break; }
  return RATES[best || keys[0]];
}
const curRate = () => rateFor(today());
const bsRate = m => m.rate || (rateFor(m.date) || {}).bs || 0;
const cadRate = m => m.cad || (rateFor(m.date) || {}).cad || 0.72;
function toUSD(m, cur = m.cur, amt = m.amt) {
  if (cur === 'Bs') { const r = bsRate(m); return r ? amt / r : 0; }
  if (cur === 'CAD') return amt * cadRate(m);
  return amt;
}
function inBase(m, cur = m.cur, amt = m.amt) {
  if (S.base === 'Bs') return cur === 'Bs' ? amt : toUSD(m, cur, amt) * bsRate(m);
  return toUSD(m, cur, amt);
}
const showBase = v => S.base === 'Bs' ? fmt(v, 0) + ' Bs' : '$' + fmt(v);
function nativeToUSDNow(v, cur) {
  const r = curRate() || {};
  if (cur === 'Bs') return r.bs ? v / r.bs : 0;
  if (cur === 'CAD') return v * (r.cad || 0.72);
  return v;
}

async function ensureTodayRate() {
  const t = today();
  if (RATES[t]) return;
  const r = { bs: null, cad: null, src: 'auto' };
  try {
    const j = await (await fetch('https://ve.dolarapi.com/v1/dolares/oficial', { cache: 'no-store' })).json();
    r.bs = +(j.promedio || j.precio || 0) || null;
  } catch (e) {}
  try {
    const j = await (await fetch('https://open.er-api.com/v6/latest/USD', { cache: 'no-store' })).json();
    if (j && j.rates && j.rates.CAD) r.cad = +(1 / j.rates.CAD).toFixed(4);
  } catch (e) {}
  const last = rateFor(t) || {};
  if (!r.bs && !r.cad) return; // sin internet o sin servicio: se usa la última tasa conocida
  await store.setRate(t, { bs: r.bs || last.bs || null, cad: r.cad || last.cad || 0.72, src: 'auto' });
}

/* ================= Intérprete del registro rápido ================= */
function parse(raw) {
  const s0 = norm(raw).trim();
  if (!s0) return null;
  let date = today(), s = s0;
  if (/\bayer\b/.test(s)) { date = addDays(today(), -1); s = s.replace(/\bayer\b/, ''); }
  else if (/\bantier\b|\banteayer\b/.test(s)) { date = addDays(today(), -2); s = s.replace(/\bantier\b|\banteayer\b/, ''); }
  const type = /^\+|\b(entrada|entro|recibi|ingreso|me (paso|mando|pasaron|depositaron|deposito|puso|transfirio)|cobre|deposito)\b/.test(s) ? 'entrada' : 'gasto';
  let km = null;
  const kmm = s.match(/(?:\b(?:km|kilometraje|kilometros)\s*:?\s*(\d[\d.,]*))|(?:(\d[\d.,]*)\s*(?:km|kms|kilometros)\b)/);
  if (kmm) { km = Math.round(+(kmm[1] || kmm[2]).replace(/[.,]/g, '')) || null; s = s.replace(kmm[0], ' '); }
  const m = s.match(/(\d{1,3}(?:\.\d{3})+(?:,\d+)?|\d+(?:[.,]\d+)?)/);
  if (!m) return null;
  const amt = num(m[1]);
  if (!(amt > 0)) return null;
  let cur = null;
  if (/usdt|tether|binance/.test(s)) cur = 'USDT';
  else if (/\bcad\b|c\$|canad/.test(s)) cur = 'CAD';
  else if (/\$|\busd\b|dolar|verdes|zelle/.test(s)) cur = 'USD';
  else if (/\bbs\b|\bbss\b|\bves\b|bolivar/.test(s)) cur = 'Bs';
  // cuenta: palabras clave de la cuenta, luego moneda
  let ac = null;
  const kwMatch = a => (a.k || []).some(w => w && new RegExp('\\b' + norm(w).replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b').test(s));
  if (cur) ac = S.accounts.filter(a => a.cur === cur).find(kwMatch) || null;
  else {
    // sin moneda escrita: sólo una palabra propia de la cuenta (zelle, binance…) cambia la moneda; "tarjeta" o "banco" no
    const GEN = ['efectivo', 'cash', 'tarjeta', 'banco', 'en linea', 'online', 'debito', 'credito', 'punto'];
    const hit = (a, w) => w && new RegExp('\\b' + norm(w).replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b').test(s);
    ac = S.accounts.find(a => (a.k || []).some(w => hit(a, w) && !GEN.includes(norm(w)))) || null; if (ac) cur = ac.cur;
  }
  if (!cur) cur = 'Bs';
  if (!ac) ac = S.accounts.find(a => a.cur === cur) || S.accounts[0];
  if (cur === 'Bs' && /efectivo|billete/.test(s)) ac = S.accounts.find(a => a.cur === 'Bs' && /efectivo/i.test(a.n)) || ac;
  let method = /\bpm\b|pago movil|pagomovil/.test(s) ? 'pm' : /transf/.test(s) ? 'transf' : /efectivo|cash|billete/.test(s) ? 'efectivo' : /punto|tarjeta|debito|credito/.test(s) ? 'punto' : /zelle/.test(s) ? 'zelle' : null;
  if (!method) {
    if (ac.cur === 'USDT') method = 'cripto';
    else if (/efectivo/i.test(ac.n)) method = 'efectivo';
    else if (ac.cur === 'Bs') method = type === 'entrada' ? 'transf' : 'pm';
    else method = type === 'entrada' ? 'transf' : 'punto';
  }
  let cat = null, src = null;
  const words = s.replace(m[1], ' ').split(/[^a-zñ]+/).filter(w => w.length > 2);
  if (type === 'gasto') {
    for (const w of words) if (S.learned[w] && S.cats[S.learned[w]]) { cat = S.learned[w]; break; }
    if (!cat) for (const [k, c] of Object.entries(S.cats)) if ((c.k || []).some(w => s.includes(norm(w)))) { cat = k; break; }
    if (!cat) for (const k of Object.keys(S.cats)) if (findSub(k, s)) { cat = k; break; }
    cat = cat || (S.cats.otros ? 'otros' : Object.keys(S.cats)[0]);
    var sub = findSub(cat, s);
  } else {
    for (const w of words) if (S.learned['+' + w] && S.srcs[S.learned['+' + w]]) { src = S.learned['+' + w]; break; }
    if (!src) for (const [k, c] of Object.entries(S.srcs)) if ((c.k || []).some(w => s.includes(norm(w)))) { src = k; break; }
    src = src || Object.keys(S.srcs)[0];
  }
  let note = raw.replace(new RegExp(m[1].replace(/\./g, '\\.')), ' ')
    .replace(/^\s*\+/, '').replace(/\$|c\$/gi, ' ')
    .replace(/\b(usdt|usd|cad|bs|bss|ves|pm|pago ?m[oó]vil|transf(erencia)?|d[oó]lares?|bol[ií]vares|entrada|ayer|antier|anteayer)\b/gi, ' ')
    .replace(/\s+/g, ' ').trim();
  note = note ? note[0].toUpperCase() + note.slice(1) : (type === 'entrada' ? srcOf(src).n : catOf(cat).n);
  const d = { date, type, amt, cur: ac.cur, acct: ac.id, method, cat, sub: type === 'gasto' ? (sub || null) : null, src, note, raw };
  if (type === 'gasto' && isVehCat(cat)) { d.veh = guessVeh(raw); if (km) d.km = km; }
  if (kmm) d.note = d.note.replace(new RegExp(kmm[0].trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i'), ' ').replace(/\s+/g, ' ').trim() || d.note;
  return d;
}
function learn(note, type, id) {
  const w = norm(note).split(/[^a-zñ]+/).find(x => x.length > 2);
  if (!w) return;
  const key = type === 'entrada' ? '+' + w : w;
  if (S.learned[key] === id) return;
  S.learned = { ...S.learned, [key]: id };
  store.saveSettings(S);
}
// conf: qué tan segura fue la lectura de la foto (0-100; texto pegado = 100).
function fromReceipt(text, conf = 100) {
  const r = extraerRecibo(text);
  const isFac = r.tipo === 'factura' || r.tipo === 'ticket';
  // Sin TOTAL, la suma de productos sólo se usa si la foto se leyó bien (si no, sería un monto inventado).
  if (!r.monto && isFac && !r.entrada && conf >= 70) { const its = extraerItems(text); if (its.length >= 2) r.monto = +its.reduce((a, it) => a + it.amt, 0).toFixed(2); }
  if (!r.monto) return null;
  const name = r.negocio || r.concepto || '';
  const synth = `${r.entrada ? '+' : ''}${name} ${String(r.monto).replace('.', ',')} ${r.moneda === 'USD' ? '$' : r.moneda === 'USDT' ? 'usdt' : 'bs'} ${r.tipo === 'pagomovil' ? 'pm' : r.tipo === 'voucher' ? 'punto' : ''}`;
  const d = parse(synth);
  if (!d) return null;
  if (d.type === 'gasto' && d.cat === 'otros') { const t = norm(text); for (const [k, c] of Object.entries(S.cats)) if ((c.k || []).some(w => w && t.includes(norm(w)))) { d.cat = k; break; } }
  if (r.fecha && r.fecha <= today() && r.fecha >= addDays(today(), -120)) d.date = r.fecha;
  d.note = name ? name[0].toUpperCase() + name.slice(1).toLowerCase() : r.entrada ? 'Pago recibido' : (r.tipo === 'pagomovil' ? 'Pago móvil' : r.tipo === 'factura' ? 'Factura' : 'Ticket');
  if (d.type === 'entrada') { const L = S.learned['+' + norm(d.note).split(/[^a-zñ]+/).find(x => x.length > 2)]; if (L && S.srcs[L]) d.src = L; }
  if (r.referencia) d.ref = r.referencia;
  d.raw = '';
  d.foto = { tipo: r.tipo, rif: r.rif, text, pages: String(text).split(PAGE_SEP).length };
  if (conf < 60) d.foto.dudosa = true;
  if (d.type === 'gasto' && isFac) {
    const items = extraerItems(text).filter(it => it.amt < d.amt * 1.05);
    if (items.length >= 2) {
      // si los productos no dicen la categoría, se mira cuál tiene más detalles reconocidos
      const def = d.cat;
      d.items = items.map(it => { const cat = itemCat(it.desc, def); return { ...it, cat, sub: findSub(cat, norm(it.desc)) }; });
      d.cat = mainCat(d.items);
    }
  }
  d.match = findMatch(d);
  return d;
}
// Factura todavía sin guardar + su pago móvil (pegado después) = un solo gasto.
function attachPago(inv, pm) {
  if (!inv || !pm || !pm.foto || pm.foto.tipo !== 'pagomovil' || pm.type !== 'gasto' || pm.cur !== inv.cur) return null;
  if (Math.abs(pm.amt - inv.amt) > Math.max(1, inv.amt * 0.03)) return null;
  return { ...inv, ref: pm.ref || inv.ref, method: pm.method, acct: pm.acct, amt: pm.amt, date: pm.date, foto: { ...inv.foto, pago: true } };
}
const isInvoiceDraft = d => d && d.foto && d.type === 'gasto' && (d.foto.tipo === 'factura' || d.foto.tipo === 'ticket');
// ¿Ya hay un gasto guardado que parece el mismo (factura y pago móvil del mismo gasto)?
function findMatch(d) {
  if (d.type !== 'gasto') return null;
  const isPago = d.foto && d.foto.tipo === 'pagomovil';
  const c = MOVS.filter(m => m.type === 'gasto' && m.cur === d.cur && Math.abs(m.amt - d.amt) <= Math.max(1, d.amt * 0.03)
    && Math.abs((new Date(m.date) - new Date(d.date)) / 864e5) <= 3
    && (isPago ? (m.split && !m.ref) : (!m.split && !(d.ref && m.ref === d.ref))));
  c.sort((x, y) => Math.abs(x.amt - d.amt) - Math.abs(y.amt - d.amt));
  return c[0] ? c[0].id : null;
}
function splitOf(items, total) {
  const sum = items.reduce((s, it) => s + it.amt, 0); if (!sum) return null;
  const f = total / sum, by = {};
  items.forEach(it => { const k = (it.cat || '') + '|' + (it.sub || ''); by[k] = (by[k] || 0) + it.amt * f; });
  return Object.entries(by).map(([k, amt]) => { const [cat, sub] = k.split('|'); const o = { sub: sub || null, amt: +amt.toFixed(2) }; if (cat) o.cat = cat; return o; });
}
function stamp(m) {
  const r = rateFor(m.date) || {};
  return { ...m, rate: r.bs || null, cad: r.cad || 0.72 };
}

/* ================= Vistas ================= */
function txInfo(t) {
  if (t.type === 'entrada') { const s = srcOf(t.src); return { title: t.note || s.n, sub: s.n + ' · ' + acct(t.acct).n, c: s.c, ic: '+' }; }
  if (t.type === 'cambio') { const to = acct(t.to); return { title: t.note || 'Cambio', sub: acct(t.acct).n + ' → ' + to.n + ' · ' + money(t.toAmt, to.cur), c: '#5E6B64', ic: '⇄' }; }
  const c = catOf(t.cat); const sn = t.split && t.split.length ? (t.nItems ? t.nItems + ' productos' : 'desglosado') : t.sub ? subName(t.cat, t.sub) : ''; return { title: t.note || c.n, sub: c.n + (sn ? ' › ' + sn : '') + (t.veh && vehName(t.veh) ? ' · ' + vehName(t.veh) : '') + ' · ' + (METHODS[t.method] || '') + ' · ' + acct(t.acct).n, c: c.c, ic: initials(c.n) };
}
function txRow(t) {
  const i = txInfo(t), sign = t.type === 'entrada' ? '+' : t.type === 'cambio' ? '' : '−';
  const ib = inBase(t); const eq = (t.cur === 'USD' && S.base === 'USD') || !ib ? '' : `<small>≈ ${showBase(ib)}</small>`;
  return `<button class="tx" data-edit="${t.id}"><div class="ico" style="background:${i.c}">${esc(i.ic)}</div><div style="min-width:0"><div class="t">${esc(i.title)}</div><div class="s">${esc(i.sub)}</div></div><div class="a num ${t.type === 'entrada' ? 'pos' : ''}">${sign}${money(t.amt, t.cur)}${eq}</div></button>`;
}
const sorted = () => [...MOVS].sort((x, y) => y.date.localeCompare(x.date) || (y.createdAt || 0) - (x.createdAt || 0));
function balances() {
  const b = {}; S.accounts.forEach(a => b[a.id] = +a.ini || 0);
  MOVS.forEach(t => {
    if (b[t.acct] === undefined) b[t.acct] = 0;
    if (t.type === 'entrada') b[t.acct] += t.amt;
    else if (t.type === 'gasto') b[t.acct] -= t.amt;
    else { b[t.acct] -= t.amt; if (b[t.to] === undefined) b[t.to] = 0; b[t.to] += t.toAmt || 0; }
  });
  return b;
}
const inRange = (a, b) => MOVS.filter(t => t.date >= a && t.date <= b);
function sums(list) { let i = 0, g = 0; list.forEach(t => { if (t.type === 'entrada') i += inBase(t); else if (t.type === 'gasto') g += inBase(t); }); return { i, g }; }

function rateBadge() {
  const r = curRate();
  if (!r || !r.bs) return `<button class="rate warn" data-sheet="rate">Tasa BCV<b>Escribir</b>toca aquí</button>`;
  return `<button class="rate num" data-sheet="rate">Tasa BCV${RATES[today()] ? '' : ' (vieja)'}<b>${fmt(r.bs)} Bs</b>por dólar</button>`;
}

function renderInicio() {
  const b = balances(), t = today(), mStart = t.slice(0, 8) + '01';
  const totalUSD = S.accounts.reduce((s, a) => s + nativeToUSDNow(b[a.id] || 0, a.cur), 0);
  const r = curRate() || {};
  const m = sums(inRange(mStart, t));
  const d = new Date();
  view.innerHTML = `
  ${store.mode === 'local' ? `<div class="banner"><b>Modo prueba.</b> Los datos se guardan solo en este teléfono hasta que conectemos tu Firebase.</div>` : ''}
  <div class="hello"><button class="closebtn" data-exit aria-label="Salir">✕</button><div style="flex:1"><small>${DOW[d.getDay()][0].toUpperCase() + DOW[d.getDay()].slice(1)} ${d.getDate()} de ${MES[d.getMonth()]}</small><h2>Hola${USER && USER.name ? ', ' + esc(USER.name) : ''}</h2></div>${rateBadge()}</div>
  <div class="hero">
    <div><div class="lbl">Tienes en total</div><div class="big num">$${fmt(totalUSD)}</div>${r.bs ? `<div class="lbl num">≈ ${fmt(totalUSD * r.bs, 0)} Bs</div>` : ''}</div>
    <div class="row num"><div class="mini">Entró en ${MES[d.getMonth()]}<b>+${showBase(m.i)}</b></div><div class="mini">Gastaste en ${MES[d.getMonth()]}<b>−${showBase(m.g)}</b></div></div>
  </div>
  <div class="sec"><h3>Tus saldos</h3><span class="hint">Toca una cuenta para ver sus movimientos</span></div>
  <div class="wallets">${S.accounts.map(a => `<button class="wallet" data-acct="${a.id}"><span class="cur" style="background:${CURCOL[a.cur]}">${a.cur}</span><div class="nm">${esc(a.n)}</div><div class="amt num">${money(b[a.id] || 0, a.cur)}</div></button>`).join('')}</div>
  <div class="sec"><h3>Lo último</h3><button class="link" data-go="movs">Ver todo</button></div>
  <div class="card">${MOVS.length ? sorted().slice(0, 8).map(txRow).join('') : `<div class="empty">Todavía no hay movimientos.<br>Toca <b>+</b> y escribe, por ejemplo, <b>mercado 4.500 pm</b>.</div>`}</div>`;
}

function renderMovs() {
  let list = sorted();
  if (movAcct) list = list.filter(t => t.acct === movAcct || t.to === movAcct);
  if (movFilter === 'gastos') list = list.filter(t => t.type === 'gasto');
  if (movFilter === 'entradas') list = list.filter(t => t.type === 'entrada');
  if (movFilter === 'cambios') list = list.filter(t => t.type === 'cambio');
  if (CURS.includes(movFilter)) list = list.filter(t => t.cur === movFilter);
  const groups = {}; list.forEach(t => (groups[t.date] = groups[t.date] || []).push(t));
  const f = [['todos', 'Todos'], ['gastos', 'Gastos'], ['entradas', 'Entradas'], ['cambios', 'Cambios'], ['Bs', 'Bs'], ['USD', '$'], ['USDT', 'USDT'], ['CAD', 'CAD']];
  const days = Object.keys(groups);
  const lim = renderMovs.lim || 30;
  view.innerHTML = `<div class="hello"><h2>Movimientos</h2><button class="link" data-sheet="cambio">⇄ Cambio</button></div>
  ${movAcct ? `<div class="chips" style="margin-bottom:8px"><button class="chip" aria-pressed="true" data-acct-clear>${esc(acct(movAcct).n)} ✕</button></div>` : ''}
  <div class="chips scroll">${f.map(([k, l]) => `<button class="chip" data-mf="${k}" aria-pressed="${movFilter === k}">${l}</button>`).join('')}</div>
  ${days.length ? days.slice(0, lim).map(d => { const g = sums(groups[d]).g; return `<div class="daylbl"><span>${dlabel(d)}</span><span class="num">${g ? '−' + showBase(g) : ''}</span></div><div class="card">${groups[d].map(txRow).join('')}</div>`; }).join('') : `<div class="empty">No hay movimientos con este filtro.</div>`}
  ${days.length > lim ? `<button class="btn ghost" data-more>Ver más días</button>` : ''}`;
}

/* ---------- Reportes ---------- */
function periodRange() {
  const t = today(), d = new Date(t + 'T12:00:00');
  if (period === 'semana') {
    const dow = (d.getDay() + 6) % 7; const a = addDays(t, -dow + 7 * pOffset); const b = addDays(a, 6);
    return [a, b, addDays(a, -7), addDays(a, -1), pOffset === 0 ? 'Esta semana' : pOffset === -1 ? 'Semana pasada' : `${dshort(a)} – ${dshort(b)}`, 'semana anterior'];
  }
  if (period === 'quincena') {
    const q = idx => { const y = Math.floor(idx / 24), mo = Math.floor((idx % 24) / 2), half = idx % 2, last = new Date(y, mo + 1, 0).getDate();
      return [`${y}-${pad(mo + 1)}-${half ? '16' : '01'}`, `${y}-${pad(mo + 1)}-${half ? last : 15}`, `${half ? '2.ª' : '1.ª'} quincena de ${MES[mo]}`]; };
    const idx = d.getFullYear() * 24 + d.getMonth() * 2 + (d.getDate() <= 15 ? 0 : 1) + pOffset;
    const [a, b, l] = q(idx), [pa, pb] = q(idx - 1);
    return [a, b, pa, pb, l, 'quincena anterior'];
  }
  if (period === 'mes') {
    const dd = new Date(d.getFullYear(), d.getMonth() + pOffset, 1);
    const a = iso(dd), b = iso(new Date(dd.getFullYear(), dd.getMonth() + 1, 0));
    const pa = iso(new Date(dd.getFullYear(), dd.getMonth() - 1, 1));
    return [a, b, pa, addDays(a, -1), MES[dd.getMonth()][0].toUpperCase() + MES[dd.getMonth()].slice(1) + ' ' + dd.getFullYear(), MES[(dd.getMonth() + 11) % 12]];
  }
  if (!rFrom) { rFrom = t.slice(0, 8) + '01'; rTo = t; }
  return [rFrom, rTo, null, null, `${dshort(rFrom)} – ${dshort(rTo)}`, null];
}
function donut(parts, total) {
  const R = 48, C = 2 * Math.PI * R; let off = 0;
  const segs = parts.map(p => { const len = total ? p.v / total * C : 0; const s = `<circle r="${R}" cx="60" cy="60" fill="none" stroke="${p.c}" stroke-width="16" stroke-dasharray="${len} ${C - len}" stroke-dashoffset="${-off}" transform="rotate(-90 60 60)"/>`; off += len; return s; }).join('');
  const big = S.base === 'Bs' ? (total >= 10000 ? fmt(total / 1000, 0) + 'k Bs' : fmt(total, 0) + ' Bs') : '$' + fmt(total, 0);
  return `<svg viewBox="0 0 120 120" width="130" height="130" role="img" aria-label="Gastos por categoría"><circle r="${R}" cx="60" cy="60" fill="none" stroke="var(--surface-2)" stroke-width="16"/>${segs}<text x="60" y="56" text-anchor="middle" fill="var(--muted)" font-size="9" font-family="Manrope">Gastos</text><text x="60" y="71" text-anchor="middle" fill="var(--ink)" font-size="13" font-weight="800" font-family="Manrope">${big}</text></svg>`;
}
function bars(rows, color) {
  const max = Math.max(...rows.map(r => r.v), 1);
  return rows.map(r => `<div class="bar-row" ${r.k ? `data-catdet="${r.k}" role="button" tabindex="0" style="cursor:pointer"` : ''}><span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(r.l)}</span><div class="tr"><i style="width:${r.v / max * 100}%;background:${r.c || color}"></i></div><span class="num" style="text-align:right">${showBase(r.v)}</span></div>`).join('');
}
function renderReportes() {
  const [a, b, pa, pb, lbl, plbl] = periodRange();
  const list = inRange(a, b), s = sums(list);
  let cmp = '';
  if (pa) { const ps = sums(inRange(pa, pb)); if (ps.g > 0) { const d = (s.g - ps.g) / ps.g * 100; cmp = `<div class="d" style="color:${d > 0 ? 'var(--out)' : 'var(--in)'}">${d > 0 ? '▲' : '▼'} ${fmt(Math.abs(d), 0)}% vs ${plbl}</div>`; } }
  const byCat = {}, byM = {}, bySrc = {}, byCur = {};
  list.forEach(t => { const u = inBase(t); if (t.type === 'gasto') { partsOf(t).forEach(x => byCat[x.cat] = (byCat[x.cat] || 0) + u * x.f); byM[t.method] = (byM[t.method] || 0) + u; byCur[t.cur] = (byCur[t.cur] || 0) + u; } if (t.type === 'entrada') bySrc[t.src] = (bySrc[t.src] || 0) + u; });
  const cats = Object.entries(byCat).sort((x, y) => y[1] - x[1]).map(([k, v]) => ({ l: catOf(k).n, v, c: catOf(k).c, k }));
  const bal = s.i - s.g;
  view.innerHTML = `<div class="hello"><h2>Reportes</h2><div class="seg" style="width:100px">${['USD', 'Bs'].map(k => `<button data-base="${k}" aria-pressed="${S.base === k}">${k === 'USD' ? '$' : 'Bs'}</button>`).join('')}</div></div>
  <div class="seg">${[['semana', 'Semana'], ['quincena', 'Quincena'], ['mes', 'Mes'], ['rango', 'Rango']].map(([k, l]) => `<button data-period="${k}" aria-pressed="${period === k}">${l}</button>`).join('')}</div>
  ${period === 'rango' ? `<div class="range"><input type="date" id="rFrom" value="${rFrom}" aria-label="Desde"><input type="date" id="rTo" value="${rTo}" aria-label="Hasta"></div>`
    : `<div class="pnav"><button data-poff="-1" aria-label="Anterior">‹</button><span>${lbl}</span><button data-poff="1" aria-label="Siguiente" ${pOffset >= 0 ? 'disabled' : ''}>›</button></div>`}
  <div class="kpis num">
    <div class="kpi"><div class="l">Entradas</div><div class="v" style="color:var(--in)">${showBase(s.i)}</div></div>
    <div class="kpi"><div class="l">Gastos</div><div class="v">${showBase(s.g)}</div>${cmp}</div>
    <div class="kpi wide"><div style="min-width:0"><div class="l">Balance</div><div class="v" style="color:${bal >= 0 ? 'var(--in)' : 'var(--out)'}">${bal >= 0 ? '+' : '−'}${showBase(Math.abs(bal))}</div></div><div class="l" style="text-align:right">${list.length} movimientos<br>${dshort(a)} al ${dshort(b)}</div></div>
  </div>
  ${cats.length ? `<div class="sec"><h3>¿En qué se fue?</h3></div>
  <div class="card donutwrap">${donut(cats, s.g)}<div class="legend num">${cats.slice(0, 7).map(c => `<div><i style="background:${c.c}"></i><span>${esc(c.l)}</span><b>${fmt(s.g ? c.v / s.g * 100 : 0, 0)}%</b></div>`).join('')}</div></div>
  <div class="sec"><h3>Por categoría</h3><span class="hint">Toca una para ver el detalle</span></div><div class="card pad">${bars(cats)}</div>
  <div class="sec"><h3>Por método de pago</h3></div><div class="card pad">${bars(Object.entries(byM).sort((x, y) => y[1] - x[1]).map(([k, v]) => ({ l: METHODS[k] || k, v })), 'var(--accent)')}</div>
  <div class="sec"><h3>Gastos por moneda</h3></div><div class="card pad">${bars(Object.entries(byCur).sort((x, y) => y[1] - x[1]).map(([k, v]) => ({ l: CURNAME[k], v, c: CURCOL[k] })))}</div>`
    : `<div class="card" style="margin-top:14px"><div class="empty">No hay gastos en este período.</div></div>`}
  <div class="sec"><h3>Entradas por fuente</h3></div>
  <div class="card pad">${Object.keys(bySrc).length ? bars(Object.entries(bySrc).sort((x, y) => y[1] - x[1]).map(([k, v]) => ({ l: srcOf(k).n, v, c: srcOf(k).c }))) : '<span class="hint">Sin entradas en este período</span>'}</div>
  <button class="btn" data-export="period">Descargar Excel de este período</button>
  <p class="hint" style="text-align:center">Los bolívares se convierten con la tasa del día de cada movimiento.</p>`;
  if (period === 'rango') ['rFrom', 'rTo'].forEach(id => $('#' + id).addEventListener('change', e => { if (id === 'rFrom') rFrom = e.target.value; else rTo = e.target.value; if (rFrom > rTo) [rFrom, rTo] = [rTo, rFrom]; renderReportes(); }));
}

/* ---------- Registrar (chat) ---------- */
function addInline(kind, cat) {
  const label = kind === 'cat' ? 'Nombre de la nueva categoría' : kind === 'src' ? 'Nombre de la nueva fuente de ingreso' : 'Nombre del nuevo detalle (subcategoría)';
  let name = null; try { name = window.prompt(label); } catch (e) {}
  name = (name || '').trim(); if (!name) return null;
  if (kind === 'sub') {
    const subs = subsOf(cat), ex = subs.find(z => subId(z.n) === subId(name));
    if (!ex) { S.cats = { ...S.cats, [cat]: { ...S.cats[cat], subs: [...subs, { n: name, k: [] }] } }; store.saveSettings(S); toast('Detalle agregado'); }
    return subId(name);
  }
  const coll = kind === 'cat' ? S.cats : S.srcs;
  const ex = Object.entries(coll).find(([, c]) => norm(c.n) === norm(name));
  if (ex) return ex[0];
  const key = kind[0] + Date.now().toString(36);
  const item = { n: name, c: PALETTE[Object.keys(coll).length % PALETTE.length], k: [norm(name)] };
  if (kind === 'cat') { item.subs = []; S.cats = { ...S.cats, [key]: item }; } else S.srcs = { ...S.srcs, [key]: item };
  store.saveSettings(S); toast(kind === 'cat' ? 'Categoría agregada' : 'Fuente agregada');
  return key;
}
const NEWOPT = kind => `<option value="__new">${kind === 'cat' ? '+ Nueva categoría…' : kind === 'src' ? '+ Nueva fuente…' : '+ Nuevo detalle…'}</option>`;
// Une la categoría `from` dentro de `into`: mueve sus gastos, palabras clave y detalles. No borra movimientos.
async function mergeCats(from, into, newName) {
  if (!S.cats[from] || !S.cats[into] || from === into) return 0;
  const a = S.cats[from], b = S.cats[into];
  const subs = [...(b.subs || [])]; (a.subs || []).forEach(z => { if (!subs.find(y => subId(y.n) === subId(z.n))) subs.push(z); });
  const k = [...new Set([...(b.k || []), ...(a.k || []), norm(a.n)])];
  const cats = { ...S.cats, [into]: { ...b, n: newName || b.n, k, subs } }; delete cats[from];
  const learned = { ...S.learned }; for (const w in learned) if (learned[w] === from) learned[w] = into;
  const moved = MOVS.filter(t => t.cat === from || (t.split || []).some(x => x.cat === from));
  for (const t of moved) { const u = { cat: t.cat === from ? into : t.cat }; if (t.split) u.split = t.split.map(x => x.cat === from ? { ...x, cat: into } : x); await store.updateMov(t.id, u); }
  S.cats = cats; S.learned = learned;
  await store.saveSettings(S);
  return moved.length;
}
function catSubOptions(cat, sub) {
  return `<optgroup label="Crear"><option value="__newsub">+ Nuevo detalle en ${esc(catOf(cat).n)}…</option><option value="__newcat">+ Nueva categoría…</option></optgroup>` + Object.entries(S.cats).map(([k, c]) => `<optgroup label="${esc(c.n)}"><option value="${k}|" ${k === cat && !sub ? 'selected' : ''}>${esc(c.n)}</option>${subsOf(k).map(z => `<option value="${k}|${subId(z.n)}" ${k === cat && subId(z.n) === sub ? 'selected' : ''}>${esc(c.n)} › ${esc(z.n)}</option>`).join('')}</optgroup>`).join('');
}
function subOptions(cat, sel) { return `<option value="">— Detalle (opcional) —</option>` + subsOf(cat).map(z => `<option value="${subId(z.n)}" ${subId(z.n) === sel ? 'selected' : ''}>${esc(z.n)}</option>`).join('') + NEWOPT('sub'); }
function previewHTML(p) {
  if (!p) return `<div class="hint">Ejemplos: <b>mercado 4.500 pm</b> · <b>20$ gasolina</b> · <b>+150 usdt esposo</b> · <b>compra amazon 30$ banco</b> · <b>farmacia 1.250 ayer</b></div>`;
  const isIn = p.type === 'entrada';
  const opts = isIn ? Object.entries(S.srcs).map(([k, c]) => `<option value="${k}" ${k === p.src ? 'selected' : ''}>${esc(c.n)}</option>`).join('') + NEWOPT('src')
    : Object.entries(S.cats).map(([k, c]) => `<option value="${k}" ${k === p.cat ? 'selected' : ''}>${esc(c.n)}</option>`).join('') + NEWOPT('cat');
  const accs = S.accounts.map(a => `<option value="${a.id}" ${a.id === p.acct ? 'selected' : ''}>${esc(a.n)} (${a.cur})</option>`).join('');
  const pu = toUSD(stamp(p)); const eq = p.cur !== 'USD' && pu ? `<span class="hint num">≈ $${fmt(pu)}</span>` : '';
  return `<div class="preview"><div class="line"><button class="typebtn" id="ptype" style="background:${isIn ? 'var(--in)' : 'var(--out)'}">${isIn ? 'Entrada' : 'Gasto'} ⇅</button><span class="num" style="font-weight:800;font-size:15px">${money(p.amt, p.cur)}</span>${eq}${p.date !== today() ? `<span class="pill">${dlabel(p.date)}</span>` : ''}</div>
  <div class="line"><select id="pcat" aria-label="${isIn ? 'Fuente' : 'Categoría'}">${opts}</select><select id="pacct" aria-label="Cuenta">${accs}</select><span class="pill">${METHODS[p.method]}</span><button class="pill" id="pedit" type="button">Editar</button></div>
  ${!isIn && !p.items ? `<div class="line"><select id="psub" aria-label="Detalle">${subOptions(p.cat, p.sub)}</select>${isVehCat(p.cat) ? `<select id="pveh" aria-label="Vehículo">${vehOptions(p.veh)}</select>` : ''}</div>${isVehCat(p.cat) ? `<div class="line"><input id="pkm" inputmode="numeric" placeholder="Kilometraje (opcional)" value="${p.km || ''}" aria-label="Kilometraje" style="flex:1;min-width:0;border:1px solid var(--line);border-radius:12px;padding:9px 12px;font:inherit;background:var(--surface);color:var(--ink)"></div>` : ''}` : ''}
  ${p.foto ? `<div class="line"><span class="pill">${p.foto.pasted ? 'Del texto pegado' : 'De la foto'}: ${p.type === 'entrada' ? 'pago recibido' : (p.items ? 'factura' : ({ pagomovil: 'pago móvil', factura: 'factura', ticket: 'ticket', voucher: 'punto de venta' })[p.foto.tipo])}</span><span class="hint">${esc(p.note)}${p.ref ? ' · Ref ' + esc(p.ref) : ''}</span>${p.foto.pages > 1 ? `<span class="pill">${p.foto.pages} páginas juntas</span>` : ''}${p.foto.pago ? `<span class="pill" style="color:var(--in)">Pago móvil unido</span>` : ''}</div>
  ${p.foto.dudosa ? `<div class="banner" style="margin:4px 0">La foto no se leyó muy bien. <b>Revisa que el monto (${money(p.amt, p.cur)}) y la fecha sean correctos</b>; si no, toca Editar.</div>` : ''}
  ${p.type === 'gasto' && (p.foto.tipo === 'factura' || p.foto.tipo === 'ticket') ? `<div class="line"><span class="hint" style="width:100%">¿La factura sigue en otra foto?</span><button class="pill" id="ppastepage" type="button">Pegar otra página</button><button class="pill" id="paddpage" type="button">Foto de otra página</button></div>` : ''}
  ${p.items ? `<details class="hint" id="pitems"><summary><b>${p.items.length} productos</b> · ${esc(splitOf(p.items, p.amt).map(x => partName(x.cat || p.cat, x.sub) + ' ' + money(x.amt, p.cur)).join(' · '))}${(() => { const sum = p.items.reduce((s, i) => s + i.amt, 0); return Math.abs(sum - p.amt) <= 1 ? '' : sum < p.amt ? ` <span>(los productos suman ${money(sum, p.cur)}; el IVA y otros cargos se reparten entre ellos)</span>` : ` <span style="color:var(--out)">(los productos suman ${money(sum, p.cur)}, más que el total; se reparte el total)</span>`; })()}</summary>
    ${p.items.map((it, i) => `<div class="line" style="margin-top:4px"><span style="flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(it.desc)}</span><b class="num">${money(it.amt, p.cur)}</b><select data-item="${i}" aria-label="Categoría de ${esc(it.desc)}">${catSubOptions(it.cat || p.cat, it.sub)}</select></div>`).join('')}</details>` : ''}
  ${p.match ? (() => { const m = MOVS.find(x => x.id === p.match); return m ? `<div class="banner" style="margin:6px 0 0"><b>Parece el mismo gasto</b> que ya guardaste: ${esc(m.note)} · ${dlabel(m.date)} · ${money(m.amt, m.cur)}.<br>Al tocar la flecha se <b>unen</b> en un solo gasto (no se cuenta dos veces).<div class="line" style="margin-top:6px"><button class="pill" id="pnomatch" type="button">No, guardar aparte</button></div></div>` : ''; })() : ''}
  <details class="hint"><summary>Ver texto leído</summary><pre style="white-space:pre-wrap;font-size:11px;max-height:140px;overflow:auto;margin:4px 0 0">${esc(p.foto.text)}</pre></details>` : ''}
  <button class="btn accent" id="psave" type="button">✓ ${p.match ? 'Guardar y unir con el que ya tenías' : p.type === 'entrada' ? 'Guardar entrada' : p.type === 'cambio' ? 'Guardar cambio' : 'Guardar gasto'}</button>
  <div class="line" style="margin-top:8px"><button class="btn ghost" id="pcancel" type="button" style="margin:0;flex:1">✕ Cancelar, no guardar${photoQueue.length ? ' esta' : ''}</button>${photoQueue.length ? `<button class="btn ghost" id="pcancelall" type="button" style="margin:0;flex:1">✕ Cancelar todas (${photoQueue.length + 1})</button>` : ''}</div></div>`;
}
function renderRegistrar() {
  const log = sessionLog.length ? sessionLog : sorted().filter(t => t.date === today()).slice(0, 4).reverse().map(t => ({ text: t.raw || t.note, tx: t }));
  view.innerHTML = `<div class="hello"><div style="flex:1"><small>Escribe como en tu chat</small><h2>Registrar</h2></div>${rateBadge()}</div>
  <div class="chat">${log.length ? log.map(e => { const i = txInfo(e.tx); return `<div class="bubble">${esc(e.text)}</div><button class="reg" ${e.tx.id ? `data-edit="${e.tx.id}"` : ''}><div class="ico" style="background:${i.c}">${esc(i.ic)}</div><span><b class="num">${e.tx.type === 'entrada' ? '+' : '−'}${money(e.tx.amt, e.tx.cur)}</b> · ${esc(i.sub)}</span></button>`; }).join('')
      : `<div class="empty">Escribe abajo un gasto o una entrada.<br>Si no dices moneda, se toma como bolívares.<br>Pon <b>+</b> al inicio para una entrada.</div>`}</div>`;
  const savedHTML = () => lastSaved ? `<div class="banner" style="margin:0 0 8px"><b style="color:var(--in)">✓ Listo, guardado.</b> ${esc(lastSaved)}<div class="line" style="margin-top:6px"><button class="pill" data-go="movs" type="button">Verlo en Movimientos</button></div></div>` : '';
  slot.innerHTML = `<div class="composer"><div id="pv">${draft ? previewHTML(draft) : savedHTML() + previewHTML(null)}</div>
  <div class="chips scroll">${[['+ Entrada', '+'], ['$', ' $'], ['USDT', ' usdt'], ['CAD', ' cad'], ['Pago móvil', ' pm'], ['Efectivo', ' efectivo'], ['Ayer', ' ayer']].map(([l, v]) => `<button class="chip" data-ins="${v}">${l}</button>`).join('')}<button class="chip" id="photoBtn" type="button">Foto</button><button class="chip" id="pasteBtn" type="button">Pegar</button><button class="chip" data-sheet="new">Formulario</button><input type="file" id="photoIn" accept="image/*" multiple hidden></div>
  <form class="in" id="f"><input id="q" autocomplete="off" enterkeyhint="send" placeholder="Ej: mercado 4.500 pm"><button class="send" aria-label="Guardar"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button></form></div>`;
  view.scrollTop = view.scrollHeight;
  const q = $('#q'), pv = $('#pv');
  const bind = () => {
    const c = $('#pcat'), ac = $('#pacct'), tb = $('#ptype');
    if (c) c.onchange = () => {
      if (c.value === '__new') { const id = addInline(draft.type === 'entrada' ? 'src' : 'cat'); if (id) { if (draft.type === 'entrada') draft.src = id; else { draft.cat = id; draft.sub = null; } draft._learn = true; } pv.innerHTML = previewHTML(draft); bind(); return; }
      if (draft.type === 'entrada') draft.src = c.value; else { draft.cat = c.value; draft.sub = findSub(c.value, norm(draft.note || '')); draft.veh = isVehCat(c.value) ? (draft.veh || guessVeh(draft.raw || draft.note)) : null; if (draft.items) { const old = draft.items.length ? mainCat(draft.items) : null; draft.items = draft.items.map(it => it.cat === old || !it.cat ? { ...it, cat: c.value, sub: findSub(c.value, norm(it.desc)) } : it); } } draft._learn = true; pv.innerHTML = previewHTML(draft); bind(); };
    pv.querySelectorAll('[data-item]').forEach(sel => sel.onchange = () => {
      const it = draft.items[+sel.dataset.item];
      let ic, is;
      if (sel.value === '__newcat') { ic = addInline('cat'); is = null; }
      else if (sel.value === '__newsub') { ic = it.cat || draft.cat; is = addInline('sub', ic); if (!is) ic = null; }
      else [ic, is] = sel.value.split('|');
      if (ic) { Object.assign(it, { cat: ic, sub: is || null }); learnItem(it); }
      draft.cat = mainCat(draft.items); const op = $('#pitems').open; pv.innerHTML = previewHTML(draft); bind(); $('#pitems').open = op; });
    const sv = $('#psave'); if (sv) sv.onclick = () => $('#f').requestSubmit();
    const cancel = all => { draft = null; pageBase = ''; q.value = ''; lastSaved = null; if (all) { photoQueue = []; photoTotal = 0; } if (photoQueue.length) { toast('Cancelada. Sigo con la siguiente foto.'); nextPhoto(); } else { photoTotal = 0; pv.innerHTML = previewHTML(null); toast('Cancelado, no se guardó nada'); } };
    const cx = $('#pcancel'); if (cx) cx.onclick = () => cancel(false);
    const cxa = $('#pcancelall'); if (cxa) cxa.onclick = () => cancel(true);
    const ap = $('#paddpage'); if (ap) ap.onclick = () => { pageBase = draft.foto.text; toast('Elige la foto de la otra página'); $('#photoIn').click(); };
    const pp = $('#ppastepage'); if (pp) pp.onclick = () => { pageBase = draft.foto.text; pasteClip(); };
    const nm = $('#pnomatch'); if (nm) nm.onclick = () => { draft.match = null; pv.innerHTML = previewHTML(draft); bind(); };
    const pk = $('#pkm'); if (pk) pk.oninput = () => { draft.km = Math.round(num(pk.value)) || null; };
    const pvh = $('#pveh'); if (pvh) pvh.onchange = () => { if (pvh.value === '__newveh') { draft.veh = addVeh() || draft.veh; pv.innerHTML = previewHTML(draft); bind(); return; } draft.veh = pvh.value || null; };
    const ps = $('#psub'); if (ps) ps.onchange = () => { if (ps.value === '__new') { const id = addInline('sub', draft.cat); if (id) draft.sub = id; pv.innerHTML = previewHTML(draft); bind(); return; } draft.sub = ps.value || null; };
    if (ac) ac.onchange = () => { const a = acct(ac.value); draft.acct = a.id; draft.cur = a.cur; if (a.cur === 'USDT') draft.method = 'cripto'; else if (/efectivo/i.test(a.n)) draft.method = 'efectivo'; pv.innerHTML = previewHTML(draft); bind(); };
    const pe = $('#pedit'); if (pe) pe.onclick = () => { const d = { ...draft }; delete d._learn; delete d.foto; if (d.items) { d.split = splitOf(d.items, d.amt); d.nItems = d.items.length; } delete d.items; delete d.match; movSheet(d); draft = null; };
    if (tb) tb.onclick = () => { draft.type = draft.type === 'entrada' ? 'gasto' : 'entrada'; draft.cat = draft.cat || 'otros'; draft.src = draft.src || Object.keys(S.srcs)[0]; pv.innerHTML = previewHTML(draft); bind(); };
  };
  q.addEventListener('input', () => { lastSaved = null; draft = parse(q.value); pv.innerHTML = previewHTML(draft); bind(); });
  slot.querySelectorAll('[data-ins]').forEach(b => b.onclick = () => { const v = b.dataset.ins; q.value = v === '+' ? ('+' + q.value.replace(/^\+/, '')) : (q.value + v); q.dispatchEvent(new Event('input')); q.focus(); });
  $('#photoBtn').onclick = () => $('#photoIn').click();
  $('#photoIn').onchange = () => {
    const files = [...$('#photoIn').files]; $('#photoIn').value = '';
    if (!files.length) return;
    photoQueue = files; photoTotal = files.length;
    nextPhoto();
  };
  const looksReceipt = t => /\n/.test(t.trim()) || t.length > 45 || /monto|referencia|recibiste|beneficiario|remitente|operaci[oó]n|comprobante|total/i.test(t);
  function handlePastedText(text) {
    text = String(text || '').trim(); if (!text) return false;
    if (!looksReceipt(text) && !pageBase) return false;
    const prev = isInvoiceDraft(draft) ? draft : null;
    const r0 = extraerRecibo(text);
    if (!pageBase && prev && r0.tipo !== 'pagomovil' && !r0.entrada && !hasTotalLine(prev.foto.text) && extraerItems(text).length) { pageBase = prev.foto.text; toast('Lo junto con la página anterior de la factura'); }
    if (pageBase) { text = pageBase + PAGE_SEP + text; pageBase = ''; }
    let d = fromReceipt(text);
    if (!d) { toast('No encontré el monto en lo que pegaste. Escríbelo tú.'); return true; }
    d.foto.pasted = true;
    const comb = attachPago(prev, d); if (comb) { d = comb; toast('Pago móvil unido a la factura'); }
    draft = d; q.value = '';
    pv.innerHTML = previewHTML(draft); bind();
    return true;
  }
  q.addEventListener('paste', e => {
    const cd = e.clipboardData; if (!cd) return;
    const files = [...(cd.files || [])].filter(f => /^image\//.test(f.type));
    if (files.length) { e.preventDefault(); photoQueue = files; photoTotal = files.length; nextPhoto(); return; }
    const text = cd.getData('text/plain');
    if (text && looksReceipt(text)) { e.preventDefault(); handlePastedText(text); }
  });
  $('#pasteBtn').onclick = () => pasteClip();
  async function pasteClip() {
    try {
      if (navigator.clipboard && navigator.clipboard.read) {
        const items = await navigator.clipboard.read();
        for (const it of items) {
          const imgType = it.types.find(t => t.startsWith('image/'));
          if (imgType) { const blob = await it.getType(imgType); photoQueue = [new File([blob], 'pegado.png', { type: imgType })]; photoTotal = 1; nextPhoto(); return; }
        }
        for (const it of items) if (it.types.includes('text/plain')) { const txt = await (await it.getType('text/plain')).text(); if (!handlePastedText(txt)) { q.value = txt.replace(/\s+/g, ' ').trim(); q.dispatchEvent(new Event('input')); } return; }
      } else if (navigator.clipboard && navigator.clipboard.readText) {
        const txt = await navigator.clipboard.readText();
        if (!handlePastedText(txt)) { q.value = txt.replace(/\s+/g, ' ').trim(); q.dispatchEvent(new Event('input')); }
        return;
      }
      throw new Error('sin acceso');
    } catch (e) { pageBase = ''; q.focus(); toast('Mantén el dedo en la caja de texto y toca "Pegar".'); }
  }
  if (draft && draft.foto) bindQueue();
  else if (photoQueue.length && !draft) nextPhoto();
  $('#f').addEventListener('submit', async e => {
    e.preventDefault();
    if (!draft) { toast('Escribe un monto, por ejemplo: mercado 4.500'); return; }
    const t = stamp(draft); const doLearn = t._learn; delete t._learn;
    if (t.type === 'entrada') { delete t.cat; delete t.sub; } else delete t.src;
    if (t.type === 'gasto' && !t.sub) t.sub = null;
    if (t.type !== 'gasto' || !isVehCat(t.cat)) delete t.km;
    if (t.type !== 'gasto' || !isVehCat(t.cat) || !t.veh) delete t.veh;
    else if (S.lastVeh !== t.veh) { S.lastVeh = t.veh; store.saveSettings(S); }
    if (doLearn) learn(t.note, t.type, t.type === 'entrada' ? t.src : t.cat);
    if (!sessionLog.length) sessionLog = log.slice();
    const fotoTxt = t.foto ? (t.foto.pasted ? 'Pegado: ' : 'Foto: ') + t.note : '';
    const conPago = !!(t.foto && t.foto.pago);
    if (t.foto) t.foto = { tipo: t.foto.tipo, rif: t.foto.rif || null };
    if (t.items) { t.split = splitOf(t.items, t.amt); t.nItems = t.items.length; }
    delete t.items;
    const matchId = t.match; delete t.match;
    const ex = matchId && MOVS.find(x => x.id === matchId);
    draft = null; q.value = ''; pageBase = '';
    if (ex) {
      const upd = {};
      const generic = n => !n || /^(pago m[oó]vil|factura|ticket)$/i.test(n.trim());
      if (t.split) { upd.split = t.split; upd.nItems = t.nItems; upd.cat = t.cat; upd.sub = null; if (generic(ex.note)) upd.note = t.note; if (t.foto && t.foto.rif) upd.rif = t.foto.rif; }
      if (t.ref && !ex.ref) { Object.assign(upd, { ref: t.ref, acct: t.acct, cur: t.cur, method: t.method, amt: t.amt, date: t.date, rate: t.rate, cad: t.cad }); if (generic(upd.note || ex.note) && !generic(t.note)) upd.note = t.note; }
      sessionLog.push({ text: (fotoTxt || q.value) + ' (unido)', tx: { ...ex, ...upd } });
      store.updateMov(ex.id, upd).catch(err => toast('No se pudo guardar: ' + err.message));
      const nx = { ...ex, ...upd };
      lastSaved = `${nx.note || 'Gasto'} · ${money(nx.amt, nx.cur)} · ${dlabel(nx.date)} · unido con lo que ya tenías${nx.ref ? ' (pago Ref ' + nx.ref + ')' : ''}, cuenta una sola vez.`;
      toast('✓ Guardado y unido');
    } else {
      sessionLog.push({ text: q.value || fotoTxt, tx: t });
      store.addMov(t).catch(err => toast('No se pudo guardar: ' + err.message));
      lastSaved = `${t.type === 'entrada' ? 'Entrada' : 'Gasto'}: ${t.note || ''} · ${money(t.amt, t.cur)} · ${dlabel(t.date)}${t.split ? ' · ' + t.nItems + ' productos' : ''}${t.ref ? ' · Ref ' + t.ref : ''}${conPago ? ' · factura y pago móvil juntos' : ''}.`;
      toast('✓ ' + (t.type === 'entrada' ? 'Entrada' : 'Gasto') + ' guardado');
    }
    renderRegistrar(); if (!photoQueue.length) $('#q').focus();
  });
  bind();
  // Con la factura en pantalla, se lee ya la siguiente foto: si es su pago móvil, se une sin pasos extra.
  async function peekPago() {
    const nf = photoQueue[0], inv = draft;
    try {
      const { leerFoto } = await import('./ocr.js');
      if (!nf._text) { nf._text = await leerFoto(nf, () => {}); nf._conf = leerFoto.conf; }
      if (draft !== inv || photoQueue[0] !== nf) return;
      const pm = fromReceipt(nf._text, nf._conf), comb = attachPago(inv, pm);
      if (!comb) return;
      photoQueue.shift(); draft = comb;
      const lbl = photoTotal > 1 ? `Fotos ${photoTotal - photoQueue.length - 1} y ${photoTotal - photoQueue.length} de ${photoTotal}` : '';
      const skipBtn = `<button class="pill" id="pskip" type="button">${photoQueue.length ? 'Saltar' : 'Descartar'}</button>`;
      pv.innerHTML = `<div class="line" style="margin-bottom:6px">${lbl ? `<span class="pill">${lbl}</span>` : ''}${skipBtn}</div>` + previewHTML(draft);
      bind(); bindQueue();
      toast('Pago móvil unido a la factura');
    } catch (e) { /* si falla, la foto se lee luego de la forma normal */ }
  }
  function queueLabel() { return photoTotal > 1 ? `Foto ${photoTotal - photoQueue.length} de ${photoTotal}` : ''; }
  function bindQueue() {
    const sk = $('#pskip'); if (sk) sk.onclick = () => { draft = null; pageBase = ''; if (photoQueue.length) nextPhoto(); else { photoTotal = 0; pv.innerHTML = previewHTML(null); } };
  }
  async function nextPhoto() {
    const file = photoQueue.shift();
    if (!file) { photoTotal = 0; return; }
    const prev = isInvoiceDraft(draft) ? draft : null;
    photoBusy = true;
    const lbl = queueLabel();
    pv.innerHTML = `<div class="preview"><b>Leyendo ${lbl ? lbl.toLowerCase() : 'la foto'}…</b><span class="hint" id="ocrp">La primera vez tarda un poco más.</span></div>`;
    const skipBtn = `<button class="pill" id="pskip" type="button">${photoQueue.length ? 'Saltar esta foto' : 'Descartar'}</button>`;
    try {
      const { leerFoto } = await import('./ocr.js');
      let text = file._text || await leerFoto(file, pr => { const el = $('#ocrp'); if (el) el.textContent = Math.round(pr * 100) + '%'; }).finally(() => { photoBusy = false; });
      const conf = file._text ? (file._conf ?? 100) : (leerFoto.conf ?? 100);
      photoBusy = false;
      let r0 = extraerRecibo(text);
      // La factura en pantalla todavía no tiene TOTAL: esta foto es su siguiente página.
      if (!pageBase && prev && r0.tipo !== 'pagomovil' && !r0.entrada && !hasTotalLine(prev.foto.text) && extraerItems(text).length) { pageBase = prev.foto.text; toast('La junto con la página anterior de la factura'); }
      if (pageBase) { text = pageBase + PAGE_SEP + text; pageBase = ''; r0 = extraerRecibo(text); }
      // Página de factura sin TOTAL y quedan fotos: es continuación, se junta con la siguiente.
      if (photoQueue.length && r0.tipo !== 'pagomovil' && !r0.entrada && !hasTotalLine(text) && extraerItems(text).length) {
        pageBase = text; toast('Página leída. La junto con la siguiente foto.'); return nextPhoto();
      }
      draft = fromReceipt(text, conf);
      const comb = attachPago(prev, draft); if (comb) { draft = comb; toast('Pago móvil unido a la factura'); }
      if (!draft) { pv.innerHTML = `<div class="preview"><b>${lbl ? lbl + ': ' : ''}${conf < 60 ? 'no pude leer bien esta foto.' : 'no encontré el monto.'}</b><span class="hint">${conf < 60 ? 'Puede estar borrosa, torcida o con mucho fondo. ' : ''}Escribe el gasto abajo, por ejemplo: <b>gasolina 4.910 punto</b> o <b>farmacia 1.250 pm</b>. O prueba otra foto más de cerca.</span><div class="line">${skipBtn}</div><details class="hint"><summary>Ver texto leído</summary><pre style="white-space:pre-wrap;font-size:11px">${esc(text)}</pre></details></div>`; bindQueue(); q.focus(); return; }
      const dup = draft.ref && MOVS.find(m => m.ref && m.ref === draft.ref);
      pv.innerHTML = (lbl || dup ? `<div class="line" style="margin-bottom:6px">${lbl ? `<span class="pill">${lbl}</span>` : ''}${dup ? `<span class="pill" style="color:var(--out)">Ya anotaste esta referencia (${dshort(dup.date)})</span>` : ''}${skipBtn}</div>` : `<div class="line" style="margin-bottom:6px">${skipBtn}</div>`) + previewHTML(draft);
      bind(); bindQueue();
      if (isInvoiceDraft(draft) && photoQueue.length) peekPago();
    } catch (err) { pv.innerHTML = previewHTML(null); toast('No se pudo leer la foto: ' + err.message); photoQueue = []; photoTotal = 0; }
  }
}

/* ---------- Ajustes ---------- */
function renderAjustes() {
  const r = curRate() || {};
  view.innerHTML = `<div class="hello"><h2>Ajustes</h2></div>
  <div class="sec"><h3>Tasa del día</h3><button class="link" data-sheet="rate">Cambiar</button></div>
  <div class="card"><div class="setrow"><span>Bs por dólar (BCV)</span><b class="num">${r.bs ? fmt(r.bs) : '—'}</b></div><div class="setrow"><span>1 dólar canadiense</span><b class="num">$${fmt(r.cad || 0.72, 4)}</b></div><div class="setrow"><span>USDT</span><small>se cuenta 1 a 1 con el dólar</small></div></div>
  <div class="sec"><h3>Ver montos en</h3></div>
  <div class="seg">${['USD', 'Bs'].map(k => `<button data-base="${k}" aria-pressed="${S.base === k}">${k === 'USD' ? 'Dólares' : 'Bolívares'}</button>`).join('')}</div>
  <div class="sec"><h3>Cuentas</h3><button class="link" data-sheet="acct:new">Agregar</button></div>
  <div class="card">${S.accounts.map(a => `<button class="setrow" data-sheet="acct:${a.id}"><span><span class="cur" style="background:${CURCOL[a.cur]};margin-right:8px">${a.cur}</span>${esc(a.n)}</span><small>${esc((a.k || []).join(', '))}</small></button>`).join('')}</div>
  <div class="sec"><h3>Categorías de gasto</h3><button class="link" data-sheet="cat:new">Agregar</button></div>
  <div class="card">${Object.entries(S.cats).map(([k, c]) => `<button class="setrow" data-sheet="cat:${k}"><span><i class="dot" style="background:${c.c}"></i>${esc(c.n)}</span><small>${esc((c.k || []).slice(0, 4).join(', '))}</small></button>`).join('')}</div>
  <div class="sec"><h3>Vehículos</h3><button class="link" data-sheet="veh:new">Agregar</button></div>
  <div class="card">${vehs().length ? vehs().map(v => `<button class="setrow" data-sheet="vehh:${v.id}"><span>${esc(v.n)}${v.placa ? ` <small>· ${esc(v.placa)}</small>` : ''}</span><small>${v.placa ? '' : 'sin placa · '}${MOVS.filter(t => t.veh === v.id).length} gastos</small></button>`).join('') : '<div class="setrow"><small>Agrega tus vehículos para saber cuánto gasta cada uno.</small></div>'}</div>
  <div class="sec"><h3>Fuentes de ingreso</h3><button class="link" data-sheet="src:new">Agregar</button></div>
  <div class="card">${Object.entries(S.srcs).map(([k, c]) => `<button class="setrow" data-sheet="src:${k}"><span><i class="dot" style="background:${c.c}"></i>${esc(c.n)}</span><small>${esc((c.k || []).slice(0, 4).join(', '))}</small></button>`).join('')}</div>
  <div class="sec"><h3>Respaldo</h3></div>
  <button class="btn accent" data-export="all" style="margin-top:0">Descargar respaldo en Excel</button>
  <p class="hint">Un archivo con todos tus movimientos, saldos, categorías y tasas. Guárdalo de vez en cuando.</p>
  ${store.mode === 'cloud' ? `<p class="hint" style="text-align:center;margin-top:14px">Conectada como ${esc(USER && USER.email || '')}</p><button class="btn danger" data-signout>Cerrar sesión</button>`
    : `<p class="hint" style="text-align:center;margin-top:14px">Modo prueba: los datos están solo en este teléfono.</p>`}`;
}

/* ================= Hojas (formularios) ================= */
function openSheet(html, onMount) {
  const sh = $('#sheet'); sh.innerHTML = `<div class="grab"></div>` + html; sh.hidden = false; $('#sheetBack').hidden = false; sh.scrollTop = 0;
  onMount && onMount(sh);
}
function closeSheet() { $('#sheet').hidden = true; $('#sheetBack').hidden = true; }
const accOptions = sel => S.accounts.map(a => `<option value="${a.id}" ${a.id === sel ? 'selected' : ''}>${esc(a.n)} (${a.cur})</option>`).join('');
const num = v => { let s = String(v).trim(); if (/,/.test(s)) s = s.replace(/\./g, '').replace(',', '.'); else if (/^\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, ''); const n = parseFloat(s); return isNaN(n) ? 0 : n; };
const numStr = v => v == null || v === '' ? '' : String(v).replace('.', ',');

function movSheet(m) {
  const isNew = !m.id;
  m = { type: 'gasto', date: today(), acct: S.accounts[0].id, method: 'pm', cat: 'otros', src: Object.keys(S.srcs)[0], note: '', amt: '', ...m };
  const draw = sh => {
    const t = m.type;
    sh.innerHTML = `<div class="grab"></div><h3>${isNew ? 'Nuevo movimiento' : 'Editar movimiento'}</h3>
    <div class="seg" style="margin-top:10px">${[['gasto', 'Gasto'], ['entrada', 'Entrada'], ['cambio', 'Cambio']].map(([k, l]) => `<button data-t="${k}" aria-pressed="${t === k}">${l}</button>`).join('')}</div>
    <div class="row2"><div class="field"><label for="fAmt">Monto${t === 'cambio' ? ' que sale' : ''} (${acct(m.acct).cur})</label><input id="fAmt" inputmode="decimal" value="${numStr(m.amt)}"></div>
    <div class="field"><label for="fDate">Fecha</label><input id="fDate" type="date" value="${m.date}"></div></div>
    <div class="field"><label for="fAcct">${t === 'cambio' ? 'Sale de' : t === 'entrada' ? 'Entra a' : 'Sale de'}</label><select id="fAcct">${accOptions(m.acct)}</select></div>
    ${t === 'cambio' ? `<div class="row2"><div class="field"><label for="fTo">Entra a</label><select id="fTo">${accOptions(m.to || S.accounts[0].id)}</select></div><div class="field"><label for="fToAmt">Monto que entra (${acct(m.to || S.accounts[0].id).cur})</label><input id="fToAmt" inputmode="decimal" value="${numStr(m.toAmt)}"></div></div>`
      : `<div class="row2"><div class="field"><label for="fCat">${t === 'entrada' ? 'Fuente' : 'Categoría'}</label><select id="fCat">${t === 'entrada' ? Object.entries(S.srcs).map(([k, c]) => `<option value="${k}" ${k === m.src ? 'selected' : ''}>${esc(c.n)}</option>`).join('') + NEWOPT('src') : Object.entries(S.cats).map(([k, c]) => `<option value="${k}" ${k === m.cat ? 'selected' : ''}>${esc(c.n)}</option>`).join('') + NEWOPT('cat')}</select></div>
      <div class="field"><label for="fMet">Método</label><select id="fMet">${Object.entries(METHODS).map(([k, l]) => `<option value="${k}" ${k === m.method ? 'selected' : ''}>${l}</option>`).join('')}</select></div></div>
      ${t === 'gasto' ? `<div class="field"><label for="fSub">Detalle</label><select id="fSub">${subOptions(m.cat, m.sub)}</select></div>` : ''}
      ${t === 'gasto' && isVehCat(m.cat) ? `<div class="row2"><div class="field"><label for="fVeh">Vehículo</label><select id="fVeh">${vehOptions(m.veh || (m.id ? null : guessVeh(m.note)))}</select></div><div class="field"><label for="fKm">Kilometraje</label><input id="fKm" inputmode="numeric" value="${m.km || ''}" placeholder="Opcional"></div></div>` : ''}`}
    <div class="field"><label for="fNote">Nota</label><input id="fNote" value="${esc(m.note)}" placeholder="${t === 'cambio' ? 'Ej: vendí dólares' : 'Ej: mercado de la semana'}"></div>
    ${m.ref ? `<p class="hint">Referencia: ${esc(m.ref)}</p>` : ''}
    ${m.split ? `<p class="hint">Desglose de la factura: ${esc(m.split.map(x => partName(x.cat || m.cat, x.sub) + ' ' + money(x.amt, acct(m.acct).cur)).join(' · '))}</p>` : ''}
    ${m.rate ? `<p class="hint">Tasa guardada: ${fmt(m.rate)} Bs por dólar.</p>` : ''}
    <button class="btn accent" id="fSave">Guardar</button>
    ${isNew ? '' : `<button class="btn danger" id="fDel">Borrar</button>`}
    <button class="btn ghost" id="fCancel">Cancelar</button>`;
    const keep = () => { m.amt = $('#fAmt').value; m.date = $('#fDate').value; m.acct = $('#fAcct').value; m.note = $('#fNote').value; if ($('#fTo')) { m.to = $('#fTo').value; m.toAmt = $('#fToAmt').value; } if ($('#fCat')) { if (m.type === 'entrada') m.src = $('#fCat').value; else { if (m.cat !== $('#fCat').value) m.sub = null; m.cat = $('#fCat').value; } m.method = $('#fMet').value; } if ($('#fSub')) m.sub = $('#fSub').value || null; if ($('#fVeh') && $('#fVeh').value !== '__newveh') m.veh = $('#fVeh').value || null; if ($('#fKm')) m.km = Math.round(num($('#fKm').value)) || null; };
    sh.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { keep(); m.type = b.dataset.t; if (m.type === 'cambio' && !m.to) m.to = (S.accounts.find(a => a.id !== m.acct) || S.accounts[0]).id; draw(sh); });
    $('#fAcct').onchange = () => { keep(); draw(sh); };
    if ($('#fCat')) $('#fCat').onchange = () => {
      if ($('#fCat').value === '__new') { const prev = m.type === 'entrada' ? m.src : m.cat; const id = addInline(m.type === 'entrada' ? 'src' : 'cat'); keep(); if (m.type === 'entrada') m.src = id || prev; else { m.cat = id || prev; m.sub = null; } draw(sh); return; }
      if (m.type === 'gasto') { keep(); draw(sh); }
    };
    if ($('#fVeh')) $('#fVeh').onchange = () => { if ($('#fVeh').value === '__newveh') { const prev = m.veh; const id = addVeh(); keep(); m.veh = id || prev; draw(sh); } };
    if ($('#fSub')) $('#fSub').onchange = () => { if ($('#fSub').value === '__new') { const prev = m.sub; const id = addInline('sub', m.cat); keep(); m.sub = id || prev; draw(sh); } };
    if ($('#fTo')) $('#fTo').onchange = () => { keep(); draw(sh); };
    $('#fCancel').onclick = closeSheet;
    $('#fSave').onclick = async () => {
      keep();
      const out = { type: m.type, date: m.date || today(), acct: m.acct, cur: acct(m.acct).cur, amt: num(m.amt), note: m.note.trim() };
      if (!(out.amt > 0)) { toast('Escribe un monto mayor que cero'); return; }
      if (m.type === 'cambio') { out.to = m.to; out.toAmt = num(m.toAmt); out.toCur = acct(m.to).cur; out.method = 'transf'; if (out.to === out.acct) { toast('Elige dos cuentas distintas'); return; } if (!(out.toAmt > 0)) { toast('Escribe el monto que entra'); return; } }
      else { out.method = m.method; if (m.type === 'entrada') out.src = m.src; else { out.cat = m.cat; out.sub = m.sub || null; out.veh = isVehCat(m.cat) ? (m.veh || null) : null; out.km = isVehCat(m.cat) ? (m.km || null) : null; } }
      if (m.raw) out.raw = m.raw;
      if (m.ref) out.ref = m.ref;
      if (m.split && out.type === 'gasto' && out.cat === m.cat) { const old = m.split.reduce((s, x) => s + x.amt, 0) || 1; out.split = m.split.map(x => ({ ...x, amt: +(x.amt * out.amt / old).toFixed(2) })); out.nItems = m.nItems || null; } else if (!isNew) out.split = null;
      const r = rateFor(out.date) || {};
      out.rate = (m.date === out.date && m.rate) ? m.rate : (r.bs || null);
      out.cad = (m.date === out.date && m.cad) ? m.cad : (r.cad || 0.72);
      closeSheet();
      try { if (isNew) await store.addMov(out); else { if (out.type !== 'cambio') { out.to = null; out.toAmt = null; } if (out.type === 'entrada') { out.cat = null; out.sub = null; } else out.src = null; if (out.type === 'cambio') out.sub = null; await store.updateMov(m.id, out); } toast('Guardado'); }
      catch (e) { toast('No se pudo guardar: ' + e.message); }
    };
    if ($('#fDel')) $('#fDel').onclick = async e => {
      const b = e.currentTarget;
      if (!b.dataset.sure) { b.dataset.sure = '1'; b.textContent = 'Toca otra vez para borrar'; return; }
      closeSheet(); await store.deleteMov(m.id); toast('Movimiento borrado');
    };
  };
  openSheet('', draw);
}

function exitSheet() {
  openSheet(`<h3>Salir</h3><p class="hint">Todo lo que anotaste ya está guardado.</p>
    <button class="btn accent" id="xClose">Cerrar la app</button>
    ${store.mode === 'cloud' ? `<button class="btn ghost" data-signout>Cerrar sesión</button><p class="hint">Cierra la sesión solo si otra persona va a usar este teléfono. Para volver a entrar tendrás que tocar "Entrar con Google".</p>` : ''}
    <button class="btn ghost" id="xCancel">Seguir en la app</button>`, () => {
    $('#xCancel').onclick = closeSheet;
    $('#xClose').onclick = () => {
      closeSheet();
      try { window.close(); } catch (e) {}
      setTimeout(() => toast('Tu teléfono no deja cerrarla desde aquí. Usa el botón de inicio o desliza hacia arriba.'), 300);
    };
  });
}
function catDetailSheet(cat) {
  const [a, b, , , lbl] = periodRange();
  const share = t => partsOf(t).filter(x => x.cat === cat).reduce((s, x) => s + x.f, 0);
  const list = inRange(a, b).filter(t => t.type === 'gasto' && share(t) > 0).sort((x, y) => y.date.localeCompare(x.date));
  const total = list.reduce((s, t) => s + inBase(t) * share(t), 0);
  const bySub = {}; list.forEach(t => {
    partsOf(t).filter(x => x.cat === cat).forEach(x => { const k = x.sub ? subName(cat, x.sub) || 'Sin detalle' : 'Sin detalle'; bySub[k] = (bySub[k] || 0) + inBase(t) * x.f; });
  });
  const byNote = {}; list.forEach(t => { const k = (t.note || '').trim() || 'Sin nota'; byNote[k] = (byNote[k] || 0) + inBase(t) * share(t); });
  const c = catOf(cat);
  const hasSubs = subsOf(cat).length > 0;
  openSheet(`<h3>${esc(c.n)}</h3><p class="hint">${esc(lbl)} · ${list.length} gastos · total ${showBase(total)}</p>
    ${hasSubs ? `<div class="sec"><h3>Por detalle</h3></div><div class="card pad">${bars(Object.entries(bySub).sort((x, y) => y[1] - x[1]).map(([l, v]) => ({ l, v, c: c.c })))}</div>` : `<p class="hint">Esta categoría no tiene subcategorías. Puedes agregarlas en Ajustes → Categorías.</p>`}
    ${isVehCat(cat) ? (() => {
      const byV = {}, byVS = {};
      list.forEach(t => { const v = vehName(t.veh) || 'Sin vehículo'; const amt = inBase(t) * share(t); byV[v] = (byV[v] || 0) + amt; const sn = t.sub ? subName(cat, t.sub) || 'Sin detalle' : 'Sin detalle'; byVS[v] = byVS[v] || {}; byVS[v][sn] = (byVS[v][sn] || 0) + amt; });
      return `<div class="sec"><h3>Por vehículo</h3></div><div class="card pad">${bars(Object.entries(byV).sort((x, y) => y[1] - x[1]).map(([l, v]) => ({ l, v, c: c.c })))}</div>`
        + (vehs().length ? `<div class="line" style="margin:8px 0">${vehs().map(v => `<button class="pill" data-sheet="vehh:${v.id}" type="button">Historial de ${esc(v.n)}</button>`).join('')}</div>` : '')
        + Object.entries(byVS).sort((x, y) => byV[y[0]] - byV[x[0]]).map(([v, o]) => `<div class="sec"><h3>${esc(v)}: en qué</h3></div><div class="card pad">${bars(Object.entries(o).sort((x, y) => y[1] - x[1]).map(([l, val]) => ({ l, v: val, c: c.c })))}</div>`).join('');
    })() : ''}
    <div class="sec"><h3>Por descripción</h3></div><div class="card pad">${bars(Object.entries(byNote).sort((x, y) => y[1] - x[1]).slice(0, 10).map(([l, v]) => ({ l, v, c: c.c })))}</div>
    <div class="sec"><h3>Movimientos</h3></div><div class="card">${list.map(txRow).join('') || '<div class="empty">Sin gastos</div>'}</div>
    <button class="btn ghost" id="cdClose">Cerrar</button>`, () => { $('#cdClose').onclick = closeSheet; });
}
function rateSheet() {
  const r = curRate() || {};
  openSheet(`<h3>Tasa de hoy</h3><p class="hint">Se busca sola cada día cuando hay internet. Si no carga o quieres otra, escríbela aquí.</p>
    <div class="field"><label for="rBs">Bs por dólar</label><input id="rBs" inputmode="decimal" value="${numStr(RATES[today()] && RATES[today()].bs || '')}" placeholder="${r.bs ? numStr(r.bs) : 'Ej: 245,50'}"></div>
    <div class="field"><label for="rCad">1 dólar canadiense en dólares</label><input id="rCad" inputmode="decimal" value="${numStr(r.cad || 0.72)}"></div>
    <button class="btn accent" id="rSave">Guardar tasa de hoy</button><button class="btn ghost" id="rAuto">Buscar de nuevo automática</button><button class="btn ghost" id="rCancel">Cancelar</button>`, () => {
    $('#rCancel').onclick = closeSheet;
    $('#rSave').onclick = async () => { const bs = num($('#rBs').value) || r.bs; const cad = num($('#rCad').value) || 0.72; if (!bs) { toast('Escribe la tasa en Bs'); return; } closeSheet(); await store.setRate(today(), { bs, cad, src: 'manual' }); toast('Tasa guardada'); };
    $('#rAuto').onclick = async () => { closeSheet(); const had = RATES[today()]; delete RATES[today()]; await ensureTodayRate(); if (!RATES[today()] && had) RATES[today()] = had; toast(RATES[today()] ? 'Tasa actualizada' : 'No se pudo buscar la tasa. Escríbela a mano.'); render(); };
  });
}

// Historial de mantenimiento de un vehículo: por tipo de servicio, cuántas veces, último (fecha y km) y total.
function vehHistSheet(id) {
  const v = vehs().find(x => x.id === id); if (!v) return;
  const list = MOVS.filter(t => t.type === 'gasto' && t.veh === id).sort((a, b) => b.date.localeCompare(a.date) || (b.km || 0) - (a.km || 0));
  const total = list.reduce((s, t) => s + inBase(t), 0);
  const lastKm = list.filter(t => t.km).sort((a, b) => b.km - a.km)[0];
  const by = {}; list.forEach(t => { const k = t.sub ? subName(t.cat, t.sub) || 'Otros' : 'Sin detalle'; (by[k] = by[k] || []).push(t); });
  const groups = Object.entries(by).sort((a, b) => b[1][0].date.localeCompare(a[1][0].date));
  const fmtKm = k => fmt(k, 0) + ' km';
  openSheet(`<h3>${esc(v.n)}${v.placa ? ` <small class="hint">· ${esc(v.placa)}</small>` : ''}</h3>
    <p class="hint">${list.length} gastos · total ${showBase(total)}${lastKm ? ` · último kilometraje anotado: <b>${fmtKm(lastKm.km)}</b> (${dshort(lastKm.date)})` : ''}</p>
    ${groups.length ? groups.map(([k, ts]) => { const last = ts[0]; const sum = ts.reduce((s, t) => s + inBase(t), 0); return `<div class="sec"><h3>${esc(k)}</h3><small class="hint">${ts.length} ${ts.length === 1 ? 'vez' : 'veces'} · ${showBase(sum)}</small></div>
      <div class="card pad"><p style="margin:0 0 6px"><b>Último:</b> ${dlabel(last.date)}${last.km ? ' · ' + fmtKm(last.km) : ''}${last.note ? ' · ' + esc(last.note) : ''}</p>
      ${ts.map(t => `<div class="line" style="justify-content:space-between;font-size:13px;padding:3px 0;border-top:1px solid var(--line)"><span>${dshort(t.date)} ${t.date.slice(0, 4)}${t.km ? ' · ' + fmtKm(t.km) : ''} · ${esc(t.note || '')}</span><b class="num">${money(t.amt, t.cur)}</b></div>`).join('')}</div>`; }).join('')
      : '<div class="empty">Todavía no hay gastos de este vehículo.</div>'}
    <p class="hint">Consejo: anota el kilometraje al cambiar aceite o repuestos (ej: <b>cambio de aceite 35$ 85.000 km</b>) y aquí verás a cuántos km fue cada cambio. Escribe en la nota qué repuesto fue (ej: batería) para contarlos.</p>
    <button class="btn ghost" id="vhEdit">Editar nombre o placa</button>
    <button class="btn ghost" id="vhClose">Cerrar</button>`, () => { $('#vhClose').onclick = closeSheet; $('#vhEdit').onclick = () => vehSheet(id); });
}
function vehSheet(id) {
  const isNew = id === 'new', v = isNew ? { n: '' } : vehs().find(x => x.id === id);
  if (!v) return;
  const used = !isNew && MOVS.some(t => t.veh === id);
  openSheet(`<h3>${isNew ? 'Nuevo vehículo' : 'Editar vehículo'}</h3>
    <div class="field"><label for="vN">Nombre</label><input id="vN" value="${esc(v.n)}" placeholder="Ej: Corolla gris, Moto, Camioneta"></div>
    <div class="field"><label for="vP">Placa (opcional)</label><input id="vP" value="${esc(v.placa || '')}" placeholder="Puedes ponerla después" autocapitalize="characters"></div>
    <p class="hint">Si escribes este nombre al anotar (ej: gasolina 20$ moto), el gasto va a ese vehículo. Si no, se usa el último que elegiste.</p>
    <button class="btn accent" id="vSave">Guardar</button>
    ${isNew ? '' : `<button class="btn danger" id="vDel" ${used ? 'disabled' : ''}>${used ? 'No se puede borrar: tiene gastos' : 'Borrar'}</button>`}
    <button class="btn ghost" id="vCancel">Cancelar</button>`, () => {
    $('#vCancel').onclick = closeSheet;
    $('#vSave').onclick = async () => { const n = $('#vN').value.trim(); if (!n) { toast('Escribe un nombre'); return; } const placa = $('#vP').value.trim().toUpperCase(); S.vehs = isNew ? [...vehs(), { id: 'v' + Date.now().toString(36), n, placa }] : vehs().map(x => x.id === id ? { ...x, n, placa } : x); closeSheet(); await store.saveSettings(S); toast('Guardado'); render(); };
    if ($('#vDel')) $('#vDel').onclick = async () => { S.vehs = vehs().filter(x => x.id !== id); closeSheet(); await store.saveSettings(S); toast('Borrado'); render(); };
  });
}
function listSheet(kind, id) {
  const isAcct = kind === 'acct';
  const coll = kind === 'cat' ? S.cats : kind === 'src' ? S.srcs : null;
  const isNew = id === 'new';
  const it = isAcct ? (isNew ? { n: '', cur: 'USD', ini: 0, k: [] } : S.accounts.find(a => a.id === id)) : (isNew ? { n: '', c: PALETTE[Object.keys(coll).length % PALETTE.length], k: [] } : coll[id]);
  const used = !isNew && MOVS.some(t => isAcct ? (t.acct === id || t.to === id) : kind === 'cat' ? (t.cat === id || (t.split || []).some(x => x.cat === id)) : t.src === id);
  const title = { acct: 'cuenta', cat: 'categoría', src: 'fuente de ingreso' }[kind];
  openSheet(`<h3>${isNew ? 'Nueva ' + title : 'Editar ' + title}</h3>
    <div class="field"><label for="lN">Nombre</label><input id="lN" value="${esc(it.n)}"></div>
    ${isAcct ? `<div class="row2"><div class="field"><label for="lCur">Moneda</label><select id="lCur" ${used ? 'disabled' : ''}>${CURS.map(c => `<option ${c === it.cur ? 'selected' : ''}>${c}</option>`).join('')}</select></div><div class="field"><label for="lIni">Saldo inicial</label><input id="lIni" inputmode="decimal" value="${numStr(it.ini)}"></div></div>
      ${isNew ? '' : `<div class="field"><label for="lHoy">¿Cuánto tienes hoy? (opcional)</label><input id="lHoy" inputmode="decimal" placeholder="Hoy la app calcula ${esc(money(balances()[id] || 0, it.cur))}"></div><p class="hint">Si lo escribes, la app ajusta el saldo inicial para que, con los movimientos que ya anotaste, hoy te dé justo eso.</p>`}`
      : `<div class="field"><label>Color</label><div class="chips" id="lC">${PALETTE.map(c => `<button class="chip" data-c="${c}" aria-pressed="${c === it.c}" style="background:${c};width:30px;height:30px;padding:0;border-width:3px;border-color:${c === it.c ? 'var(--ink)' : 'transparent'}" aria-label="Color"></button>`).join('')}</div></div>`}
    ${kind === 'cat' && !isNew ? `<div class="field"><label for="lMerge">Unir con otra categoría</label><select id="lMerge"><option value="">— No unir —</option>${Object.entries(S.cats).filter(([k]) => k !== id).map(([k, c]) => `<option value="${k}">${esc(c.n)}</option>`).join('')}</select></div><p class="hint">Si eliges una, sus gastos, palabras y detalles pasan a esta categoría y la otra desaparece. No se pierde ningún movimiento.</p>` : ''}
    ${kind === 'cat' ? `<div class="field"><label for="lSubs">Subcategorías (separadas por coma)</label><input id="lSubs" value="${esc((it.subs || []).map(z => z.n).join(', '))}" placeholder="Carne, Verduras, Queso, Huevos"></div><p class="hint">Opcional. Sirve para ver en qué se gasta más dentro de esta categoría.</p>` : ''}
    ${kind === 'cat' ? `<label class="setrow" style="padding:8px 0;gap:10px;justify-content:flex-start"><input type="checkbox" id="lVeh" ${it.veh ? 'checked' : ''} style="width:20px;height:20px"><span>Preguntar a qué vehículo va el gasto</span></label>` : ''}
    <div class="field"><label for="lK">Palabras clave (separadas por coma)</label><input id="lK" value="${esc((it.k || []).join(', '))}" placeholder="${isAcct ? 'zelle, banco' : 'mercado, super'}"></div>
    <p class="hint">${isAcct ? 'Si escribes una de estas palabras en el registro rápido, el movimiento va a esta cuenta.' : 'Si escribes una de estas palabras, la app elige esta ' + title + ' sola.'}</p>
    <button class="btn accent" id="lSave">Guardar</button>
    ${!isNew && !(kind !== 'acct' && id === 'otros') ? `<button class="btn danger" id="lDel" ${used ? 'disabled title="Tiene movimientos"' : ''}>${used ? 'No se puede borrar: tiene movimientos' : 'Borrar'}</button>` : ''}
    <button class="btn ghost" id="lCancel">Cancelar</button>`, sh => {
    let color = it.c;
    sh.querySelectorAll('[data-c]').forEach(b => b.onclick = () => { color = b.dataset.c; sh.querySelectorAll('[data-c]').forEach(x => x.style.borderColor = x.dataset.c === color ? 'var(--ink)' : 'transparent'); });
    $('#lCancel').onclick = closeSheet;
    $('#lSave').onclick = async () => {
      const n = $('#lN').value.trim(); if (!n) { toast('Escribe un nombre'); return; }
      const k = $('#lK').value.split(',').map(x => norm(x.trim())).filter(Boolean);
      if (isAcct) {
        let ini = num($('#lIni').value);
        const hoy = $('#lHoy') && $('#lHoy').value.trim();
        if (hoy) ini = +(num(hoy) - ((balances()[id] || 0) - (+it.ini || 0))).toFixed(2);
        const a = { id: isNew ? 'a' + Date.now().toString(36) : id, n, cur: $('#lCur').value, ini, k };
        S.accounts = isNew ? [...S.accounts, a] : S.accounts.map(x => x.id === id ? a : x);
      } else {
        const key = isNew ? (kind[0] + Date.now().toString(36)) : id;
        const item = { ...(isNew ? {} : coll[id]), n, c: color, k };
        if (kind === 'cat') { item.veh = !!($('#lVeh') && $('#lVeh').checked); }
        if (kind === 'cat') { const old = it.subs || []; item.subs = $('#lSubs').value.split(',').map(x => x.trim()).filter(Boolean).map(x => old.find(z => subId(z.n) === subId(x)) || { n: x, k: [] }); }
        const next = { ...coll, [key]: item };
        if (kind === 'cat') S.cats = next; else S.srcs = next;
        const mg = $('#lMerge') && $('#lMerge').value;
        if (mg) { closeSheet(); const n = await mergeCats(mg, key); toast('Unidas: ' + n + ' gastos movidos'); return; }
      }
      closeSheet(); await store.saveSettings(S); toast('Guardado');
    };
    const del = $('#lDel');
    if (del && !used) del.onclick = async e => {
      const b = e.currentTarget; if (!b.dataset.sure) { b.dataset.sure = '1'; b.textContent = 'Toca otra vez para borrar'; return; }
      if (isAcct) { if (S.accounts.length <= 1) { toast('Debe quedar al menos una cuenta'); return; } S.accounts = S.accounts.filter(x => x.id !== id); }
      else { const next = { ...coll }; delete next[id]; if (kind === 'cat') S.cats = next; else S.srcs = next; }
      closeSheet(); await store.saveSettings(S); toast('Borrado');
    };
  });
}

/* ================= Excel ================= */
let xlsxLoading = null;
function loadXLSX() {
  if (window.XLSX) return Promise.resolve();
  return xlsxLoading || (xlsxLoading = new Promise((res, rej) => { const s = document.createElement('script'); s.src = 'vendor/xlsx.full.min.js'; s.onload = res; s.onerror = () => { xlsxLoading = null; rej(new Error('sin conexión')); }; document.head.appendChild(s); }));
}
async function exportExcel(scope) {
  let a = '0000-01-01', b = '9999-12-31', name = 'Respaldo Mis Finanzas ' + today();
  if (scope === 'period') { const p = periodRange(); a = p[0]; b = p[1]; name = 'Mis Finanzas ' + a + ' a ' + b; }
  try { await loadXLSX(); } catch (e) { toast('Necesitas internet para descargar el Excel'); return; }
  const list = inRange(a, b).sort((x, y) => x.date.localeCompare(y.date));
  const rows = list.map(t => ({
    Fecha: t.date, Referencia: t.ref || '', Tipo: t.type === 'gasto' ? 'Gasto' : t.type === 'entrada' ? 'Entrada' : 'Cambio', Descripción: t.note,
    'Categoría / Fuente': t.type === 'gasto' ? catOf(t.cat).n : t.type === 'entrada' ? srcOf(t.src).n : '',
    Subcategoría: t.type === 'gasto' && t.sub ? subName(t.cat, t.sub) : '',
    Vehículo: t.veh ? vehName(t.veh) : '',
    Kilometraje: t.km || '',
    Placa: t.veh ? ((vehs().find(v => v.id === t.veh) || {}).placa || '') : '',
    Desglose: t.split && t.split.length ? t.split.map(x => partName(x.cat || t.cat, x.sub) + ' ' + x.amt).join('; ') : '',
    Cuenta: acct(t.acct).n, 'Cuenta destino': t.type === 'cambio' ? acct(t.to).n : '', Método: METHODS[t.method] || '',
    Monto: t.type === 'gasto' ? -t.amt : t.type === 'entrada' ? t.amt : -t.amt, Moneda: t.cur,
    'Monto que entra': t.type === 'cambio' ? t.toAmt : '', 'Tasa Bs/$': bsRate(t) ? +bsRate(t).toFixed(2) : '',
    'Equivalente $': +(toUSD(t) * (t.type === 'entrada' ? 1 : -1)).toFixed(2), 'Equivalente Bs': bsRate(t) ? Math.round(toUSD(t) * bsRate(t) * (t.type === 'entrada' ? 1 : -1)) : '',
  }));
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(rows), 'Movimientos');
  const byCat = {}; list.filter(t => t.type === 'gasto').forEach(t => partsOf(t).forEach(x => byCat[x.cat] = (byCat[x.cat] || 0) + toUSD(t) * x.f));
  const bySrc = {}; list.filter(t => t.type === 'entrada').forEach(t => bySrc[t.src] = (bySrc[t.src] || 0) + toUSD(t));
  const sum = [...Object.entries(bySrc).map(([k, v]) => ({ Tipo: 'Entrada', Concepto: srcOf(k).n, 'Total $': +v.toFixed(2) })), ...Object.entries(byCat).sort((x, y) => y[1] - x[1]).map(([k, v]) => ({ Tipo: 'Gasto', Concepto: catOf(k).n, 'Total $': +v.toFixed(2) }))];
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(sum), 'Resumen');
  if (scope === 'all') {
    const bal = balances();
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(S.accounts.map(x => ({ Cuenta: x.n, Moneda: x.cur, 'Saldo inicial': +x.ini || 0, 'Saldo de hoy': +(bal[x.id] || 0).toFixed(2), 'Palabras clave': (x.k || []).join(', ') }))), 'Cuentas');
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(Object.values(S.cats).map(c => ({ Categoría: c.n, Subcategorías: (c.subs || []).map(z => z.n).join(', '), 'Palabras clave': (c.k || []).join(', ') }))), 'Categorías');
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(Object.values(S.srcs).map(c => ({ Fuente: c.n, 'Palabras clave': (c.k || []).join(', ') }))), 'Fuentes');
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(Object.keys(RATES).sort().map(d => ({ Fecha: d, 'Bs por $': RATES[d].bs || '', '$ por CAD': RATES[d].cad || '', Origen: RATES[d].src === 'manual' ? 'A mano' : 'Automática' }))), 'Tasas');
  }
  XLSX.writeFile(wb, name + '.xlsx');
  toast('Excel descargado');
}

/* ================= Navegación y eventos ================= */
function render() {
  if (!S) return;
  slot.innerHTML = '';
  ({ inicio: renderInicio, movs: renderMovs, registrar: renderRegistrar, reportes: renderReportes, ajustes: renderAjustes })[route]();
  document.querySelectorAll('#tabbar button').forEach(b => { if (b.dataset.go === route) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); });
}
function go(r) { if (document.activeElement) document.activeElement.blur(); route = r; if (r !== 'registrar') { sessionLog = []; lastSaved = null; draft = null; photoQueue = []; photoTotal = 0; pageBase = ''; } render(); if (r !== 'registrar') view.scrollTop = 0; }

document.addEventListener('click', e => {
  const el = e.target.closest('button,[data-go],[data-catdet]'); if (!el) return;
  const d = el.dataset;
  if (d.go) { if (d.go === 'movs') movAcct = null; renderMovs.lim = 30; go(d.go); }
  else if (d.acct) { movAcct = d.acct; movFilter = 'todos'; go('movs'); }
  else if ('acctClear' in d) { movAcct = null; renderMovs(); }
  else if (d.mf) { movFilter = d.mf; renderMovs(); }
  else if ('more' in d) { renderMovs.lim = (renderMovs.lim || 30) + 30; renderMovs(); }
  else if (d.period) { period = d.period; pOffset = 0; renderReportes(); }
  else if (d.poff) { pOffset = Math.min(0, pOffset + +d.poff); renderReportes(); }
  else if (d.base) { S.base = d.base; store.saveSettings(S); }
  else if (d.catdet) catDetailSheet(d.catdet);
  else if (d.edit) { const m = MOVS.find(x => x.id === d.edit); if (m) movSheet({ ...m }); }
  else if (d.sheet) {
    if (d.sheet === 'rate') rateSheet();
    else if (d.sheet === 'new') movSheet({});
    else if (d.sheet === 'cambio') movSheet({ type: 'cambio', acct: (S.accounts.find(a => a.cur !== 'Bs') || S.accounts[0]).id, to: S.accounts[0].id });
    else { const [k, id] = d.sheet.split(':'); if (k === 'veh') vehSheet(id); else if (k === 'vehh') vehHistSheet(id); else listSheet(k, id); }
  }
  else if (d.export) exportExcel(d.export);
  else if ('signout' in d) { closeSheet(); store.signOut(); }
  else if ('exit' in d) exitSheet();
});
$('#sheetBack').addEventListener('click', closeSheet);

function loginScreen(err) {
  $('#tabbar').hidden = true; slot.innerHTML = '';
  view.innerHTML = `<div class="login"><h1>Mis Finanzas</h1><p>Tus gastos y entradas en Bs, dólares, USDT y CAD, en un solo lugar.</p>
  <button class="btn accent" id="gsign">Entrar con Google</button>${err ? `<p class="hint" style="color:var(--out)">${esc(err)}</p>` : ''}</div>`;
  $('#gsign').onclick = async () => { try { await store.signIn(); } catch (e) { loginScreen(e.code === 'auth/unauthorized-domain' ? 'Falta autorizar este dominio en Firebase (Authentication → Configuración → Dominios autorizados).' : 'No se pudo entrar: ' + (e.code || e.message)); } };
}

async function main() {
  try { store = await createStore(); }
  catch (e) { view.innerHTML = `<div class="login"><h1>Mis Finanzas</h1><p>No se pudo conectar. Revisa tu internet y vuelve a abrir la app.</p></div>`; return; }
  store.onAuth(u => {
    USER = u;
    if (!u) { S = null; loginScreen(); return; }
    let rateTried = false;
    store.subscribe(data => {
      MOVS = data.movs || []; RATES = data.rates || {};
      if (!data.settings) { store.saveSettings(structuredClone(DEFAULT_SETTINGS)); return; }
      S = { ...structuredClone(DEFAULT_SETTINGS), ...data.settings };
      if (!S.mergedAlimentacion) {
        // Pedido de Yuya (3 dic 2026): una sola categoría "Alimentación" con lo de Mercado y Alimentacion.
        S.mergedAlimentacion = true;
        const alim = Object.keys(S.cats).find(k => k !== 'mercado' && norm(S.cats[k].n).trim() === 'alimentacion');
        if (S.cats.mercado && norm(S.cats.mercado.n) === 'mercado') S.cats = { ...S.cats, mercado: { ...S.cats.mercado, n: 'Alimentación', k: [...new Set([...(S.cats.mercado.k || []), 'alimentacion'])] } };
        store.saveSettings(S);
        if (alim && S.cats.mercado) mergeCats(alim, 'mercado', 'Alimentación').then(n => toast('Uní Mercado y Alimentación (' + n + ' gastos movidos)')).catch(() => {});
      }
      if (!S.vehSeeded) {
        // Detalles de vehículo para Transporte/Vehículos, sin tocar los que ella ya tenga.
        const cats = { ...S.cats };
        for (const [k, c] of Object.entries(cats)) {
          if (!(k === 'transporte' || /vehicul|carro|transporte/.test(norm(c.n)))) continue;
          const subs = [...(c.subs || [])]; VEH_SUBS.forEach(z => { if (!subs.find(y => subId(y.n) === subId(z.n))) subs.push(z); });
          cats[k] = { ...c, subs, veh: true };
        }
        S.cats = cats; S.vehSeeded = true; S.vehs = S.vehs || [];
        store.saveSettings(S);
      }
      if (!S.subsSeeded) {
        const cats = { ...S.cats };
        for (const [k, subs] of Object.entries(DEFAULT_SUBS)) if (cats[k] && !(cats[k].subs && cats[k].subs.length)) cats[k] = { ...cats[k], subs };
        S.cats = cats; S.subsSeeded = true;
        store.saveSettings(S);
      }
      $('#tabbar').hidden = false;
      const typing = document.activeElement && document.activeElement.id === 'q';
      if (route === 'registrar' && (typing || photoBusy || (draft && draft.foto) || photoQueue.length)) { /* no interrumpir mientras escribe o revisa fotos */ }
      else if ($('#sheet').hidden) render();
      if (!rateTried) { rateTried = true; setTimeout(() => ensureTodayRate().catch(() => {}), 2500); }
    });
  });
}
if ('serviceWorker' in navigator) window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
main();

// Saca fecha, negocio, monto, referencia y banco del texto leído de una foto
// (capturas de pago móvil, facturas y tickets de caja de Venezuela).
// Funciones puras: se pueden probar sin navegador.

export const BANCOS = [
  ['0102', 'Banco de Venezuela', ['banco de venezuela', 'bdv']], ['0104', 'Venezolano de Crédito', ['venezolano de credito']],
  ['0105', 'Mercantil', ['mercantil']], ['0108', 'Provincial', ['provincial', 'bbva']], ['0114', 'Bancaribe', ['bancaribe']],
  ['0115', 'Banco Exterior', ['exterior']], ['0128', 'Banco Caroní', ['caroni']], ['0134', 'Banesco', ['banesco']],
  ['0137', 'Sofitasa', ['sofitasa']], ['0138', 'Banco Plaza', ['banco plaza']], ['0151', 'BFC Fondo Común', ['fondo comun', 'bfc']],
  ['0156', '100% Banco', ['100% banco']], ['0157', 'DelSur', ['delsur']], ['0163', 'Banco del Tesoro', ['tesoro']],
  ['0166', 'Banco Agrícola', ['agricola']], ['0168', 'Bancrecer', ['bancrecer']], ['0169', 'R4 / Mi Banco', ['mi banco', 'mibanco', 'r4']],
  ['0171', 'Banco Activo', ['banco activo']], ['0172', 'Bancamiga', ['bancamiga']], ['0174', 'Banplus', ['banplus']],
  ['0175', 'Banco Digital de los Trabajadores', ['bicentenario', 'digital de los trabajadores']], ['0177', 'Banfanb', ['banfanb']],
  ['0191', 'BNC Nacional de Crédito', ['nacional de credito', 'bnc']],
];
const plain = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
const MESES = { ene: 1, feb: 2, mar: 3, abr: 4, may: 5, jun: 6, jul: 7, ago: 8, sep: 9, set: 9, oct: 10, nov: 11, dic: 12 };

// "1.250,50" "1,250.50" "1250,5" "250" -> número
export function aNumero(s) {
  s = String(s).replace(/\s/g, '');
  const p = s.lastIndexOf('.'), c = s.lastIndexOf(',');
  let ent, dec = '';
  if (p > -1 && c > -1) { const i = Math.max(p, c); ent = s.slice(0, i); dec = s.slice(i + 1); }
  else if (p > -1 || c > -1) {
    const i = Math.max(p, c), after = s.slice(i + 1);
    if (after.length === 3 && (s.match(/[.,]/g) || []).length >= 1) { ent = s; dec = ''; }
    else { ent = s.slice(0, i); dec = after; }
  } else ent = s;
  const n = parseFloat((ent.replace(/\D/g, '') || '0') + '.' + (dec.replace(/\D/g, '') || '0'));
  return isNaN(n) ? null : n;
}
const NUM = '(\\d{1,3}(?:[.,\\s]\\d{3})+(?:[.,]\\d{1,2})?|\\d+(?:[.,]\\d{1,2})?)';

function fecha(t) {
  let m = t.match(/\b(\d{1,2})\s*[\/.-]\s*(\d{1,2})\s*[\/.-]\s*(\d{4}|\d{2})\b/);
  if (m) { const y = m[3].length === 2 ? '20' + m[3] : m[3]; const d = +m[1], mo = +m[2]; if (d >= 1 && d <= 31 && mo >= 1 && mo <= 12) return `${y}-${String(mo).padStart(2, '0')}-${String(d).padStart(2, '0')}`; }
  m = t.match(/\b(\d{4})-(\d{2})-(\d{2})\b/);
  if (m) return `${m[1]}-${m[2]}-${m[3]}`;
  m = plain(t).match(/\b(\d{1,2})\s*(?:de\s+)?(ene|feb|mar|abr|may|jun|jul|ago|sep|set|oct|nov|dic)[a-z.]*\s*(?:de\s+|del\s+)?(\d{4})\b/);
  if (m) return `${m[3]}-${String(MESES[m[2]]).padStart(2, '0')}-${String(+m[1]).padStart(2, '0')}`;
  return null;
}

function moneda(line) {
  const l = plain(line);
  if (/usdt/.test(l)) return 'USDT';
  if (/\$|\busd\b|dolar|\bref\b/.test(l)) return 'USD';
  if (/\bbs|bolivar|\bves\b/.test(l)) return 'Bs';
  return null;
}

function monto(lines, tipo) {
  const L = lines.map(plain);
  const pick = (re, avoid) => {
    let best = null;
    L.forEach((l, i) => {
      if (!re.test(l) || (avoid && avoid.test(l))) return;
      // número en la misma línea, o en la siguiente si la etiqueta va sola
      const src = [lines[i], lines[i + 1] || ''];
      for (const s of src) {
        const all = [...s.matchAll(new RegExp(NUM, 'g'))].filter(x => !/^\d{5,}$/.test(x[1].replace(/[.,\s]/g, '')) || /[.,]\d{2}$/.test(x[1]));
        if (all.length) {
          const dec = all.filter(x => /[.,]\d{2}$/.test(x[1]));
          const last = (dec.length ? dec : all)[(dec.length ? dec : all).length - 1], v = aNumero(last[1]);
          // la moneda que está pegada al número; si la línea tiene varios montos, el "$" de otro no cuenta
          const near = moneda(s.slice(Math.max(0, last.index - 5), last.index) + ' ' + s.slice(last.index + last[1].length, last.index + last[1].length + 4));
          const cur = near || (all.length === 1 ? moneda(lines[i]) || moneda(s) : null);
          if (v && (!best || (tipo !== 'pagomovil' && v > best.v))) best = { v, cur };
          break;
        }
      }
    });
    return best;
  };
  if (tipo === 'voucher') return pick(/\bmonto\b|\btotal\b|\bimporte\b/, /sub\s*-?\s*total/) || null;
  if (tipo === 'pagomovil') return pick(/\bmonto|importe|\bbs\.?\s*\d|cantidad/) || pick(/total/);
  return pick(/\btotal\b|total a pagar|monto total|neto a pagar|importe total/, /sub\s*-?\s*total|total\s+items|total\s+art|cant/) || pick(/\bmonto|\bpagar|efectivo|tarjeta|debito/) || null;
}

function negocio(lines, tipo) {
  if (tipo === 'voucher') {
    const bad = /venta|debito|credito|mastercard|visa|maestro|banco|provincial|banesco|mercantil|venezuela|clave|invalida|requiere|firma|terminal|lote|ticket|version|aprobad|autor|operac|monto|fecha|hora|copia|cliente|comercio|debit/;
    const mi = lines.findIndex(l => /\bmonto\b/i.test(plain(l)));
    let best = null;
    lines.forEach((l, i) => {
      if (mi >= 0 && i > mi) return;
      for (const m of l.matchAll(/\b([A-ZÁÉÍÓÚÑ]{3,}(?:\s[A-ZÁÉÍÓÚÑ]{3,}){1,3})\b/g)) if (!bad.test(plain(m[1]))) best = m[1];
    });
    return best ? limpia(best) : null;
  }
  if (tipo === 'pagomovil') {
    for (let i = 0; i < lines.length; i++) {
      const l = plain(lines[i]);
      const m = lines[i].match(/(?:beneficiario|destinatario|receptor|nombre|comercio|para)\s*[:.]?\s*(.+)/i);
      if (m && /[a-z]{3}/i.test(m[1]) && !/\d{6,}/.test(m[1])) return limpia(m[1]);
      if (/^(beneficiario|destinatario|receptor|comercio)\s*:?$/.test(l) && lines[i + 1] && /[a-z]{3}/i.test(lines[i + 1])) return limpia(lines[i + 1]);
    }
    return null;
  }
  const BIZ = /\b(tienda|automercado|supermercado|mercado|farmacia|panaderia|charcuteria|carniceria|bodega|abasto|comercial|inversiones|distribuidora|ferreteria|licoreria|frigorifico|c\.\s?a\.?|s\.\s?a\.?)\b/;
  for (const raw of lines.slice(0, 12)) {
    const l = plain(raw);
    if (!BIZ.test(l)) continue;
    const parts = raw.split(/\s{3,}|\|/).map(x => x.replace(/^[^:]{1,20}:\s*[\d\s]*\b[A-Z]?\b\s*/, '').trim()).filter(x => BIZ.test(plain(x)));
    if (parts.length) return limpia(parts[0]);
  }
  const skip = /seniat|^rif|r\.i\.f|factura|ticket|fecha|hora|caja|cajero|cliente|direcci|telf|telefono|^av\.?|avenida|calle|local|nro|n°|serial|maquina|contribuyente|domicilio|sector|urb|edif|piso|estado|municipio|copia|original/;
  for (const raw of lines.slice(0, 8)) {
    const l = plain(raw).trim();
    if (l.length < 3 || skip.test(l)) continue;
    const letters = (l.match(/[a-zñ]/g) || []).length;
    if (letters < 3 || letters / l.length < 0.5) continue;
    return limpia(raw);
  }
  return null;
}
const limpia = s => s.replace(/[|_*#=~"]+/g, ' ').replace(/\s+/g, ' ').trim().replace(/^[^A-Za-zÁÉÍÓÚÑáéíóúñ0-9]+|[^A-Za-zÁÉÍÓÚÑáéíóúñ0-9.)]+$/g, '').slice(0, 40);

export function extraerRecibo(texto) {
  const t = String(texto || '').replace(/\r/g, '');
  const lines = t.split('\n').map(x => x.trim()).filter(Boolean);
  const p = plain(t);
  let tipo = 'ticket';
  if (/pago\s*m[oó0]vil|pagomovil|operaci[oó]n exitosa|transferencia exitosa|comprobante de (pago|transferencia|operaci)|beneficiario|destinatario/.test(p)) tipo = 'pagomovil';
  else if (/venta\s*d[eé]bito|venta\s*cr[eé]dito|no requiere firma|debit mastercard|\bmaestro\b|\bterminal\b.*\blote\b|\blote\b.*\bticket\b|aid\s*:\s*a0/.test(p)) tipo = 'voucher';
  else if (/factura/.test(p)) tipo = 'factura';
  const m = monto(lines, tipo);
  let ref = null;
  const rm = t.match(/(?:referencia|ref\.?|operaci[oó]n|n[uú]mero de operaci[oó]n|nro\.?\s*ref)\s*(?:n[°ºo.]*)?\s*[:#.]?\s*(\d{4,20})/i);
  if (rm) ref = rm[1];
  let banco = null;
  for (const [c, n, al] of BANCOS) if (al.some(a => p.includes(a)) || new RegExp('\\b' + c + '\\b').test(p)) { banco = n; break; }
  const rif = tipo === 'voucher' ? ((t.match(/rif\s*[:.]?\s*([JGVE])\s*-?\s*(\d{7,9})/i) || []).slice(1).join('-').toUpperCase() || null) : (t.match(/\b([JGVE])\s*-?\s*(\d{7,9})\s*-?\s*(\d)?\b/i) || []).slice(1).filter(Boolean).join('-').toUpperCase() || null;
  // ¿Dinero que te llegó? (comprobantes o avisos de pago recibido)
  const entrada = /recibiste|has recibido|hemos recibido|recibido de|recibio un|pago recibido|abono|te (ha )?enviado|te envi[oó]|acreditad|deposito recibido|transferencia recibida|ingreso a tu cuenta/.test(p);
  if (entrada && tipo === 'ticket') tipo = 'pagomovil';
  let remitente = null;
  if (entrada) {
    for (let i = 0; i < lines.length; i++) {
      const mm = lines[i].match(/(?:remitente|ordenante|enviado por|emisor|pagador|de parte de|origen|\bde)\s*[:.]\s*(.+)/i);
      if (mm && /[a-z]{3}/i.test(mm[1]) && !/\d{6,}/.test(mm[1])) { remitente = limpia(mm[1]); break; }
      if (/^(remitente|ordenante|enviado por|emisor|pagador)\s*:?$/i.test(plain(lines[i])) && lines[i + 1] && /[a-z]{3}/i.test(lines[i + 1])) { remitente = limpia(lines[i + 1]); break; }
    }
  }
  const neg = entrada ? remitente : negocio(lines, tipo);
  const cm = t.match(/(?:concepto|descripci[oó]n|motivo)\s*[:.]?\s*([^\n]{3,40})/i);
  return {
    tipo, entrada, fecha: fecha(t), negocio: neg, rif, monto: m ? m.v : null,
    moneda: (m && m.cur) || (/soberano|bolivar|moneda\s*:?\s*bs/.test(p) ? 'Bs' : /\$|\busd\b/i.test(t) && !/\bbs\b/i.test(p) ? 'USD' : 'Bs'),
    referencia: ref, banco, concepto: cm ? limpia(cm[1]) : null,
  };
}

// Productos de una factura o ticket: [{ desc, amt }]. Se saltan totales, impuestos y pagos.
// En facturas con columnas (Cant · Precio · Subtotal · Precio+IVA) se toma el subtotal de la línea.
export function extraerItems(texto) {
  const skip = /sub\s*-?\s*total|\btotal\b|\biva\b|i\.v\.a|\bbase\b|exento|exonerado|impuesto|igtf|cambio|vuelto|efectivo|tarjeta|debito|credito|pago movil|transferencia|redondeo|descuento|saldo|limite|\brif\b|fecha|hora|caja|factura|ticket|serial|telefono|cliente|cajero|items|art[ií]culos|direcci|deposito|moneda|balanza|observaci|precio|cant\.?\s*und|codigo|descripci/;
  const out = [];
  for (const raw of String(texto || '').split('\n')) {
    const line = raw.trim();
    const pl = plain(line);
    if (!/[a-zñ]{3,}/.test(pl) || skip.test(pl)) continue;
    // la descripción es el último tramo con letras; los números de después son las columnas
    const lt = line.search(/[A-Za-zÁÉÍÓÚÑáéíóúñ]{2,}/);
    const nm = /\d+(?:[.,]\d{3})*[.,]\d{2,3}(?!\d)/g; nm.lastIndex = lt; const fm = nm.exec(line);
    if (!fm) continue; // sin un monto con decimales no es un producto
    const cut = fm.index;
    const dm = [line, line.slice(0, cut), line.slice(cut)];
    const toks = [...dm[2].matchAll(/\d{1,3}(?:[.,]\d{3})+(?:[.,]\d{1,3})?|\d+(?:[.,]\d{1,3})?/g)].map(x => x[0]);
    if (!toks.length) continue;
    const nums = toks.map(t => /^\d+[.,]\d{3}$/.test(t) && +t.split(/[.,]/)[0] < 10 ? parseFloat(t.replace(',', '.')) : aNumero(t));
    let amt = null;
    if (nums.length === 1) amt = nums[0];
    else {
      // cantidad × precio ≈ subtotal
      for (let a = 0; a < nums.length && amt == null; a++) for (let b = a + 1; b < nums.length && amt == null; b++) for (let c = b + 1; c < nums.length; c++) {
        const v = nums[a] * nums[b]; if (nums[c] > 0 && Math.abs(v - nums[c]) <= Math.max(0.05, nums[c] * 0.01)) { amt = nums[c]; break; }
      }
      // precio y subtotal iguales (cantidad 1)
      if (amt == null) for (let a = 0; a + 1 < nums.length; a++) if (nums[a] > 0 && nums[a] === nums[a + 1]) { amt = nums[a]; break; }
      // primero va la cantidad (0.535 o 2): el subtotal es el que sigue al precio
      if (amt == null && nums.length >= 3 && (/^\d{1,2}[.,]\d{3}$/.test(toks[0]) || /^\d{1,2}$/.test(toks[0]))) amt = nums[2];
      if (amt == null) amt = nums.length >= 4 ? nums[nums.length - 2] : nums[nums.length - 1];
    }
    let desc = dm[1].replace(/^(?:[A-Za-z]\s+)?[\d|\])\s]+/, '').replace(/^[^A-Za-zÁÉÍÓÚÑáéíóúñ]+/, '').replace(/\b\d+(?:[.,]\d+)?\s*[xX*]\s*[\d.,]*/g, ' ').replace(/[|_*#=~"$\]]+/g, ' ').replace(/\s+/g, ' ').trim();
    desc = desc.replace(/\s+\d+$/, '').trim();
    if (!desc || desc.length < 3 || !amt || amt <= 0) continue;
    out.push({ desc: desc.slice(0, 40).trim(), amt });
  }
  return out;
}

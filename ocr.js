// Lee el texto de una foto dentro del teléfono (Tesseract, gratis, sin enviar la foto a nadie).
let workerP = null;

function loadScript(src) {
  return new Promise((res, rej) => {
    if (window.Tesseract) return res();
    const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = () => rej(new Error('No se pudo cargar el lector de fotos'));
    document.head.appendChild(s);
  });
}

async function getWorker(onProgress) {
  if (!workerP) {
    workerP = (async () => {
      await loadScript('vendor/tess/tesseract.min.js');
      const base = new URL('vendor/tess/', location.href).href;
      const w = await window.Tesseract.createWorker('spa', 1, {
        workerPath: base + 'worker.min.js', corePath: base + 'core', langPath: base + 'lang', gzip: true,
        logger: m => { if (m.status === 'recognizing text' && getWorker.cb) getWorker.cb(m.progress); },
      });
      await w.setParameters({ preserve_interword_spaces: '1' });
      return w;
    })().catch(e => { workerP = null; throw e; });
  }
  getWorker.cb = onProgress;
  return workerP;
}

// Umbral de Otsu sobre un histograma de grises.
function otsu(hist, total) {
  let sum = 0; for (let i = 0; i < 256; i++) sum += i * hist[i];
  let sB = 0, wB = 0, best = 0, th = 128;
  for (let t = 0; t < 256; t++) { wB += hist[t]; if (!wB) continue; const wF = total - wB; if (!wF) break; sB += t * hist[t]; const mB = sB / wB, mF = (sum - sB) / wF, v = wB * wF * (mB - mF) * (mB - mF); if (v > best) { best = v; th = t; } }
  return th;
}
// El tramo más largo donde hay mucho "papel" (claro).
function run(frac, min) { let a = -1, best = [0, frac.length - 1], bl = 0; for (let i = 0; i <= frac.length; i++) { if (i < frac.length && frac[i] > min) { if (a < 0) a = i; } else if (a >= 0) { if (i - a > bl) { bl = i - a; best = [a, i - 1]; } a = -1; } } return best; }

// Prepara la foto: gris, recorta el papel si está sobre una mesa, agranda y sube el contraste.
async function prepare(file) {
  const bmp = await createImageBitmap(file).catch(() => null);
  let img = bmp;
  if (!img) { img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = URL.createObjectURL(file); }); }
  const w0 = img.width, h0 = img.height;
  // 1) versión chica para ubicar el papel
  const sc = Math.min(1, 600 / Math.max(w0, h0)), sw = Math.round(w0 * sc), shh = Math.round(h0 * sc);
  const c0 = document.createElement('canvas'); c0.width = sw; c0.height = shh;
  const x0 = c0.getContext('2d', { willReadFrequently: true }); x0.drawImage(img, 0, 0, sw, shh);
  const p0 = x0.getImageData(0, 0, sw, shh).data, g0 = new Uint8Array(sw * shh), hist = new Array(256).fill(0);
  for (let i = 0, k = 0; i < p0.length; i += 4, k++) { const g = Math.round(0.299 * p0[i] + 0.587 * p0[i + 1] + 0.114 * p0[i + 2]); g0[k] = g; hist[g]++; }
  const mean = g0.reduce((a, b) => a + b, 0) / g0.length;
  const dark = mean < 110; // captura en modo oscuro: se invierte
  let crop = [0, 0, w0, h0];
  if (!dark) {
    const th = Math.max(otsu(hist, g0.length), 150);
    const rows = new Float32Array(shh), cols = new Float32Array(sw);
    for (let y = 0; y < shh; y++) for (let x = 0; x < sw; x++) if (g0[y * sw + x] > th) { rows[y]++; cols[x]++; }
    for (let y = 0; y < shh; y++) rows[y] /= sw; for (let x = 0; x < sw; x++) cols[x] /= shh;
    const [cx0, cx1] = run(cols, 0.35), [cy0, cy1] = run(rows, 0.25);
    const cw = cx1 - cx0 + 1, ch = cy1 - cy0 + 1;
    // sólo si de verdad hay un papel más claro que el fondo (no en capturas de pantalla)
    if (cw * ch < sw * shh * 0.85 && cw * ch > sw * shh * 0.08) {
      const m = 0.02 * sw;
      crop = [Math.max(0, (cx0 - m) / sc), Math.max(0, (cy0 - m) / sc), Math.min(w0, (cw + 2 * m) / sc), Math.min(h0, (ch + 2 * m) / sc)];
    }
  }
  // 2) recorte agrandado para que las letras tengan buen tamaño
  const [cxp, cyp, cwp, chp] = crop;
  const scale = Math.min(3, Math.max(1, 1600 / cwp), 2400 / Math.max(cwp, chp));
  const w = Math.round(cwp * scale), h = Math.round(chp * scale);
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const x = c.getContext('2d', { willReadFrequently: true });
  x.imageSmoothingQuality = 'high';
  x.drawImage(img, cxp, cyp, cwp, chp, 0, 0, w, h);
  const d = x.getImageData(0, 0, w, h), p = d.data;
  const hh = new Array(256).fill(0);
  for (let i = 0; i < p.length; i += 4) { let g = Math.round(0.299 * p[i] + 0.587 * p[i + 1] + 0.114 * p[i + 2]); if (dark) g = 255 - g; p[i] = g; hh[g]++; }
  // estirar contraste entre el 1% más oscuro y el 60% (papel)
  const n = p.length / 4; let acc = 0, lo = 0, hi = 255;
  for (let t = 0; t < 256; t++) { acc += hh[t]; if (acc < n * 0.01) lo = t; if (acc < n * 0.6) hi = t; }
  if (hi - lo < 40) { lo = Math.max(0, hi - 120); }
  for (let i = 0; i < p.length; i += 4) { let g = (p[i] - lo) / Math.max(1, hi - lo); g = Math.max(0, Math.min(1, g)); g = Math.pow(g, 1.6) * 255; p[i] = p[i + 1] = p[i + 2] = g; }
  x.putImageData(d, 0, 0);
  return c;
}

export async function leerFoto(file, onProgress) {
  const w = await getWorker(onProgress);
  const canvas = await prepare(file);
  const { data } = await w.recognize(canvas);
  leerFoto.conf = data.confidence; // 0-100: qué tan segura está la lectura
  return data.text || '';
}

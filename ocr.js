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

// Achica la foto, la pasa a gris y sube el contraste: los tickets se leen mucho mejor así.
async function prepare(file) {
  const bmp = await createImageBitmap(file).catch(() => null);
  let img = bmp;
  if (!img) { img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = URL.createObjectURL(file); }); }
  const w0 = img.width, h0 = img.height;
  const scale = Math.min(1, 2000 / Math.max(w0, h0)) * (Math.max(w0, h0) < 1000 ? 2 : 1);
  const w = Math.round(w0 * scale), h = Math.round(h0 * scale);
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const x = c.getContext('2d', { willReadFrequently: true });
  x.drawImage(img, 0, 0, w, h);
  const d = x.getImageData(0, 0, w, h), p = d.data;
  let sum = 0;
  for (let i = 0; i < p.length; i += 4) { const g = 0.299 * p[i] + 0.587 * p[i + 1] + 0.114 * p[i + 2]; p[i] = g; sum += g; }
  const mean = sum / (p.length / 4);
  const dark = mean < 110; // captura en modo oscuro: invertir
  for (let i = 0; i < p.length; i += 4) {
    let g = p[i]; if (dark) g = 255 - g;
    g = Math.max(0, Math.min(255, (g - 128) * 1.5 + 140));
    p[i] = p[i + 1] = p[i + 2] = g;
  }
  x.putImageData(d, 0, 0);
  return c;
}

export async function leerFoto(file, onProgress) {
  const w = await getWorker(onProgress);
  const canvas = await prepare(file);
  const { data } = await w.recognize(canvas);
  return data.text || '';
}

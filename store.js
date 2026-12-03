// Capa de datos: Firebase (nube) si hay configuración; si no, modo prueba en este teléfono.
import { firebaseConfig } from './firebase-config.js';

const FB = 'https://www.gstatic.com/firebasejs/10.12.2/';

export async function createStore() {
  if (firebaseConfig && firebaseConfig.apiKey) return cloudStore();
  return localStore();
}

/* ---------- Modo prueba (localStorage) ---------- */
function localStore() {
  const KEY = 'mis-finanzas-v1';
  let data = { movs: {}, settings: null, rates: {} };
  try { data = Object.assign(data, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) {}
  let listener = () => {};
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) {} emit(); };
  const emit = () => listener({ movs: Object.entries(data.movs).map(([id, m]) => ({ ...m, id })), settings: data.settings, rates: data.rates });
  const id = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  return {
    mode: 'local',
    onAuth(cb) { cb({ name: '', local: true }); },
    signIn() {}, signOut() {},
    subscribe(cb) { listener = cb; emit(); },
    async addMov(m) { data.movs[id()] = { ...m, createdAt: Date.now() }; save(); },
    async updateMov(mid, m) { data.movs[mid] = { ...data.movs[mid], ...m }; save(); },
    async deleteMov(mid) { delete data.movs[mid]; save(); },
    async saveSettings(s) { data.settings = s; save(); },
    async setRate(date, r) { data.rates[date] = r; save(); },
  };
}

/* ---------- Nube (Firebase, plan gratuito) ---------- */
async function cloudStore() {
  const { initializeApp } = await import(FB + 'firebase-app.js');
  const A = await import(FB + 'firebase-auth.js');
  const F = await import(FB + 'firebase-firestore.js');
  const app = initializeApp(firebaseConfig);
  const auth = A.getAuth(app);
  let db;
  try {
    db = F.initializeFirestore(app, { localCache: F.persistentLocalCache({ tabManager: F.persistentMultipleTabManager() }) });
  } catch (e) { db = F.getFirestore(app); }
  let uid = null, unsubs = [];
  const state = { movs: [], settings: undefined, rates: {} };
  let listener = () => {};
  const loaded = { settings: false, movs: false, rates: false };
  const emit = () => { if (loaded.settings && loaded.movs && loaded.rates) listener({ ...state }); };
  const base = () => F.doc(db, 'users', uid);
  const movsCol = () => F.collection(db, 'users', uid, 'movs');
  const ratesCol = () => F.collection(db, 'users', uid, 'rates');

  function start() {
    unsubs.forEach(u => u()); unsubs = []; loaded.settings = loaded.movs = loaded.rates = false;
    unsubs.push(F.onSnapshot(base(), s => { state.settings = s.exists() ? (s.data().settings || null) : null; loaded.settings = true; emit(); }));
    unsubs.push(F.onSnapshot(movsCol(), s => { state.movs = s.docs.map(d => ({ ...d.data(), id: d.id })); loaded.movs = true; emit(); }));
    unsubs.push(F.onSnapshot(ratesCol(), s => { const r = {}; s.docs.forEach(d => r[d.id] = d.data()); state.rates = r; loaded.rates = true; emit(); }));
  }
  try { await A.getRedirectResult(auth); } catch (e) {}

  return {
    mode: 'cloud',
    onAuth(cb) {
      A.onAuthStateChanged(auth, u => {
        if (u) { uid = u.uid; start(); cb({ name: (u.displayName || '').split(' ')[0], email: u.email }); }
        else { uid = null; unsubs.forEach(x => x()); unsubs = []; cb(null); }
      });
    },
    async signIn() {
      const p = new A.GoogleAuthProvider();
      p.setCustomParameters({ prompt: 'select_account' });
      try { await A.signInWithPopup(auth, p); }
      catch (e) {
        if (['auth/popup-blocked', 'auth/operation-not-supported-in-this-environment', 'auth/cancelled-popup-request'].includes(e.code)) await A.signInWithRedirect(auth, p);
        else throw e;
      }
    },
    signOut() { return A.signOut(auth); },
    subscribe(cb) { listener = cb; emit(); },
    addMov(m) { return F.addDoc(movsCol(), { ...m, createdAt: Date.now() }); },
    updateMov(id, m) { return F.setDoc(F.doc(movsCol(), id), m, { merge: true }); },
    deleteMov(id) { return F.deleteDoc(F.doc(movsCol(), id)); },
    saveSettings(s) { return F.setDoc(base(), { settings: s }, { merge: true }); },
    setRate(date, r) { return F.setDoc(F.doc(ratesCol(), date), r); },
  };
}

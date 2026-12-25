// Erzeugt die Rätselsammlung für Sudokublick (500 pro Stufe) und schreibt ../app/raetsel.js
// Aufruf: node raetsel-erzeugen.mjs
import { writeFileSync } from 'node:fs';

const PRO_STUFE = 500;
let s = 20261225; // fester Startwert: gleicher Aufruf ergibt gleiche Sammlung
const zufall = () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const mischen = a => { for (let i = a.length - 1; i > 0; i--) { const j = zufall() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };

const Z = i => i / 9 | 0, S = i => i % 9, B = i => (Z(i) / 3 | 0) * 3 + (S(i) / 3 | 0);
const EINHEITEN = [];
for (let k = 0; k < 9; k++) EINHEITEN.push([...Array(81).keys()].filter(i => Z(i) === k));
for (let k = 0; k < 9; k++) EINHEITEN.push([...Array(81).keys()].filter(i => S(i) === k));
for (let k = 0; k < 9; k++) EINHEITEN.push([...Array(81).keys()].filter(i => B(i) === k));
const NACHBARN = [...Array(81).keys()].map(i => [...Array(81).keys()].filter(j => j !== i && (Z(i) === Z(j) || S(i) === S(j) || B(i) === B(j))));
const sieht = NACHBARN.map(n => new Set(n));
const ANZ = Array.from({ length: 512 }, (_, m) => { let c = 0; while (m) { m &= m - 1; c++; } return c; });

// Zählt Lösungen (höchstens max); gibt die letzte Lösung in aus zurück
function loesen(g, max, aus, zufaellig) {
  const r = new Int32Array(9), c = new Int32Array(9), b = new Int32Array(9), f = Int8Array.from(g);
  for (let i = 0; i < 81; i++) if (f[i]) { const m = 1 << f[i] - 1; r[Z(i)] |= m; c[S(i)] |= m; b[B(i)] |= m; }
  let n = 0;
  (function rek() {
    let best = -1, bm = 0, bc = 10;
    for (let i = 0; i < 81; i++) if (!f[i]) { const m = 511 & ~(r[Z(i)] | c[S(i)] | b[B(i)]); if (ANZ[m] < bc) { bc = ANZ[m]; best = i; bm = m; if (bc < 2) break; } }
    if (best < 0) { n++; if (aus) aus.set(f); return; }
    const ds = []; for (let d = 1; d < 10; d++) if (bm >> d - 1 & 1) ds.push(d);
    if (zufaellig) mischen(ds);
    for (const d of ds) {
      const m = 1 << d - 1; f[best] = d; r[Z(best)] |= m; c[S(best)] |= m; b[B(best)] |= m;
      rek();
      f[best] = 0; r[Z(best)] ^= m; c[S(best)] ^= m; b[B(best)] ^= m;
      if (n >= max) return;
    }
  })();
  return n;
}

function* auswahl(a, k, ab = 0, r = []) { if (r.length === k) { yield r; return; } for (let i = ab; i < a.length; i++) yield* auswahl(a, k, i + 1, [...r, a[i]]); }

// Stufe = schwierigste Technik, die nötig ist. 0 = nur durch Raten lösbar
export function einstufen(g) {
  const f = Int8Array.from(g), k = new Int32Array(81); let offen = 81, max = 1;
  const setzen = (i, d) => { f[i] = d; k[i] = 0; offen--; for (const j of NACHBARN[i]) k[j] &= ~(1 << d - 1); };
  k.fill(511); for (let i = 0; i < 81; i++) if (g[i]) setzen(i, g[i]);
  const weg = (i, m) => { if (k[i] & m) { k[i] &= ~m; return true; } return false; };
  const einzige = (von, bis) => { for (let u = von; u < bis; u++) for (let d = 0; d < 9; d++) { let p = -1, n = 0; for (const i of EINHEITEN[u]) if (k[i] >> d & 1) { n++; p = i; } if (n === 1) { setzen(p, d + 1); return true; } } return false; };
  const nackt1 = () => { for (let i = 0; i < 81; i++) if (ANZ[k[i]] === 1) { setzen(i, 32 - Math.clz32(k[i])); return true; } return false; };
  const verweis = () => { // Block <-> Reihe
    for (let d = 0; d < 9; d++) for (let u = 0; u < 27; u++) {
      const p = EINHEITEN[u].filter(i => k[i] >> d & 1); if (p.length < 2 || p.length > 3) continue;
      const ziele = u < 18 ? [18 + B(p[0])] : [Z(p[0]), 9 + S(p[0])];
      for (const v of ziele) if (p.every(i => EINHEITEN[v].includes(i))) { let x = false; for (const i of EINHEITEN[v]) if (!p.includes(i)) x = weg(i, 1 << d) || x; if (x) return true; }
    } return false; };
  const gruppe = n => {
    for (const e of EINHEITEN) {
      const leer = e.filter(i => k[i]);
      for (const c of auswahl(leer.filter(i => ANZ[k[i]] <= n), n)) { let m = 0; for (const i of c) m |= k[i]; if (ANZ[m] === n) { let x = false; for (const i of leer) if (!c.includes(i)) x = weg(i, m) || x; if (x) return true; } }
      const pos = []; for (let d = 0; d < 9; d++) { let m = 0; leer.forEach((i, q) => { if (k[i] >> d & 1) m |= 1 << q; }); if (m && ANZ[m] <= n) pos.push([d, m]); }
      for (const c of auswahl(pos, n)) { let m = 0, dm = 0; for (const [d, q] of c) { m |= q; dm |= 1 << d; } if (ANZ[m] === n) { let x = false; leer.forEach((i, q) => { if (m >> q & 1) x = weg(i, 511 & ~dm) || x; }); if (x) return true; } }
    } return false; };
  const fisch = n => {
    for (let d = 0; d < 9; d++) for (const o of [0, 9]) {
      const l = []; for (let u = 0; u < 9; u++) { let m = 0; EINHEITEN[o + u].forEach((i, q) => { if (k[i] >> d & 1) m |= 1 << q; }); if (ANZ[m] > 1 && ANZ[m] <= n) l.push([u, m]); }
      for (const c of auswahl(l, n)) { let m = 0; const us = c.map(([u, q]) => { m |= q; return u; }); if (ANZ[m] !== n) continue; let x = false; for (let u = 0; u < 9; u++) if (!us.includes(u)) EINHEITEN[o + u].forEach((i, q) => { if (m >> q & 1) x = weg(i, 1 << d) || x; }); if (x) return true; }
    } return false; };
  const fluegel = () => { // XY-Wing und XYZ-Wing
    for (let p = 0; p < 81; p++) { const a = ANZ[k[p]]; if (a !== 2 && a !== 3) continue;
      const z2 = NACHBARN[p].filter(i => ANZ[k[i]] === 2);
      for (const [q, r] of auswahl(z2, 2)) { const g = k[q] & k[r]; if (ANZ[g] !== 1 || k[q] === k[r]) continue;
        const ok = a === 2 ? !(k[p] & g) && (k[q] | k[r]) === (k[p] | g) : (k[q] | k[r]) === k[p]; if (!ok) continue;
        let x = false; for (const i of NACHBARN[q]) if (i !== p && sieht[r].has(i) && (a === 2 || sieht[p].has(i))) x = weg(i, g) || x; if (x) return true; }
    } return false; };
  const stufen = [
    [1, () => einzige(18, 27)], [2, () => einzige(0, 18)], [2, nackt1],
    [3, verweis], [3, () => gruppe(2)], [3, () => gruppe(3)],
    [4, () => fisch(2)], [4, fluegel], [4, () => fisch(3)], [4, () => gruppe(4)]];
  while (offen) { let ok = false; for (const [n, t] of stufen) if (t()) { max = Math.max(max, n); ok = true; break; } if (!ok) return { stufe: 0 }; }
  return { stufe: max, loesung: f };
}

const BEREICH = { 1: [36, 40], 2: [29, 33], 3: [24, 29], 4: [22, 29] };
function erzeugen(ziel) {
  const voll = new Int8Array(81); loesen(new Int8Array(81), 1, voll, true);
  const g = Int8Array.from(voll), [min, max] = BEREICH[ziel], halt = min + (zufall() * (max - min + 1) | 0);
  let n = 81;
  for (const i of mischen([...Array(41).keys()])) { // punktsymmetrisch entfernen
    const j = 80 - i, w = i === j ? 1 : 2; if (n - w < halt) continue;
    const a = g[i], b = g[j]; g[i] = g[j] = 0;
    if (loesen(g, 2) !== 1) { g[i] = a; g[j] = b; } else n -= w;
  }
  return n <= max ? [g, voll, n] : null;
}

const alle = {}, gesehen = new Set();
for (const ziel of [1, 2, 3, 4]) {
  const l = []; let versuche = 0, summe = 0;
  while (l.length < PRO_STUFE) {
    versuche++; const e = erzeugen(ziel); if (!e) continue;
    const r = einstufen(e[0]); if (r.stufe !== ziel) continue;
    if (r.loesung.join('') !== e[1].join('')) throw Error('Löser widerspricht Lösung');
    const t = e[0].join(''); if (gesehen.has(t)) continue; gesehen.add(t); l.push(t); summe += e[2];
  }
  alle[ziel] = l; console.log('Stufe', ziel, 'Versuche', versuche, 'Vorgaben im Schnitt', (summe / PRO_STUFE).toFixed(1));
}
writeFileSync(new URL('../app/raetsel.js', import.meta.url),
  '// Von werkzeuge/raetsel-erzeugen.mjs erzeugt. 0 = leeres Feld.\nconst RAETSEL = {\n' +
  ['leicht', 'mittel', 'schwer', 'experte'].map((n, i) => `  ${n}: [\n${alle[i + 1].map(t => `    "${t}"`).join(',\n')}\n  ]`).join(',\n') + '\n};\n');

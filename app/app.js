// Sudokublick – © 2026 Pascal Baumgartner, AGPL-3.0
'use strict';
const VERSION = '1.2';
const STUFEN = [['leicht', 'Leicht'], ['mittel', 'Mittel'], ['schwer', 'Schwer'], ['experte', 'Experte']];
const NAME = Object.fromEntries(STUFEN);
const $ = id => document.getElementById(id);

/* ---------- Speicher ---------- */
const lesen = (k, sonst) => { try { return JSON.parse(localStorage.getItem('sudokublick.' + k)) ?? sonst; } catch { return sonst; } };
const schreiben = (k, w) => { try { localStorage.setItem('sudokublick.' + k, JSON.stringify(w)); } catch { /* Speicher voll oder gesperrt */ } };
let spiele = lesen('spiele', {});        // Stufe -> angefangenes Spiel
let statistik = lesen('statistik', {});  // Stufe -> {n, summe, best}
let gespielt = lesen('gespielt', {});    // Stufe -> Nummern der schon gespielten Rätsel
let einst = { zeit: true, modus: 'auto', ...lesen('einstellungen', {}) };

/* ---------- Sudoku-Logik ---------- */
const zeile = i => i / 9 | 0, spalte = i => i % 9, block = i => (zeile(i) / 3 | 0) * 3 + (spalte(i) / 3 | 0);
const FELDER = [...Array(81).keys()];
const NACHBARN = FELDER.map(i => FELDER.filter(j => j !== i && (zeile(i) === zeile(j) || spalte(i) === spalte(j) || block(i) === block(j))));
const moeglich = (f, i) => { let m = 511; for (const j of NACHBARN[i]) if (f[j]) m &= ~(1 << f[j] - 1); return m; };
const anzahl = m => { let c = 0; for (; m; m &= m - 1) c++; return c; };

function loesen(vorgabe) {
  const f = [...vorgabe].map(Number);
  const rek = () => {
    let best = -1, bm = 0, bc = 10;
    for (const i of FELDER) if (!f[i]) { const m = moeglich(f, i), c = anzahl(m); if (c < bc) { best = i; bm = m; bc = c; if (c < 2) break; } }
    if (best < 0) return true;
    for (let d = 1; d < 10; d++) if (bm >> d - 1 & 1) { f[best] = d; if (rek()) return true; }
    f[best] = 0; return false;
  };
  rek(); return f;
}

/* ---------- Zustand des offenen Spiels ---------- */
let stufe = null, sp = null, loesung = null, wahl = -1, notizModus = false, pause = false, letzterTick = 0;
const vorgabe = i => sp.p[i] !== '0';
const richtig = i => sp.v[i] === loesung[i];
const formatZeit = s => { s = Math.floor(s); const h = s / 3600 | 0, m = (s / 60 | 0) % 60, z = n => String(n).padStart(2, '0'); return h ? `${h}:${z(m)}:${z(s % 60)}` : `${z(m)}:${z(s % 60)}`; };
const sichern = () => { if (sp) { spiele[stufe] = sp; schreiben('spiele', spiele); } };

function neuesSpiel(st) {
  const alle = RAETSEL[st]; let weg = gespielt[st] || [];
  if (weg.length >= alle.length) weg = weg.slice(-1); // alle gespielt: von vorne, aber nicht direkt dasselbe
  const frei = alle.map((_, i) => i).filter(i => !weg.includes(i));
  const nr = frei[Math.random() * frei.length | 0];
  gespielt[st] = [...weg, nr]; schreiben('gespielt', gespielt);
  spiele[st] = { p: alle[nr], v: [...alle[nr]].map(Number), n: Array(81).fill(0), t: 0, u: [] };
  schreiben('spiele', spiele); oeffnen(st);
}
function oeffnen(st) {
  stufe = st; sp = spiele[st]; loesung = loesen(sp.p); wahl = -1; notizModus = false; pause = false; letzterTick = Date.now();
  $('titel').textContent = NAME[st]; $('start').hidden = true; $('spiel').hidden = false; scrollTo(0, 0); zeichnen();
}
function zurStartseite() {
  tick(); sichern(); sp = null; $('spiel').hidden = true; $('start').hidden = false; startZeichnen();
}

/* ---------- Züge ---------- */
// Ein Zug ist eine Liste [Feld, alteZahl, alteNotizen]; so lässt sich alles rückgängig machen
function zug(aendern) {
  const v = [...sp.v], n = [...sp.n]; aendern();
  const diff = FELDER.filter(i => v[i] !== sp.v[i] || n[i] !== sp.n[i]).map(i => [i, v[i], n[i]]);
  if (diff.length) { sp.u.push(diff); if (sp.u.length > 400) sp.u.shift(); }
  sichern(); zeichnen();
}
const gesperrt = () => !sp || pause || wahl < 0 || vorgabe(wahl) || richtig(wahl);
function eingeben(d) {
  if (gesperrt()) return;
  const i = wahl, bit = 1 << d - 1;
  if (notizModus) { sp.aus = false; zug(() => { sp.v[i] = 0; sp.n[i] ^= bit; }); return; }
  zug(() => {
    if (sp.v[i] === d) { sp.v[i] = 0; return; }
    sp.v[i] = d; sp.n[i] = 0;
    if (richtig(i)) for (const j of NACHBARN[i]) sp.n[j] &= ~bit;
  });
  if (FELDER.every(richtig)) fertig();
}
function radieren() { if (!gesperrt()) zug(() => { sp.v[wahl] = 0; sp.n[wahl] = 0; }); }
function rueckgaengig() {
  if (!sp || pause || !sp.u.length) return;
  const diff = sp.u.pop(); for (const [i, v, n] of diff) { sp.v[i] = v; sp.n[i] = n; }
  if (diff.length === 1) wahl = diff[0][0]; // zeigt, wo sich etwas geändert hat
  sichern(); zeichnen();
}
function ausfuellen() {
  if (!sp || pause) return;
  const sicher = sp.v.map((v, i) => richtig(i) ? v : 0); // falsche Zahlen dürfen keine Notizen verhindern
  sp.aus = false; zug(() => { for (const i of FELDER) if (!sp.v[i]) sp.n[i] = moeglich(sicher, i); });
}
function fertig() {
  tick(); const t = Math.max(1, Math.floor(sp.t)), s = statistik[stufe] || { n: 0, summe: 0, best: null };
  const rekord = s.best !== null && t < s.best;
  statistik[stufe] = { n: s.n + 1, summe: s.summe + t, best: s.best === null ? t : Math.min(s.best, t) };
  schreiben('statistik', statistik); delete spiele[stufe]; schreiben('spiele', spiele);
  sp = null; // stoppt Uhr und Eingabe, das Brett bleibt sichtbar
  $('fertigText').textContent = 'Stufe ' + NAME[stufe]; $('fertigZeit').textContent = formatZeit(t);
  $('fertigBest').textContent = rekord ? 'Neue Bestzeit' : s.best === null ? '' : 'Bestzeit ' + formatZeit(s.best);
  $('dFertig').showModal();
}

/* ---------- Uhr ---------- */
function tick() {
  const jetzt = Date.now(), d = (jetzt - letzterTick) / 1000; letzterTick = jetzt;
  // Sprünge über 5 s heissen: iPhone hat die App angehalten. Diese Zeit zählt nicht.
  if (sp && !pause && !document.hidden && d > 0 && d < 5) sp.t += d;
  if (sp) $('uhr').textContent = formatZeit(sp.t);
}
setInterval(tick, 500);
setInterval(() => { if (sp && !pause && !document.hidden) sichern(); }, 10000);
document.addEventListener('visibilitychange', () => { if (document.hidden) sichern(); letzterTick = Date.now(); });
addEventListener('pagehide', sichern);
function pausieren(an) { if (!sp) return; tick(); pause = an; sichern(); zeichnen(); }

/* ---------- Anzeige: Spiel ---------- */
const felder = FELDER.map(i => { const b = document.createElement('button'); b.onclick = () => { if (sp) { wahl = i; zeichnen(); } }; $('brett').append(b); return b; });
const tasten = [1, 2, 3, 4, 5, 6, 7, 8, 9].map(d => { const b = document.createElement('button'); b.className = 'taste'; b.textContent = d; b.onclick = () => eingeben(d); $('tasten').append(b); return b; });

function zeichnen() {
  const w = wahl >= 0 ? sp.v[wahl] : 0, fehlt = Array(10).fill(9);
  FELDER.forEach(i => {
    const v = sp.v[i], b = felder[i], falsch = v && !richtig(i), k = ['feld'];
    if (v && !falsch) fehlt[v]--;
    if (!vorgabe(i)) k.push('eigen');
    if (falsch) k.push('falsch');
    if (i === wahl) k.push('wahl'); else if (w && v === w) k.push('gleich'); else if (wahl >= 0 && NACHBARN[wahl].includes(i)) k.push('nachbar');
    b.className = k.join(' ');
    const notiz = []; for (let d = 1; d < 10; d++) if (sp.n[i] >> d - 1 & 1) notiz.push(d);
    if (v) b.textContent = v;
    else if (notiz.length && !sp.aus) b.innerHTML = '<span class="mini">' + [1, 2, 3, 4, 5, 6, 7, 8, 9].map(d => !notiz.includes(d) ? '<i></i>' : d === w ? `<b>${d}</b>` : `<span>${d}</span>`).join('') + '</span>';
    else b.textContent = '';
    b.setAttribute('aria-label', `Zeile ${zeile(i) + 1}, Spalte ${spalte(i) + 1}: ` + (v ? v + (falsch ? ', falsch' : vorgabe(i) ? ', vorgegeben' : '') : notiz.length && !sp.aus ? 'Notizen ' + notiz.join(', ') : 'leer'));
  });
  tasten.forEach((b, x) => { const f = fehlt[x + 1]; b.disabled = f === 0; });
  $('undo').disabled = !sp.u.length;
  $('radierer').disabled = gesperrt() || !(sp.v[wahl] || sp.n[wahl]);
  $('sicht').disabled = !sp.n.some(Boolean); $('sichtText').textContent = sp.aus ? 'Einblenden' : 'Ausblenden';
  $('sicht').setAttribute('aria-label', sp.aus ? 'Notizen einblenden' : 'Notizen ausblenden'); $('strich').style.display = sp.aus ? 'none' : '';
  $('notizen').setAttribute('aria-pressed', notizModus);
  $('zeit').hidden = !einst.zeit; $('uhr').textContent = formatZeit(sp.t);
  $('zeit').setAttribute('aria-label', pause ? 'Weiterspielen' : 'Pause');
  $('pauseBild').setAttribute('d', pause ? 'M8 5l10 7-10 7z' : 'M8 5v14M16 5v14');
  $('pausiert').hidden = !pause; $('brett').style.visibility = pause ? 'hidden' : ''; $('spiel').classList.toggle('pausiert', pause);
}

/* ---------- Anzeige: Startseite ---------- */
function startZeichnen() {
  $('stufen').replaceChildren(...STUFEN.map(([st, name]) => {
    const s = spiele[st], d = document.createElement('div'); d.className = 'stufe';
    let info = 'Neues Sudoku';
    if (s) {
      const l = loesen(s.p), leer = FELDER.filter(i => s.p[i] === '0');
      const prozent = Math.floor(100 * leer.filter(i => s.v[i] === l[i]).length / leer.length);
      info = `Weiterspielen · ${prozent} %` + (einst.zeit ? ` · ${formatZeit(s.t)}` : '');
    }
    d.innerHTML = `<button class="haupt"><strong>${name}</strong><small>${info}</small></button>` + (s ? `<button class="neu" aria-label="Neues Sudoku, Stufe ${name}">Neu</button>` : '<svg class="pfeil" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>');
    d.querySelector('.haupt').onclick = () => s ? oeffnen(st) : neuesSpiel(st);
    if (s) d.querySelector('.neu').onclick = () => fragen('Neues Sudoku starten?', `Dein angefangenes Sudoku der Stufe ${name} wird ersetzt.`, 'Neu starten', () => neuesSpiel(st));
    else d.querySelector('.pfeil').onclick = () => neuesSpiel(st);
    return d;
  }));
}
function statistikZeichnen() {
  $('statistik').innerHTML = STUFEN.map(([st, name]) => {
    const s = statistik[st], z = (a, b) => `<div class="zeile"><span>${a}</span><span class="grau">${b}</span></div>`;
    return `<h3>${name}</h3><div class="karte liste">${z('Gelöst', s ? s.n : 0)}${z('Bestzeit', s ? formatZeit(s.best) : '–')}${z('Durchschnitt', s ? formatZeit(s.summe / s.n) : '–')}</div>`;
  }).join('');
  $('statistikLoeschen').hidden = !Object.keys(statistik).length;
}

/* ---------- Fenster und Knöpfe ---------- */
function fragen(titel, text, ja, tun, gefahr) {
  $('frageTitel').textContent = titel; $('frageText').textContent = text; const b = $('frageJa'); b.textContent = ja;
  b.className = gefahr ? '' : 'blau'; b.style.color = gefahr ? 'var(--rot)' : '';
  b.onclick = () => { $('dFrage').close(); tun(); }; $('dFrage').showModal();
}
$('frageNein').onclick = () => $('dFrage').close();
document.querySelectorAll('[data-zu]').forEach(b => b.onclick = () => b.closest('dialog').close());
$('zeigeStatistik').onclick = () => { statistikZeichnen(); $('dStatistik').showModal(); };
$('zeigeEinstellungen').onclick = () => { document.querySelector(`[name=modus][value=${einst.modus}]`).checked = true; $('zeitAn').checked = einst.zeit; $('dEinstellungen').showModal(); };
document.querySelectorAll('[name=modus]').forEach(r => r.onchange = () => { einst.modus = r.value; schreiben('einstellungen', einst); modusSetzen(einst.modus); });
matchMedia('(prefers-color-scheme:dark)').addEventListener('change', () => modusSetzen(einst.modus));
$('zeitAn').onchange = e => { einst.zeit = e.target.checked; schreiben('einstellungen', einst); startZeichnen(); };
$('statistikLoeschen').onclick = () => fragen('Statistik zurücksetzen?', 'Alle Zeiten und Zahlen werden gelöscht. Angefangene Sudokus bleiben.', 'Zurücksetzen', () => { statistik = {}; schreiben('statistik', statistik); statistikZeichnen(); }, true);
$('version').textContent = VERSION;
$('zurueck').onclick = zurStartseite;
$('zeit').onclick = () => pausieren(!pause); $('pausiert').onclick = () => pausieren(false);
$('undo').onclick = rueckgaengig; $('radierer').onclick = radieren; $('ausfuellen').onclick = ausfuellen;
$('notizen').onclick = () => { if (sp) { notizModus = !notizModus; if (notizModus) sp.aus = false; sichern(); zeichnen(); } };
$('nochmal').onclick = () => { $('dFertig').close(); neuesSpiel(stufe); };
$('zurUebersicht').onclick = () => $('dFertig').close();
$('dFertig').addEventListener('close', () => { if (!sp) zurStartseite(); });

$('sicht').onclick = () => { if (sp && !pause) { sp.aus = !sp.aus; if (sp.aus) notizModus = false; sichern(); zeichnen(); } }; // sp.aus: Notizen versteckt

// Tastatur (z. B. am Computer)
document.addEventListener('keydown', e => {
  if (!sp || pause || e.metaKey || e.ctrlKey || e.altKey || document.querySelector('dialog[open]')) return;
  const p = { ArrowUp: -9, ArrowDown: 9, ArrowLeft: -1, ArrowRight: 1 }[e.key];
  if (p) { wahl = wahl < 0 ? 40 : Math.abs(p) === 1 ? zeile(wahl) * 9 + (spalte(wahl) + p + 9) % 9 : (wahl + p + 81) % 81; zeichnen(); e.preventDefault(); }
  else if (/^[1-9]$/.test(e.key)) { if (!tasten[e.key - 1].disabled) eingeben(+e.key); }
  else if (e.key === 'Backspace' || e.key === 'Delete' || e.key === '0') radieren();
  else if (e.key === 'n') $('notizen').click();
  else if (e.key === 'z') rueckgaengig();
});

/* ---------- Start ---------- */
startZeichnen(); $('start').hidden = false;
try {
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
  if (navigator.storage?.persist) navigator.storage.persist().catch(() => {});
} catch { /* in Vorschaufenstern gesperrt, die App läuft trotzdem */ }

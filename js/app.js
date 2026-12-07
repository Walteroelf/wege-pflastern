"use strict";
const $ = id => document.getElementById(id);
const NS = "http://www.w3.org/2000/svg";
let KARTE, H, W, hausNr;                      // aktuelles Level (siehe laden)

// ---------- Rechnen ----------
const gewicht = i => W[i][2].length;
function gruppen(fest) {                       // Zusammenhangs-Gruppen der Häuser
  const p = H.map((_, i) => i);
  const wurzel = a => p[a] === a ? a : (p[a] = wurzel(p[a]));
  for (const i of fest) p[wurzel(hausNr.get(W[i][0]))] = wurzel(hausNr.get(W[i][1]));
  return H.map((_, i) => wurzel(i));
}
function anzahlGruppen(fest) { return new Set(gruppen(fest)).size; }
function rundwege(fest) {                      // Wege, die in einem Kreis liegen (nicht nötig)
  const aus = [];
  for (const e of fest) {
    const rest = new Set(fest); rest.delete(e);
    const g = gruppen(rest);
    if (g[hausNr.get(W[e][0])] === g[hausNr.get(W[e][1])]) aus.push(e);
  }
  return aus;
}
function kuerzester() {                        // Kruskal: immer den kürzesten Weg ohne Rundweg
  const reihe = W.map((_, i) => i).sort((a, b) => gewicht(a) - gewicht(b));
  const fest = new Set();
  for (const i of reihe) {
    const g = gruppen(fest);
    if (g[hausNr.get(W[i][0])] !== g[hausNr.get(W[i][1])]) fest.add(i);
  }
  return fest;
}
const summe = fest => [...fest].reduce((s, i) => s + gewicht(i), 0);
let MIN = 0;
const wegPlatten = i => W[i][2].map((_, k) => anfang_(i) + k);
function anfang_(i) { let s = 0; for (let j = 0; j < i; j++) s += gewicht(j); return s; }
function ganzeWege(platten) {                  // Wege, auf denen jede Platte liegt
  const s = new Set();
  W.forEach((_, i) => { if (wegPlatten(i).every(n => platten.has(n))) s.add(i); });
  return s;
}
function halbeWege(platten) {                  // Wege mit einigen, aber nicht allen Platten
  const s = new Set();
  W.forEach((_, i) => { const n = wegPlatten(i).filter(x => platten.has(x)).length; if (n > 0 && n < gewicht(i)) s.add(i); });
  return s;
}

// ---------- Zeichnen ----------
const el = (name, attr = {}, kinder = "") => {
  const e = document.createElementNS(NS, name);
  for (const k in attr) e.setAttribute(k, attr[k]);
  if (kinder) e.innerHTML = kinder;
  return e;
};
const svg = $("karte");

function hausZeichnen(h) {
  const dachH = Math.min(62, Math.round(h.h * 0.32));
  const wy = h.y + dachH, wh = h.h - dachH, cx = h.x + h.w / 2, rand = Math.round(h.w * 0.18);
  const tueren = (h.tueren || [0.5]).map(t => h.x + h.w * t);
  const tw = 28, th = Math.min(46, Math.round(wh * 0.5));
  const n = Math.max(2, Math.round(h.w / 40));
  let s = `<rect class="schlot" x="${h.x + h.w * 0.74 - 8}" y="${h.y - 12}" width="16" height="${dachH * 0.7}"/>`;
  s += `<polygon class="dach" points="${h.x - 8},${wy} ${h.x + rand},${h.y} ${h.x + h.w - rand},${h.y} ${h.x + h.w + 8},${wy}"/>`;
  s += `<rect class="wand" x="${h.x}" y="${wy}" width="${h.w}" height="${wh}"/>`;
  for (let reihe = 0; reihe < 2; reihe++) {
    const fy = wy + 12 + reihe * 34;
    if (fy + 20 > wy + wh - 8) continue;
    for (let i = 0; i < n; i++) {
      const fx = h.x + (i + 0.5) * h.w / n - 9;
      if (reihe === 1 && tueren.some(t => Math.abs(fx + 9 - t) < tw / 2 + 14)) continue;
      s += `<rect class="fenster" x="${fx}" y="${fy}" width="18" height="20"/>`;
    }
  }
  for (const t of tueren) {
    s += `<path class="tuer" d="M${t - tw / 2},${wy + wh} v${-(th - tw / 2)} a${tw / 2},${tw / 2} 0 0 1 ${tw},0 v${th - tw / 2} z"/>`;
  }
  s += `<circle class="nummer" cx="${cx}" cy="${h.y + dachH * 0.62}" r="17"/><text x="${cx}" y="${h.y + dachH * 0.62 + 1}">${h.id}</text>`;
  const g = el("g", { class: "haus", "data-nr": h.id, "aria-hidden": "true" }, s);
  return g;
}

let anfang = [], plattenEl = [], wegEl = [], hausEl = [], wegGruppe, hausGruppe;
function aufbauen() {
  wegGruppe = el("g"); hausGruppe = el("g");
  svg.replaceChildren(wegGruppe, hausGruppe);
  anfang = [];                                  // Nummer der ersten Platte jedes Wegs
  let plattenZahl = 0;
  W.forEach(w => { anfang.push(plattenZahl); plattenZahl += w[2].length; });
  plattenEl = []; wegEl = [];
  W.forEach(([a, b, punkte], i) => {
  const pts = punkte.map(p => p.join(",")).join(" ");
  const abstand = k => {
    const d = [];
    if (k > 0) d.push(Math.hypot(punkte[k][0] - punkte[k - 1][0], punkte[k][1] - punkte[k - 1][1]));
    if (k < punkte.length - 1) d.push(Math.hypot(punkte[k + 1][0] - punkte[k][0], punkte[k + 1][1] - punkte[k][1]));
    return Math.min(...d);
  };
  const g = el("g", { class: "weg" }, `<polyline class="matsch" points="${pts}"/>`);
  punkte.forEach((p, k) => {
    const v = punkte[Math.min(k + 1, punkte.length - 1)], u = punkte[Math.max(k - 1, 0)];
    const w = Math.atan2(v[1] - u[1], v[0] - u[0]) * 180 / Math.PI;
    const laenge = Math.max(26, Math.min(70, Math.round(abstand(k) * 0.8))), breite = Math.max(32, Math.min(62, Math.round(laenge * 1.15)));
    const nr = anfang[i] + k;
    const r = el("rect", { class: "platte", x: -laenge / 2, y: -breite / 2, width: laenge, height: breite, rx: 13,
      transform: `translate(${p[0]} ${p[1]}) rotate(${w.toFixed(1)})`, role: "button", tabindex: "0", "aria-pressed": "false",
      "aria-label": `Platte ${k + 1} von ${punkte.length} auf dem Weg von Haus ${a} nach Haus ${b}` });
    r.addEventListener("click", () => umschalten(nr));
    r.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); umschalten(nr); } });
    g.append(r); plattenEl[nr] = r;
  });
  wegGruppe.append(g); wegEl.push(g);
  });
  hausEl = H.map(h => { const g = hausZeichnen(h); hausGruppe.append(g); return g; });
}

// ---------- Zustand ----------
let platten = new Set();                       // einzeln angetippte Platten
let verlauf = [];
let rund = new Set(), tippWeg = -1, fertig = false, halb = new Set();

function meldung(text, art = "") { const m = $("rueckmeldung"); m.textContent = text; m.className = "rueckmeldung " + art; }
function leeren() { rund = new Set(); halb = new Set(); tippWeg = -1; fertig = false; }

function umschalten(n) {
  verlauf.push(new Set(platten));
  const neu = !platten.has(n);
  if (neu) platten.add(n); else platten.delete(n);
  leeren(); zeigen();
  const i = anfang.findLastIndex(s => s <= n);
  const da = wegPlatten(i).filter(x => platten.has(x)).length;
  meldung(da === gewicht(i) ? "Der Weg ist fertig gepflastert." : neu ? `Platte gelegt. Auf diesem Weg liegen ${da} von ${gewicht(i)} Platten.` : "Platte weggenommen.");
}

function zeigen() {
  const fest = ganzeWege(platten);
  const g = gruppen(fest), alle = new Set(g).size;
  const groesse = new Map(); g.forEach(x => groesse.set(x, (groesse.get(x) || 0) + 1));
  const farbe = new Map(); let n = 0;
  g.forEach((x, i) => { if (groesse.get(x) > 1 && !farbe.has(x)) farbe.set(x, (n++ % 5) + 1); });
  hausEl.forEach((e, i) => {
    const f = alle > 1 && groesse.get(g[i]) > 1 ? farbe.get(g[i]) : 0;
    e.setAttribute("class", "haus" + (f ? " g" + f : ""));
  });
  W.forEach((w, i) => {
    wegEl[i].setAttribute("class", "weg" + (fest.has(i) ? " fest" : ""));
    wegPlatten(i).forEach((nr, k) => {
      const e = plattenEl[nr], ist = platten.has(nr);
      e.setAttribute("class", "platte" + (ist ? " fest" : "") + (ist && (rund.has(i) || halb.has(i)) ? " rund" : "") + (!ist && tippWeg === i ? " tipp" : ""));
      e.setAttribute("aria-pressed", String(ist));
    });
  });
  svg.classList.toggle("fertig", fertig);
  $("weiter").hidden = !fertig || stufe >= LEVELS.length - 1;
  $("platten").textContent = platten.size;
  $("gruppen").textContent = alle === 1 ? `Alle ${H.length} Häuser sind verbunden.` : `Die Häuser sind noch in ${alle} getrennten Gruppen.`;
  $("zurueck").disabled = verlauf.length === 0;
  $("neu").disabled = platten.size === 0;
}

$("pruefen").addEventListener("click", () => {
  leeren();
  const fest = ganzeWege(platten), alle = anzahlGruppen(fest), s = platten.size;
  halb = halbeWege(platten);
  const nurHalb = halb.size ? " Orange Platten liegen auf Wegen, die noch nicht bis zum Ende gepflastert sind." : "";
  if (s === 0) {
    meldung("Du hast noch keine Platte gelegt. Tippe auf die Platten.");
  } else if (alle > 1) {
    meldung(`Noch nicht. Es gibt noch ${alle} getrennte Gruppen. Von einer Gruppe zur anderen kommt man nur mit schmutzigen Schuhen.${nurHalb} Die Farben der Häuser zeigen, wer schon zusammen gehört.`, "nochmal");
  } else if (rundwege(fest).length) {
    rund = new Set(rundwege(fest));
    meldung("Alle Häuser sind erreichbar. Aber du hast zu viele Platten! Die orangen Wege bilden einen Rundweg. Einen davon brauchst du nicht.", "nochmal");
  } else if (halb.size) {
    meldung("Alle Häuser sind erreichbar. Die orangen Platten brauchst du nicht: Sie liegen auf Wegen, die nicht bis zum Ende gepflastert sind.", "nochmal");
  } else if (s > MIN) {
    meldung("Alle Häuser sind erreichbar und es gibt keinen Rundweg mehr. Aber es geht noch mit weniger Platten. Suche kürzere Wege.", "nochmal");
  } else {
    fertig = true; geschafft.add(stufe); reiter();
    meldung(`Geschafft! Alle Häuser sind erreichbar und du brauchst nur ${s} Platten. Weniger geht nicht.`, "richtig");
  }
  zeigen();
});

$("tipp").addEventListener("click", () => {
  leeren();
  const fest = ganzeWege(platten), g = gruppen(fest);
  const frei = W.map((_, i) => i).filter(i => !fest.has(i) && g[hausNr.get(W[i][0])] !== g[hausNr.get(W[i][1])])
    .sort((a, b) => gewicht(a) - gewicht(b));
  if (!frei.length) {
    meldung("Alle Häuser sind schon verbunden. Prüfe, ob du Platten weglassen kannst.", "tipp");
  } else {
    tippWeg = frei[0];
    meldung(`Tipp: Auf diesem gelben Weg fehlen noch Platten. Er hat nur ${gewicht(tippWeg)} Platten und verbindet zwei Häuser, die noch nicht zusammen gehören. Fang immer mit den kurzen Wegen an.`, "tipp");
  }
  zeigen();
});

$("zurueck").addEventListener("click", () => {
  if (!verlauf.length) return;
  platten = verlauf.pop(); leeren(); zeigen(); meldung("Rückgängig gemacht.");
});
$("neu").addEventListener("click", () => {
  verlauf.push(new Set(platten)); platten = new Set(); leeren(); zeigen();
  meldung("Neu anfangen. Tippe auf die Platten, um sie zu legen.");
});
$("loesung").addEventListener("click", () => {
  verlauf.push(new Set(platten)); platten = new Set([...kuerzester()].flatMap(wegPlatten)); leeren(); fertig = true; zeigen();
  meldung(`So geht es mit ${MIN} Platten. Es kann auch andere Lösungen mit gleich vielen Platten geben.`, "richtig");
});

// ---------- Level ----------
let stufe = 0;
const geschafft = new Set();
const haken = '<svg class="symbol" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 13l4 4 10-10"/></svg>';
function reiter() {
  const nav = $("stufen");
  nav.replaceChildren();
  LEVELS.forEach((l, n) => {
    const b = document.createElement("button");
    b.className = "knopf leise";
    b.setAttribute("aria-selected", String(n === stufe));
    b.setAttribute("aria-label", `Level ${n + 1}: ${l.name}${geschafft.has(n) ? ", geschafft" : ""}`);
    b.title = l.name;
    b.innerHTML = (n + 1) + (geschafft.has(n) ? haken : "");
    b.addEventListener("click", () => laden(n));
    nav.append(b);
  });
}
function laden(n) {
  stufe = n; KARTE = LEVELS[n]; H = KARTE.haeuser; W = KARTE.wege;
  hausNr = new Map(H.map((h, i) => [h.id, i]));
  MIN = summe(kuerzester());
  svg.setAttribute("viewBox", KARTE.ansicht.join(" "));
  svg.style.aspectRatio = `${KARTE.ansicht[2]} / ${KARTE.ansicht[3]}`;
  svg.setAttribute("aria-label", `Karte mit ${H.length} Häusern und ${W.length} Wegen. Tippe die Platten an, um sie zu legen.`);
  aufbauen(); platten = new Set(); verlauf = []; leeren(); zeigen(); reiter();
  $("untertitel").textContent = `Level ${n + 1} von ${LEVELS.length}: ${KARTE.name}`;
  meldung("Tippe auf die Platten, um sie zu legen. Tippe noch einmal, um eine Platte wieder wegzunehmen.");
}
$("weiter").addEventListener("click", () => laden(stufe + 1));
laden(0);

// ---------- Offline ----------
if ("serviceWorker" in navigator && location.protocol !== "file:") {
  navigator.serviceWorker.register("sw.js").then(() => navigator.serviceWorker.ready)
    .then(() => { $("offline").textContent = " · Bereit für offline."; }).catch(() => {});
}

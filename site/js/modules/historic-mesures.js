/* Mòdul historic-mesures · HU08 "Gestió i consulta d'històrics i exportació de dades"
   Afegeix a la pàgina Històric (#historic) la vista "Mesures dels sensors" (per defecte) amb filtres
   per sensor i franja de dates, agregació, gràfic SVG, KPIs, taula paginada i exportació CSV / Excel (.xlsx).
   La vista "Logs del sistema" és la pàgina original d'app.js sense canvis. */
(() => {
  const A = window.AQUA;
  if (!A || !A.pages || !A.pages.historic) return;
  const $ = (s, el = document) => el.querySelector(s);
  const esc = A.esc;

  /* ---------- Temps (hora local "naïf" representada en ms UTC per evitar salts d'horari d'estiu) ---------- */
  const MIN = 60000, H = 60 * MIN, D = 24 * H, STEP = 15 * MIN;
  const NOW = Date.UTC(2026, 11, 10, 16, 0);       // darrera lectura disponible: 10/12/2026 16:00
  const INSTALL = Date.UTC(2026, 8, 15, 0, 0);     // sensors instal·lats el 15/09/2026
  const MAX_DIES = 92, MAX_REG = 50000, PAGE = 25;
  const p2 = (n) => String(n).padStart(2, "0");
  const d8 = (t) => new Date(t);
  const fmtDT = (t) => { const d = d8(t); return `${p2(d.getUTCDate())}/${p2(d.getUTCMonth() + 1)}/${d.getUTCFullYear()} ${p2(d.getUTCHours())}:${p2(d.getUTCMinutes())}`; };
  const fmtD = (t) => { const d = d8(t); return `${p2(d.getUTCDate())}/${p2(d.getUTCMonth() + 1)}/${d.getUTCFullYear()}`; };
  const fmtDM = (t) => { const d = d8(t); return `${p2(d.getUTCDate())}/${p2(d.getUTCMonth() + 1)}`; };
  const fmtHM = (t) => { const d = d8(t); return `${p2(d.getUTCHours())}:${p2(d.getUTCMinutes())}`; };
  const isoDay = (t) => { const d = d8(t); return `${d.getUTCFullYear()}-${p2(d.getUTCMonth() + 1)}-${p2(d.getUTCDate())}`; };
  const toInput = (t) => `${isoDay(t)}T${fmtHM(t)}`;
  function parseInput(s) {
    const m = /^(\d{4})-(\d{2})-(\d{2})(?:T(\d{2}):(\d{2}))?/.exec(String(s || "").trim());
    if (!m) return NaN;
    return Date.UTC(+m[1], +m[2] - 1, +m[3], +(m[4] || 0), +(m[5] || 0));
  }
  const hourOf = (t) => (((t % D) + D) % D) / H;
  const dayIdx = (t) => Math.floor(t / D);

  /* ---------- Soroll determinista a partir d'AQUA.rng ---------- */
  function hash(a, b) {
    let h = Math.imul(a ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul(b + 0x632be5ab, 0xc2b2ae35);
    h ^= h >>> 15; h = Math.imul(h, 0x2c1b3c6d); h ^= h >>> 12;
    return (h >>> 0) % 233280;
  }
  const rnd = (a, b) => { const r = A.rng(hash(a, b)); r(); return r(); };          // [0,1)
  const sn = (a, b) => rnd(a, b) * 2 - 1;                                            // [-1,1)
  function vnoise(seed, t, period) {                                                  // soroll suau (interpolació cosinus)
    const x = t / period, k = Math.floor(x), f = x - k, w = (1 - Math.cos(Math.PI * f)) / 2;
    return sn(seed, k) * (1 - w) + sn(seed, k + 1) * w;
  }
  const bump = (t, c, rise, fall) => (t < c ? Math.exp(-Math.pow((c - t) / rise, 2)) : Math.exp(-(t - c) / fall));

  /* ---------- Pluja (compartida per pluviòmetre i turbidesa) ---------- */
  const PLUJA_FIXA = { [dayIdx(Date.UTC(2026, 11, 2))]: { ini: 17.5, dur: 4.5, int: 3.2 } };
  function plujaDia(di) {
    if (PLUJA_FIXA[di]) return PLUJA_FIXA[di];
    if (di >= dayIdx(NOW) - 8) return null;                 // última setmana: només la pluja del 02/12
    if (rnd(777, di) > 0.11) return null;
    return { ini: 6 + rnd(778, di) * 12, dur: 1.5 + rnd(779, di) * 4, int: 0.6 + rnd(780, di) * 2.2 };
  }
  function plujaA(t) {                                       // mm en la lectura de 15 min
    const p = plujaDia(dayIdx(t)); if (!p) return 0;
    const h = hourOf(t); if (h < p.ini || h >= p.ini + p.dur) return 0;
    const x = (h - p.ini) / p.dur;
    return Math.max(0, p.int * Math.sin(Math.PI * x) * (0.7 + 0.6 * rnd(781, Math.floor(t / STEP))));
  }
  function picTurbidesa(t) {                                 // pic de turbidesa després de cada pluja
    let v = 0;
    for (let di = dayIdx(t) - 2; di <= dayIdx(t); di++) {
      const p = plujaDia(di); if (!p) continue;
      const c = di * D + (p.ini + p.dur) * H - 15 * MIN;
      v += p.int * 3.3 * bump(t, c, 1.6 * H, 5 * H);
    }
    return v;
  }

  /* ---------- Perfils de sensor: model de dades i llindars ---------- */
  const num = (v) => { const n = parseFloat(String(v).replace(",", ".")); return Number.isFinite(n) ? n : NaN; };
  function perfil(s) {
    const seed = parseInt(String(s.id).replace(/\D/g, ""), 10) || 1;
    const cur = num(s.valor), u = s.unitat, nom = (s.nom || "").toLowerCase();
    const P = { seed, dec: 1, lims: [], clamp: [-1e9, 1e9], suma: false, fins: NOW, des: INSTALL };
    if (s.nou || (!Number.isFinite(cur) && !/temperatura aigua/.test(nom))) { P.sense = true; return P; }
    if (s.estat === "off") P.fins = NOW - 25 * MIN;           // S-08: sense dades els últims 25 min
    if (u === "%") {                                         // humitat del sòl
      P.f = (t) => -1.3 * Math.sin(2 * Math.PI * (hourOf(t) - 11) / 24) + 2.6 * vnoise(seed, t, 9 * H) + 1.2 * vnoise(seed + 50, t, 3 * D)
        + (seed === 1 ? -9 * bump(t, Date.UTC(2026, 11, 3, 10, 45), 5 * H, 1.2 * H) : 0) + 0.25 * sn(seed, Math.floor(t / STEP));
      P.cur = cur; P.dec = 1; P.clamp = [5, 60];
      P.lims = [{ v: 25, tipus: "min", e: "warn", lbl: "Avís < 25 %" }, { v: 20, tipus: "min", e: "crit", lbl: "Crític < 20 %" }];
    } else if (u === "°C" && s.tipus === "Ambient") {
      P.f = (t) => (4.2 + 1.5 * vnoise(seed + 9, t, 2 * D)) * Math.sin(2 * Math.PI * (hourOf(t) - 9) / 24) + 2.2 * vnoise(seed, t, 30 * H) + 0.15 * sn(seed, Math.floor(t / STEP))
        + 3 * (t - NOW) / (-90 * D) * 2.5;                     // tardor una mica més càlida
      P.cur = cur; P.dec = 1;
      P.lims = [{ v: 35, tipus: "max", e: "warn", lbl: "Avís > 35 °C", ocult: true }];
    } else if (u === "°C") {                                 // temperatura de l'aigua del pou (sense valor actual)
      P.f = (t) => 0.35 * Math.sin(2 * Math.PI * (hourOf(t) - 10) / 24) + 0.5 * vnoise(seed, t, 2 * D) + 0.05 * sn(seed, Math.floor(t / STEP)) + 1.6 * (t - NOW) / (-90 * D);
      P.cur = 14.2; P.dec = 2;
    } else if (u === "W/m²") {
      const sol = (t) => { const x = (hourOf(t) - 8) / 10; return x <= 0 || x >= 1 ? 0 : Math.pow(Math.sin(Math.PI * x), 0.8); };
      const clar = (t) => 0.55 + 0.45 * rnd(seed, dayIdx(t));
      const base = (t) => 640 * clar(t) * sol(t) * (0.92 + 0.08 * rnd(seed + 1, Math.floor(t / STEP)));
      const k = cur / base(NOW);
      P.f = (t) => base(t) * (dayIdx(t) === dayIdx(NOW) ? k : 1);
      P.abs = true; P.dec = 0; P.clamp = [0, 1200];
    } else if (u === "pH") {
      P.f = (t) => 0.08 * Math.sin(2 * Math.PI * (hourOf(t) - 14) / 24) + 0.12 * vnoise(seed, t, 20 * H) + 0.02 * sn(seed, Math.floor(t / STEP))
        + 1.5 * bump(t, Date.UTC(2026, 11, 3, 7, 30), 25 * MIN, 25 * MIN);
      P.cur = cur; P.dec = 2; P.clamp = [4, 10];
      P.lims = [{ v: 8.5, tipus: "max", e: "warn", lbl: "Màx. 8,5" }, { v: 6.0, tipus: "min", e: "warn", lbl: "Mín. 6,0" },
        { v: 9.0, tipus: "max", e: "crit", ocult: true }, { v: 5.5, tipus: "min", e: "crit", ocult: true }];
    } else if (u === "NTU") {
      const t0 = NOW - 3.5 * H, R = cur - 4.8;
      P.f = (t) => 4.8 + 0.7 * vnoise(seed, t, 14 * H) + 0.15 * sn(seed, Math.floor(t / STEP)) + picTurbidesa(t)
        + (t > t0 ? R * Math.pow((t - t0) / (NOW - t0), 2.4) : 0);
      P.cur = cur; P.dec = 1; P.clamp = [0.3, 60];
      P.lims = [{ v: 10, tipus: "max", e: "crit", lbl: "Llindar 10 NTU" }, { v: 8, tipus: "max", e: "warn", lbl: "Avís 8 NTU" }];
    } else if (u === "mS/cm") {
      P.f = (t) => 0.3 * (t - NOW) / (60 * D) + 0.05 * vnoise(seed, t, 18 * H) + 0.01 * sn(seed, Math.floor(t / STEP)) - 0.2 * picTurbidesa(t) / 10;
      P.cur = cur; P.dec = 2; P.clamp = [0.8, 4];
      P.lims = [{ v: 2.5, tipus: "max", e: "warn", lbl: "Avís > 2,5" }, { v: 3.0, tipus: "max", e: "crit", lbl: "Crític > 3,0", ocult: true }];
    } else if (u === "mm") {
      P.f = (t) => plujaA(t); P.abs = true; P.dec = 1; P.suma = true; P.clamp = [0, 50];
    } else {
      P.f = (t) => 0.04 * cur * vnoise(seed, t, 12 * H); P.cur = cur; P.dec = 1;
    }
    if (!P.abs) { const off = P.cur - P.f(NOW); const f0 = P.f; P.f = (t) => f0(t) + off; }
    return P;
  }
  const PERFILS = new Map();
  const perfilDe = (s) => { if (!PERFILS.has(s.id)) PERFILS.set(s.id, perfil(s)); return PERFILS.get(s.id); };
  function estatDe(P, v) {
    let e = "ok";
    for (const l of P.lims) {
      const fora = l.tipus === "max" ? v > l.v : v < l.v;
      if (fora && (l.e === "crit" || e === "ok")) e = l.e;
    }
    return e;
  }
  const fmtV = (v, dec) => v.toFixed(dec).replace(".", ",");

  /* ---------- Generació de la sèrie filtrada ---------- */
  const AGG = [["raw", "Lectura cada 15 min"], ["hour", "Mitjana horària"], ["day", "Mitjana diària"]];
  const aggNom = (k) => (AGG.find((a) => a[0] === k) || AGG[0])[1];
  const sensors = () => A.DATA.sensors;
  const hm = { sensor: "S-06", from: NOW - 7 * D, to: NOW, agg: "raw", page: 1, fromTxt: null, toTxt: null };

  function validar() {
    const f = hm.from, t = hm.to;
    if (!Number.isFinite(f) || !Number.isFinite(t)) return "Introdueix una data d'inici i una data de fi vàlides.";
    if (t < f) return "La data de fi no pot ser anterior a la data d'inici.";
    if (t - f > MAX_DIES * D) return `La franja màxima és de ${MAX_DIES} dies. Redueix l'interval de dates.`;
    const n = estimar();
    if (n > MAX_REG) return `La consulta generaria ${n.toLocaleString("ca")} registres (màxim ${MAX_REG.toLocaleString("ca")}). Tria una agregació horària o diària o redueix la franja.`;
    return "";
  }
  function estimar() {
    const span = Math.max(0, Math.min(hm.to, NOW) - Math.max(hm.from, INSTALL));
    const per = hm.agg === "day" ? D : hm.agg === "hour" ? H : STEP;
    return Math.ceil(span / per + 1) * (hm.sensor === "all" ? sensors().length : 1);
  }
  function serie(s) {
    const P = perfilDe(s);
    if (P.sense) return [];
    const ini = Math.max(hm.from, P.des), fi = Math.min(hm.to, P.fins);
    const out = [];
    for (let t = Math.ceil(ini / STEP) * STEP; t <= fi; t += STEP) {
      let v = P.f(t);
      v = Math.min(P.clamp[1], Math.max(P.clamp[0], v));
      out.push([t, v]);
    }
    if (hm.agg === "raw") return out.map(([t, v]) => fila(s, P, t, v));
    const per = hm.agg === "day" ? D : H, g = new Map();
    out.forEach(([t, v]) => { const k = Math.floor(t / per) * per; const a = g.get(k) || [0, 0]; a[0] += v; a[1]++; g.set(k, a); });
    return [...g].map(([t, [sum, n]]) => fila(s, P, t, P.suma ? sum : sum / n, n));
  }
  function fila(s, P, t, v, n = 1) {
    const r = +v.toFixed(P.dec);
    return { t, s, v: r, e: estatDe(P, r), n, dec: P.dec };
  }
  let cache = { key: "", rows: [], per: new Map() };
  function dades() {
    const key = [hm.sensor, hm.from, hm.to, hm.agg, sensors().length].join("|");
    if (cache.key === key) return cache;
    const llista = hm.sensor === "all" ? sensors() : sensors().filter((s) => s.id === hm.sensor);
    const per = new Map(), rows = [];
    llista.forEach((s) => { const r = serie(s); per.set(s.id, r); rows.push(...r); });
    rows.sort((a, b) => a.t - b.t || a.s.id.localeCompare(b.s.id));
    cache = { key, rows, per, llista };
    return cache;
  }

  /* ---------- Gràfic SVG ---------- */
  function niceTicks(min, max, n = 5) {
    const span = max - min || 1, raw = span / n, mag = Math.pow(10, Math.floor(Math.log10(raw)));
    const step = [1, 2, 2.5, 5, 10].map((k) => k * mag).find((k) => span / k <= n) || 10 * mag;
    const out = []; for (let v = Math.ceil(min / step) * step; v <= max + 1e-9; v += step) out.push(+v.toFixed(10));
    return { ticks: out, step };
  }
  function timeTicks(t0, t1, maxN) {
    const span = t1 - t0;
    const steps = [H, 2 * H, 3 * H, 4 * H, 6 * H, 12 * H, D, 2 * D, 3 * D, 7 * D, 14 * D];
    const st = steps.find((s) => span / s <= maxN) || 30 * D;
    const out = []; for (let t = Math.ceil(t0 / st) * st; t <= t1; t += st) out.push(t);
    const lbl = (t) => (st >= D ? fmtDM(t) : hourOf(t) === 0 ? fmtDM(t) : fmtHM(t));
    return out.map((t) => [t, lbl(t), st < D && hourOf(t) === 0]);
  }
  function decimar(pts, max) {
    if (pts.length <= max) return pts;
    const per = Math.ceil(pts.length / (max / 2)), out = [];
    for (let i = 0; i < pts.length; i += per) {
      const b = pts.slice(i, i + per); let mn = b[0], mx = b[0];
      b.forEach((p) => { if (p.v < mn.v) mn = p; if (p.v > mx.v) mx = p; });
      if (mn.t <= mx.t) out.push(mn, mx); else out.push(mx, mn);
      if (mn === mx) out.pop();
    }
    return out;
  }
  let uid = 0;
  function chart(s, rows, o = {}) {
    const P = perfilDe(s), W = o.w || 1000, Hh = o.h || 280;
    const m = o.mini ? { l: 40, r: 10, t: 10, b: 22 } : { l: 56, r: 18, t: 16, b: 34 };
    const iw = W - m.l - m.r, ih = Hh - m.t - m.b, id = "hmc" + (++uid);
    const t0 = Math.max(hm.from, INSTALL), t1 = hm.to;
    const fs = o.mini ? 10 : 11;
    let svg = `<svg class="hm-chart${o.mini ? " mini" : ""}" viewBox="0 0 ${W} ${Hh}" role="img" aria-label="Gràfic de ${esc(s.nom)}">`;
    svg += `<rect x="${m.l}" y="${m.t}" width="${iw}" height="${ih}" fill="#fbfcfb"/>`;
    if (!rows.length) {
      return svg + `<text x="${m.l + iw / 2}" y="${m.t + ih / 2}" text-anchor="middle" font-size="${fs + 2}" fill="#7a8a85">Sense dades en aquesta franja</text></svg>`;
    }
    const vis = P.lims.filter((l) => !l.ocult);
    let mn = Math.min(...rows.map((r) => r.v)), mx = Math.max(...rows.map((r) => r.v));
    vis.forEach((l) => { mn = Math.min(mn, l.v); mx = Math.max(mx, l.v); });
    if (P.suma || P.abs && mn >= 0 && mn < (mx - mn) * 0.3) mn = Math.min(mn, 0);
    const pad = (mx - mn) * 0.08 || Math.abs(mx) * 0.1 || 1; mn -= pad; mx += pad;
    if (P.clamp[0] >= 0 && mn < 0) mn = 0;
    const { ticks, step } = niceTicks(mn, mx, o.mini ? 3 : 5);
    const ydec = step >= 1 ? 0 : Math.abs(step * 10 - Math.round(step * 10)) < 1e-9 ? 1 : 2;
    mn = Math.min(mn, ticks[0]); mx = Math.max(mx, ticks[ticks.length - 1]);
    const X = (t) => m.l + ((t - t0) / Math.max(1, t1 - t0)) * iw, Y = (v) => m.t + ih - ((v - mn) / (mx - mn)) * ih;
    ticks.forEach((v) => {
      svg += `<line x1="${m.l}" x2="${m.l + iw}" y1="${Y(v).toFixed(1)}" y2="${Y(v).toFixed(1)}" stroke="#eef2f0"/>`;
      svg += `<text x="${m.l - 6}" y="${(Y(v) + 3.5).toFixed(1)}" text-anchor="end" font-size="${fs}" fill="#7a8a85">${fmtV(v, ydec)}</text>`;
    });
    timeTicks(t0, t1, o.mini ? 4 : 9).forEach(([t, l, dia]) => {
      const x = X(t).toFixed(1);
      svg += `<line x1="${x}" x2="${x}" y1="${m.t}" y2="${m.t + ih}" stroke="${dia ? "#dfe7e3" : "#f1f4f2"}"/>`;
      svg += `<text x="${x}" y="${m.t + ih + (o.mini ? 14 : 18)}" text-anchor="middle" font-size="${fs}" fill="#7a8a85" ${dia ? 'font-weight="600"' : ""}>${l}</text>`;
    });
    // franja sense dades (sensor offline o futur)
    const darrer = rows[rows.length - 1].t, lim = Math.min(t1, NOW);
    if (lim - darrer > 2 * (hm.agg === "day" ? D : hm.agg === "hour" ? H : STEP) || (P.fins < NOW && t1 > P.fins)) {
      const xa = X(Math.max(darrer, t0)), xb = X(t1);
      if (xb - xa > 1) svg += `<rect x="${xa.toFixed(1)}" y="${m.t}" width="${(xb - xa).toFixed(1)}" height="${ih}" fill="#f1f5f9"/>` +
        (o.mini || xb - xa < 50 ? "" : `<text x="${((xa + xb) / 2).toFixed(1)}" y="${m.t + 14}" text-anchor="middle" font-size="10" fill="#64748b">Sense dades</text>`);
    }
    // línies de llindar
    vis.forEach((l) => {
      const y = Y(l.v).toFixed(1), c = l.e === "crit" ? "#dc2626" : "#d97706";
      svg += `<line x1="${m.l}" x2="${m.l + iw}" y1="${y}" y2="${y}" stroke="${c}" stroke-width="1.2" stroke-dasharray="5 4"/>`;
      if (!o.mini && l.lbl) svg += `<text x="${m.l + iw - 4}" y="${(+y - 4).toFixed(1)}" text-anchor="end" font-size="10" font-weight="600" fill="${c}">${l.lbl}</text>`;
    });
    // sèrie (es trenca on falten dades)
    const pts = decimar(rows, o.mini ? 300 : 900), gap = (hm.agg === "day" ? D : hm.agg === "hour" ? H : STEP) * 1.5;
    const segs = []; let cur = [];
    pts.forEach((p, i) => { if (i && p.t - pts[i - 1].t > gap * (pts.length < rows.length ? rows.length / pts.length * 2 : 1)) { segs.push(cur); cur = []; } cur.push(`${X(p.t).toFixed(1)},${Y(p.v).toFixed(1)}`); });
    segs.push(cur);
    const line = (c, extra = "") => segs.map((sg) => sg.length === 1 ? `<circle cx="${sg[0].split(",")[0]}" cy="${sg[0].split(",")[1]}" r="2" fill="${c}" ${extra}/>`
      : `<polyline points="${sg.join(" ")}" fill="none" stroke="${c}" stroke-width="${o.mini ? 1.6 : 2}" stroke-linejoin="round" stroke-linecap="round" ${extra}/>`).join("");
    svg += `<defs><clipPath id="${id}-a"><rect x="${m.l}" y="${m.t}" width="${iw}" height="${ih}"/></clipPath>`;
    const zona = (l) => l.tipus === "max" ? [m.t, Y(l.v) - m.t] : [Y(l.v), m.t + ih - Y(l.v)];
    const zw = P.lims.filter((l) => l.e === "warn"), zc = P.lims.filter((l) => l.e === "crit");
    svg += `<clipPath id="${id}-w">${zw.map((l) => { const [y, h] = zona(l); return h > 0 ? `<rect x="${m.l}" y="${y.toFixed(1)}" width="${iw}" height="${h.toFixed(1)}"/>` : ""; }).join("")}</clipPath>`;
    svg += `<clipPath id="${id}-c">${zc.map((l) => { const [y, h] = zona(l); return h > 0 ? `<rect x="${m.l}" y="${y.toFixed(1)}" width="${iw}" height="${h.toFixed(1)}"/>` : ""; }).join("")}</clipPath></defs>`;
    svg += `<g clip-path="url(#${id}-a)">${line("#0e7c66")}${zw.length ? `<g clip-path="url(#${id}-w)">${line("#d97706")}</g>` : ""}${zc.length ? `<g clip-path="url(#${id}-c)">${line("#dc2626")}</g>` : ""}</g>`;
    svg += `<line x1="${m.l}" x2="${m.l + iw}" y1="${m.t + ih}" y2="${m.t + ih}" stroke="#cfd8d4"/>`;
    if (!o.mini) svg += `<text x="${m.l - 6}" y="${m.t - 4}" text-anchor="end" font-size="10" font-weight="600" fill="#5b6b66">${esc(s.unitat)}</text>`;
    return svg + "</svg>";
  }

  /* ---------- KPIs ---------- */
  function episodis(rows) { let n = 0, prev = "ok"; rows.forEach((r) => { if (r.e !== "ok" && prev === "ok") n++; prev = r.e; }); return n; }
  function kpis(d) {
    const rows = d.rows, fora = rows.filter((r) => r.e !== "ok").length;
    const granul = hm.agg === "raw" ? "lectures cada 15 min" : hm.agg === "hour" ? "mitjanes horàries" : "mitjanes diàries";
    if (hm.sensor === "all") {
      const amb = [...d.per.values()].filter((r) => r.length).length;
      let ep = 0; d.per.forEach((r) => { ep += episodis(r); });
      const pitjor = d.llista.map((s) => [s, (d.per.get(s.id) || []).filter((r) => r.e !== "ok").length]).sort((a, b) => b[1] - a[1])[0];
      return `<div class="kpis hm-kpis">
        ${A.kpi("Registres", rows.length.toLocaleString("ca"), granul)}
        ${A.kpi("Sensors amb dades", `${amb} / ${d.llista.length}`, amb < d.llista.length ? "Alguns sensors sense dades al període" : "Tots els sensors han enviat dades", amb < d.llista.length ? "c-warn" : "c-ok")}
        ${A.kpi("Vegades fora de llindar", ep, `${fora.toLocaleString("ca")} registres fora de rang`, ep ? "c-crit" : "c-ok")}
        ${A.kpi("Sensor amb més incidències", pitjor && pitjor[1] ? pitjor[0].id : "—", pitjor && pitjor[1] ? `${esc(pitjor[0].nom)} · ${pitjor[1]} registres` : "Cap incidència", pitjor && pitjor[1] ? "c-crit" : "c-ok")}
        ${A.kpi("Període", `${Math.round((Math.min(hm.to, NOW) - hm.from) / D * 10) / 10} dies`.replace(".", ","), `${fmtDM(hm.from)} → ${fmtDM(hm.to)}`)}
      </div>`;
    }
    const s = d.llista[0], u = s ? s.unitat : "";
    if (!rows.length) return `<div class="kpis hm-kpis">${["Mínim", "Màxim", "Mitjana", "Registres", "Vegades fora de llindar"].map((l) => A.kpi(l, "—", "Sense dades")).join("")}</div>`;
    let mn = rows[0], mx = rows[0], sum = 0;
    rows.forEach((r) => { if (r.v < mn.v) mn = r; if (r.v > mx.v) mx = r; sum += r.v; });
    const dec = rows[0].dec, ep = episodis(rows), P = perfilDe(s);
    const cls = (r) => (r.e === "crit" ? "c-crit" : r.e === "warn" ? "c-warn" : "");
    const v = (x, r) => `<span class="${r ? cls(r) : ""}">${fmtV(x, dec)}</span> <small class="hm-u">${esc(u)}</small>`;
    const llindar = P.lims.filter((l) => !l.ocult).map((l) => l.lbl).join(" · ") || "Sense llindar configurat";
    return `<div class="kpis hm-kpis">
      ${A.kpi("Mínim", v(mn.v, mn), fmtDT(mn.t))}
      ${A.kpi("Màxim", v(mx.v, mx), fmtDT(mx.t))}
      ${A.kpi("Mitjana", v(sum / rows.length), `${P.suma ? "Total " + fmtV(sum, dec) + " " + u + " · " : ""}${granul}`)}
      ${A.kpi("Registres", rows.length.toLocaleString("ca"), hm.agg === "raw" ? "lectures cada 15 min" : `a partir de ${rows.reduce((a, r) => a + r.n, 0).toLocaleString("ca")} lectures`)}
      ${A.kpi("Vegades fora de llindar", ep, P.lims.length ? `${((n) => n + (n === 1 ? " registre" : " registres"))(rows.filter((r) => r.e !== "ok").length)} · ${llindar}` : llindar, ep ? (rows.some((r) => r.e === "crit") ? "c-crit" : "c-warn") : "c-ok")}
    </div>`;
  }

  /* ---------- Taula paginada ---------- */
  function taula(rows) {
    const desc = rows.slice().reverse(), n = desc.length, pages = Math.max(1, Math.ceil(n / PAGE));
    hm.page = Math.min(Math.max(1, hm.page), pages);
    const a = (hm.page - 1) * PAGE, part = desc.slice(a, a + PAGE);
    const nums = []; for (let i = 1; i <= pages; i++) if (i === 1 || i === pages || Math.abs(i - hm.page) <= 1) nums.push(i); else if (nums[nums.length - 1] !== "…") nums.push("…");
    return `<div class="tbl-scroll"><div class="table">
      <div class="tr th"><span style="width:150px">DATA I HORA</span><span style="width:56px">ID</span><span class="flex">SENSOR</span><span style="width:96px">UBICACIÓ</span><span style="width:90px;text-align:right">VALOR</span><span style="width:64px">UNITAT</span><span style="width:84px">ESTAT</span></div>
      ${part.length ? part.map((r) => `<div class="tr ${r.e === "crit" ? "hot" : ""}"><span class="mono" style="width:150px">${hm.agg === "day" ? fmtD(r.t) : fmtDT(r.t)}</span><span class="strong" style="width:56px">${r.s.id}</span><span class="flex">${esc(r.s.nom)}</span><span style="width:96px">${esc(r.s.ubi)}</span>
        <span style="width:90px;text-align:right" class="${r.e === "crit" ? "strong c-crit" : r.e === "warn" ? "strong c-warn" : "strong"}">${fmtV(r.v, r.dec)}</span><span style="width:64px">${esc(r.s.unitat)}</span><span style="width:84px">${A.badge(r.e)}</span></div>`).join("")
        : `<div class="tr">Cap registre en aquesta franja.</div>`}
    </div></div>
    <div class="pager"><span>Mostrant ${n ? a + 1 : 0}–${a + part.length} de ${n.toLocaleString("ca")} registres · més recents primer</span>
      <div class="pages"><button data-hm-page="${hm.page - 1}" ${hm.page === 1 ? "disabled" : ""} aria-label="Pàgina anterior">‹</button>${nums.map((x) => x === "…" ? `<button disabled>…</button>` : `<button class="${x === hm.page ? "on" : ""}" data-hm-page="${x}">${x}</button>`).join("")}<button data-hm-page="${hm.page + 1}" ${hm.page === pages ? "disabled" : ""} aria-label="Pàgina següent">›</button></div></div>`;
  }

  /* ---------- Resultats (es refresquen sense re-renderitzar els filtres) ---------- */
  function resultats() {
    const err = validar();
    if (err) return `<div class="card hm-empty"><p>No es poden mostrar ni exportar dades fins que es corregeixin els filtres.</p></div>`;
    const d = dades();
    const notes = [];
    if (hm.to > NOW) notes.push(`No hi ha dades posteriors a la darrera lectura (${fmtDT(NOW)}).`);
    if (hm.from < INSTALL) notes.push(`Els sensors es van instal·lar el ${fmtD(INSTALL)}: no hi ha dades anteriors.`);
    const sel = d.llista[0];
    if (hm.sensor !== "all" && sel && sel.estat === "off" && hm.to > NOW - 25 * MIN) notes.push(`${sel.id} està offline (NB-IoT): darrera lectura a les ${fmtHM(Math.floor((NOW - 25 * MIN) / STEP) * STEP)}, sense dades els últims 25 min.`);
    const titol = hm.sensor === "all" ? "Tots els sensors" : `${sel.id} · ${esc(sel.nom)} · ${esc(sel.ubi)}`;
    const graf = hm.sensor === "all"
      ? `<div class="hm-grid">${d.llista.map((s) => { const r = d.per.get(s.id) || []; const fora = r.some((x) => x.e === "crit") ? "crit" : r.some((x) => x.e === "warn") ? "warn" : "ok";
          return `<div class="hm-mini" data-hm-sensor="${s.id}" title="Veure ${esc(s.id)} en detall"><div class="h"><b>${s.id} · ${esc(s.nom)}</b><span>${esc(s.unitat)}</span></div>${chart(s, r, { mini: true, w: 360, h: 130 })}<div class="f"><span>${esc(s.ubi)} · ${r.length} reg.</span>${r.length ? A.badge(fora) : A.badge("off")}</div></div>`; }).join("")}</div>`
      : chart(sel, d.rows);
    const P = sel && perfilDe(sel);
    const llegenda = hm.sensor === "all"
      ? `<div class="legend"><span><i style="background:#0e7c66"></i>Dins de rang</span><span><i style="background:#d97706"></i>Avís</span><span><i style="background:#dc2626"></i>Crític</span></div>`
      : `<div class="legend"><span><i style="background:#0e7c66"></i>${esc(sel.id)}</span>${P.lims.filter((l) => !l.ocult).map((l) => `<span><i style="background:${l.e === "crit" ? "#dc2626" : "#d97706"};border-radius:0;height:2px;width:14px"></i>${esc(l.lbl)}</span>`).join("")}</div>`;
    return `${kpis(d)}
      <div class="card"><div class="card-h"><div><h2>${titol}</h2><p>${aggNom(hm.agg)} · ${fmtDT(hm.from)} → ${fmtDT(hm.to)}${hm.sensor === "all" ? " · fes clic en un gràfic per veure'l en detall" : ""}</p></div>${llegenda}</div>
        ${notes.length ? `<div class="linked" style="background:#f1f5f9;color:#475569">${notes.join(" ")}</div>` : ""}
        ${graf}</div>
      <div class="card"><div class="card-h"><div><h2>Registres</h2><p>Dades filtrades que s'exportaran (${d.rows.length.toLocaleString("ca")} files)</p></div>
        <div class="btns"><button class="btn" data-act="hm-csv">Exportar CSV</button><button class="btn primary" data-act="hm-xlsx">Exportar Excel</button></div></div>
        <div id="hmTable">${taula(d.rows)}</div></div>`;
  }
  function refrescar() {
    const el = $("#hmResults"); if (el) el.innerHTML = resultats();
    const q = $("#hmQuick"); if (q) q.innerHTML = quickBtns();
    const e = $("#hmFiltErr"); if (e) e.textContent = validar();
  }

  /* ---------- Filtres ---------- */
  const QUICK = [["24 h", D], ["7 dies", 7 * D], ["30 dies", 30 * D]];
  const quickBtns = () => QUICK.map(([l, d]) => `<button type="button" class="${hm.to === NOW && hm.from === NOW - d ? "on" : ""}" data-hm-quick="${d}">${l}</button>`).join("");
  function filtres() {
    return `<div class="card hm-filters">
      <div class="card-h"><div><h2>Filtres de consulta</h2><p>Selecciona el sensor i la franja de dates; les dades filtrades són les que s'exporten</p></div>
        <div class="hm-quick-wrap"><span>Accés ràpid</span><div class="hm-seg" id="hmQuick">${quickBtns()}</div></div></div>
      <div class="hm-fgrid">
        <div class="field"><label for="hmSensor">Sensor</label><select class="input" id="hmSensor">
          <option value="all" ${hm.sensor === "all" ? "selected" : ""}>Tots els sensors</option>
          ${sensors().map((s) => `<option value="${esc(s.id)}" ${s.id === hm.sensor ? "selected" : ""}>${esc(s.id)} · ${esc(s.nom)} (${esc(s.ubi)})</option>`).join("")}</select></div>
        <div class="field"><label for="hmFrom">Data i hora d'inici</label><input class="input" type="datetime-local" id="hmFrom" step="900" min="${toInput(INSTALL)}" value="${hm.fromTxt ?? (Number.isFinite(hm.from) ? toInput(hm.from) : "")}"></div>
        <div class="field"><label for="hmTo">Data i hora de fi</label><input class="input" type="datetime-local" id="hmTo" step="900" min="${toInput(INSTALL)}" value="${hm.toTxt ?? (Number.isFinite(hm.to) ? toInput(hm.to) : "")}"></div>
        <div class="field"><label for="hmAgg">Agregació</label><select class="input" id="hmAgg">${AGG.map(([k, l]) => `<option value="${k}" ${k === hm.agg ? "selected" : ""}>${l}</option>`).join("")}</select></div>
      </div>
      <div class="err" id="hmFiltErr" role="alert">${esc(validar())}</div>
    </div>`;
  }

  /* ---------- Pàgina: embolcall de pages.historic ---------- */
  const original = A.pages.historic;
  const VISTES = ["Mesures dels sensors", "Logs del sistema"];
  const vista = () => (A.state.histView === VISTES[1] ? 1 : 0);
  const selector = () => `<div class="hm-view">${A.seg(VISTES, vista(), 'data-seg="histView" aria-label="Vista de l\'històric"')}</div>`;
  A.pages.historic = () => {
    if (vista() === 1) {
      const html = original(), i = html.indexOf('<div class="row">');
      return i < 0 ? selector() + html : html.slice(0, i) + selector() + "\n    " + html.slice(i);
    }
    return `
    <div class="header"><div><h1>Històric</h1><p>Mesures dels sensors i registre de logs de tot el sistema</p></div>
      <div class="actions"><button class="btn" data-act="hm-csv">Exportar CSV</button><button class="btn primary" data-act="hm-json">Exportar JSON</button></div></div>
    ${selector()}
    ${filtres()}
    <div id="hmResults" class="hm-results">${resultats()}</div>`;
  };

  /* ---------- Exportació ---------- */
  function nomFitxer(ext) {
    const s = hm.sensor === "all" ? "tots-sensors" : (() => { const x = sensors().find((y) => y.id === hm.sensor); return `${x.id}_${x.nom.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}`; })();
    const d = (t) => toInput(t).replace("T", "_").replace(":", "h");
    const agg = { raw: "15min", hour: "horaria", day: "diaria" }[hm.agg];
    return `aqua-smart_historic_${s}_${d(hm.from)}_a_${d(hm.to)}_${agg}.${ext}`;
  }
  function potExportar() {
    const err = validar();
    if (err) { A.toast(err); const e = $("#hmFiltErr"); if (e) e.textContent = err; return null; }
    const d = dades();
    if (!d.rows.length) { A.toast("No hi ha dades per exportar en aquesta franja"); return null; }
    return d;
  }
  const dataTxt = (t) => (hm.agg === "day" ? fmtD(t) : fmtDT(t));
  function exportCSV() {
    const d = potExportar(); if (!d) return;
    const rows = [["Data i hora", "ID sensor", "Sensor", "Ubicació", "Valor", "Unitat", "Estat", "Agregació"],
      ...d.rows.map((r) => [dataTxt(r.t), r.s.id, r.s.nom, r.s.ubi, fmtV(r.v, r.dec), r.s.unitat, A.ESTAT[r.e], aggNom(hm.agg)])];
    A.download(nomFitxer("csv"), "﻿" + A.toCSV(rows), "text/csv");
  }
  function exportJSON() {
    const d = potExportar(); if (!d) return;
    const out = { sistema: "AQUA-SMART", consulta: { sensor: hm.sensor === "all" ? "Tots els sensors" : hm.sensor, inici: toInput(hm.from), fi: toInput(hm.to), agregacio: aggNom(hm.agg), registres: d.rows.length },
      dades: d.rows.map((r) => ({ data: toInput(r.t), sensor: r.s.id, nom: r.s.nom, ubicacio: r.s.ubi, valor: r.v, unitat: r.s.unitat, estat: A.ESTAT[r.e] })) };
    A.download(nomFitxer("json"), JSON.stringify(out, null, 2), "application/json");
  }

  /* XLSX mínim (Office Open XML) empaquetat en ZIP sense compressió, sense llibreries externes */
  const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
  const crc32 = (b) => { let c = 0xffffffff; for (let i = 0; i < b.length; i++) c = CRC[(c ^ b[i]) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
  function zip(files) {
    const enc = new TextEncoder(), parts = [], central = []; let off = 0;
    const dosT = (16 << 11) | (0 << 5), dosD = ((2026 - 1980) << 9) | (12 << 5) | 10;
    files.forEach(([name, txt]) => {
      const nb = enc.encode(name), data = enc.encode(txt), crc = crc32(data);
      const h = new DataView(new ArrayBuffer(30));
      h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x0800, true); h.setUint16(8, 0, true);
      h.setUint16(10, dosT, true); h.setUint16(12, dosD, true); h.setUint32(14, crc, true); h.setUint32(18, data.length, true); h.setUint32(22, data.length, true);
      h.setUint16(26, nb.length, true); h.setUint16(28, 0, true);
      parts.push(new Uint8Array(h.buffer), nb, data);
      const c = new DataView(new ArrayBuffer(46));
      c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true); c.setUint16(6, 20, true); c.setUint16(8, 0x0800, true); c.setUint16(10, 0, true);
      c.setUint16(12, dosT, true); c.setUint16(14, dosD, true); c.setUint32(16, crc, true); c.setUint32(20, data.length, true); c.setUint32(24, data.length, true);
      c.setUint16(28, nb.length, true); c.setUint32(42, off, true);
      central.push(new Uint8Array(c.buffer), nb);
      off += 30 + nb.length + data.length;
    });
    const cdSize = central.reduce((a, b) => a + b.length, 0);
    const e = new DataView(new ArrayBuffer(22));
    e.setUint32(0, 0x06054b50, true); e.setUint16(8, files.length, true); e.setUint16(10, files.length, true); e.setUint32(12, cdSize, true); e.setUint32(16, off, true);
    return new Blob([...parts, ...central, new Uint8Array(e.buffer)], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
  }
  const xe = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const colL = (i) => String.fromCharCode(65 + i);
  const cStr = (r, c, v, st = 0) => `<c r="${colL(c)}${r}" t="inlineStr"${st ? ` s="${st}"` : ""}><is><t>${xe(v)}</t></is></c>`;
  const cNum = (r, c, v, st = 0) => `<c r="${colL(c)}${r}"${st ? ` s="${st}"` : ""}><v>${v}</v></c>`;
  const serial = (t) => { const m = Math.round((t - Date.UTC(1899, 11, 30)) / MIN); return Math.floor(m / 1440) + (m % 1440) / 1440; };
  function sheet(rowsXml, cols, extra = "") {
    return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">` +
      `<sheetViews><sheetView workbookViewId="0">${extra.includes("autoFilter") ? `<pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/>` : ""}</sheetView></sheetViews>` +
      `<cols>${cols.map((w, i) => `<col min="${i + 1}" max="${i + 1}" width="${w}" customWidth="1"/>`).join("")}</cols><sheetData>${rowsXml}</sheetData>${extra}</worksheet>`;
  }
  function exportXLSX() {
    const d = potExportar(); if (!d) return;
    const decs = [...new Set(d.rows.map((r) => r.dec))];
    const numSt = (dec) => 3 + decs.indexOf(dec);
    const hdr = ["Data i hora", "ID sensor", "Sensor", "Ubicació", "Valor", "Unitat", "Estat", "Agregació"];
    let x = `<row r="1">${hdr.map((h, i) => cStr(1, i, h, 1)).join("")}</row>`;
    d.rows.forEach((r, i) => {
      const n = i + 2;
      x += `<row r="${n}">${cNum(n, 0, String(serial(r.t)), hm.agg === "day" ? 2 + decs.length + 1 : 2)}${cStr(n, 1, r.s.id)}${cStr(n, 2, r.s.nom)}${cStr(n, 3, r.s.ubi)}${cNum(n, 4, r.v, numSt(r.dec))}${cStr(n, 5, r.s.unitat)}${cStr(n, 6, A.ESTAT[r.e])}${cStr(n, 7, aggNom(hm.agg))}</row>`;
    });
    const last = d.rows.length + 1;
    const s1 = sheet(x, [18, 10, 28, 14, 10, 9, 10, 20], `<autoFilter ref="A1:H${last}"/>`);
    const info = [["Sistema", "AQUA-SMART · Gestió intel·ligent de l'aigua de reg"], ["Informe", "Històric de mesures dels sensors (HU08)"],
      ["Sensor", hm.sensor === "all" ? "Tots els sensors" : `${d.llista[0].id} · ${d.llista[0].nom} (${d.llista[0].ubi})`],
      ["Data d'inici", fmtDT(hm.from)], ["Data de fi", fmtDT(hm.to)], ["Agregació", aggNom(hm.agg)], ["Registres", String(d.rows.length)],
      ["Registres fora de llindar", String(d.rows.filter((r) => r.e !== "ok").length)], ["Generat", fmtDT(NOW)]];
    const s2 = sheet(info.map(([k, v], i) => `<row r="${i + 1}">${cStr(i + 1, 0, k, 1)}${cStr(i + 1, 1, v)}</row>`).join(""), [26, 60]);
    const fmts = decs.map((dec, i) => `<numFmt numFmtId="${166 + i}" formatCode="${dec ? "0." + "0".repeat(dec) : "0"}"/>`).join("");
    const styles = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">` +
      `<numFmts count="${decs.length + 2}"><numFmt numFmtId="164" formatCode="dd/mm/yyyy hh:mm"/><numFmt numFmtId="165" formatCode="dd/mm/yyyy"/>${fmts}</numFmts>` +
      `<fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font></fonts>` +
      `<fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF0E7C66"/><bgColor indexed="64"/></patternFill></fill></fills>` +
      `<borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>` +
      `<cellXfs count="${4 + decs.length}"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1"/>` +
      `<xf numFmtId="164" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/>${decs.map((_, i) => `<xf numFmtId="${166 + i}" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/>`).join("")}` +
      `<xf numFmtId="165" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/></cellXfs>` +
      `<cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`;
    const R = "http://schemas.openxmlformats.org/officeDocument/2006/relationships";
    const files = [
      ["[Content_Types].xml", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/>` +
        `<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>` +
        `<Override PartName="/xl/worksheets/sheet2.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>` +
        `<Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/></Types>`],
      ["_rels/.rels", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="${R}/officeDocument" Target="xl/workbook.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/></Relationships>`],
      ["docProps/core.xml", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"><dc:title>AQUA-SMART · Històric de mesures</dc:title><dc:creator>AQUA-SMART</dc:creator><dcterms:created xsi:type="dcterms:W3CDTF">2026-12-10T16:00:00Z</dcterms:created></cp:coreProperties>`],
      ["xl/workbook.xml", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="${R}"><sheets><sheet name="Mesures" sheetId="1" r:id="rId1"/><sheet name="Consulta" sheetId="2" r:id="rId2"/></sheets>` +
        `<definedNames><definedName name="_xlnm._FilterDatabase" localSheetId="0" hidden="1">Mesures!$A$1:$H$${last}</definedName></definedNames></workbook>`],
      ["xl/_rels/workbook.xml.rels", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="${R}/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="${R}/worksheet" Target="worksheets/sheet2.xml"/><Relationship Id="rId3" Type="${R}/styles" Target="styles.xml"/></Relationships>`],
      ["xl/styles.xml", styles],
      ["xl/worksheets/sheet1.xml", s1],
      ["xl/worksheets/sheet2.xml", s2]
    ];
    const blob = zip(files), name = nomFitxer("xlsx");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    A.toast(`Descarregat ${name}`);
  }
  A.actions["hm-csv"] = exportCSV;
  A.actions["hm-xlsx"] = exportXLSX;
  A.actions["hm-json"] = exportJSON;

  /* ---------- Esdeveniments propis ---------- */
  document.addEventListener("change", (e) => {
    const id = e.target.id;
    if (!["hmSensor", "hmFrom", "hmTo", "hmAgg"].includes(id)) return;
    const v = e.target.value;
    if (id === "hmSensor") hm.sensor = v;
    if (id === "hmAgg") hm.agg = v;
    if (id === "hmFrom") { hm.from = parseInput(v); hm.fromTxt = v; }
    if (id === "hmTo") { hm.to = parseInput(v); hm.toTxt = v; }
    hm.page = 1; refrescar();
  });
  document.addEventListener("click", (e) => {
    const t = e.target;
    const q = t.closest("[data-hm-quick]");
    if (q) {
      hm.to = NOW; hm.from = NOW - +q.dataset.hmQuick; hm.fromTxt = hm.toTxt = null; hm.page = 1;
      const f = $("#hmFrom"), to = $("#hmTo"); if (f) f.value = toInput(hm.from); if (to) to.value = toInput(hm.to);
      refrescar(); return;
    }
    const pg = t.closest("[data-hm-page]");
    if (pg && !pg.disabled) { hm.page = +pg.dataset.hmPage; const el = $("#hmTable"); if (el) el.innerHTML = taula(dades().rows); return; }
    const mini = t.closest("[data-hm-sensor]");
    if (mini) { hm.sensor = mini.dataset.hmSensor; hm.page = 1; const s = $("#hmSensor"); if (s) s.value = hm.sensor; refrescar(); $("#hmResults")?.scrollIntoView({ behavior: "smooth", block: "start" }); return; }
    // "Veure històric" des del detall d'un sensor: obre la vista de mesures amb aquell sensor
    const link = t.closest('.detail a[href="#historic"]');
    if (link && A.state.sensorSel) { hm.sensor = A.state.sensorSel; hm.page = 1; A.state.histView = VISTES[0]; }
  }, true);

  /* ---------- Estils del mòdul ---------- */
  if (!document.getElementById("mod-hm")) {
    const st = document.createElement("style");
    st.id = "mod-hm";
    st.textContent = `
      .hm-view { display: flex; margin-top: -8px; }
      .hm-results { display: flex; flex-direction: column; gap: 24px; }
      .hm-filters { gap: 14px; }
      .hm-fgrid { display: grid; grid-template-columns: 1.6fr 1fr 1fr 1fr; gap: 12px; }
      .hm-fgrid input.input { font-family: inherit; color: var(--text); outline: none; width: 100%; }
      .hm-fgrid input.input:focus { border-color: var(--primary); }
      .hm-quick-wrap { display: flex; align-items: center; gap: 10px; }
      .hm-quick-wrap > span { color: var(--muted); font-size: 12px; font-weight: 500; }
      .hm-seg { display: inline-flex; gap: 4px; padding: 4px; background: var(--seg); border-radius: 10px; }
      .hm-seg button { padding: 6px 12px; border-radius: 7px; font-size: 12px; font-weight: 500; color: var(--muted); white-space: nowrap; }
      .hm-seg button.on { background: #fff; color: var(--text); font-weight: 600; box-shadow: 0 1px 2px rgba(0,0,0,.04); }
      .hm-filters .err:empty { display: none; }
      .hm-kpis { grid-template-columns: repeat(5, 1fr); }
      .hm-kpis .v { font-size: 24px; white-space: nowrap; }
      .hm-kpis .hm-u { font-size: 13px; font-weight: 600; color: var(--muted); }
      .hm-chart { width: 100%; height: auto; display: block; }
      .hm-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; }
      .hm-mini { border: 1px solid var(--border); border-radius: 10px; padding: 10px 12px 8px; display: flex; flex-direction: column; gap: 6px; cursor: pointer; transition: border-color .12s, background .12s; }
      .hm-mini:hover { border-color: var(--primary); background: #fbfdfc; }
      .hm-mini .h, .hm-mini .f { display: flex; justify-content: space-between; align-items: center; gap: 8px; font-size: 12px; }
      .hm-mini .h b { font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
      .hm-mini .h span, .hm-mini .f > span:first-child { color: var(--muted); font-size: 11px; font-weight: 500; }
      .hm-empty p { color: var(--muted); font-size: 13px; }
      .pages button:disabled { opacity: .45; cursor: default; }
      @media (max-width: 1280px) { .hm-kpis { grid-template-columns: repeat(3, 1fr); } .hm-grid { grid-template-columns: repeat(2, 1fr); } }
      @media (max-width: 900px) { .hm-fgrid { grid-template-columns: 1fr 1fr; } .hm-kpis { grid-template-columns: repeat(2, 1fr); } .hm-grid { grid-template-columns: 1fr; } }
      @media (max-width: 560px) { .hm-fgrid { grid-template-columns: 1fr; } .hm-kpis { grid-template-columns: 1fr; } }`;
    document.head.appendChild(st);
  }
})();

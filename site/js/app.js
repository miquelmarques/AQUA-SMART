/* AQUA-SMART · lògica del prototip (vanilla JS, sense dependències) */
window.AQUA = window.AQUA || { actions: {}, afterRender: [], modules: [] };
(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  const ESTAT = { ok: "OK", warn: "Avís", crit: "Crític", off: "Offline", sb: "Standby" };
  const COLOR = { ok: "#16a34a", warn: "#d97706", crit: "#dc2626", off: "#94a3b8", sb: "#3b82f6" };
  const badge = (e) => `<span class="badge ${e}">${ESTAT[e]}</span>`;
  const estatPill = (e) => `<span class="pill sm ${{ Activa: "p-crit", Reconeguda: "p-warn", Resolta: "p-ok" }[e]}">${e}</span>`;
  const levelPill = (l) => `<span class="pill sm ${{ INFO: "p-info", WARN: "p-warn", ERROR: "p-crit", DEBUG: "p-off" }[l]}">${l}</span>`;
  const kpi = (l, v, d, cls = "") => `<div class="kpi"><span class="l">${l}</span><span class="v">${v}</span><span class="d ${cls}">${d}</span></div>`;
  const ICON_SEARCH = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#7a8a85" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>`;
  const ICON_X = `<svg class="x" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>`;
  const ICON_NET = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0e7c66" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="2" width="6" height="5" rx="1"/><rect x="2" y="17" width="6" height="5" rx="1"/><rect x="16" y="17" width="6" height="5" rx="1"/><path d="M12 7v5M5 17v-3h14v3"/></svg>`;
  const ICON_EDIT = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#7a8a85" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>`;
  const search = (ph, id = "") => `<label class="search">${ICON_SEARCH}<input ${id ? `id="${id}"` : ""} placeholder="${ph}"></label>`;
  const seg = (items, on = 0, attr = "") => `<div class="seg" ${attr}>${items.map((t, i) => `<button class="${i === on ? "on" : ""}" data-v="${esc(t)}">${t}</button>`).join("")}</div>`;

  const toastEl = $("#toast");
  let toastT;
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastT);
    toastT = setTimeout(() => toastEl.classList.remove("show"), 2400);
  }
  function download(name, text, type = "text/csv") {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([text], { type: type + ";charset=utf-8" }));
    a.download = name;
    a.click();
    URL.revokeObjectURL(a.href);
    toast(`Descarregat ${name}`);
  }
  const toCSV = (rows) => rows.map((r) => r.map((c) => `"${String(c ?? "").replace(/"/g, '""')}"`).join(";")).join("\n");

  /* ---------- Gràfics SVG ---------- */
  function rng(seed) { let s = seed; return () => ((s = (s * 9301 + 49297) % 233280) / 233280); }
  function spark(estat, seed) {
    const r = rng(seed), n = 14, pts = [];
    for (let i = 0; i < n; i++) {
      let y = 22 + (r() - 0.5) * 12;
      if (estat === "crit") y = 30 - i * 1.6 + (r() - 0.5) * 4;
      pts.push(`${((i / (n - 1)) * 232).toFixed(1)},${Math.max(3, Math.min(33, y)).toFixed(1)}`);
    }
    const c = estat === "off" ? "#94a3b8" : COLOR[estat] === COLOR.ok ? "#0e7c66" : COLOR[estat];
    const dash = estat === "off" ? `<polyline points="${pts.slice(9).join(" ")}" fill="none" stroke="#cbd5e1" stroke-width="2" stroke-dasharray="3 3"/>` : "";
    const used = estat === "off" ? pts.slice(0, 10) : pts;
    return `<svg viewBox="0 0 232 36" preserveAspectRatio="none"><polyline points="${used.join(" ")}" fill="none" stroke="${c}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>${dash}</svg>`;
  }
  function chart24(estat, seed) {
    const r = rng(seed), n = 24, W = 360, H = 110, pts = [];
    for (let i = 0; i < n; i++) {
      let y = estat === "crit" ? 92 - Math.pow(i / (n - 1), 1.6) * 80 : 60 + (r() - 0.5) * 30;
      pts.push(`${((i / (n - 1)) * W).toFixed(1)},${(y + (r() - 0.5) * 4).toFixed(1)}`);
    }
    const c = estat === "crit" ? "#dc2626" : estat === "warn" ? "#d97706" : "#0e7c66";
    return `<svg class="chart24" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none">
      <rect width="${W}" height="${H}" fill="#fbfcfb"/>
      ${[1, 2, 3].map((k) => `<line x1="0" x2="${W}" y1="${(H / 4) * k}" y2="${(H / 4) * k}" stroke="#eef2f0"/>`).join("")}
      <line x1="0" x2="${W}" y1="34" y2="34" stroke="#d97706" stroke-width="1.2" stroke-dasharray="5 4"/>
      <polyline points="${pts.join(" ")}" fill="none" stroke="${c}" stroke-width="2.2" stroke-linejoin="round"/></svg>`;
  }
  function scene(ia = false, variant = 0) {
    const id = "g" + Math.random().toString(36).slice(2, 7);
    const rows = Array.from({ length: 15 }, (_, i) => {
      const x = -400 + i * 110;
      return `<path d="M356 170 L${x} 400" stroke="#4e8a43" stroke-width="5" opacity=".75"/>`;
    }).join("");
    const shift = variant * 30;
    return `<svg class="scene" viewBox="0 0 712 400" preserveAspectRatio="xMidYMid slice">
      <defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9cc7d9"/><stop offset="1" stop-color="#d7ead8"/></linearGradient></defs>
      <rect width="712" height="400" fill="url(#${id})"/>
      <circle cx="${540 - shift}" cy="80" r="34" fill="#fbe9a5"/>
      <path d="M0 170 C150 120 260 160 380 130 S600 70 712 120 V400 H0Z" fill="#8fbf86"/>
      <path d="M0 170 H712 V400 H0Z" fill="#6aa65a"/>
      ${rows}
      ${ia ? `<ellipse cx="495" cy="300" rx="105" ry="40" fill="#d6c27a" opacity=".85"/>` : ""}
    </svg>`;
  }
  function mapSVG(selected) {
    const P = (x, y, w, h, t) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="#d7ebd1" stroke="#b6d6ac"/>${Array.from({ length: Math.floor(h / 16) }, (_, i) => `<line x1="${x + 10}" x2="${x + w - 10}" y1="${y + 30 + i * 16}" y2="${y + 30 + i * 16}" stroke="#c7e0bf"/>`).join("")}<text x="${x + 18}" y="${y + 24}" font-size="11" font-weight="600" fill="#4d7a55">${t}</text>`;
    const A1 = [232, 105], A2 = [448, 342], GW = [370, 215];
    let s = `<svg viewBox="0 0 672 440" preserveAspectRatio="xMidYMid meet">
      ${P(12, 12, 196, 192, "Parcel·la 1")}${P(228, 12, 196, 192, "Parcel·la 2")}${P(444, 12, 196, 150, "Parcel·la 3")}
      ${P(12, 214, 196, 200, "Parcel·la 4")}${P(228, 214, 196, 200, "Parcel·la 5")}
      <ellipse cx="560" cy="270" rx="58" ry="40" fill="#cfe4f3" stroke="#9cc3e0"/><text x="600" y="292" font-size="11" font-weight="600" fill="#2b6f98">Bassa 2</text>
      <circle cx="595" cy="375" r="22" fill="#cfe4f3" stroke="#9cc3e0"/><text x="590" y="378" font-size="11" font-weight="600" fill="#2b6f98" text-anchor="end" dx="-26">Pou 1</text>
      <path d="M595 397 L660 440" stroke="#94a3b8" stroke-dasharray="4 4"/><text x="602" y="424" font-size="10" font-weight="500" fill="#64748b">NB-IoT</text>`;
    DATA.sensors.filter((x) => x.antena.startsWith("Antena")).forEach((x) => {
      const a = x.antena === "Antena_01" ? A1 : A2;
      s += `<line x1="${x.x}" y1="${x.y}" x2="${a[0]}" y2="${a[1]}" stroke="#7aa08a" stroke-width="1" stroke-dasharray="4 4"/>`;
    });
    s += `<line x1="${A1[0]}" y1="${A1[1]}" x2="${GW[0]}" y2="${GW[1]}" stroke="#0e7c66" stroke-width="2.5"/><line x1="${A2[0]}" y1="${A2[1]}" x2="${GW[0]}" y2="${GW[1]}" stroke="#0e7c66" stroke-width="2.5"/>`;
    const ant = ([x, y], t) => `<rect x="${x - 9}" y="${y - 9}" width="18" height="18" rx="4" fill="#0b2a24"/><path d="M${x} ${y - 5}v10M${x - 3} ${y - 3}l3-2 3 2" stroke="#fff" stroke-width="1.5" fill="none"/><text x="${x + 14}" y="${y + 4}" font-size="11" font-weight="600" fill="#0b2a24">${t}</text>`;
    s += ant(A1, "Antena_01") + ant(A2, "Antena_02");
    s += `<rect x="${GW[0] - 10}" y="${GW[1] - 10}" width="20" height="20" rx="4" fill="#0e7c66"/><rect x="${GW[0] - 5}" y="${GW[1] - 4}" width="10" height="8" rx="1.5" fill="none" stroke="#fff" stroke-width="1.5"/><text x="${GW[0] + 16}" y="${GW[1] + 4}" font-size="11" font-weight="600" fill="#0e7c66">Gateway</text>`;
    DATA.sensors.forEach((x) => {
      const sel = x.id === selected;
      s += `<g class="node-s" data-id="${x.id}">${x.estat === "crit" ? `<circle cx="${x.x}" cy="${x.y}" r="14" fill="#dc2626" opacity=".18"/>` : ""}
        <circle class="dot" cx="${x.x}" cy="${x.y}" r="${sel ? 8 : 6}" fill="${COLOR[x.estat]}" stroke="#fff" stroke-width="${sel ? 3 : 2}"/>
        <text x="${x.x + 12}" y="${x.y - 4}" font-size="10" font-weight="500" fill="#3f4f4a">${x.id}</text></g>`;
    });
    const sx = DATA.sensors.find((x) => x.id === selected);
    if (sx) {
      const tx = Math.min(sx.x - 60, 530), ty = sx.y - 62;
      s += `<g><rect x="${tx}" y="${ty}" width="120" height="40" rx="8" fill="#fff" stroke="${sx.estat === "crit" ? "#fca5a5" : "#d5ded9"}" filter="drop-shadow(0 4px 6px rgba(0,0,0,.12))"/>
        <text x="${tx + 10}" y="${ty + 17}" font-size="12" font-weight="600" fill="#0f1f1a">${sx.id} · ${sx.nom.split(" (")[0].slice(0, 12)}</text>
        <text x="${tx + 10}" y="${ty + 32}" font-size="11" font-weight="500" fill="${COLOR[sx.estat]}">${sx.valor} ${sx.unitat} · ${ESTAT[sx.estat]}</text></g>`;
    }
    return s + "</svg>";
  }

  /* ---------- Taula de sensors (compartida) ---------- */
  function sensorTable(rows, sel) {
    return `<div class="tbl-scroll"><div class="table">
      <div class="tr th"><span style="width:56px">ID</span><span class="flex">NOM</span><span style="width:72px">TIPUS</span><span style="width:96px">UBICACIÓ</span><span style="width:100px">DARRER VALOR</span><span style="width:64px">BATERIA</span><span style="width:84px">SENYAL</span><span style="width:80px">LECTURA</span><span style="width:84px">ESTAT</span></div>
      ${rows.length ? rows.map((s) => `<div class="tr click ${s.id === sel ? "sel" : ""}" data-id="${s.id}">
        <span class="strong" style="width:56px">${s.id}</span><span class="flex">${s.nom}</span><span style="width:72px">${s.tipus}</span><span style="width:96px">${s.ubi}</span>
        <span style="width:100px" class="${s.estat === "crit" ? "strong c-crit" : ""}">${s.valor === "—" ? "—" : `${s.valor} ${s.unitat}`}</span>
        <span style="width:64px" class="${s.bat !== null && s.bat < 20 ? "c-warn" : ""}">${s.bat === null ? "—" : s.bat + "%"}</span>
        <span style="width:84px">${s.senyal}</span><span style="width:80px">${s.lectura}</span><span style="width:84px">${badge(s.estat)}</span></div>`).join("") : `<div class="tr">Cap sensor coincideix amb el filtre.</div>`}
    </div></div>
    <div class="pager"><span>Mostrant 1–${rows.length} de 48 sensors</span><div class="pages"><button>‹</button><button class="on">1</button><button>2</button><button>3</button><button>4</button><button>›</button></div></div>`;
  }
  function sensorDetail(s, title = "Detall del sensor", sub = true) {
    const linked = s.id === "S-06" ? `<div class="linked">Regla R-02 activada: electrovàlvula EV-03 tancada automàticament fa 4 min.</div>`
      : s.estat === "warn" ? `<div class="linked" style="background:#fffbeb;color:#92400e">Bateria al ${s.bat}%: revisar la placa solar del node.</div>`
      : s.estat === "off" ? `<div class="linked" style="background:#f1f5f9;color:#475569">Sense dades des de fa 25 min (NB-IoT). Comprovar cobertura.</div>`
      : `<div class="linked okish">Cap regla activada per aquest sensor.</div>`;
    const extra = s.llindar ? `<em class="c-crit">  +24% sobre el llindar (${s.llindar})</em>` : "";
    return `<div class="card-h"><div><h2>${title}</h2>${sub ? `<p>Seleccionat: ${s.id}</p>` : ""}</div><span data-close>${ICON_X}</span></div>
      <div class="name"><div><b>${s.nom}</b><span>${s.id} · ${s.tipus === "Aigua" ? "Qualitat de l'aigua" : s.tipus} · ${s.ubi}</span></div>${badge(s.estat)}</div>
      <div class="big"><b class="${s.estat === "crit" ? "c-crit" : ""}">${s.valor}</b><span>${s.unitat}</span>${extra}</div>
      ${chart24(s.estat, parseInt(s.id.slice(2)) * 7)}
      <div class="chart-legend"><span>Últimes 24 h</span><span class="c-warn">- - Llindar ${s.llindar ? "màxim " + s.llindar : "configurat"}</span></div>
      <div class="divider"></div>
      <dl class="kv">
        <div><dt>Model</dt><dd>${s.model}</dd></div>
        <div><dt>Comunicació</dt><dd>${s.com} · ${s.antena}</dd></div>
        <div><dt>Senyal</dt><dd>${s.com === "NB-IoT" ? "—" : `RSSI ${s.senyal} · SNR 7 dB`}</dd></div>
        <div><dt>Bateria</dt><dd>${s.bat === null ? "—" : s.bat + "% · placa solar"}</dd></div>
        <div><dt>Freqüència de lectura</dt><dd>cada 2 min</dd></div>
        <div><dt>Firmware</dt><dd>v2.3.1</dd></div>
        <div><dt>Instal·lat</dt><dd>15/09/2026</dd></div>
        <div><dt>Darrera lectura</dt><dd>${s.lectura}</dd></div>
      </dl>
      ${linked}
      <div class="btns"><a class="btn" href="#historic">Veure històric</a><a class="btn primary" href="#regles">Configurar llindars</a></div>`;
  }

  /* ---------- Estat de l'app ---------- */
  const state = {
    dashCat: "Tots (8)", ackRecents: false,
    sensorSel: "S-06", sensorCat: "Tots (48)", sensorQ: "",
    alertTab: "Totes", alertSev: "Tota severitat", alertQ: "",
    devices: new Set(["Antena_02", "Gateway principal"]), levels: new Set(["INFO", "WARN", "ERROR"]), logQ: "",
    ruleSel: "R-02", camSel: "CAM-02", userTab: "Tots (9)", userQ: ""
  };

  /* ================= PÀGINES ================= */
  const pages = {};

  pages.dashboard = () => `
    <div class="header"><div><h1>Estat dels sensors i connexions</h1><p>Dades rebudes via MQTT/TLS · latència de la dada objectiu &lt; 1 min</p></div>
      <div class="actions"><span class="live">En directe · fa 12 s</span><span class="select">Totes les parcel·les</span><button class="btn primary" data-act="export-sensors">Exportar dades</button></div></div>
    <div class="kpis">
      <a href="#sensors">${kpi("Sensors en línia", "46 / 48", "2 sense dades", "c-warn")}</a>
      <a href="#alertes">${kpi("Alertes actives", "3", "1 crítica · 2 avisos", "c-crit")}</a>
      ${kpi("Connexions operatives", "8 / 9", "VPN AWS amb latència alta", "c-warn")}
      <a href="#connexions">${kpi("Latència mitjana", "38 ms", "−6 ms respecte ahir", "c-ok")}</a>
    </div>
    <a class="card" href="#connexions">
      <div class="card-h"><h2>Recorregut de les dades</h2><p style="margin:0">Camp (OT) → Xarxa IT → DMZ → AWS</p></div>
      <div class="chain">
        ${[["Sensors", "48 nodes · LoRaWAN"], ["Antenes", "2 / 2 actives"], ["Gateway", "Principal actiu"], ["Firewall IT/OT", "0 bloquejos"], ["Broker MQTT", "TLS · 8 ms"], ["VPN site-to-site", "180 ms", "warn"], ["AWS", "API · RDS · S3"]]
          .map((n, i, a) => `<div class="node ${n[2] || ""}"><b>${n[0]}</b><span>${n[1]}</span></div>${i < a.length - 1 ? `<div class="link ${i >= 4 ? "warn" : ""}"></div>` : ""}`).join("")}
      </div>
    </a>
    <section style="display:flex;flex-direction:column;gap:16px">
      <div class="card-h"><div><h2>Sensors</h2><p>Darrera lectura de cada node (cada 1–5 min)</p></div>${seg(["Tots (8)", "Sòl", "Aigua", "Ambient"], ["Tots (8)", "Sòl", "Aigua", "Ambient"].indexOf(state.dashCat), 'data-seg="dashCat"')}</div>
      <div class="sensor-grid">${DATA.cards.filter((c) => state.dashCat.startsWith("Tots") || c.cat === state.dashCat).map((c, i) => `
        <div class="sensor ${c.estat === "off" ? "offline" : ""}" data-go-sensor="${c.sid}">
          <div class="top"><div><b>${c.nom}</b><span>${c.tipus}</span></div>${badge(c.estat)}</div>
          <div class="val"><b class="${c.estat === "crit" ? "c-crit" : ""}">${c.valor}</b><span>${c.unitat}</span></div>
          ${spark(c.estat, i * 13 + 5)}
          <div class="foot"><span>${c.peu}</span><span class="${c.batWarn ? "c-warn" : ""}">${c.bat}</span></div>
        </div>`).join("")}</div>
    </section>
    <div class="row">
      <div class="card" style="width:600px;max-width:100%;gap:10px">
        <div class="card-h"><div><h2>Connexions de xarxa</h2><p>Estat dels enllaços de camp, xarxa interna i núvol</p></div><span style="color:var(--muted);font-size:12px;font-weight:500">7 OK · 1 avís · 1 standby</span></div>
        ${DATA.connexions.map((c) => c.grup ? `<span class="group-label">${c.grup}</span>` : `
          <div class="conn-row ${c.estat === "warn" ? "warn" : ""}"><div class="conn-ico">${ICON_NET}</div>
            <div class="info"><b>${c.nom}</b><span>${c.tec}</span></div>
            <div class="met"><b class="${c.estat === "warn" ? "c-warn" : ""}">${c.lat}</b><span>${c.sub}</span></div>${badge(c.estat)}</div>`).join("")}
      </div>
      <div class="card grow" style="gap:12px">
        <div class="card-h"><div><h2>Alertes recents</h2><p>Generades per les regles i llindars configurats</p></div><a class="btn-link" href="#alertes">Veure totes →</a></div>
        ${DATA.recents.map((a) => `<a class="alert alert-${a.s} ${state.ackRecents ? "ack" : ""}" href="#alertes"><div style="flex:1"><div class="t"><b>${a.t}</b><span>${a.temps}</span></div><p>${a.d}</p></div></a>`).join("")}
        <div><button class="btn" data-act="ack-recents">${state.ackRecents ? "Alertes reconegudes ✓" : "Reconèixer alertes"}</button></div>
      </div>
    </div>`;

  function filteredSensors() {
    const cat = state.sensorCat, q = state.sensorQ.toLowerCase();
    return DATA.sensors.filter((s) =>
      (cat.startsWith("Tots") || (cat === "Amb alerta" ? s.estat !== "ok" : s.tipus === cat)) &&
      (!q || (s.id + " " + s.nom + " " + s.ubi).toLowerCase().includes(q)));
  }

  pages.sensors = () => {
    const s = DATA.sensors.find((x) => x.id === state.sensorSel) || DATA.sensors[5];
    return `
    <div class="header"><div><h1>Sensors</h1><p>48 nodes desplegats · LoRaWAN i NB-IoT · lectura cada 1–5 min</p></div>
      <div class="actions">${search("Cerca per nom o ID…", "sensorQ")}<button class="btn primary" data-act="register">+ Registrar sensor</button></div></div>
    <div class="kpis">
      ${kpi("Total sensors", "48", "Explotació 1 · 6 parcel·les i 3 punts d'aigua")}
      ${kpi("En línia", "46", "95,8% de disponibilitat", "c-ok")}
      ${kpi("Amb alerta", "3", "1 crítica · 2 avisos", "c-crit")}
      ${kpi("Bateria baixa", "1", "S-07 al 14%", "c-warn")}
    </div>
    <div class="row">
      <div class="card grow">
        <div class="card-h"><div><h2>Mapa de la xarxa de sensors</h2><p>Fes clic en un sensor per veure'n el detall</p></div>
          <div class="legend">${[["OK", "#16a34a"], ["Avís", "#d97706"], ["Crític", "#dc2626"], ["Offline", "#94a3b8"], ["Antena", "#0b2a24"], ["Gateway", "#0e7c66"]].map(([t, c]) => `<span><i style="background:${c}"></i>${t}</span>`).join("")}</div></div>
        <div class="map" id="map">${mapSVG(s.id)}</div>
      </div>
      <div class="card detail" id="detail">${sensorDetail(s)}</div>
    </div>
    <div class="card">
      <div class="card-h"><div><h2>Tots els sensors</h2><p>Fes clic en una fila per obrir-ne el detall</p></div>${seg(["Tots (48)", "Sòl", "Aigua", "Ambient", "Amb alerta"], ["Tots (48)", "Sòl", "Aigua", "Ambient", "Amb alerta"].indexOf(state.sensorCat), 'data-seg="sensorCat"')}</div>
      <div id="sensorTable">${sensorTable(filteredSensors(), s.id)}</div>
    </div>`;
  };

  /* ---------- Connexions: LoRaWAN (HU02), registre de sensors (HU01) i còpies (HU05) ---------- */
  const LORA = {
    gateway: { nom: "Gateway principal", eui: "B827EBFFFE6C3A21", servidor: "eu1.cloud.thethings.network", pla: "EU868", canals: "8 + 1 (868,1–868,5 MHz)", sf: "SF7–SF12 (ADR activat)", estat: "Connectat" },
    antenes: [
      { nom: "Antena_01", nodes: 6, rssi: "−87 dBm", snr: "8,5 dB", estat: "ok", util: 18 },
      { nom: "Antena_02", nodes: 5, rssi: "−92 dBm", snr: "6,9 dB", estat: "ok", util: 24 },
      { nom: "Gateway passiu", nodes: 0, rssi: "—", snr: "—", estat: "sb", util: 0 }
    ]
  };
  const devEUI = (i) => "70B3D57ED005" + (0xA10 + i * 7).toString(16).toUpperCase().padStart(4, "0");
  DATA.sensors.forEach((s, i) => { s.eui = s.eui || devEUI(i); s.sf = s.sf || (s.estat === "off" ? "—" : ["SF7", "SF8", "SF9", "SF10"][i % 4]); });
  const BACKUPS = [
    { data: "10/12 03:00:12", tipus: "Programada", contingut: "Sèries temporals + relacional", mida: "1,84 GB", durada: "4 min 12 s", estat: "OK" },
    { data: "09/12 03:00:09", tipus: "Programada", contingut: "Sèries temporals + relacional", mida: "1,82 GB", durada: "4 min 05 s", estat: "OK" },
    { data: "08/12 17:41:30", tipus: "Manual", contingut: "Relacional (configuració)", mida: "96 MB", durada: "38 s", estat: "OK" },
    { data: "08/12 03:00:11", tipus: "Programada", contingut: "Sèries temporals + relacional", mida: "1,79 GB", durada: "—", estat: "Error" },
    { data: "07/12 03:00:08", tipus: "Programada", contingut: "Sèries temporals + relacional", mida: "1,78 GB", durada: "4 min 01 s", estat: "OK" }
  ];
  const BK = { hora: "03:00", desti: "Servidor secundari extern (SFTP) + Amazon S3", xifrat: true, comprimir: true, avis: true, retencio: "30 dies" };
  const loraState = { tab: "Tots", q: "" };

  function nodeTable() {
    const q = loraState.q.toLowerCase();
    const f = DATA.sensors.filter((s) => (loraState.tab === "Tots" || (loraState.tab === "Connectats" ? s.estat !== "off" : s.estat === "off") ) &&
      (!q || (s.id + s.eui + s.nom + s.ubi).toLowerCase().includes(q)));
    return `<div class="tbl-scroll"><div class="table">
      <div class="tr th"><span style="width:150px">DEVEUI</span><span style="width:56px">ID</span><span class="flex">SENSOR</span><span style="width:96px">PARCEL·LA</span><span style="width:110px">ENLLAÇ</span><span style="width:76px">RSSI</span><span style="width:56px">SF</span><span style="width:84px">UPLINK</span><span style="width:110px">ESTAT</span></div>
      ${f.map((s) => `<div class="tr ${s.nou ? "sel" : ""}"><span class="mono" style="width:150px">${s.eui}</span><span class="strong" style="width:56px">${s.id}</span><span class="flex">${s.nom}</span><span style="width:96px">${s.ubi}</span>
        <span style="width:110px">${s.antena}</span><span style="width:76px">${s.com === "NB-IoT" ? "—" : s.senyal}</span><span style="width:56px">${s.sf}</span><span style="width:84px">${s.lectura}</span>
        <span style="width:110px"><span class="pill sm ${s.estat === "off" ? "p-off" : s.nou ? "p-blue" : "p-ok"}">${s.estat === "off" ? "Sense senyal" : s.nou ? "Actiu · nou" : "Connectat"}</span></span></div>`).join("") || `<div class="tr">Cap node coincideix.</div>`}
    </div></div>
    <div class="pager"><span>Mostrant ${f.length} de ${DATA.sensors.length + 36} nodes enllaçats</span><div class="pages"><button>‹</button><button class="on">1</button><button>2</button><button>3</button><button>4</button><button>›</button></div></div>`;
  }
  function backupTable() {
    return `<div class="tbl-scroll"><div class="table">
      <div class="tr th"><span style="width:136px">DATA I HORA</span><span style="width:90px">TIPUS</span><span class="flex">CONTINGUT</span><span style="width:76px">MIDA</span><span style="width:90px">DURADA</span><span style="width:70px">XIFRAT</span><span style="width:96px">ESTAT</span></div>
      ${BACKUPS.map((b) => `<div class="tr ${b.estat === "Error" ? "hot" : ""}"><span class="mono" style="width:136px">${b.data}</span><span style="width:90px">${b.tipus}</span><span class="flex">${b.contingut}</span><span style="width:76px">${b.mida}</span><span style="width:90px">${b.durada}</span>
        <span style="width:70px" class="c">${b.estat === "En curs" ? "…" : `<span class="yes"></span>`}</span>
        <span style="width:96px"><span class="pill sm ${b.estat === "OK" ? "p-ok" : b.estat === "Error" ? "p-crit" : "p-blue"}">${b.estat === "OK" ? "Completada" : b.estat}</span></span></div>`).join("")}
    </div></div>`;
  }
  function registerModal() {
    const opts = (a) => a.map((x) => `<option>${x}</option>`).join("");
    return `<div class="modal-bg" id="modal"><form class="modal card" id="regForm" autocomplete="off">
      <div class="card-h"><div><h2>Registrar sensor</h2><p>Vincula un sensor físic a una parcel·la i a la xarxa LoRaWAN</p></div><button type="button" data-act="close-modal">${ICON_X}</button></div>
      <div class="field"><label>Codi únic del sensor (DevEUI)</label><input class="input" id="rEui" placeholder="Ex.: 70B3D57ED0050B20" maxlength="16" required></div>
      <div class="three" style="grid-template-columns:1fr 1fr">
        <div class="field"><label>Tipus de sensor</label><select class="input" id="rTipus">${opts(["Humitat del sòl", "pH aigua de reg", "Conductivitat elèctrica", "Turbidesa", "Temperatura aigua", "Temperatura ambient", "Pluviòmetre", "Càmera"])}</select></div>
        <div class="field"><label>Parcel·la</label><select class="input" id="rParc">${opts(["Parcel·la 1", "Parcel·la 2", "Parcel·la 3", "Parcel·la 4", "Parcel·la 5", "Bassa 2", "Pou 1"])}</select></div>
        <div class="field"><label>Enllaç</label><select class="input" id="rAnt">${opts(["Antena_01", "Antena_02", "NB-IoT (operador mòbil)"])}</select></div>
        <div class="field"><label>Freqüència de lectura</label><select class="input" id="rFreq">${opts(["cada 1 min", "cada 2 min", "cada 5 min", "cada 15 min"])}</select></div>
      </div>
      <div class="field"><label>AppKey (clau de xifrat OTAA)</label><input class="input mono" id="rKey" placeholder="32 caràcters hexadecimals" maxlength="32"></div>
      <div class="err" id="rErr"></div>
      <div class="btns" style="justify-content:flex-end"><button type="button" class="btn" data-act="close-modal">Cancel·lar</button><button class="btn primary" type="submit">Registrar i activar</button></div>
    </form></div>`;
  }

  pages.connexions = () => `
    <div class="header"><div><h1>Connexions</h1><p>Xarxa LoRaWAN de camp, enllaç amb AWS, registre de sensors i còpies de seguretat</p></div>
      <div class="actions"><button class="btn" data-act="backup-now">Fer còpia ara</button><button class="btn primary" data-act="register">+ Registrar sensor</button></div></div>
    <div class="kpis">
      <div class="kpi"><span class="l">Estat d'AWS</span><span class="v">Connectat</span><span class="d">RDS <span class="c-ok">OK</span> | EC2 <span class="c-ok">OK</span></span></div>
      ${kpi("Gateway LoRaWAN", LORA.gateway.estat, `${DATA.sensors.filter((s) => s.estat !== "off").length + 35} nodes enllaçats · ${LORA.gateway.pla}`, "c-ok")}
      ${kpi("Latència", "45 ms", "Correcta", "c-ok")}
      ${kpi("Darrera còpia", BACKUPS[0].estat === "En curs" ? "En curs…" : "avui 03:00", `Propera: demà ${BK.hora} · xifrada`, BACKUPS[0].estat === "Error" ? "c-crit" : "c-ok")}
    </div>
    <div class="row">
      <div class="card grow">
        <div class="card-h"><div><h2>Mapa de la xarxa AWS i local</h2><p>Estat de cada element de la xarxa OT, IT, DMZ i AWS</p></div>
          <div class="legend">${[["Actiu", "#16a34a"], ["Passiu", "#f5c542"], ["Inactiu", "#dc2626"]].map(([t, c]) => `<span><i style="background:${c}"></i>${t}</span>`).join("")}</div></div>
        <a class="arch" href="img/mapa-connexions.png" target="_blank" rel="noopener" title="Obrir el mapa de connexions a mida completa"><img src="img/mapa-connexions.png" alt="Mapa de connexions: sensors, antenes, firewalls, servidor local, DMZ amb broker MQTT i AWS, amb l'estat de cada element"></a>
      </div>
      <div class="card detail">
        <div class="card-h"><div><h2>Configuració LoRaWAN</h2><p>Gateway i canals de recepció</p></div><span class="badge ok">${LORA.gateway.estat}</span></div>
        <div class="field"><label>Gateway EUI</label><input class="input mono" id="gwEui" value="${LORA.gateway.eui}"></div>
        <div class="field"><label>Servidor de xarxa (LNS)</label><input class="input" id="gwSrv" value="${LORA.gateway.servidor}"></div>
        <div class="three" style="grid-template-columns:1fr 1fr">
          <div class="field"><label>Pla de freqüències</label><select class="input" id="gwPla">${["EU868", "EU433"].map((x) => `<option ${x === LORA.gateway.pla ? "selected" : ""}>${x}</option>`).join("")}</select></div>
          <div class="field"><label>Factor de propagació</label><select class="input">${["SF7–SF12 (ADR activat)", "SF7 fix", "SF10 fix"].map((x) => `<option>${x}</option>`).join("")}</select></div>
        </div>
        <div class="field"><label>Canals de recepció</label><div class="input">${LORA.gateway.canals}</div></div>
        <div class="field"><label>Clau d'API del gateway</label><input class="input" type="password" value="NNSXS.AQUASMART.DEMO" ></div>
        <span class="group-label">Antenes i gateways</span>
        ${LORA.antenes.map((a) => `<div class="conn-row" style="padding:10px 12px"><div class="conn-ico">${ICON_NET}</div><div class="info"><b>${a.nom}</b><span>${a.nodes} nodes · RSSI ${a.rssi} · SNR ${a.snr}</span></div>${badge(a.estat)}</div>`).join("")}
        <div class="btns" style="justify-content:flex-end"><button class="btn" data-act="test-gw">Validar connexió</button><button class="btn primary" data-act="save-gw">Desar configuració</button></div>
      </div>
    </div>
    <div class="card">
      <div class="card-h"><div><h2>Nodes LoRaWAN enllaçats</h2><p>Sensors registrats i estat del seu enllaç amb les antenes</p></div>
        <div class="actions">${search("Cerca per DevEUI, ID o nom…", "loraQ")}${seg(["Tots", "Connectats", "Sense senyal"], ["Tots", "Connectats", "Sense senyal"].indexOf(loraState.tab), 'data-seg="loraTab"')}</div></div>
      <div id="nodeTable">${nodeTable()}</div>
    </div>
    <div class="row">
      <div class="card edit">
        <div class="card-h"><div><h2>Còpies de seguretat</h2><p>PostgreSQL (sèries temporals + relacional) · còpia xifrada a servidor extern</p></div><span class="pill p-ok">Programada</span></div>
        <div class="three" style="grid-template-columns:1fr 1fr">
          <div class="field"><label>Freqüència</label><select class="input"><option>Diària</option><option>Cada 12 h</option><option>Setmanal</option></select></div>
          <div class="field"><label>Hora (tasca cron)</label><input class="input" type="time" id="bkHora" value="${BK.hora}"></div>
        </div>
        <div class="field"><label>Destí</label><select class="input"><option>${BK.desti}</option><option>Només servidor secundari extern (SFTP)</option><option>Només Amazon S3</option></select></div>
        <div class="field"><label>Retenció</label><select class="input"><option>${BK.retencio}</option><option>7 dies</option><option>90 dies</option></select></div>
        <div class="checks">
          <div class="opt ${BK.comprimir ? "on" : ""}" data-toggle><span class="cb"></span><span class="lbl">Comprimir (.tar.gz)</span></div>
          <div class="opt ${BK.xifrat ? "on" : ""}" data-toggle><span class="cb"></span><span class="lbl">Xifrar amb AES-256</span></div>
          <div class="opt ${BK.avis ? "on" : ""}" data-toggle><span class="cb"></span><span class="lbl">Enviar avís de confirmació als administradors</span></div>
        </div>
        <div class="input mono" style="font-size:12px;background:#f8faf9">0 ${BK.hora.split(":")[1] | 0} ${BK.hora.split(":")[0] | 0} * * /opt/aquasmart/backup.sh</div>
        <div class="btns" style="justify-content:flex-end"><button class="btn" data-act="backup-now">Fer còpia ara</button><button class="btn primary" data-act="save-backup">Desar programació</button></div>
      </div>
      <div class="card grow">
        <div class="card-h"><div><h2>Historial de còpies</h2><p>Últimes execucions de la tasca de còpia</p></div><span class="pill p-mint">${BACKUPS.length} còpies</span></div>
        <div id="backupTable">${backupTable()}</div>
        ${BACKUPS.some((b) => b.estat === "Error") ? `<div class="linked">La còpia del 08/12 va fallar (servidor secundari sense espai). La següent es va completar correctament.</div>` : ""}
      </div>
    </div>`;

  function alertTable(rows) {
    const f = rows.filter((a) =>
      (state.alertTab === "Totes" || (state.alertTab.startsWith("Actives") ? a.estat === "Activa" : state.alertTab === "Reconegudes" ? a.estat === "Reconeguda" : a.estat === "Resolta")) &&
      (state.alertSev === "Tota severitat" || ESTAT[a.sev] === state.alertSev) &&
      (!state.alertQ || (a.orig + a.msg).toLowerCase().includes(state.alertQ.toLowerCase())));
    return `<div class="tbl-scroll"><div class="table">
      <div class="tr th"><span style="width:150px">DATA I HORA</span><span style="width:88px">SEVERITAT</span><span style="width:180px">ORIGEN</span><span class="flex">MISSATGE</span><span style="width:96px">VALOR</span><span style="width:110px">ESTAT</span></div>
      ${f.length ? f.map((a) => `<div class="tr click ${a.estat === "Activa" ? "hot" : ""}"><span class="mono" style="width:150px">${a.data}</span><span style="width:88px">${badge(a.sev)}</span><span class="strong" style="width:180px">${a.orig}</span><span class="flex">${esc(a.msg)}</span><span style="width:96px">${a.val}</span><span style="width:110px">${estatPill(a.estat)}</span></div>`).join("")
        : `<div class="tr">Cap alerta amb aquests filtres.</div>`}
    </div></div>`;
  }
  pages.alertes = () => {
    const actives = [...DATA.alertesSensors, ...DATA.alertesXarxa].filter((a) => a.estat === "Activa").length;
    return `
    <div class="header"><div><h1>Alertes</h1><p>Registre d'alertes generades per les regles i els llindars</p></div>
      <div class="actions">${search("Cerca alerta…", "alertQ")}<button class="btn" data-act="export-alerts">Exportar log</button><button class="btn primary" data-act="ack-all">Reconèixer seleccionades</button></div></div>
    <div class="kpis">
      ${kpi("Alertes actives", actives, actives ? "1 crítica · 2 avisos" : "Cap alerta activa", actives ? "c-crit" : "c-ok")}
      ${kpi("Reconegudes avui", "5", "Totes en menys de 10 min", "c-ok")}
      ${kpi("Resoltes (7 dies)", "42", "−18% respecte la setmana anterior", "c-ok")}
      ${kpi("Temps mitjà de resposta", "26 s", "Objectiu KPI: &lt; 30 s", "c-ok")}
    </div>
    <div class="header">
      <div class="actions">${seg(["Totes", `Actives (${actives})`, "Reconegudes", "Resoltes"], ["Totes", "Actives", "Reconegudes", "Resoltes"].findIndex((t) => state.alertTab.startsWith(t)), 'data-seg="alertTab"')}
        ${seg(["Tota severitat", "Crític", "Avís", "Offline"], ["Tota severitat", "Crític", "Avís", "Offline"].indexOf(state.alertSev), 'data-seg="alertSev"')}</div>
      <span class="select">Últimes 48 h</span>
    </div>
    <div class="card"><div class="card-h"><div><h2>Alertes de sensors</h2><p>Valors fora de llindar, bateria baixa i pèrdua de dades dels nodes IoT</p></div><span class="pill p-mint">6 registres</span></div><div id="tA">${alertTable(DATA.alertesSensors)}</div></div>
    <div class="card"><div class="card-h"><div><h2>Alertes de xarxa i sistema</h2><p>Antenes, gateways, firewall, broker MQTT, VPN i serveis AWS</p></div><span class="pill p-mint">6 registres</span></div><div id="tB">${alertTable(DATA.alertesXarxa)}</div></div>`;
  };

  function filteredLogs() {
    const all = state.devices.has("Tots els sensors (48)");
    return DATA.logs.filter((l) => state.levels.has(l[1]) && (all || state.devices.size === 0 || state.devices.has(l[2])) &&
      (!state.logQ || l[4].toLowerCase().includes(state.logQ.toLowerCase())));
  }
  function logTable() {
    const f = filteredLogs();
    return `<div class="tbl-scroll"><div class="table">
      <div class="tr th"><span style="width:136px">DATA I HORA</span><span style="width:64px">NIVELL</span><span style="width:140px">DISPOSITIU</span><span style="width:96px">CATEGORIA</span><span class="flex">MISSATGE</span></div>
      ${f.length ? f.map((l) => `<div class="tr"><span class="mono" style="width:136px">${l[0]}</span><span style="width:64px">${levelPill(l[1])}</span><span class="strong" style="width:140px">${l[2]}</span><span style="width:96px">${l[3]}</span><span class="flex">${l[4]}</span></div>`).join("") : `<div class="tr">Cap event amb aquests filtres.</div>`}
    </div></div>
    <div class="pager"><span>Mostrant 1–${f.length} de 334 events</span><div class="pages"><button>‹</button><button class="on">1</button><button>2</button><button>3</button><button>…</button><button>26</button><button>›</button></div></div>`;
  }
  function bars() {
    const H = 130, n = 24, W = 792, bw = 22, gap = (W - n * bw) / (n - 1), r = rng(42);
    const warn = { 3: 18, 8: 14, 13: 14, 20: 20, 21: 14 }, err = { 8: 16 };
    let s = `<svg class="bars" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none">`;
    for (let i = 0; i < n; i++) {
      const x = i * (bw + gap), info = [3, 8, 20].includes(i) ? 58 : 22 + r() * 36;
      let y = H - info;
      s += `<rect x="${x}" y="${y}" width="${bw}" height="${info}" fill="#5fb8a0"/>`;
      if (warn[i]) { y -= warn[i]; s += `<rect x="${x}" y="${y}" width="${bw}" height="${warn[i]}" fill="#f59e0b"/>`; }
      if (err[i]) { y -= err[i]; s += `<rect x="${x}" y="${y}" width="${bw}" height="${err[i]}" fill="#dc2626"/>`; }
    }
    return s + "</svg>";
  }
  pages.historic = () => `
    <div class="header"><div><h1>Històric</h1><p>Registre de logs de tot el sistema: sensors, xarxa, núvol i usuaris</p></div>
      <div class="actions"><button class="btn" data-act="logs-csv">Exportar CSV</button><button class="btn primary" data-act="logs-json">Exportar JSON</button></div></div>
    <div class="row">
      <div class="card filters-card">
        <div class="card-h"><div><h2>Dispositius</h2><p>Filtra els logs per dispositiu</p></div></div>
        ${search("Cerca dispositiu…", "devQ")}
        <div id="devList">${DATA.dispositius.map((g) => `<span class="group-label" style="display:block;margin:10px 0 6px">${g.grup}</span>
          ${g.items.map(([n, c]) => `<div class="opt ${state.devices.has(n) ? "on" : ""}" data-dev="${esc(n)}"><span class="cb"></span><span class="lbl">${n}</span><span class="n">${c.toLocaleString("ca")}</span></div>`).join("")}`).join("")}</div>
        <div class="divider"></div>
        <span class="group-label">Nivell</span>
        <div>${["INFO", "WARN", "ERROR", "DEBUG"].map((l) => `<div class="opt ${state.levels.has(l) ? "on" : ""}" data-lvl="${l}"><span class="cb"></span><span class="lbl">${l}</span></div>`).join("")}</div>
        <button class="btn block" data-act="clear-filters">Netejar filtres</button>
      </div>
      <div class="grow" style="display:flex;flex-direction:column;gap:16px">
        <div class="header"><div class="chips"><span style="color:var(--muted);font-size:12px;font-weight:500">Filtres:</span>
          ${[...state.devices].map((d) => `<span class="chip">Dispositiu: ${d}<button data-rm-dev="${esc(d)}">×</button></span>`).join("")}
          ${state.levels.size ? `<span class="chip">Nivell: ${[...state.levels].join(", ")}<button data-act="rm-levels">×</button></span>` : ""}</div>
          <span class="select">Últimes 24 h</span></div>
        <div class="card"><div class="card-h"><div><h2>Events per hora</h2><p>334 events en les últimes 24 h</p></div>
          <div class="legend"><span><i style="background:#5fb8a0;border-radius:2px;width:10px;height:10px"></i>INFO</span><span><i style="background:#f59e0b;border-radius:2px;width:10px;height:10px"></i>WARN</span><span><i style="background:#dc2626;border-radius:2px;width:10px;height:10px"></i>ERROR</span></div></div>
          ${bars()}<div class="axis">${["16:00", "20:00", "00:00", "04:00", "08:00", "12:00", "16:00"].map((t) => `<span>${t}</span>`).join("")}</div></div>
        <div class="card"><div class="card-h"><div><h2>Logs</h2><p>Mostrant els events dels dispositius seleccionats</p></div>${search("Cerca al missatge…", "logQ")}</div>
          <div id="logTable">${logTable()}</div></div>
      </div>
    </div>`;

  function ruleEditor(r) {
    const opt = (t, on) => `<div class="opt ${on ? "on" : ""}" data-toggle><span class="cb"></span><span class="lbl">${t}</span></div>`;
    return `<div class="card-h"><div><h2>Editar regla ${r.id}</h2><p>${r.nom}</p></div></div>
      <div class="field"><label>Nom de la regla</label><input class="input" id="ruleName" value="${esc(r.nom)}"></div>
      <span class="group-label">Condició (SI)</span>
      <div class="field"><label>Sensor</label><div class="input dd">${r.sensor}</div></div>
      <div class="three"><div class="field"><label>Operador</label><div class="input dd">${r.op}</div></div>
        <div class="field"><label>Valor</label><div class="input">${r.val}</div></div>
        <div class="field"><label>Durada mínima</label><div class="input dd">${r.dur}</div></div></div>
      <span class="btn-link">+ Afegir condició (I / O)</span>
      <span class="group-label">Acció (llavors)</span>
      <div class="field"><label>Actuador</label><div class="input dd">${r.act}</div></div>
      <div class="field"><label>Acció</label>${seg(["Obrir", "Tancar", "Regular cabal"], ["Obrir", "Tancar", "Regular cabal"].indexOf(r.accio)).replace('class="seg"', 'class="seg full"')}</div>
      <div class="field"><label>Fins a</label><div class="input dd">${r.fins}</div></div>
      <span class="group-label">Notificacions</span>
      <div class="checks">${opt("Notificació push als operaris de la zona", r.prio !== "Baixa")}${opt("Correu electrònic als administradors", r.prio === "Alta")}${opt("Registrar l'execució a l'històric", true)}</div>
      <div class="field"><label>Prioritat</label>${seg(["Baixa", "Mitjana", "Alta"], ["Baixa", "Mitjana", "Alta"].indexOf(r.prio)).replace('class="seg"', 'class="seg full"')}</div>
      <div class="btns" style="align-items:center"><button class="btn-text-danger" data-act="del-rule">Eliminar</button><span style="flex:1"></span><button class="btn" data-act="test-rule">Provar</button><button class="btn primary" data-act="save-rule">Desar canvis</button></div>`;
  }
  pages.regles = () => {
    const r = DATA.regles.find((x) => x.id === state.ruleSel) || DATA.regles[1];
    const actives = DATA.regles.filter((x) => x.on).length;
    return `
    <div class="header"><div><h1>Regles de reg</h1><p>Automatitzacions que governen les electrovàlvules i la bomba a partir dels sensors</p></div>
      <div class="actions"><button class="btn" data-act="simulate">Simular regles</button><button class="btn primary" data-act="new-rule">+ Nova regla</button></div></div>
    <div class="kpis">
      ${kpi("Regles actives", `${actives} / ${DATA.regles.length}`, DATA.regles.filter((x) => !x.on).map((x) => x.id).join(", ") + (actives < DATA.regles.length ? " desactivada" : "Totes actives"))}
      ${kpi("Execucions avui", "14", "12 automàtiques · 2 manuals")}
      ${kpi("Índex d'automatització", "92%", "Objectiu KPI: 90%", "c-ok")}
      ${kpi("Consum d'aigua avui", "38 m³", "−21% · objectiu KPI −25%", "c-ok")}
    </div>
    <div class="row">
      <div class="card grow" style="gap:12px">
        <div class="card-h"><div><h2>Regles configurades</h2><p>S'avaluen al gateway (funcionen encara que caigui Internet)</p></div>${seg(["Totes", "Actives", "Desactivades"], 0, 'data-seg="ruleTab"')}</div>
        <div id="rules">${DATA.regles.map((x) => `
          <div class="rule ${x.id === r.id ? "sel" : ""} ${x.on ? "" : "disabled"}" data-rule="${x.id}" data-on="${x.on}" style="margin-bottom:12px">
            <span class="switch ${x.on ? "on" : ""}" data-switch="${x.id}" role="switch" aria-checked="${x.on}"></span>
            <div class="body">
              <div class="title"><span class="tag id">${x.id}</span>${x.nom}${x.pill ? `<span class="pill xs ${x.pill[1]}">${x.pill[0]}</span>` : ""}</div>
              <div class="line"><span class="tag si">SI</span>${esc(x.si)}</div>
              <div class="line"><span class="tag ll">LLAVORS</span>${x.ll}</div>
              <small>${x.on ? x.nota : "Desactivada per l'administrador"}</small>
            </div>${ICON_EDIT}
          </div>`).join("")}</div>
      </div>
      <div class="card edit" id="editor">${ruleEditor(r)}</div>
    </div>
    <div class="card">
      <div class="card-h"><div><h2>Estat dels actuadors</h2><p>Control manual d'emergència: anul·la temporalment les regles</p></div><span class="pill p-ok">Mode automàtic</span></div>
      <div class="act-grid">${DATA.actuadors.map((a, i) => `
        <div class="act ${a.alarm ? "alarm" : ""}"><div class="h"><b>${a.id}</b><span class="pill sm ${a.pill[1]}">${a.pill[0]}</span></div>
          <span class="s">${a.tipus}</span><span class="m">${a.m}</span>
          <button class="btn block ${a.alarm ? "danger" : ""}" data-actuador="${i}">${a.btn}</button></div>`).join("")}</div>
    </div>`;
  };

  pages.cameres = () => {
    const c = DATA.cameres.find((x) => x.id === state.camSel);
    const off = c.estat === "off";
    return `
    <div class="header"><div><h1>Càmeres</h1><p>Monitoratge visual de les parcel·les per detectar estrès hídric i anomalies</p></div>
      <div class="actions">${seg(["Visor", "Graella"], 0)}<button class="btn primary" data-act="capture">Capturar ara</button></div></div>
    <div class="kpis">
      ${kpi("Càmeres", "6", "Wi-Fi industrial · 1080p")}
      ${kpi("En línia", "5 / 6", "CAM-03 sense connexió", "c-warn")}
      ${kpi("Darrera captura", "fa 12 min", "Programades cada 6 h i per esdeveniment")}
      ${kpi("Anomalies detectades (IA)", "1", "Possible estrès hídric · Parcel·la 2", "c-crit")}
    </div>
    <div class="row">
      <div class="card grow">
        <div class="card-h"><div><h2>${c.id} · ${c.lloc}</h2><p>Wi-Fi industrial · 1080p · RSSI −61 dBm · 25 fps</p></div>
          <div class="btns">${off ? "" : `<span class="pill sm p-crit">● EN DIRECTE</span>`}${badge(c.estat)}</div></div>
        <div class="viewer">${off ? `<div style="position:absolute;inset:0;display:grid;place-items:center;color:#9ca3af;font-weight:500">Sense senyal · darrera imatge fa 3 h</div>` : scene(!!c.ia, DATA.cameres.indexOf(c))}
          <span class="ts">${c.id}  03/12/2026 15:58:41</span>
          ${c.ia ? `<span class="ia-tag">IA · Possible estrès hídric 82%</span><span class="ia-box"></span>` : ""}
          <div class="controls"><span>❚❚</span><span class="bar"><i></i></span><span>Darrera captura</span><span title="Pantalla completa" data-act="fullscreen" style="cursor:pointer">⤢</span></div>
        </div>
        <b style="font-size:13px;font-weight:600">Captures recents</b>
        <div class="thumbs">${["15:46 · esdeveniment", "12:00 · programada", "06:00 · programada", "ahir 18:00", "ahir 12:00"].map((t, i) => `
          <div class="thumb"><div class="img">${scene(c.ia && i < 2, i)}${c.ia && i === 0 ? `<span class="tag-ia">IA 82%</span>` : ""}</div><small>${t}</small></div>`).join("")}</div>
      </div>
      <div class="card cams">
        <div class="card-h"><div><h2>Totes les càmeres</h2><p>Selecciona una càmera per veure-la</p></div></div>
        ${DATA.cameres.map((x, i) => `<div class="cam ${x.id === c.id ? "sel" : ""}" data-cam="${x.id}">
          <div class="mini">${x.estat === "off" ? "Sense senyal" : scene(!!x.ia, i)}</div>
          <div class="info"><b>${x.id} · ${x.lloc}</b><span style="${x.estat === "off" ? "color:#b45309" : ""}">${x.sub}</span></div>${badge(x.estat)}</div>`).join("")}
        <div class="divider"></div>
        <dl class="kv"><div><dt>Resolució</dt><dd>1920×1080 · H.264</dd></div><div><dt>Captura programada</dt><dd>cada 6 h</dd></div>
          <div><dt>Captura per esdeveniment</dt><dd>Activada (alertes)</dd></div><div><dt>Emmagatzematge</dt><dd>Amazon S3 · 30 dies</dd></div><div><dt>Detecció IA</dt><dd>Estrès hídric i obstruccions</dd></div></dl>
        <div class="btns" style="flex-wrap:nowrap"><button class="btn" style="flex:1" data-act="download-img">Descarregar imatge</button><button class="btn primary" style="flex:1" data-act="gallery">Galeria</button></div>
      </div>
    </div>`;
  };

  function userTable() {
    const map = { "Tots (9)": null, Administradors: "Administrador", "Tècnics": "Tècnic", Operaris: "Operari de camp", Consulta: "Consulta" };
    const rol = map[state.userTab], q = state.userQ.toLowerCase();
    const pill = { Administrador: "p-violet", "Tècnic": "p-blue", "Operari de camp": "p-teal", Consulta: "p-off" };
    const f = DATA.usuaris.filter((u) => (!rol || u.rol === rol) && (!q || (u.nom + u.mail).toLowerCase().includes(q)));
    return `<div class="tbl-scroll"><div class="table">
      <div class="tr th" style="gap:10px;padding:10px 14px"><span class="flex">USUARI</span><span style="width:110px">ROL</span><span style="width:96px">ZONES</span><span style="width:70px">ACCÉS</span><span style="width:76px">ÚLTIM ACCÉS</span><span style="width:30px" class="c">2FA</span><span style="width:66px">ESTAT</span><span style="width:18px"></span></div>
      ${f.map((u) => `<div class="tr" style="gap:10px;padding:11px 14px">
        <span class="flex u"><span class="avatar" style="background:${u.color}">${u.ini}</span><span><b>${u.nom}</b><span>${u.mail}</span></span></span>
        <span style="width:110px"><span class="pill sm ${pill[u.rol]}">${u.rol}</span></span><span style="width:96px">${u.zones}</span><span style="width:70px">${u.acces}</span><span style="width:76px">${u.ultim}</span>
        <span style="width:30px" class="c">${u.fa ? `<span class="yes"></span>` : `<span class="no">—</span>`}</span>
        <span style="width:66px"><span class="pill sm ${u.actiu ? "p-ok" : "p-off"}">${u.actiu ? "Actiu" : "Inactiu"}</span></span><span class="dots" style="width:18px">⋮</span></div>`).join("") || `<div class="tr">Cap usuari coincideix.</div>`}
    </div></div>`;
  }
  pages.usuaris = () => `
    <div class="header"><div><h1>Usuaris</h1><p>Gestió dels usuaris, els rols i els permisos d'accés a la plataforma</p></div>
      <div class="actions">${search("Cerca usuari…", "userQ")}<button class="btn primary" data-act="invite">+ Convidar usuari</button></div></div>
    <div class="kpis">
      ${kpi("Usuaris", "9", "8 actius · 1 inactiu")}
      ${kpi("Administradors", "2", "2FA activat al 100%", "c-ok")}
      ${kpi("Operaris de camp", "5", "Accés per l'app mòbil")}
      ${kpi("Sessions actives", "4", "3 web · 1 app")}
    </div>
    <div class="card">
      <div class="card-h"><div><h2>Usuaris amb accés</h2><p>Fes clic en un usuari per editar-ne el rol i les zones</p></div>${seg(["Tots (9)", "Administradors", "Tècnics", "Operaris", "Consulta"], ["Tots (9)", "Administradors", "Tècnics", "Operaris", "Consulta"].indexOf(state.userTab), 'data-seg="userTab"')}</div>
      <div id="userTable">${userTable()}</div>
    </div>
    <div class="card">
      <div class="card-h"><div><h2>Rols i permisos</h2><p>Què pot fer cada rol a la plataforma</p></div></div>
      <div class="tbl-scroll"><div class="table">
        <div class="tr th" style="gap:6px;padding:10px 12px"><span class="flex">PERMÍS</span>${["ADMIN", "TÈCNIC", "OPERARI", "CONSULTA"].map((t) => `<span class="c" style="width:120px">${t}</span>`).join("")}</div>
        ${DATA.permisos.map((p) => `<div class="tr" style="gap:6px;padding:9px 12px"><span class="flex">${p[0]}</span>${p.slice(1).map((v) => `<span class="c" style="width:120px">${v ? `<span class="yes"></span>` : `<span class="no">—</span>`}</span>`).join("")}</div>`).join("")}
      </div></div>
      <div class="divider"></div>
      <b style="font-size:13px;font-weight:600">Seguretat d'accés</b>
      <dl class="kv"><div><dt>Autenticació</dt><dd>Contrasenya + 2FA (admins i tècnics)</dd></div><div><dt>Caducitat de sessió</dt><dd>30 min d'inactivitat</dd></div>
        <div><dt>Accés a la web</dt><dd>Només HTTPS · AWS WAF</dd></div><div><dt>Registre d'accessos</dt><dd>Activat (es veu a l'Històric)</dd></div></dl>
      <button class="btn block" data-act="edit-roles">Editar rols</button>
    </div>`;

  /* ================= ROUTER ================= */
  const content = $("#content");
  let current = "";
  function render(keepScroll = false) {
    const route = (location.hash.slice(1) || "dashboard").split("?")[0];
    const name = pages[route] ? route : "dashboard";
    const y = window.scrollY;
    content.innerHTML = `<button class="menu-btn" id="menuBtn" aria-label="Menú">☰</button><section class="page active" data-page="${name}">${pages[name]()}</section>`;
    $$("#nav a").forEach((a) => a.classList.toggle("active", a.getAttribute("href") === "#" + name));
    const actives = [...DATA.alertesSensors, ...DATA.alertesXarxa].filter((a) => a.estat === "Activa").length;
    $("#navCount").textContent = actives; $("#navCount").style.display = actives ? "" : "none";
    // restaura valors de cerca
    [["loraQ", null], ["sensorQ", "sensorQ"], ["alertQ", "alertQ"], ["logQ", "logQ"], ["userQ", "userQ"]].forEach(([id, k]) => { const el = $("#" + id); if (el) el.value = k ? state[k] : loraState.q; });
    if (name !== current || !keepScroll) window.scrollTo(0, keepScroll ? y : 0);
    current = name;
    document.title = `AQUA-SMART · ${$("h1")?.textContent || "Dashboard"}`;
    $("#sidebar").classList.remove("open");
    AQUA.afterRender.forEach((fn) => { try { fn(name); } catch (err) { console.error(err); } });
  }
  window.addEventListener("hashchange", () => render());

  /* ================= INTERACCIONS ================= */
  const rerender = () => render(true);
  document.addEventListener("click", (e) => {
    const t = e.target;
    if (t.closest("#menuBtn")) { $("#sidebar").classList.toggle("open"); return; }

    const segBtn = t.closest(".seg button");
    if (segBtn) {
      const segEl = segBtn.parentElement;
      $$("button", segEl).forEach((b) => b.classList.toggle("on", b === segBtn));
      const key = segEl.dataset.seg;
      if (key === "ruleTab") {
        const v = segBtn.dataset.v;
        $$(".rule").forEach((r) => { r.style.display = v === "Totes" || (v === "Actives") === (r.dataset.on === "true") ? "" : "none"; });
      } else if (key === "loraTab") { loraState.tab = segBtn.dataset.v; $("#nodeTable").innerHTML = nodeTable(); }
      else if (key) { state[key] = segBtn.dataset.v; rerender(); }
      return;
    }
    const goSensor = t.closest("[data-go-sensor]");
    if (goSensor) { state.sensorSel = goSensor.dataset.goSensor; location.hash = "#sensors"; return; }
    const node = t.closest(".node-s, #sensorTable .tr.click");
    if (node && node.dataset.id) { state.sensorSel = node.dataset.id; rerender(); return; }
    if (t.closest("[data-close]")) { const d = t.closest(".detail"); if (d) d.style.display = "none"; return; }

    const sw = t.closest("[data-switch]");
    if (sw) { const r = DATA.regles.find((x) => x.id === sw.dataset.switch); r.on = !r.on; toast(`${r.id} ${r.on ? "activada" : "desactivada"}`); rerender(); return; }
    const rule = t.closest("[data-rule]");
    if (rule) { state.ruleSel = rule.dataset.rule; rerender(); return; }
    const toggle = t.closest("[data-toggle]");
    if (toggle) { toggle.classList.toggle("on"); return; }
    const actBtn = t.closest("[data-actuador]");
    if (actBtn) {
      const a = DATA.actuadors[+actBtn.dataset.actuador];
      if (a.alarm && !confirmInline(actBtn, "Confirmar obertura forçada")) return;
      const open = a.btn === "Obrir manualment" || a.btn === "Forçar obertura";
      if (a.id === "B-1") { const on = a.btn === "Aturar"; a.pill = on ? ["Aturada", "p-off"] : ["En marxa · 70%", "p-blue"]; a.btn = on ? "Engegar" : "Aturar"; }
      else { a.pill = open ? ["Oberta (manual)", "p-ok"] : ["Tancada", "p-off"]; a.btn = open ? "Tancar" : "Obrir manualment"; a.m = open ? "Obertura manual ara mateix" : "Tancada manualment ara mateix"; a.alarm = false; }
      toast(`Ordre enviada a ${a.id} via API → gateway`); rerender(); return;
    }
    const cam = t.closest("[data-cam]");
    if (cam) { state.camSel = cam.dataset.cam; rerender(); return; }
    const dev = t.closest("[data-dev]");
    if (dev) { const n = dev.dataset.dev; state.devices.has(n) ? state.devices.delete(n) : state.devices.add(n); rerender(); return; }
    const lvl = t.closest("[data-lvl]");
    if (lvl) { const n = lvl.dataset.lvl; state.levels.has(n) ? state.levels.delete(n) : state.levels.add(n); rerender(); return; }
    const rmDev = t.closest("[data-rm-dev]");
    if (rmDev) { state.devices.delete(rmDev.dataset.rmDev); rerender(); return; }

    const act = t.closest("[data-act]")?.dataset.act;
    if (!act) return;
    const actions = {
      "export-sensors": () => download("aqua-smart-sensors.csv", toCSV([["ID", "Nom", "Tipus", "Ubicació", "Valor", "Unitat", "Bateria", "Senyal", "Lectura", "Estat"], ...DATA.sensors.map((s) => [s.id, s.nom, s.tipus, s.ubi, s.valor, s.unitat, s.bat ?? "", s.senyal, s.lectura, ESTAT[s.estat]])])),
      "ack-recents": () => { state.ackRecents = true; toast("Alertes recents reconegudes"); rerender(); },
      "export-alerts": () => download("aqua-smart-alertes.csv", toCSV([["Data", "Severitat", "Origen", "Missatge", "Valor", "Estat"], ...[...DATA.alertesSensors, ...DATA.alertesXarxa].map((a) => [a.data, ESTAT[a.sev], a.orig, a.msg, a.val, a.estat])])),
      "ack-all": () => { let n = 0; [...DATA.alertesSensors, ...DATA.alertesXarxa].forEach((a) => { if (a.estat === "Activa") { a.estat = "Reconeguda"; n++; } }); toast(n ? `${n} alertes reconegudes` : "No hi ha alertes actives"); rerender(); },
      "logs-csv": () => download("aqua-smart-logs.csv", toCSV([["Data", "Nivell", "Dispositiu", "Categoria", "Missatge"], ...filteredLogs()])),
      "logs-json": () => download("aqua-smart-logs.json", JSON.stringify(filteredLogs().map((l) => ({ data: l[0], nivell: l[1], dispositiu: l[2], categoria: l[3], missatge: l[4] })), null, 2), "application/json"),
      "clear-filters": () => { state.devices.clear(); state.levels = new Set(["INFO", "WARN", "ERROR", "DEBUG"]); state.logQ = ""; rerender(); },
      "rm-levels": () => { state.levels.clear(); rerender(); },
      "save-rule": () => { const r = DATA.regles.find((x) => x.id === state.ruleSel); r.nom = $("#ruleName").value || r.nom; toast(`Regla ${r.id} desada i enviada al gateway`); rerender(); },
      "test-rule": () => toast(`Simulació de ${state.ruleSel}: la condició es compleix → acció executada (prova)`),
      "del-rule": () => toast("Per seguretat, eliminar regles està desactivat al prototip"),
      "simulate": () => toast("Simulació: 2 regles s'activarien amb les dades actuals (R-02, R-05)"),
      "new-rule": () => toast("Formulari de nova regla (pendent de dissenyar al Figma)"),
      "register": () => { document.body.insertAdjacentHTML("beforeend", registerModal()); $("#rEui").focus(); },
      "close-modal": () => $("#modal")?.remove(),
      "save-gw": () => { LORA.gateway.eui = $("#gwEui").value.trim() || LORA.gateway.eui; LORA.gateway.servidor = $("#gwSrv").value.trim() || LORA.gateway.servidor; LORA.gateway.pla = $("#gwPla").value; toast("Configuració LoRaWAN desada al gateway"); rerender(); },
      "test-gw": () => toast(`Connexió validada amb ${LORA.gateway.servidor} · ${LORA.antenes.filter((a) => a.estat === "ok").length} antenes i nodes "Connectats"`),
      "save-backup": () => { BK.hora = $("#bkHora").value || BK.hora; toast(`Còpia programada cada dia a les ${BK.hora}`); rerender(); },
      "backup-now": () => {
        if (BACKUPS[0].estat === "En curs") return toast("Ja hi ha una còpia en curs");
        const d = new Date(), p = (n) => String(n).padStart(2, "0");
        const b = { data: `${p(d.getDate())}/${p(d.getMonth() + 1)} ${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`, tipus: "Manual", contingut: "Sèries temporals + relacional", mida: "—", durada: "—", estat: "En curs" };
        BACKUPS.unshift(b); toast("Còpia de seguretat iniciada…"); if (current === "connexions") rerender();
        setTimeout(() => { b.estat = "OK"; b.mida = "1,85 GB"; b.durada = "3 s (demo)"; toast("Còpia completada i xifrada · avís de confirmació enviat"); if (current === "connexions") rerender(); }, 3000);
      },
      "capture": () => toast(`Captura feta a ${state.camSel} · pujada a Amazon S3`),
      "download-img": () => toast("Descàrrega d'imatge (al prototip no hi ha imatges reals)"),
      "gallery": () => toast("Galeria completa (pendent de dissenyar al Figma)"),
      "fullscreen": () => { const v = $(".viewer"); v?.requestFullscreen?.(); },
      "invite": () => toast("Formulari per convidar usuaris (pendent de dissenyar al Figma)"),
      "edit-roles": () => toast("Editor de rols (pendent de dissenyar al Figma)")
    };
    (actions[act] || AQUA.actions[act])?.();
  });

  function confirmInline(btn, msg) {
    if (btn.dataset.confirm) return true;
    btn.dataset.confirm = "1"; btn.textContent = msg + " →";
    setTimeout(() => { if (btn.isConnected) { delete btn.dataset.confirm; btn.textContent = "Forçar obertura"; } }, 3000);
    return false;
  }

  // Registre de sensors (HU01)
  document.addEventListener("submit", (e) => {
    if (e.target.id !== "regForm") return;
    e.preventDefault();
    const eui = $("#rEui").value.trim().toUpperCase(), err = $("#rErr");
    if (!/^[0-9A-F]{16}$/.test(eui)) { err.textContent = "El codi ha de tenir 16 caràcters hexadecimals (0-9, A-F)."; return; }
    if (DATA.sensors.some((s) => s.eui === eui)) { err.textContent = `Error de duplicitat: el codi ${eui} ja està registrat.`; return; }
    const tipus = $("#rTipus").value, ubi = $("#rParc").value, ant = $("#rAnt").value;
    const cat = /pH|Conductivitat|Turbidesa|aigua/.test(tipus) ? "Aigua" : /Humitat/.test(tipus) ? "Sòl" : "Ambient";
    const id = "S-" + String(DATA.sensors.length + 1).padStart(2, "0");
    const nb = ant.startsWith("NB");
    DATA.sensors.push({ id, eui, nom: tipus, tipus: cat, ubi, valor: "—", unitat: "", bat: 100, senyal: nb ? "NB-IoT" : "−90 dBm", lectura: "ara", estat: "ok", com: nb ? "NB-IoT" : "LoRaWAN", antena: nb ? "Operador mòbil" : ant, model: "Pendent de primera trama", sf: nb ? "—" : "SF7", x: 470 + (DATA.sensors.length % 3) * 40, y: 60 + (DATA.sensors.length % 3) * 30, nou: true });
    const a = LORA.antenes.find((x) => x.nom === ant); if (a) a.nodes++;
    $("#modal").remove();
    toast(`${id} registrat amb estat "Actiu" a ${ubi}. Acceptant trames…`);
    loraState.tab = "Tots"; loraState.q = ""; rerender();
  });

  // Cerques en viu (sense perdre el focus)
  document.addEventListener("input", (e) => {
    const id = e.target.id;
    if (id === "loraQ") { loraState.q = e.target.value; $("#nodeTable").innerHTML = nodeTable(); }
    if (id === "sensorQ") { state.sensorQ = e.target.value; $("#sensorTable").innerHTML = sensorTable(filteredSensors(), state.sensorSel); }
    if (id === "alertQ") { state.alertQ = e.target.value; $("#tA").innerHTML = alertTable(DATA.alertesSensors); $("#tB").innerHTML = alertTable(DATA.alertesXarxa); }
    if (id === "logQ") { state.logQ = e.target.value; $("#logTable").innerHTML = logTable(); }
    if (id === "userQ") { state.userQ = e.target.value; $("#userTable").innerHTML = userTable(); }
    if (id === "devQ") { const q = e.target.value.toLowerCase(); $$("#devList .opt").forEach((o) => { o.style.display = o.dataset.dev.toLowerCase().includes(q) ? "" : "none"; }); }
  });

  /* API per als mòduls (js/modules/*.js): poden afegir pàgines, accions i hooks */
  Object.assign(AQUA, { pages, state, DATA, render, rerender, toast, download, toCSV, esc, badge, kpi, seg, search, scene, rng,
    ICON_X, ICON_NET, ESTAT, COLOR });
  Object.defineProperty(AQUA, "current", { get: () => current, configurable: true });
  window.addEventListener("load", () => render());
})();

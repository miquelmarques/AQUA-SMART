/* Mòdul app-mobil · Èpica 3: app mòbil per a operaris de camp (HU11–HU15)
 * Simulador interactiu dins un marc de telèfon a la pàgina #app.
 * També afegeix la targeta "Incidències de camp" a la pàgina #alertes. */
(() => {
  const A = window.AQUA;
  if (!A || !A.pages) return;
  const { DATA, esc } = A;
  const $ = (s, el = document) => el.querySelector(s);

  /* ---------- CSS propi del mòdul ---------- */
  const css = `
  .phone .statusbar .sb-ico { display: inline-flex; gap: 5px; align-items: center; }
  .phone .statusbar svg { width: 15px; height: 15px; }
  .ma-view { flex: 1; min-height: 0; display: flex; flex-direction: column; }
  .ma-brand { font-size: 11px; font-weight: 700; letter-spacing: .6px; color: var(--primary) !important; text-transform: uppercase; }
  .ma-icon-btn { width: 38px; height: 38px; border-radius: 12px; background: #fff; border: 1px solid var(--border); display: grid; place-items: center; color: var(--text-2); }
  .ma-icon-btn svg { width: 18px; height: 18px; }
  .ma-sum { display: flex; gap: 6px; flex-wrap: wrap; }
  .ma-sum .pill { font-size: 11px; }
  .m-card { min-height: 74px; gap: 10px; text-align: left; }
  .m-card .ma-l { min-width: 0; }
  .m-card .ma-st { display: inline-block; margin-top: 4px; font-size: 11px; font-weight: 800; letter-spacing: .5px; text-transform: uppercase; background: rgba(0,0,0,.22); padding: 2px 7px; border-radius: 6px; opacity: 1; }
  .m-card b, .m-card strong { text-shadow: 0 1px 1px rgba(0,0,0,.15); }
  .ma-sel { font-size: 14px; font-weight: 600; padding: 11px 12px; border-radius: 12px; }
  .ma-upd { display: flex; justify-content: space-between; align-items: center; font-size: 11px; color: var(--muted); }
  .ma-upd button { color: var(--primary); font-weight: 700; font-size: 12px; }
  .m-act .ma-state { font-size: 20px; font-weight: 800; }
  .m-act .ma-state.on { color: #15803d; } .m-act .ma-state.off { color: #334155; } .m-act .ma-state.blk { color: #b91c1c; }
  .m-act small { color: var(--muted); font-size: 12px; }
  .m-act.alarm { border-color: #fca5a5; background: #fff8f6; }
  .m-btn:disabled { opacity: .7; cursor: wait; }
  .ma-sending { display: flex; align-items: center; justify-content: center; gap: 8px; padding: 14px; border-radius: 12px; background: #eff6ff; color: #1e40af; font-weight: 700; font-size: 14px; }
  .ma-spin { width: 16px; height: 16px; border-radius: 50%; border: 2.5px solid currentColor; border-right-color: transparent; animation: maspin .7s linear infinite; flex-shrink: 0; }
  @keyframes maspin { to { transform: rotate(360deg); } }
  .ma-dlg { position: absolute; inset: 0; z-index: 8; background: rgba(11,42,36,.55); display: flex; align-items: flex-end; padding: 10px; animation: fade .15s; }
  .ma-dlg .box { background: #fff; border-radius: 22px; padding: 20px 18px 16px; width: 100%; display: flex; flex-direction: column; gap: 10px; box-shadow: 0 -10px 30px rgba(0,0,0,.2); }
  .ma-dlg h3 { font-size: 18px; font-weight: 800; }
  .ma-dlg p { font-size: 14px; color: var(--text-2); line-height: 1.4; }
  .ma-dlg .warnbox { background: #fef2f2; color: #991b1b; font-size: 13px; font-weight: 600; padding: 10px 12px; border-radius: 10px; }
  .ma-check { display: flex; align-items: center; gap: 10px; font-size: 14px; font-weight: 500; cursor: pointer; user-select: none; }
  .ma-check .cb { width: 22px; height: 22px; border-radius: 6px; }
  .ma-check.on .cb { background: var(--primary); border-color: var(--primary); }
  .ma-check.on .cb::after { content: ""; width: 10px; height: 5px; border-left: 2.5px solid #fff; border-bottom: 2.5px solid #fff; transform: rotate(-45deg) translate(1px,-1px); }
  .m-login h2 { font-size: 24px; font-weight: 800; }
  .m-login .sub { color: var(--muted); font-size: 13px; margin-top: -8px; }
  .m-login .input, .ma-form .input { font-size: 15px; padding: 12px; border-radius: 12px; }
  .m-login .logo-m { width: 56px; height: 56px; border-radius: 16px; background: var(--side); display: grid; place-items: center; }
  .m-login .hint { font-size: 11px; color: var(--muted-2); text-align: center; }
  .m-login .lnk { color: var(--primary); font-weight: 700; font-size: 13px; text-align: center; }
  .bio { width: 88px; height: 88px; border: 2px solid #a7f3d0; transition: transform .15s; }
  .bio svg { width: 44px; height: 44px; }
  .bio.scan { animation: mabio 1s ease-in-out infinite; }
  @keyframes mabio { 50% { box-shadow: 0 0 0 12px rgba(52,211,153,.25); transform: scale(1.04); } }
  .bio.done { background: #16a34a; border-color: #16a34a; }
  .bio.done svg { stroke: #fff; }
  .push { border: 1px solid #fecaca; transition: transform .35s, opacity .35s; }
  .push:not(.show) { opacity: 0; pointer-events: none; }
  .push .ico { background: #b91c1c; }
  .push .ma-pt { display: flex; justify-content: space-between; gap: 6px; font-size: 10px; color: var(--muted-2); font-weight: 600; text-transform: uppercase; letter-spacing: .3px; }
  .push b { color: #991b1b; }
  .ma-alert { background: #fff; border: 1px solid var(--border); border-left: 5px solid var(--c, #b91c1c); border-radius: 14px; padding: 12px 14px; display: flex; flex-direction: column; gap: 4px; cursor: pointer; text-align: left; width: 100%; }
  .ma-alert.seen { opacity: .6; }
  .ma-alert b { font-size: 14px; }
  .ma-alert span { font-size: 12px; color: var(--muted); }
  .ma-alert .new { align-self: flex-start; font-size: 10px; font-weight: 800; color: #fff; background: #b91c1c; padding: 2px 6px; border-radius: 5px; }
  .ma-detail-h { background: #b91c1c; color: #fff; border-radius: 16px; padding: 16px; display: flex; flex-direction: column; gap: 6px; }
  .ma-detail-h small { font-size: 11px; font-weight: 800; letter-spacing: .6px; text-transform: uppercase; opacity: .9; }
  .ma-detail-h b { font-size: 19px; line-height: 1.2; }
  .ma-detail-h strong { font-size: 34px; font-weight: 800; }
  .ma-kv { background: #fff; border: 1px solid var(--border); border-radius: 14px; padding: 6px 14px; }
  .ma-kv div { display: flex; justify-content: space-between; gap: 10px; padding: 9px 0; border-bottom: 1px solid var(--divider); font-size: 13px; }
  .ma-kv div:last-child { border-bottom: 0; }
  .ma-kv dt { color: var(--muted); } .ma-kv dd { font-weight: 700; text-align: right; }
  .ma-form { display: flex; flex-direction: column; gap: 12px; }
  .ma-form .field label { font-size: 13px; font-weight: 700; color: var(--text-2); }
  .ma-photo-btn { display: flex; align-items: center; justify-content: center; gap: 8px; padding: 12px; border-radius: 12px; border: 1.5px dashed #9ccdb8; background: #f0faf5; color: var(--primary); font-weight: 700; font-size: 14px; cursor: pointer; }
  .ma-photo-btn input { display: none; }
  .photo-prev { position: relative; }
  .photo-prev .rm { position: absolute; top: 8px; right: 8px; width: 30px; height: 30px; border-radius: 50%; background: rgba(0,0,0,.6); color: #fff; font-size: 16px; display: grid; place-items: center; }
  .ma-geo { display: flex; gap: 10px; align-items: center; background: #fff; border: 1px solid var(--border); border-radius: 12px; padding: 10px 12px; font-size: 12px; color: var(--text-2); }
  .ma-geo b { display: block; font-size: 13px; color: var(--text); }
  .ma-geo .dot { width: 10px; height: 10px; border-radius: 50%; background: var(--off); flex-shrink: 0; }
  .ma-geo.ok .dot { background: var(--ok); } .ma-geo.fb .dot { background: var(--warn); } .ma-geo.wait .dot { background: var(--sb); animation: pulse 1s infinite; }
  .ma-geo button { margin-left: auto; color: var(--primary); font-weight: 700; font-size: 12px; }
  .ma-done { flex: 1; display: flex; flex-direction: column; justify-content: center; align-items: center; text-align: center; gap: 12px; padding: 20px; }
  .ma-done .ok-ico { width: 76px; height: 76px; border-radius: 50%; background: #dcfce7; display: grid; place-items: center; }
  .ma-done h3 { font-size: 20px; font-weight: 800; }
  .ma-done p { color: var(--text-2); font-size: 13px; line-height: 1.45; }
  .m-tabs button { position: relative; }
  .m-tabs .n { position: absolute; top: 8px; left: 50%; margin-left: 6px; background: #dc2626; color: #fff; font-size: 10px; font-weight: 800; min-width: 17px; height: 17px; border-radius: 9px; display: grid; place-items: center; padding: 0 4px; }
  .app-side .card { gap: 12px; }
  .app-side .hu { align-items: flex-start; }
  .app-side .hu > div { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 4px; }
  .app-side .hu .btn-link { align-self: flex-start; margin-top: 2px; }
  .app-side .hu.cur { border-color: var(--primary); background: #f0faf5; }
  .app-side .tag.hu-t { background: #ccfbf1; color: #115e59; }
  .ma-status { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
  .ma-status div { background: var(--head); border: 1px solid var(--border); border-radius: 10px; padding: 10px 12px; }
  .ma-status span { display: block; font-size: 11px; color: var(--muted); font-weight: 500; }
  .ma-status b { font-size: 13px; }
  .inc-thumb { width: 48px; height: 36px; border-radius: 6px; object-fit: cover; display: block; border: 1px solid var(--border); }
  .inc-desc { white-space: normal; line-height: 1.35; }
  .inc-new { background: #fffdf5; }
  .btn.sm { padding: 5px 10px; font-size: 12px; }
  @media (max-width: 560px) {
    .app-wrap { gap: 20px; }
    .app-wrap .phone { width: 100%; max-width: none; height: calc(100dvh - 90px); min-height: 620px; border-radius: 30px; padding: 8px; }
    .app-wrap .screen { border-radius: 24px; }
    .app-side { min-width: 0; width: 100%; }
    .ma-status { grid-template-columns: 1fr; }
  }`;
  if (!document.getElementById("mod-app")) {
    const st = document.createElement("style");
    st.id = "mod-app"; st.textContent = css;
    document.head.appendChild(st);
  }

  /* ---------- Icones ---------- */
  const svg = (d, w = 2) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
  const IC = {
    sensors: svg(`<path d="M12 3c3.5 4.4 6 8 6 11a6 6 0 0 1-12 0c0-3 2.5-6.6 6-11z"/>`),
    act: svg(`<circle cx="12" cy="12" r="3"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/>`),
    inc: svg(`<path d="M12 9v4M12 17h.01"/><path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/>`),
    bell: svg(`<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.9 1.9 0 0 0 3.4 0"/>`),
    out: svg(`<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5M21 12H9"/>`),
    finger: `<svg viewBox="0 0 24 24" fill="none" stroke="#0e7c66" stroke-width="1.6" stroke-linecap="round"><path d="M12 11v4.5a6 6 0 0 1-1.2 3.6"/><path d="M8.5 9.5A3.5 3.5 0 0 1 15.5 11v2.5a10 10 0 0 1-.8 4"/><path d="M5.5 15.5A10 10 0 0 0 6 12V11a6 6 0 0 1 10.3-4.2"/><path d="M18.4 9a6 6 0 0 1 .1 2v1.5c0 2.6-.5 4.4-1.2 5.8"/><path d="M4.6 7.5A8.6 8.6 0 0 1 9 3.6"/><path d="M12 2.5a8.5 8.5 0 0 1 6.4 2.8"/></svg>`,
    cam: svg(`<path d="M3 8a2 2 0 0 1 2-2h2l2-2h6l2 2h2a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><circle cx="12" cy="13" r="3.5"/>`),
    check: `<svg width="38" height="38" viewBox="0 0 24 24" fill="none" stroke="#16a34a" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5 10 17 19 7"/></svg>`,
    drop: `<svg width="30" height="30" viewBox="0 0 24 24"><path d="M12 3c3.5 4.4 6 8 6 11a6 6 0 0 1-12 0c0-3 2.5-6.6 6-11z" fill="#34d399"/></svg>`,
    alertW: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round"><path d="M12 8v5M12 16.5h.01"/><circle cx="12" cy="12" r="9.5"/></svg>`
  };

  /* ---------- Persistència (HU11) ---------- */
  const KEY = "aquasmart.app.session";
  const pref = {
    get() { try { return JSON.parse(localStorage.getItem(KEY) || "null"); } catch { return null; } },
    set(v) { try { localStorage.setItem(KEY, JSON.stringify(v)); return true; } catch { return false; } },
    del() { try { localStorage.removeItem(KEY); } catch { /* sense emmagatzematge */ } }
  };

  /* ---------- Dades ---------- */
  const pad = (n) => String(n).padStart(2, "0");
  const now = (d = new Date()) => `${pad(d.getDate())}/${pad(d.getMonth() + 1)} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
  const hhmm = (d = new Date()) => `${pad(d.getHours())}:${pad(d.getMinutes())}`;
  const FARM = { lat: 41.6176, lon: 0.6200 }; // coordenades de mostra de l'explotació (Lleida)
  const PARCELES = ["Parcel·la 1", "Parcel·la 2", "Parcel·la 3", "Parcel·la 4", "Parcel·la 5", "Bassa 2", "Pou 1"];
  const ZONES = [
    { id: "p5b2", nom: "P5 · Bassa 2 (la meva zona)", ubi: ["Parcel·la 5", "Bassa 2"] },
    { id: "p12", nom: "Parcel·les 1–2", ubi: ["Parcel·la 1", "Parcel·la 2"] },
    { id: "p4", nom: "Parcel·la 4", ubi: ["Parcel·la 4"] },
    { id: "pou", nom: "Pou 1", ubi: ["Pou 1"] },
    { id: "all", nom: "Totes les zones", ubi: null }
  ];

  const pipeSVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 120"><rect width="160" height="120" fill="#a3b18a"/><rect y="70" width="160" height="50" fill="#7f5539"/><rect x="0" y="58" width="68" height="14" rx="3" fill="#2b2d42"/><rect x="88" y="58" width="72" height="14" rx="3" fill="#2b2d42"/><path d="M70 64 q8 -30 14 0" stroke="#4cc9f0" stroke-width="4" fill="none"/><path d="M74 66 q6 -18 10 2" stroke="#90e0ef" stroke-width="3" fill="none"/><ellipse cx="80" cy="96" rx="34" ry="9" fill="#4cc9f0" opacity=".7"/></svg>`;
  if (!Array.isArray(DATA.incidencies)) DATA.incidencies = [];
  if (!DATA.incidencies.length) {
    DATA.incidencies.push(
      { id: "INC-002", data: "03/12 12:47:20", operari: "Marta Soler", parcela: "Parcel·la 4", descripcio: "Canonada principal de reg trencada al costat del camí. Fuita d'aigua contínua i bassal a la fila 6.", foto: "data:image/svg+xml;charset=utf-8," + encodeURIComponent(pipeSVG), lat: 41.6169, lon: 0.6187, estat: "Nova" },
      { id: "INC-001", data: "02/12 09:12:05", operari: "Pau Ferrer", parcela: "Bassa 2", descripcio: "Placa solar del node S-07 coberta de pols; bateria baixa.", foto: null, lat: 41.6181, lon: 0.6214, estat: "Revisada" }
    );
  }

  const SIM_ALERTS = [
    { sid: "S-06", titol: "Turbidesa alta", zona: "Bassa 2", valor: "12,4 NTU", llindar: "10 NTU", regla: "R-02 · EV-03 tancada automàticament", act: "EV-03", sev: "crit" },
    { sid: "S-05", titol: "pH fora de rang", zona: "Bassa 2", valor: "8,9 pH", llindar: "6,0–8,5", regla: "R-03 · EV-03 tancada automàticament", act: "EV-03", sev: "crit" },
    { sid: "S-09", titol: "Humitat crítica", zona: "Parcel·la 4", valor: "17 %", llindar: "22 %", regla: "R-05 · reg de suport pendent", act: "EV-02", sev: "crit" }
  ];

  /* ---------- Estat del simulador ---------- */
  const saved = pref.get();
  const M = {
    screen: saved && saved.keep ? "quick" : "login",
    user: null,               // { nom, ini, login, zones }
    keep: true,
    zone: "p5b2",
    alerts: [
      { id: 1, sid: "S-07", titol: "Bateria baixa", zona: "Bassa 2", valor: "14 %", llindar: "15 %", regla: "Revisar placa solar del node", act: null, sev: "warn", hora: "14:58", vista: true, lliurament: "1,8 s" }
    ],
    alertSel: null,
    pushT: null, pushAuto: false, simIdx: 0,
    sending: null, dlg: null, lastOrder: null,
    draft: { parcela: "Parcel·la 5", descripcio: "", foto: null, fotoURL: null, lat: null, lon: null, geo: "idle", acc: null },
    lastInc: null, loginErr: "", pending: null
  };

  const findUser = (login) => {
    const l = String(login || "").trim().toLowerCase();
    const u = DATA.usuaris.find((x) => x.mail.split("@")[0] === l || x.mail === l);
    return u ? { nom: u.nom, ini: u.ini, login: u.mail.split("@")[0], zones: u.zones } : { nom: l, ini: l.slice(0, 2).toUpperCase(), login: l, zones: "—" };
  };
  const unseen = () => M.alerts.filter((a) => !a.vista).length;
  const isOn = (a) => /^(Oberta|En marxa)/i.test(a.pill[0]);

  /* ---------- Pantalles ---------- */
  function topBar(title, sub) {
    return `<div class="m-top"><div><span class="ma-brand">AQUA-SMART</span><b>${title}</b><span>${sub}</span></div>
      <button class="ma-icon-btn" data-m="logout" title="Tancar sessió" aria-label="Tancar sessió">${IC.out}</button></div>`;
  }
  function tabs() {
    const t = [["sensors", "Sensors", IC.sensors], ["actuadors", "Actuadors", IC.act], ["incidencia", "Incidència", IC.inc], ["alertes", "Alertes", IC.bell]];
    const cur = M.screen === "alerta" ? "alertes" : M.screen === "inc-ok" ? "incidencia" : M.screen;
    return `<nav class="m-tabs">${t.map(([k, l, i]) => `<button class="${k === cur ? "on" : ""}" data-m="tab" data-v="${k}">${i}${l}${k === "alertes" && unseen() ? `<span class="n">${unseen()}</span>` : ""}</button>`).join("")}</nav>`;
  }

  const scr = {};
  scr.login = () => `
    <form class="m-login" id="maLogin" autocomplete="off">
      <div class="logo-m">${IC.drop}</div>
      <div><h2>Hola, operari</h2></div>
      <p class="sub">Inicia sessió per veure l'estat de la teva zona</p>
      <div class="field"><label>Usuari</label><input class="input" id="maUser" value="p.ferrer" autocapitalize="off"></div>
      <div class="field"><label>Contrasenya</label><input class="input" id="maPass" type="password" placeholder="••••••"></div>
      <div class="ma-check ${M.keep ? "on" : ""}" data-m="keep" role="checkbox" aria-checked="${M.keep}" tabindex="0"><span class="cb"></span>Mantenir la sessió iniciada</div>
      <div class="err" id="maErr">${esc(M.loginErr)}</div>
      <button class="m-btn" type="submit">Entrar</button>
      <p class="hint">Demo: qualsevol operari (p. ex. p.ferrer, m.soler) i contrasenya de 4+ caràcters</p>
    </form>`;
  scr.quick = () => {
    const p = pref.get() || {};
    return `
    <div class="m-login" style="text-align:center">
      <div class="logo-m" style="margin:0 auto">${IC.drop}</div>
      <h2>Hola de nou, ${esc((p.nom || "").split(" ")[0] || "operari")}</h2>
      <p class="sub" style="margin-top:-6px">Sessió desada en aquest dispositiu</p>
      <button class="bio" id="maBio" data-m="bio" aria-label="Entrar amb empremta o Face ID">${IC.finger}</button>
      <b style="font-size:14px" id="maBioTxt">Entrar amb empremta / Face ID</b>
      <button class="m-btn ghost" data-m="direct">Continuar com a ${esc(p.login || "")}</button>
      <button class="lnk" data-m="other">Utilitzar un altre compte</button>
    </div>`;
  };
  scr.sensors = () => {
    const z = ZONES.find((x) => x.id === M.zone) || ZONES[0];
    const list = DATA.sensors.filter((s) => !z.ubi || z.ubi.includes(s.ubi));
    const ord = { crit: 0, warn: 1, off: 2, ok: 3 };
    list.sort((a, b) => ord[a.estat] - ord[b.estat]);
    const c = (e) => list.filter((s) => s.estat === e).length;
    const stTxt = { ok: "OK", warn: "Avís", crit: "Crític", off: "Offline", sb: "Standby" };
    return `${topBar("Estat dels sensors", `${esc(M.user.nom)} · ${list.length} sensors`)}
    <div class="m-body">
      <select class="input ma-sel" id="maZone" aria-label="Zona">${ZONES.map((x) => `<option value="${x.id}" ${x.id === M.zone ? "selected" : ""}>${x.nom}</option>`).join("")}</select>
      <div class="ma-sum">${c("crit") ? `<span class="pill p-crit">${c("crit")} crític</span>` : ""}${c("warn") ? `<span class="pill p-warn">${c("warn")} avís</span>` : ""}${c("off") ? `<span class="pill p-off">${c("off")} offline</span>` : ""}<span class="pill p-ok">${c("ok")} OK</span></div>
      ${list.map((s) => `<div class="m-card ${s.estat === "sb" ? "off" : s.estat}">
        <div class="ma-l"><b>${esc(s.nom)}</b><span>${s.id} · ${esc(s.ubi)} · ${esc(s.lectura)}</span><br><span class="ma-st">${stTxt[s.estat]}${s.llindar && s.estat === "crit" ? ` · llindar ${s.llindar}` : ""}</span></div>
        <strong>${s.valor === "—" || !s.valor ? "—" : esc(s.valor)}<small>${esc(s.unitat || "")}</small></strong></div>`).join("") || `<p style="color:var(--muted)">Cap sensor en aquesta zona.</p>`}
      <div class="ma-upd"><span>Actualitzat a les ${hhmm()} · via API</span><button data-m="refresh">Actualitzar</button></div>
    </div>${tabs()}`;
  };
  scr.actuadors = () => `${topBar("Actuadors", "Control manual d'emergència")}
    <div class="m-body">
      ${DATA.actuadors.map((a, i) => {
        const on = isOn(a), blk = /Bloquejada/i.test(a.pill[0]), pump = a.id.startsWith("B");
        const st = pump ? (on ? "En marxa" : "Aturada") : (on ? "Oberta" : "Tancada");
        const verb = pump ? (on ? "Aturar" : "Engegar") : (on ? "Tancar" : blk ? "Obrir (forçar)" : "Obrir");
        return `<div class="m-act ${blk ? "alarm" : ""}">
          <div class="h"><b>${a.id}</b><span class="pill sm ${a.pill[1]}">${esc(a.pill[0])}</span></div>
          <small>${esc(a.tipus)}</small>
          <span class="ma-state ${blk ? "blk" : on ? "on" : "off"}">${st}</span>
          <small>${esc(a.m)}</small>
          ${M.sending === a.id ? `<div class="ma-sending"><span class="ma-spin"></span>Enviant ordre via API…</div>`
            : `<button class="m-btn ${on ? "red" : blk ? "red" : ""}" data-m="act" data-i="${i}" ${M.sending ? "disabled" : ""}>${verb}</button>`}
        </div>`;
      }).join("")}
      <p style="font-size:11px;color:var(--muted);text-align:center">L'ordre manual anul·la temporalment les regles automàtiques.</p>
    </div>${tabs()}`;
  scr.incidencia = () => {
    const d = M.draft;
    return `${topBar("Nova incidència", "Es veurà al panell web a l'instant")}
    <div class="m-body"><form class="ma-form" id="maInc">
      <div class="field"><label>Parcel·la</label><select class="input" id="maParc">${PARCELES.map((p) => `<option ${p === d.parcela ? "selected" : ""}>${p}</option>`).join("")}</select></div>
      <div class="field"><label>Descripció</label><textarea class="input" id="maDesc" rows="3" placeholder="Què has trobat? (p. ex. canonada trencada, sensor caigut…)">${esc(d.descripcio)}</textarea></div>
      <div class="field"><label>Foto</label>
        <div id="maPhotoBox">${photoBox()}</div></div>
      <div class="field"><label>Ubicació</label><div id="maGeo">${geoBox()}</div></div>
      <div class="err" id="maIncErr"></div>
      <button class="m-btn" type="submit">Enviar incidència</button>
    </form></div>${tabs()}`;
  };
  function photoBox() {
    const d = M.draft;
    return d.fotoURL || d.foto
      ? `<div class="photo-prev"><img src="${d.fotoURL || d.foto}" alt="Previsualització de la foto"><button type="button" class="rm" data-m="rmphoto" aria-label="Treure foto">×</button></div>`
      : `<label class="ma-photo-btn">${IC.cam}<span>Fer foto o triar imatge</span><input type="file" id="maFoto" accept="image/*" capture="environment"></label>`;
  }
  function geoBox() {
    const d = M.draft;
    const cls = { idle: "", wait: "wait", ok: "ok", fb: "fb" }[d.geo];
    const t = d.geo === "wait" ? ["Obtenint la ubicació GPS…", "navigator.geolocation"]
      : d.geo === "ok" ? [`${d.lat.toFixed(5)}, ${d.lon.toFixed(5)}`, `GPS del dispositiu${d.acc ? ` · ±${Math.round(d.acc)} m` : ""}`]
      : d.geo === "fb" ? [`${d.lat.toFixed(5)}, ${d.lon.toFixed(5)}`, "Sense permís de GPS · coordenades de l'explotació"]
      : ["Sense ubicació", "Toca per obtenir-la"];
    return `<div class="ma-geo ${cls}"><span class="dot"></span><div><b>${t[0]}</b>${t[1]}</div>${d.geo !== "wait" ? `<button type="button" data-m="geo">${d.geo === "idle" ? "Obtenir" : "Repetir"}</button>` : ""}</div>`;
  }
  scr["inc-ok"] = () => {
    const i = M.lastInc;
    return `${topBar("Incidència enviada", i ? i.id : "")}
    <div class="ma-done"><div class="ok-ico">${IC.check}</div><h3>Incidència registrada</h3>
      <p><b>${i ? esc(i.parcela) : ""}</b> · ${i ? i.data : ""}<br>Ja apareix al panell web d'administració (Alertes → Incidències de camp).</p>
      <a class="m-btn" href="#alertes" style="text-align:center">Veure al panell web</a>
      <button class="m-btn ghost" data-m="tab" data-v="incidencia">Nova incidència</button></div>${tabs()}`;
  };
  scr.alertes = () => `${topBar("Alertes", unseen() ? `${unseen()} sense veure` : "Totes vistes")}
    <div class="m-body">
      ${M.alerts.map((a) => `<button class="ma-alert ${a.vista ? "seen" : ""}" style="--c:${a.sev === "crit" ? "#b91c1c" : "#b45309"}" data-m="open-alert" data-id="${a.id}">
        ${a.vista ? "" : `<span class="new">NOVA</span>`}<b>${esc(a.titol)} · ${esc(a.zona)} · ${esc(a.valor)}</b><span>${a.hora} · lliurada en ${a.lliurament}${a.vista ? " · vista" : ""}</span></button>`).join("") || `<p style="color:var(--muted)">No hi ha alertes.</p>`}
    </div>${tabs()}`;
  scr.alerta = () => {
    const a = M.alerts.find((x) => x.id === M.alertSel) || M.alerts[0];
    if (!a) return scr.alertes();
    return `${topBar("Detall de l'alerta", a.sid + " · " + a.zona)}
    <div class="m-body">
      <div class="ma-detail-h" style="background:${a.sev === "crit" ? "#b91c1c" : "#b45309"}"><small>${a.sev === "crit" ? "Alerta crítica" : "Avís"}</small><b>${esc(a.titol)}</b><strong>${esc(a.valor)}</strong></div>
      <dl class="ma-kv">
        <div><dt>Parcel·la afectada</dt><dd>${esc(a.zona)}</dd></div>
        <div><dt>Sensor</dt><dd>${a.sid}</dd></div>
        <div><dt>Llindar</dt><dd>${esc(a.llindar)}</dd></div>
        <div><dt>Acció automàtica</dt><dd>${esc(a.regla)}</dd></div>
        <div><dt>Rebuda</dt><dd>${a.hora} · en ${a.lliurament}</dd></div>
        <div><dt>Estat</dt><dd>${a.vista ? "Vista" : "Pendent"}</dd></div>
      </dl>
      ${a.act ? `<button class="m-btn red" data-m="tab" data-v="actuadors">Anar a actuadors (${a.act})</button>` : ""}
      <button class="m-btn ghost" data-m="seen" data-id="${a.id}" ${a.vista ? "disabled" : ""}>${a.vista ? "Marcada com a vista ✓" : "Marcar com a vista"}</button>
    </div>${tabs()}`;
  };

  function dialog() {
    if (!M.dlg) return "";
    const a = DATA.actuadors[M.dlg.i];
    const on = isOn(a), pump = a.id.startsWith("B"), blk = /Bloquejada/i.test(a.pill[0]);
    const verb = pump ? (on ? "aturar" : "engegar") : (on ? "tancar" : "obrir");
    return `<div class="ma-dlg" role="dialog" aria-modal="true" aria-labelledby="maDlgT"><div class="box">
      <h3 id="maDlgT">Vols ${verb} ${a.id}?</h3>
      <p>${esc(a.tipus)}. L'ordre s'enviarà al gateway via API i anul·larà temporalment les regles automàtiques.</p>
      ${blk ? `<div class="warnbox">Atenció: ${a.id} està bloquejada per la regla R-02 (turbidesa alta). Obrir-la pot fer entrar aigua bruta al reg.</div>` : ""}
      <button class="m-btn ${on || blk ? "red" : ""}" data-m="confirm">Sí, ${verb}</button>
      <button class="m-btn ghost" data-m="cancel">Cancel·lar</button></div></div>`;
  }

  const timeStr = () => hhmm();
  function phone() {
    const body = (M.user || ["login", "quick"].includes(M.screen)) ? scr[M.screen]() : scr.login();
    return `<div class="phone" id="maPhone"><div class="screen" id="maScreen">
      <div class="notch"></div>
      <div class="statusbar"><span id="maClock">${timeStr()}</span><span class="sb-ico">${svg(`<path d="M2 20h2M7 20v-4M12 20v-8M17 20V8M22 20V4"/>`)}<span>4G</span>${svg(`<rect x="2" y="7" width="18" height="10" rx="2"/><path d="M22 11v2"/><rect x="4" y="9" width="11" height="6" rx="1" fill="currentColor"/>`)}</span></div>
      <div class="push" id="maPush" role="alert"></div>
      <div class="ma-view" id="maView">${body}</div>
      <div id="maDlg">${dialog()}</div>
    </div></div>`;
  }

  /* ---------- Panell lateral ---------- */
  const HUS = [
    ["HU11", "Inici de sessió ràpid", "Usuari i contrasenya amb opció «Mantenir la sessió iniciada». En tornar a obrir l'app (recarrega #app) s'ofereix entrar amb empremta / Face ID.", "login", "Anar a l'inici de sessió"],
    ["HU12", "Notificacions push", "Les alertes crítiques arriben com a banner en menys de 10 s amb el sensor i la parcel·la afectada. Tocar-lo obre el detall amb accions.", "push", "Simular alerta crítica"],
    ["HU13", "Actuació manual d'emergència", "Obrir o tancar electrovàlvules i la bomba amb confirmació. L'ordre va via API i es reflecteix a «Regles de reg» del panell web.", "actuadors", "Anar als actuadors"],
    ["HU14", "Estat ràpid dels sensors", "Targetes simplificades d'alt contrast (verd OK, vermell avís/crític, gris offline) per llegir-les al sol, filtrades per zona.", "sensors", "Anar als sensors"],
    ["HU15", "Registre d'incidències", "Formulari amb parcel·la, descripció, foto amb la càmera i geolocalització GPS. Apareix a l'instant a «Alertes» del panell web.", "incidencia", "Anar a nova incidència"]
  ];
  const curHU = () => ({ login: "HU11", quick: "HU11", alertes: "HU12", alerta: "HU12", actuadors: "HU13", sensors: "HU14", incidencia: "HU15", "inc-ok": "HU15" }[M.screen]);
  function side() {
    const p = pref.get();
    const noves = DATA.incidencies.filter((i) => i.estat === "Nova").length;
    return `<div class="card">
        <div class="card-h"><div><h2>Èpica 3 · App per a operaris de camp</h2><p>Simulador interactiu: fes servir el telèfon o salta directament a cada història</p></div></div>
        <div class="btns"><button class="btn primary" data-m="simpush">Simular alerta crítica</button><button class="btn" data-m="forget">Oblidar sessió desada</button></div>
        <div class="ma-status">
          <div><span>Sessió a l'app</span><b>${M.user ? esc(M.user.nom) : "No iniciada"}</b></div>
          <div><span>Sessió desada (localStorage)</span><b>${p && p.keep ? "Sí · " + esc(p.login) : "No"}</b></div>
          <div><span>Darrera ordre manual</span><b>${M.lastOrder ? esc(M.lastOrder) : "—"}</b></div>
          <div><span>Incidències de camp</span><b>${DATA.incidencies.length} · ${noves} ${noves === 1 ? "nova" : "noves"}</b> <a class="btn-link" href="#alertes">Veure →</a></div>
        </div>
      </div>
      <div class="hu-list">${HUS.map(([id, t, d, go, lbl]) => `
        <div class="hu ${curHU() === id ? "cur" : ""}" data-m="go" data-v="${go}"><span class="tag hu-t">${id}</span>
          <div><b>${t}</b><span>${d}</span><button class="btn-link" data-m="go" data-v="${go}">${lbl} →</button></div></div>`).join("")}</div>`;
  }

  A.pages.app = () => `
    <div class="header"><div><h1>App mòbil</h1><p>Prototip de l'app per a operaris de camp · Èpica 3 (HU11–HU15)</p></div>
      <div class="actions"><span class="live">Connectada a l'API</span></div></div>
    <div class="app-wrap">${phone()}<div class="app-side" id="maSide">${side()}</div></div>`;

  /* ---------- Actualització parcial ---------- */
  const onApp = () => A.current === "app" && $("#maView");
  function paint() {
    if (!onApp()) return;
    const v = $("#maView");
    v.innerHTML = (M.user || ["login", "quick"].includes(M.screen)) ? scr[M.screen]() : scr.login();
    $("#maDlg").innerHTML = dialog();
    $("#maSide").innerHTML = side();
    const c = $("#maClock"); if (c) c.textContent = timeStr();
  }
  function go(screen) { M.screen = screen; M.dlg = null; paint(); const b = $("#maView .m-body"); if (b) b.scrollTop = 0; }

  function enter(user, opts = {}) {
    M.user = user; M.loginErr = "";
    if (opts.save) {
      if (!pref.set({ keep: true, login: user.login, nom: user.nom, bio: true, desde: Date.now() })) A.toast("No s'ha pogut desar la sessió (emmagatzematge bloquejat)");
    }
    const target = M.pending || "sensors"; M.pending = null;
    go(target);
    if (!M.pushAuto) { M.pushAuto = true; setTimeout(() => { if (M.user) simulatePush(); }, 5000); }
  }
  function demoLogin() {
    if (M.user) return;
    const p = pref.get();
    M.user = findUser(p && p.login || "p.ferrer");
    A.toast(`Sessió de demostració iniciada com a ${M.user.nom}`);
  }

  /* ---------- HU12: push ---------- */
  function simulatePush() {
    const base = SIM_ALERTS[M.simIdx++ % SIM_ALERTS.length];
    const t0 = performance.now();
    const lat = 700 + Math.random() * 1800; // xarxa + servei de notificacions
    if (onApp()) A.toast("Alerta generada al servidor · enviant push…");
    setTimeout(() => {
      const secs = (performance.now() - t0) / 1000;
      const a = { ...base, id: Date.now(), hora: hhmm(), vista: false, lliurament: secs.toFixed(1).replace(".", ",") + " s" };
      M.alerts.unshift(a);
      if (!onApp()) return;
      const p = $("#maPush");
      p.dataset.id = a.id;
      p.innerHTML = `<span class="ico">${IC.alertW}</span><div style="flex:1;min-width:0">
        <div class="ma-pt"><span>AQUA-SMART · Alerta crítica</span><span>ara</span></div>
        <b>${esc(a.titol)} · ${esc(a.zona)} · ${esc(a.valor)}</b>
        <span>Parcel·la afectada: ${esc(a.zona)} · ${esc(a.regla)}</span><br>
        <small>Lliurada en ${a.lliurament} (objectiu &lt; 10 s) · toca per obrir</small></div>`;
      p.classList.add("show");
      if (navigator.vibrate) { try { navigator.vibrate(200); } catch { /* sense vibració */ } }
      clearTimeout(M.pushT);
      M.pushT = setTimeout(() => p.isConnected && p.classList.remove("show"), 9000);
      if (M.user && ["alertes", "sensors"].includes(M.screen)) paint(); else { const s = $("#maSide"); if (s) s.innerHTML = side(); const tb = $("#maView .m-tabs"); if (tb) tb.outerHTML = tabs(); }
    }, lat);
  }

  /* ---------- HU13: actuadors ---------- */
  function sendOrder(i) {
    const a = DATA.actuadors[i];
    const on = isOn(a), pump = a.id.startsWith("B");
    M.dlg = null; M.sending = a.id; paint();
    setTimeout(() => {
      const who = M.user ? M.user.nom : "operari", h = hhmm();
      if (pump) {
        a.pill = on ? ["Aturada", "p-off"] : ["En marxa · 70%", "p-blue"];
        a.btn = on ? "Engegar" : "Aturar";
        a.m = `${on ? "Aturada" : "Engegada"} manualment des de l'app · ${who} · ${h}`;
      } else {
        a.pill = on ? ["Tancada", "p-off"] : ["Oberta (manual)", "p-ok"];
        a.btn = on ? "Obrir manualment" : "Tancar";
        a.m = `${on ? "Tancada" : "Obertura"} manual des de l'app · ${who} · ${h}`;
      }
      a.alarm = false;
      M.sending = null;
      const estat = pump ? (on ? "Aturada" : "En marxa") : (on ? "Tancada" : "Oberta");
      M.lastOrder = `${a.id} → ${estat} (${h})`;
      if (Array.isArray(DATA.logs)) DATA.logs.unshift([now(), "INFO", "Electrovàlvules (4)", "Actuació", `Ordre manual des de l'app: ${a.id} ${estat.toLowerCase()} (${who})`]);
      A.toast(`${a.id}: ordre confirmada pel gateway · ${estat}`);
      if (onApp()) paint();
    }, 1100 + Math.random() * 700);
  }

  /* ---------- HU15: incidències ---------- */
  function getGeo() {
    const d = M.draft;
    d.geo = "wait"; updGeo();
    let done = false;
    const fb = () => { if (done) return; done = true; d.lat = FARM.lat + (Math.random() - .5) * .002; d.lon = FARM.lon + (Math.random() - .5) * .002; d.acc = null; d.geo = "fb"; updGeo(); };
    const guard = setTimeout(fb, 9000);
    try {
      if (!navigator.geolocation) { clearTimeout(guard); return fb(); }
      navigator.geolocation.getCurrentPosition((pos) => {
        if (done) return; done = true; clearTimeout(guard);
        d.lat = pos.coords.latitude; d.lon = pos.coords.longitude; d.acc = pos.coords.accuracy; d.geo = "ok"; updGeo();
      }, () => { clearTimeout(guard); fb(); }, { enableHighAccuracy: true, timeout: 8000, maximumAge: 60000 });
    } catch { clearTimeout(guard); fb(); }
  }
  function updGeo() { const g = $("#maGeo"); if (g) g.innerHTML = geoBox(); }
  function updPhoto() { const b = $("#maPhotoBox"); if (b) b.innerHTML = photoBox(); }
  function loadPhoto(file) {
    const d = M.draft;
    if (!file || !/^image\//.test(file.type)) { A.toast("El fitxer no és una imatge"); return; }
    if (d.fotoURL) URL.revokeObjectURL(d.fotoURL);
    d.fotoURL = URL.createObjectURL(file); d.foto = null; updPhoto();
    // miniatura petita (dataURL) per desar amb la incidència
    const img = new Image();
    img.onload = () => {
      try {
        const max = 320, k = Math.min(1, max / Math.max(img.width, img.height));
        const c = document.createElement("canvas");
        c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
        c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
        d.foto = c.toDataURL("image/jpeg", .7);
      } catch { d.foto = null; }
    };
    img.onerror = () => {
      const r = new FileReader(); // alternativa: FileReader si la imatge no es pot descodificar
      r.onload = () => { d.foto = String(r.result).length < 400000 ? r.result : null; };
      r.readAsDataURL(file);
    };
    img.src = d.fotoURL;
  }
  function submitInc() {
    const d = M.draft;
    d.descripcio = ($("#maDesc")?.value || "").trim();
    d.parcela = $("#maParc")?.value || d.parcela;
    const err = $("#maIncErr");
    if (d.descripcio.length < 5) { err.textContent = "Escriu una descripció (mínim 5 caràcters)."; $("#maDesc")?.focus(); return; }
    if (d.geo === "wait") { err.textContent = "Esperant la ubicació GPS… torna-ho a provar en un moment."; return; }
    if (d.lat == null) { d.lat = FARM.lat; d.lon = FARM.lon; }
    const n = DATA.incidencies.reduce((m, i) => Math.max(m, parseInt(String(i.id).replace(/\D/g, ""), 10) || 0), 0) + 1;
    const inc = { id: "INC-" + String(n).padStart(3, "0"), data: now(), operari: M.user ? M.user.nom : "Operari", parcela: d.parcela, descripcio: d.descripcio,
      foto: d.foto || null, lat: +d.lat.toFixed(5), lon: +d.lon.toFixed(5), estat: "Nova" };
    DATA.incidencies.unshift(inc);
    M.lastInc = inc;
    if (d.fotoURL) { try { URL.revokeObjectURL(d.fotoURL); } catch { /* res */ } }
    M.draft = { parcela: d.parcela, descripcio: "", foto: null, fotoURL: null, lat: null, lon: null, geo: "idle", acc: null };
    A.toast(`${inc.id} enviada · visible al panell web`);
    go("inc-ok");
  }

  /* ---------- Esdeveniments ---------- */
  document.addEventListener("click", (e) => {
    const rev = e.target.closest("[data-inc-rev]");
    if (rev) {
      const i = DATA.incidencies.find((x) => x.id === rev.dataset.incRev);
      if (i) { i.estat = i.estat === "Revisada" ? "Nova" : "Revisada"; A.toast(`${i.id} marcada com a ${i.estat.toLowerCase()}`); A.rerender(); }
      return;
    }
    const pushEl = e.target.closest("#maPush.show");
    if (pushEl) {
      pushEl.classList.remove("show");
      const id = +pushEl.dataset.id;
      M.alertSel = id;
      if (!M.user) { M.pending = "alerta"; M.screen = pref.get()?.keep ? "quick" : "login"; paint(); return; }
      go("alerta"); return;
    }
    const el = e.target.closest("[data-m]");
    if (!el) return;
    const m = el.dataset.m, v = el.dataset.v;
    switch (m) {
      case "keep": M.keep = !M.keep; el.classList.toggle("on", M.keep); el.setAttribute("aria-checked", M.keep); break;
      case "bio": {
        const b = $("#maBio"), t = $("#maBioTxt");
        if (!b || b.classList.contains("scan")) break;
        b.classList.add("scan"); t.textContent = "Llegint l'empremta…";
        setTimeout(() => { b.classList.remove("scan"); b.classList.add("done"); t.textContent = "Identitat verificada"; }, 1100);
        setTimeout(() => enter(findUser(pref.get()?.login || "p.ferrer")), 1600);
        break;
      }
      case "direct": enter(findUser(pref.get()?.login || "p.ferrer")); break;
      case "other": pref.del(); M.screen = "login"; paint(); break;
      case "logout": M.user = null; M.dlg = null; M.sending = null; M.screen = pref.get()?.keep ? "quick" : "login"; A.toast("Sessió tancada a l'app"); paint(); break;
      case "forget": pref.del(); if (!M.user) M.screen = "login"; A.toast("Sessió desada eliminada d'aquest dispositiu"); paint(); break;
      case "tab": go(v); break;
      case "refresh": paint(); A.toast("Dades actualitzades"); break;
      case "act": M.dlg = { i: +el.dataset.i }; $("#maDlg").innerHTML = dialog(); $("#maDlg [data-m=confirm]")?.focus(); break;
      case "cancel": M.dlg = null; $("#maDlg").innerHTML = ""; break;
      case "confirm": if (M.dlg) sendOrder(M.dlg.i); break;
      case "open-alert": M.alertSel = +el.dataset.id; go("alerta"); break;
      case "seen": {
        const a = M.alerts.find((x) => x.id === +el.dataset.id);
        if (a) {
          a.vista = true;
          const w = DATA.alertesSensors.find((x) => x.orig.startsWith(a.sid) && x.estat === "Activa");
          if (w) w.estat = "Reconeguda";
          A.toast("Alerta marcada com a vista" + (w ? " · reconeguda al panell web" : ""));
        }
        go("alertes"); break;
      }
      case "rmphoto": if (M.draft.fotoURL) URL.revokeObjectURL(M.draft.fotoURL); M.draft.fotoURL = null; M.draft.foto = null; updPhoto(); break;
      case "geo": getGeo(); break;
      case "simpush": simulatePush(); break;
      case "go":
        if (v === "push") { simulatePush(); break; }
        if (v === "login") { M.user = null; M.screen = pref.get()?.keep ? "quick" : "login"; paint(); break; }
        demoLogin(); go(v);
        if (v === "incidencia" && M.draft.geo === "idle") getGeo();
        if (window.innerWidth < 900) $("#maPhone")?.scrollIntoView({ behavior: "smooth", block: "start" });
        break;
    }
    if (m === "tab" && v === "incidencia" && M.draft.geo === "idle") getGeo();
  });

  document.addEventListener("submit", (e) => {
    if (e.target.id === "maLogin") {
      e.preventDefault();
      const u = $("#maUser").value.trim(), p = $("#maPass").value;
      const err = $("#maErr");
      if (!u) { err.textContent = "Escriu el teu usuari."; return; }
      if (p.length < 4) { err.textContent = "Contrasenya incorrecta (mínim 4 caràcters)."; return; }
      const user = findUser(u);
      if (!M.keep) pref.del();
      enter(user, { save: M.keep });
    } else if (e.target.id === "maInc") { e.preventDefault(); submitInc(); }
  });
  document.addEventListener("change", (e) => {
    if (e.target.id === "maZone") { M.zone = e.target.value; paint(); }
    else if (e.target.id === "maFoto") loadPhoto(e.target.files && e.target.files[0]);
    else if (e.target.id === "maParc") M.draft.parcela = e.target.value;
  });
  document.addEventListener("input", (e) => { if (e.target.id === "maDesc") M.draft.descripcio = e.target.value; });
  document.addEventListener("keydown", (e) => {
    if (e.target.closest && e.target.closest("[data-m=keep]") && (e.key === " " || e.key === "Enter")) { e.preventDefault(); e.target.click(); }
    if (e.key === "Escape" && M.dlg) { M.dlg = null; const d = $("#maDlg"); if (d) d.innerHTML = ""; }
  });
  setInterval(() => { const c = $("#maClock"); if (c) c.textContent = timeStr(); }, 30000);

  /* ---------- Panell web: incidències a #alertes (HU15) ---------- */
  function incCard() {
    const list = DATA.incidencies || [];
    const noves = list.filter((i) => i.estat === "Nova").length;
    const osm = (i) => `https://www.openstreetmap.org/?mlat=${i.lat}&mlon=${i.lon}#map=17/${i.lat}/${i.lon}`;
    return `<div class="card" id="incCard"><div class="card-h"><div><h2>Incidències de camp (app mòbil)</h2><p>Reportades pels operaris amb foto i geolocalització · apareixen a l'instant</p></div>
        <span class="pill ${noves ? "p-warn" : "p-ok"}">${noves ? `${noves} ${noves === 1 ? "nova" : "noves"}` : "Totes revisades"} · ${list.length} registres</span></div>
      <div class="tbl-scroll"><div class="table">
        <div class="tr th"><span style="width:70px">ID</span><span style="width:110px">DATA I HORA</span><span style="width:110px">OPERARI</span><span style="width:90px">PARCEL·LA</span><span class="flex">DESCRIPCIÓ</span><span style="width:56px">FOTO</span><span style="width:130px">UBICACIÓ</span><span style="width:76px">ESTAT</span><span style="width:110px"></span></div>
        ${list.length ? list.map((i) => `<div class="tr ${i.estat === "Nova" ? "inc-new" : ""}" data-inc="${esc(i.id)}">
          <span class="strong" style="width:70px">${esc(i.id)}</span><span class="mono" style="width:110px">${esc(i.data)}</span><span style="width:110px">${esc(i.operari)}</span><span class="strong" style="width:90px">${esc(i.parcela)}</span>
          <span class="flex inc-desc">${esc(i.descripcio)}</span>
          <span style="width:56px">${i.foto ? `<a href="${esc(i.foto)}" target="_blank" rel="noopener" title="Obrir la foto"><img class="inc-thumb" src="${esc(i.foto)}" alt="Foto de la incidència ${esc(i.id)}"></a>` : `<span class="no">—</span>`}</span>
          <span style="width:130px"><a class="btn-link mono" href="${osm(i)}" target="_blank" rel="noopener" title="Veure al mapa (OpenStreetMap)">${Number(i.lat).toFixed(4)}, ${Number(i.lon).toFixed(4)} ↗</a></span>
          <span style="width:76px"><span class="pill sm ${i.estat === "Nova" ? "p-warn" : "p-ok"}">${esc(i.estat)}</span></span>
          <span style="width:110px">${i.estat === "Nova" ? `<button class="btn sm" data-inc-rev="${esc(i.id)}">Marcar revisada</button>` : `<button class="btn-link" data-inc-rev="${esc(i.id)}">Reobrir</button>`}</span>
        </div>`).join("") : `<div class="tr">Cap incidència reportada.</div>`}
      </div></div></div>`;
  }
  // S'embolcalla després que s'hagin carregat tots els mòduls (per si un altre també modifica #alertes)
  let wrapped = false;
  function wrapAlertes() {
    if (wrapped || typeof A.pages.alertes !== "function") return;
    wrapped = true;
    const orig = A.pages.alertes;
    A.pages.alertes = (...args) => orig(...args) + incCard();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", wrapAlertes, { once: true });
  else wrapAlertes();
})();

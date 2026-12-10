/* AQUA-SMART · mòdul HU03 (usuaris i rols), HU04 (salut del sistema) i HU10 (imatges de camp) */
(() => {
  const A = window.AQUA;
  if (!A || !A.pages) return;
  const $ = (s, el = document) => el.querySelector(s);
  const esc = A.esc;
  const pad = (n) => String(n).padStart(2, "0");
  const ROLS = ["Administrador", "Tècnic", "Operari de camp", "Consulta"];
  const ZONES = ["Parcel·la 1", "Parcel·la 2", "Parcel·la 3", "Parcel·la 4", "Parcel·la 5", "Bassa 2", "Pou 1"];
  const COLORS = ["#0e7c66", "#2563eb", "#7c3aed", "#d97706", "#0891b2", "#db2777", "#65a30d", "#9333ea", "#ea580c", "#0d9488"];

  /* ---------- CSS propi ---------- */
  document.head.insertAdjacentHTML("beforeend", `<style id="mod-usc">
    .modal .checks.inline { flex-direction: row; flex-wrap: wrap; gap: 8px 16px; }
    .modal .checks.inline .opt { font-size: 13px; }
    .modal .hint { color: var(--muted-2); font-size: 11px; }
    .modal .who { display: flex; align-items: center; gap: 10px; padding: 10px 12px; background: var(--head); border-radius: 8px; }
    #userTable .tr:not(.th) { cursor: pointer; transition: background .12s; }
    #userTable .tr:not(.th):hover { background: #f6faf8; }
    #userTable .tr.nou { background: #ecfdf5; }
    #userTable .dots { display: inline-grid; place-items: center; height: 24px; border-radius: 6px; }
    #userTable .dots:hover { background: var(--seg); color: var(--text); }
    .health-card .hsum { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
    .health-card .hsum small { color: var(--muted-2); font-size: 11px; font-weight: 500; }
    .hcomp.st-red { border-color: #fca5a5; background: #fff8f6; }
    .hcomp.st-amber { border-color: #f5d9a8; background: #fffdf5; }
    .hcomp .stl { font-size: 12px; color: var(--text-2); font-weight: 500; }
    .hcomp.st-red .stl { color: var(--crit-fg); } .hcomp.st-amber .stl { color: var(--warn-fg); }
    .hcomp .h span.tag-st { font-weight: 600; }
    .lightbox .lb-top .meta { display: flex; flex-direction: column; gap: 2px; }
    .lightbox .lb-top .meta span { color: #b7cfc8; font-size: 12px; }
    .lightbox .lb-top .r { display: flex; align-items: center; gap: 14px; color: #b7cfc8; font-size: 12px; }
    .lightbox .lb-strip { justify-content: flex-start; padding-bottom: 4px; flex-shrink: 0; }
    .lightbox .lb-strip > :first-child { margin-left: auto; } .lightbox .lb-strip > :last-child { margin-right: auto; }
    .lightbox .lb-strip button { position: relative; }
    .lightbox .lb-strip button small { position: absolute; left: 0; right: 0; bottom: 0; background: rgba(0,0,0,.6); color: #fff; font-size: 10px; font-weight: 600; padding: 2px 4px; text-align: left; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .lightbox .lb-strip button .tag-ia { position: absolute; top: 4px; left: 4px; background: #f59e0b; color: #1f1300; font-size: 9px; font-weight: 700; padding: 1px 5px; border-radius: 3px; }
    .lightbox .lb-strip button:hover { opacity: .85; }
    .lightbox .lb-strip button.on:hover { opacity: 1; }
    .lightbox .nav-btn:disabled { opacity: .25; cursor: default; }
    .lightbox .lb-hint { text-align: center; color: #8fb5aa; font-size: 11px; }
    body.lb-open { overflow: hidden; }
  </style>`);

  /* =====================================================================
     HU03 · Gestió d'usuaris i rols
     ===================================================================== */
  const U = A.DATA.usuaris;
  const ini = (nom) => nom.trim().split(/\s+/).slice(0, 2).map((w) => w[0]).join("").toUpperCase();
  const zonesText = (sel) => {
    if (sel.includes("Totes")) return "Totes";
    const parc = sel.filter((z) => z.startsWith("Parcel·la")).map((z) => z.split(" ")[1]);
    const out = [];
    if (parc.length === 1) out.push("Parcel·la " + parc[0]);
    else if (parc.length > 1) out.push("Parcel·les " + parc.join(", "));
    sel.filter((z) => !z.startsWith("Parcel·la")).forEach((z) => out.push(z));
    return out.join(" · ");
  };
  const opt = (t, on, attr = "") => `<div class="opt ${on ? "on" : ""}" data-toggle ${attr}><span class="cb"></span><span class="lbl">${t}</span></div>`;

  function inviteModal() {
    return `<div class="modal-bg" id="modal"><form class="modal card" id="inviteForm" autocomplete="off" novalidate>
      <div class="card-h"><div><h2>Convidar usuari</h2><p>L'usuari rebrà les credencials d'accés per correu electrònic</p></div><button type="button" data-act="close-modal" aria-label="Tancar">${A.ICON_X}</button></div>
      <div class="three" style="grid-template-columns:1fr 1fr">
        <div class="field"><label for="iNom">Nom i cognoms</label><input class="input" id="iNom" placeholder="Ex.: Anna Costa" maxlength="60"></div>
        <div class="field"><label for="iMail">Correu electrònic</label><input class="input" id="iMail" type="email" placeholder="a.costa@aquasmart.local" maxlength="80"></div>
      </div>
      <div class="field"><label for="iRol">Rol</label><select class="input" id="iRol">${ROLS.map((r) => `<option ${r === "Operari de camp" ? "selected" : ""}>${r}</option>`).join("")}</select>
        <span class="hint" id="iRolHint"></span></div>
      <div class="field"><label>Zones assignades</label><div class="checks inline" id="iZones">${opt("Totes", false, 'data-z="Totes"')}${ZONES.map((z) => opt(z, false, `data-z="${z}"`)).join("")}</div></div>
      <div class="field"><label>Accés</label><div class="checks inline" id="iAcces">${opt("Web", false, 'data-a="Web"')}${opt("App mòbil", true, 'data-a="App"')}</div></div>
      <div class="err" id="iErr" role="alert"></div>
      <div class="btns" style="justify-content:flex-end"><button type="button" class="btn" data-act="close-modal">Cancel·lar</button><button class="btn primary" type="submit">Enviar invitació</button></div>
    </form></div>`;
  }
  const rolHint = (r) => ({ Administrador: "Accés total · 2FA obligatori", "Tècnic": "Configura sensors, regles i xarxa · 2FA obligatori", "Operari de camp": "Alertes i actuació manual a les seves zones · sense 2FA", Consulta: "Només lectura i exportació de dades · sense 2FA" }[r]);

  function editModal(u) {
    return `<div class="modal-bg" id="modal"><form class="modal card" id="editUserForm" data-mail="${esc(u.mail)}" autocomplete="off">
      <div class="card-h"><div><h2>Editar usuari</h2><p>Canvia el rol, les zones o l'estat del compte</p></div><button type="button" data-act="close-modal" aria-label="Tancar">${A.ICON_X}</button></div>
      <div class="who u"><span class="avatar" style="background:${u.color}">${esc(u.ini)}</span><span><b>${esc(u.nom)}</b><span>${esc(u.mail)}</span></span></div>
      <div class="three" style="grid-template-columns:1fr 1fr">
        <div class="field"><label for="eRol">Rol</label><select class="input" id="eRol">${ROLS.map((r) => `<option ${r === u.rol ? "selected" : ""}>${r}</option>`).join("")}</select></div>
        <div class="field"><label for="eEstat">Estat</label><select class="input" id="eEstat"><option ${u.actiu ? "selected" : ""}>Actiu</option><option ${u.actiu ? "" : "selected"}>Inactiu</option></select></div>
      </div>
      <div class="field"><label for="eZones">Zones</label><input class="input" id="eZones" value="${esc(u.zones)}" maxlength="40"></div>
      <span class="hint" id="eRolHint">${rolHint(u.rol)}</span>
      <div class="err" id="eErr" role="alert"></div>
      <div class="btns" style="justify-content:flex-end"><button type="button" class="btn" data-act="close-modal">Cancel·lar</button><button class="btn primary" type="submit">Desar canvis</button></div>
    </form></div>`;
  }

  function openModal(html, focusSel) {
    $("#modal")?.remove();
    document.body.insertAdjacentHTML("beforeend", html);
    $(focusSel)?.focus();
  }

  // Embolcall de la pàgina d'usuaris: KPI i comptadors segons les dades reals
  const origUsuaris = A.pages.usuaris;
  A.pages.usuaris = () => {
    const n = U.length, act = U.filter((u) => u.actiu).length, inact = n - act;
    const admins = U.filter((u) => u.rol === "Administrador");
    const adm2fa = admins.length ? Math.round((admins.filter((u) => u.fa).length / admins.length) * 100) : 100;
    const ops = U.filter((u) => u.rol === "Operari de camp").length;
    return origUsuaris()
      .replace(A.kpi("Usuaris", "9", "8 actius · 1 inactiu"), A.kpi("Usuaris", n, `${act} actius · ${inact} ${inact === 1 ? "inactiu" : "inactius"}`))
      .replace(A.kpi("Administradors", "2", "2FA activat al 100%", "c-ok"), A.kpi("Administradors", admins.length, `2FA activat al ${adm2fa}%`, adm2fa === 100 ? "c-ok" : "c-warn"))
      .replace(A.kpi("Operaris de camp", "5", "Accés per l'app mòbil"), A.kpi("Operaris de camp", ops, "Accés per l'app mòbil"))
      .replace(">Tots (9)</button>", `>Tots (${n})</button>`);
  };
  A.afterRender.push((name) => {
    if (name !== "usuaris") return;
    U.filter((u) => u.nou).forEach((u) => {
      [...document.querySelectorAll("#userTable .tr")].find((r) => r.querySelector(".u b + span")?.textContent === u.mail)?.classList.add("nou");
    });
  });

  const userFromRow = (row) => {
    const mail = row?.querySelector(".u b + span")?.textContent;
    return mail ? U.find((u) => u.mail === mail) : null;
  };

  document.addEventListener("submit", (e) => {
    if (e.target.id === "inviteForm") {
      e.preventDefault();
      const err = $("#iErr");
      const nom = $("#iNom").value.trim().replace(/\s+/g, " ");
      const mail = $("#iMail").value.trim().toLowerCase();
      const rol = $("#iRol").value;
      const zs = [...document.querySelectorAll("#iZones .opt.on")].map((o) => o.dataset.z);
      const ac = [...document.querySelectorAll("#iAcces .opt.on")].map((o) => o.dataset.a);
      if (nom.length < 3) { err.textContent = "Escriu el nom i cognoms de l'usuari."; $("#iNom").focus(); return; }
      if (!/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(mail)) { err.textContent = "El correu electrònic no té un format vàlid (ex.: nom@domini.cat)."; $("#iMail").focus(); return; }
      if (U.some((u) => u.mail.toLowerCase() === mail)) { err.textContent = `Error de duplicitat: ja existeix un usuari amb el correu ${mail}.`; $("#iMail").focus(); return; }
      if (!zs.length) { err.textContent = "Selecciona almenys una zona."; return; }
      if (!ac.length) { err.textContent = "Selecciona almenys un tipus d'accés (Web o App)."; return; }
      U.push({ ini: ini(nom), color: COLORS[U.length % COLORS.length], nom, mail, rol, zones: zonesText(zs), acces: ac.join(" · "), ultim: "Pendent", fa: rol === "Administrador" || rol === "Tècnic", actiu: true, nou: true });
      $("#modal").remove();
      A.state.userQ = "";
      A.state.userTab = "Tots (9)";
      A.toast(`Credencials enviades a ${mail}`);
      A.rerender();
    } else if (e.target.id === "editUserForm") {
      e.preventDefault();
      const u = U.find((x) => x.mail === e.target.dataset.mail);
      if (!u) return;
      const rol = $("#eRol").value, actiu = $("#eEstat").value === "Actiu", zones = $("#eZones").value.trim() || u.zones;
      const altresAdmins = U.filter((x) => x !== u && x.rol === "Administrador" && x.actiu).length;
      if (u.rol === "Administrador" && (rol !== "Administrador" || !actiu) && altresAdmins === 0) {
        $("#eErr").textContent = "Ha de quedar com a mínim un administrador actiu."; return;
      }
      if (u.mail === "m.marques@aquasmart.local" && (rol !== "Administrador" || !actiu)) {
        $("#eErr").textContent = "No pots treure't el rol d'administrador ni desactivar el teu propi compte."; return;
      }
      const canvis = [];
      if (rol !== u.rol) canvis.push(`rol → ${rol}`);
      if (actiu !== u.actiu) canvis.push(actiu ? "compte activat" : "compte desactivat");
      if (zones !== u.zones) canvis.push(`zones → ${zones}`);
      u.rol = rol; u.actiu = actiu; u.zones = zones;
      if (rol === "Administrador" || rol === "Tècnic") u.fa = true;
      $("#modal").remove();
      A.toast(canvis.length ? `${u.nom}: ${canvis.join(" · ")}` : "Sense canvis");
      A.rerender();
    }
  });
  // "Totes" és excloent amb les zones concretes (s'executa després del toggle d'app.js)
  document.addEventListener("click", (e) => {
    const o = e.target.closest("#iZones .opt");
    if (!o || !o.classList.contains("on")) return;
    document.querySelectorAll("#iZones .opt").forEach((x) => { if (x !== o && (o.dataset.z === "Totes" || x.dataset.z === "Totes")) x.classList.remove("on"); });
  });
  document.addEventListener("change", (e) => {
    if (e.target.id === "iRol") {
      const r = e.target.value;
      $("#iRolHint").textContent = rolHint(r);
      // Admins i tècnics: per defecte totes les zones i accés web
      if (r === "Administrador" || r === "Tècnic") {
        document.querySelectorAll("#iZones .opt").forEach((o) => o.classList.toggle("on", o.dataset.z === "Totes"));
        document.querySelector('#iAcces [data-a="Web"]')?.classList.add("on");
      }
    }
    if (e.target.id === "eRol") $("#eRolHint").textContent = rolHint(e.target.value);
  });

  /* =====================================================================
     HU04 · Monitoratge de salut del sistema
     ===================================================================== */
  // estat: green | amber | red · cpu/mem/disc en %
  const HEALTH = [
    { nom: "Servidor web 1 (EC2)", sub: "t3.medium · eu-west-1a", cpu: 34, mem: 52, st: "green", line: () => "En servei · ALB 42 ms · uptime 100%" },
    { nom: "Servidor web 2 (EC2)", sub: "t3.medium · eu-west-1b", cpu: 28, mem: 47, st: "green", line: () => "En servei · balanceig 50/50 amb web 1" },
    { nom: "Amazon RDS", sub: "PostgreSQL · subxarxa privada", cpu: 21, mem: 63, disc: 80, st: "green", line: (c) => `Operatiu · 6 ms · disc al ${c.disc}% (avís reconegut)` },
    { nom: "Gateway principal", sub: "LoRa → IP/MQTT · 48 °C", cpu: 23, mem: 41, st: "green", line: () => "Actiu · 4 ms · 312 msg en buffer per la VPN" },
    { nom: "Gateway passiu", sub: "Redundància · en espera", cpu: 4, mem: 18, st: "green", line: () => "Standby · llest per failover (heartbeat OK)" },
    { nom: "Broker MQTT", sub: "DMZ · TLS 1.3", cpu: 37, mem: 44, st: "green", line: () => "1.240 msg/min · 8 ms · certificat caduca en 7 dies" },
    { nom: "Firewall IT/OT", sub: "Clúster actiu / passiu", cpu: 18, mem: 36, st: "red", line: () => "Node passiu inactiu · sense redundància (node actiu OK)" },
    { nom: "Túnel VPN", sub: "IPsec site-to-site → AWS", cpu: 46, mem: 39, lat: 180, st: "amber", line: (c) => `Latència alta: ${c.lat} ms (llindar 100 ms)` },
    { nom: "Edge computing", sub: "Processament local · IA càmeres", cpu: 58, mem: 61, st: "green", line: () => "Actiu · inferència IA cada 6 h · 31 events" }
  ];
  let healthAt = new Date();
  const ST_LBL = { green: "Correcte", amber: "Avís", red: "Fallada" };
  const meter = (l, v, warnAt = 75, critAt = 90) => {
    const c = v >= critAt ? "#dc2626" : v >= warnAt ? "#f59e0b" : "#0e7c66";
    return `<div class="meter"><span>${l}</span><i style="--v:${v}%;--c:${c}"></i><em>${v}%</em></div>`;
  };
  function healthInner() {
    const cnt = { green: 0, amber: 0, red: 0 };
    HEALTH.forEach((c) => cnt[c.st]++);
    const hh = `${pad(healthAt.getHours())}:${pad(healthAt.getMinutes())}:${pad(healthAt.getSeconds())}`;
    return `<div class="card-h"><div><h2>Salut del sistema</h2><p>Semàfor dels components clau del núvol, la DMZ i el camp</p></div>
        <div class="hsum"><span class="pill sm p-ok">${cnt.green} correctes</span><span class="pill sm p-warn">${cnt.amber} avís</span><span class="pill sm p-crit">${cnt.red} fallada</span>
          <small>Actualitzat a les ${hh}</small><button class="btn" data-act="health-refresh">Actualitzar</button></div></div>
      <div class="health">${HEALTH.map((c) => `
        <div class="hcomp st-${c.st}">
          <div class="h"><span class="light ${c.st}" title="${ST_LBL[c.st]}" aria-label="${ST_LBL[c.st]}"></span><b>${c.nom}<br><span>${c.sub}</span></b><span class="tag-st c-${c.st === "green" ? "ok" : c.st === "amber" ? "warn" : "crit"}">${ST_LBL[c.st]}</span></div>
          ${meter("CPU", c.cpu)}${meter("Mem.", c.mem)}${c.disc != null ? meter("Disc", c.disc, 75, 90) : ""}
          <span class="stl">${c.line(c)}</span>
        </div>`).join("")}</div>`;
  }
  const origConn = A.pages.connexions;
  A.pages.connexions = () => {
    const html = origConn();
    const card = `<div class="card health-card" id="healthCard">${healthInner()}</div>`;
    const i = html.indexOf('<div class="row">', html.indexOf('<div class="kpis">'));
    return i < 0 ? html + card : html.slice(0, i) + card + "\n    " + html.slice(i);
  };
  A.actions["health-refresh"] = () => {
    const clamp = (v, a, b) => Math.max(a, Math.min(b, Math.round(v)));
    const j = (k) => (Math.random() - 0.5) * 2 * k;
    HEALTH.forEach((c) => {
      c.cpu = clamp(c.cpu + j(6), c.nom === "Gateway passiu" ? 2 : 8, c.nom === "Gateway passiu" ? 9 : 88);
      c.mem = clamp(c.mem + j(3), 12, 88);
      if (c.disc != null) c.disc = clamp(c.disc + (Math.random() < 0.5 ? 0 : 1), 80, 84);
      if (c.lat != null) { c.lat = clamp(c.lat + j(20), 150, 210); }
    });
    healthAt = new Date();
    const el = $("#healthCard");
    if (el) el.innerHTML = healthInner();
    A.toast("Estat de salut actualitzat · 9 components consultats");
  };

  /* =====================================================================
     HU10 · Imatges de camp (lightbox)
     ===================================================================== */
  const THUMBS = ["15:46 · esdeveniment", "12:00 · programada", "06:00 · programada", "ahir 18:00", "ahir 12:00"];
  // Captures recents (les mateixes que mostra la pàgina), de més nova a més antiga
  function recentCaptures(cam) {
    const ci = A.DATA.cameres.indexOf(cam);
    const list = [];
    if (cam.estat !== "off") list.push({ t: "03/12/2026 15:58:41", tipus: "En directe", ia: !!cam.ia, v: ci, src: "viewer" });
    const ts = ["03/12/2026 15:46:12", "03/12/2026 12:00:00", "03/12/2026 06:00:00", "02/12/2026 18:00:00", "02/12/2026 12:00:00"];
    THUMBS.forEach((lbl, i) => list.push({ t: ts[i], tipus: lbl.includes("esdeveniment") ? "Per esdeveniment" : "Programada", ia: !!cam.ia && i < 2, v: i, src: "thumb" + i }));
    return list;
  }
  // Galeria completa: últims 3 dies (programades cada 6 h + esdeveniments)
  function fullGallery(cam) {
    const list = recentCaptures(cam);
    const extra = [["02/12/2026 06:00:00", "Programada"], ["02/12/2026 00:00:00", "Programada"], ["01/12/2026 19:12:37", "Per esdeveniment"], ["01/12/2026 18:00:00", "Programada"],
      ["01/12/2026 12:00:00", "Programada"], ["01/12/2026 06:00:00", "Programada"], ["01/12/2026 00:00:00", "Programada"], ["30/11/2026 18:00:00", "Programada"]];
    extra.forEach(([t, tipus], i) => list.push({ t, tipus, ia: false, v: (i + 2) % 5, src: "g" + i }));
    return list;
  }
  const tsKey = (t) => { const [d, h] = t.split(" "); const [dd, mm, yy] = d.split("/"); return `${yy}${mm}${dd}${h}`; };

  const LB = { open: false, items: [], i: 0, cam: null, title: "" };

  function lbHTML() {
    const it = LB.items[LB.i], c = LB.cam;
    const [d, h] = it.t.split(" ");
    return `<div class="lightbox" id="lightbox" role="dialog" aria-modal="true" aria-label="Imatge de camp ${esc(c.id)}">
      <div class="lb-top">
        <div class="meta"><b>${c.id} · ${c.lloc} · ${LB.title}</b><span>Capturada el ${d} a les ${h} · ${it.tipus}${it.ia ? " · IA: possible estrès hídric 82%" : ""}</span></div>
        <div class="r"><span>${LB.i + 1} / ${LB.items.length}</span><button class="lb-close" data-lb="close" aria-label="Tancar (Esc)" title="Tancar (Esc)">✕</button></div>
      </div>
      <div class="lb-img">
        <button class="nav-btn prev" data-lb="prev" aria-label="Anterior" ${LB.i === 0 ? "disabled" : ""}>‹</button>
        <div>${A.scene(it.ia, it.v)}<span class="ts">${c.id}  ${it.t}</span>${it.ia ? `<span class="ia-tag">IA · Possible estrès hídric 82%</span><span class="ia-box"></span>` : ""}</div>
        <button class="nav-btn next" data-lb="next" aria-label="Següent" ${LB.i === LB.items.length - 1 ? "disabled" : ""}>›</button>
      </div>
      <div class="lb-strip">${LB.items.map((x, k) => `<button class="${k === LB.i ? "on" : ""}" data-lb-i="${k}" title="${x.t} · ${x.tipus}">${A.scene(x.ia, x.v)}${x.ia ? `<span class="tag-ia">IA</span>` : ""}<small>${x.t.slice(0, 5)} ${x.t.slice(11, 16)}</small></button>`).join("")}</div>
      <div class="lb-hint">← → per navegar · Esc per tancar · ordenades cronològicament (de més antiga a més nova)</div>
    </div>`;
  }
  function lbRender() {
    $("#lightbox")?.remove();
    document.body.insertAdjacentHTML("beforeend", lbHTML());
    $("#lightbox .lb-strip button.on")?.scrollIntoView({ block: "nearest", inline: "center" });
  }
  function lbOpen(items, startSrc, title) {
    const cam = A.DATA.cameres.find((x) => x.id === A.state.camSel);
    if (!cam) return;
    LB.cam = cam; LB.title = title;
    LB.items = items.slice().sort((a, b) => tsKey(a.t).localeCompare(tsKey(b.t)));
    const k = LB.items.findIndex((x) => x.src === startSrc);
    LB.i = k >= 0 ? k : LB.items.length - 1;
    LB.open = true;
    document.body.classList.add("lb-open");
    lbRender();
  }
  function lbClose() { LB.open = false; $("#lightbox")?.remove(); document.body.classList.remove("lb-open"); }
  function lbGo(d) { const n = LB.i + d; if (n < 0 || n >= LB.items.length) return; LB.i = n; lbRender(); }

  /* ---------- Clics en fase de captura (abans que app.js) ---------- */
  document.addEventListener("click", (e) => {
    const t = e.target;
    // Lightbox
    if (LB.open && t.closest("#lightbox")) {
      e.stopPropagation();
      const b = t.closest("[data-lb]"), s = t.closest("[data-lb-i]");
      if (b) { const a = b.dataset.lb; if (a === "close") lbClose(); else if (a === "prev") lbGo(-1); else if (a === "next") lbGo(1); }
      else if (s) { LB.i = +s.dataset.lbI; lbRender(); }
      else if (t.id === "lightbox" || t.classList.contains("lb-img")) lbClose(); // clic al fons
      return;
    }
    const page = (location.hash.slice(1) || "dashboard").split("?")[0];
    if (page === "usuaris") {
      if (t.closest('[data-act="invite"]')) { e.stopPropagation(); openModal(inviteModal(), "#iNom"); $("#iRolHint").textContent = rolHint($("#iRol").value); return; }
      const row = t.closest("#userTable .tr:not(.th)");
      if (row) { const u = userFromRow(row); if (u) { e.stopPropagation(); openModal(editModal(u), "#eRol"); } return; }
    }
    if (page === "cameres") {
      if (t.closest('[data-act="gallery"]')) {
        e.stopPropagation();
        const cam = A.DATA.cameres.find((x) => x.id === A.state.camSel);
        lbOpen(fullGallery(cam), null, "Galeria completa");
        return;
      }
      const viewer = t.closest(".viewer");
      if (viewer) {
        // Els controls (pausa, pantalla completa) els gestiona app.js; en pantalla completa no obrim el lightbox
        if (t.closest(".controls") || document.fullscreenElement) return;
        const cam = A.DATA.cameres.find((x) => x.id === A.state.camSel);
        e.stopPropagation();
        lbOpen(recentCaptures(cam), cam.estat === "off" ? "thumb0" : "viewer", "Captures recents");
        return;
      }
      const thumb = t.closest(".thumbs .thumb");
      if (thumb) {
        const i = [...thumb.parentElement.children].indexOf(thumb);
        const cam = A.DATA.cameres.find((x) => x.id === A.state.camSel);
        e.stopPropagation();
        lbOpen(recentCaptures(cam), "thumb" + i, "Captures recents");
      }
    }
  }, true);

  document.addEventListener("keydown", (e) => {
    if (LB.open) {
      if (e.key === "Escape") { e.preventDefault(); lbClose(); }
      else if (e.key === "ArrowLeft") { e.preventDefault(); lbGo(-1); }
      else if (e.key === "ArrowRight") { e.preventDefault(); lbGo(1); }
      return;
    }
    if (e.key === "Escape" && $("#modal")) $("#modal").remove();
  });
  // Si es canvia de pàgina amb el lightbox obert, es tanca
  window.addEventListener("hashchange", () => { if (LB.open) lbClose(); $("#modal")?.remove(); });
})();

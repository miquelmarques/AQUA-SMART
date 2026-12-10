/* AQUA-SMART · panell de login (HU06)
 * Compara PBKDF2(usuari + contrasenya) amb el hash generat pel workflow a partir
 * dels secrets de GitHub. És una barrera de demostració: en una web estàtica el
 * hash és públic i els fitxers continuen sent accessibles per URL directa.
 * Es carrega al <head> (abans que es pinti la pàgina) perquè el panell no es vegi
 * ni un instant abans d'iniciar sessió. */
(() => {
  const root = document.documentElement;
  const KEY = "aquasmart.session";
  const LOCK = "aquasmart.lock";
  const NOTICE = "aquasmart.notice";
  const MAX_TRIES = 5, LOCK_MS = 30000;

  // Sense auth-config.js carregat (undefined) bloquegem; amb null (mode local) l'ometem.
  if (window.AUTH_CONFIG === null) { console.info("AQUA-SMART: login desactivat (mode local, AUTH_CONFIG = null)."); return; }
  const cfg = window.AUTH_CONFIG;
  root.classList.add("locked"); // amaga .app abans del primer pintat
  const cfgOk = !!(cfg && /^[0-9a-f]{32,}$/i.test(cfg.salt || "") && /^[0-9a-f]{64}$/i.test(cfg.hash || "") && cfg.iterations > 0);
  const minutes = (cfg && cfg.sessionMinutes > 0) ? cfg.sessionMinutes : 30;
  const TTL = minutes * 60000;

  // sessionStorage amb alternativa en memòria si el navegador el bloqueja.
  const mem = {};
  const store = {
    get(k) {
      try { const v = sessionStorage.getItem(k); if (v !== null) return JSON.parse(v); } catch { /* sense emmagatzematge */ }
      return k in mem ? mem[k] : null;
    },
    set(k, v) { mem[k] = v; try { sessionStorage.setItem(k, JSON.stringify(v)); } catch { /* només en memòria */ } },
    del(k) { delete mem[k]; try { sessionStorage.removeItem(k); } catch { /* res */ } }
  };
  const onReady = (fn) => (document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", fn, { once: true }) : fn());

  function initials(name) {
    const base = name.split("@")[0].replace(/[._-]+/g, " ").trim();
    const parts = base.split(/\s+/).filter(Boolean);
    return ((parts[0]?.[0] || "") + (parts[1]?.[0] || parts[0]?.[1] || "")).toUpperCase() || "?";
  }
  function showUser(user) {
    const me = document.querySelector(".me");
    if (!me) return;
    const av = me.querySelector(".avatar"), b = me.querySelector("b");
    if (av) av.textContent = initials(user);
    if (b) { b.textContent = user; b.title = user; }
  }

  // Sessió vàlida = usuari + caducitat futura + lligada al hash actual.
  function readSession() {
    const s = store.get(KEY);
    if (!cfgOk || !s || typeof s.user !== "string" || typeof s.exp !== "number" || s.h !== cfg.hash.slice(0, 16) || Date.now() > s.exp) return null;
    return s;
  }
  function touch() { // renova la caducitat per activitat
    const s = readSession();
    if (s) { s.exp = Date.now() + TTL; store.set(KEY, s); }
    return s;
  }
  function logout(notice) {
    store.del(KEY);
    if (notice) store.set(NOTICE, notice);
    location.reload();
  }

  async function derive(user, pass) {
    const enc = new TextEncoder();
    const key = await crypto.subtle.importKey("raw", enc.encode(`${user}\n${pass}`), "PBKDF2", false, ["deriveBits"]);
    const salt = Uint8Array.from(cfg.salt.match(/../g).map((h) => parseInt(h, 16)));
    const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt, iterations: cfg.iterations }, key, 256);
    return [...new Uint8Array(bits)].map((b) => b.toString(16).padStart(2, "0")).join("");
  }
  function same(a, b) { // comparació de temps constant
    if (a.length !== b.length) return false;
    let r = 0; for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
    return r === 0;
  }

  function addLogout() {
    const me = document.querySelector(".me");
    if (!me || me.querySelector(".logout")) return;
    const b = document.createElement("button");
    b.type = "button"; b.className = "logout"; b.title = "Tancar sessió"; b.setAttribute("aria-label", "Tancar sessió");
    b.innerHTML = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5"/><path d="M21 12H9"/></svg>`;
    b.addEventListener("click", () => logout("Has tancat la sessió."));
    me.appendChild(b);
  }

  let watching = false;
  function startSession(user) {
    root.classList.remove("locked");
    onReady(() => { showUser(user); addLogout(); });
    if (watching) return;
    watching = true;
    // Qualsevol activitat renova la sessió; si ja ha caducat, torna al login.
    ["click", "keydown", "touchstart"].forEach((ev) => document.addEventListener(ev, () => { if (!touch()) logout("La sessió ha caducat per inactivitat."); }, { capture: true, passive: true }));
    // Sense activitat: comprovació periòdica i en tornar a la pestanya.
    const check = () => { if (!readSession()) logout("La sessió ha caducat per inactivitat."); };
    setInterval(check, 15000);
    document.addEventListener("visibilitychange", () => { if (!document.hidden) check(); });
  }

  function renderLogin() {
    const wrap = document.createElement("div");
    wrap.className = "login";
    wrap.innerHTML = `
      <div class="login-side">
        <div><b>AQUA-SMART</b><span>Gestió intel·ligent de l'aigua</span></div>
        <div class="login-claim"><h2>Cada gota, mesurada.</h2><p>Sensors IoT, regles de reg automàtiques i alertes en temps real per a les parcel·les de l'explotació.</p></div>
        <small>Projecte Digitalització · ASIX 2n A</small>
      </div>
      <div class="login-main">
        <form class="login-card" id="loginForm" autocomplete="on" novalidate>
          <h1>Inicia sessió</h1>
          <p>Accedeix al panell de control de l'explotació.</p>
          <div class="field"><label for="lUser">Correu o usuari</label><input class="input" id="lUser" name="username" type="text" autocomplete="username" autocapitalize="none" spellcheck="false" required></div>
          <div class="field"><label for="lPass">Contrasenya</label>
            <div class="pass"><input class="input" id="lPass" name="password" type="password" autocomplete="current-password" required>
              <button type="button" id="lShow" aria-controls="lPass" aria-pressed="false">Mostrar</button></div></div>
          <div class="err" id="lErr" role="alert" aria-live="assertive"></div>
          <button class="btn primary block" id="lBtn" type="submit">Entrar</button>
          <small class="login-note">La sessió caduca després de ${minutes} min d'inactivitat.</small>
        </form>
      </div>`;
    document.body.appendChild(wrap);
    const f = wrap.querySelector("#loginForm"), err = wrap.querySelector("#lErr"), btn = wrap.querySelector("#lBtn");
    const u = wrap.querySelector("#lUser"), p = wrap.querySelector("#lPass"), show = wrap.querySelector("#lShow");
    let busy = false, timer = null;

    const notice = store.get(NOTICE);
    if (notice) { err.textContent = notice; store.del(NOTICE); }
    if (!cfgOk) { // auth-config.js no s'ha carregat o està malmès: no deixem entrar
      err.textContent = "No s'ha pogut carregar la configuració d'accés. Contacta amb l'administrador.";
      [u, p, btn].forEach((el) => { el.disabled = true; });
      return;
    }
    u.focus();

    show.addEventListener("click", () => {
      const visible = p.type === "password";
      p.type = visible ? "text" : "password";
      show.textContent = visible ? "Amagar" : "Mostrar";
      show.setAttribute("aria-pressed", String(visible));
    });

    // Bloqueig temporal després de massa intents (compte enrere visible).
    function lockedLeft() { const l = store.get(LOCK); return l && l.until > Date.now() ? l.until - Date.now() : 0; }
    function showLock() {
      clearInterval(timer);
      const tick = () => {
        const left = lockedLeft();
        if (!left) { clearInterval(timer); btn.disabled = false; btn.textContent = "Entrar"; err.textContent = ""; return; }
        btn.disabled = true; btn.textContent = "Bloquejat";
        err.textContent = `Massa intents fallits. Torna-ho a provar d'aquí a ${Math.ceil(left / 1000)} s.`;
      };
      tick(); timer = setInterval(tick, 1000);
    }
    if (lockedLeft()) showLock();

    f.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (busy || lockedLeft()) return;
      err.textContent = "";
      const user = u.value.trim().normalize("NFC").toLowerCase(), pass = p.value.normalize("NFC");
      if (!user || !pass) { err.textContent = "Introdueix l'usuari i la contrasenya."; return; }
      if (!window.crypto?.subtle) { err.textContent = "El navegador no pot verificar l'accés (cal obrir la web per HTTPS)."; return; }
      busy = true; btn.disabled = true; btn.textContent = "Comprovant…";
      let ok = false;
      try { ok = same(await derive(user, pass), cfg.hash.toLowerCase()); } catch { ok = false; }
      busy = false; btn.disabled = false; btn.textContent = "Entrar";
      if (ok) {
        store.del(LOCK);
        const shown = u.value.trim();
        store.set(KEY, { user: shown, exp: Date.now() + TTL, h: cfg.hash.slice(0, 16) });
        wrap.remove();
        startSession(shown);
        return;
      }
      const lock = store.get(LOCK) || { n: 0, until: 0 };
      lock.n = (lock.n || 0) + 1;
      if (lock.n >= MAX_TRIES) { lock.until = Date.now() + LOCK_MS; lock.n = 0; }
      store.set(LOCK, lock);
      p.value = "";
      if (lock.until > Date.now()) { showLock(); }
      else { err.textContent = "Usuari o contrasenya incorrectes."; p.focus(); } // missatge genèric (HU06)
    });
  }

  const s = touch();
  if (s) startSession(s.user);
  else { store.del(KEY); onReady(renderLogin); }
})();

/* AQUA-SMART · panell de login (HU06)
 * Compara PBKDF2(usuari + contrasenya) amb el hash generat pel workflow a partir
 * dels secrets de GitHub. És una barrera de demostració: en una web estàtica els
 * fitxers continuen sent accessibles per URL directa. */
(() => {
  const cfg = window.AUTH_CONFIG;
  const KEY = "aquasmart.session";
  const LOCK = "aquasmart.lock";
  const store = {
    get(k) { try { return JSON.parse(sessionStorage.getItem(k)); } catch { return null; } },
    set(k, v) { try { sessionStorage.setItem(k, JSON.stringify(v)); } catch { /* sense emmagatzematge */ } },
    del(k) { try { sessionStorage.removeItem(k); } catch { /* res */ } }
  };
  const root = document.documentElement;

  function initials(name) {
    const base = name.split("@")[0].replace(/[._-]+/g, " ").trim();
    const parts = base.split(/\s+/);
    return ((parts[0]?.[0] || "") + (parts[1]?.[0] || parts[0]?.[1] || "")).toUpperCase();
  }
  function showUser(user) {
    const me = document.querySelector(".me");
    if (!me) return;
    me.querySelector(".avatar").textContent = initials(user);
    me.querySelector("b").textContent = user;
  }

  function validSession() {
    const s = store.get(KEY);
    if (!s || Date.now() > s.exp) { store.del(KEY); return null; }
    s.exp = Date.now() + cfg.sessionMinutes * 60000; // renova per activitat
    store.set(KEY, s);
    return s;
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
    b.className = "logout"; b.title = "Tancar sessió"; b.setAttribute("aria-label", "Tancar sessió");
    b.innerHTML = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5"/><path d="M21 12H9"/></svg>`;
    b.addEventListener("click", () => { store.del(KEY); location.reload(); });
    me.appendChild(b);
  }

  function renderLogin() {
    root.classList.add("locked");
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
          <div class="field"><label for="lUser">Correu o usuari</label><input class="input" id="lUser" name="username" autocomplete="username" required></div>
          <div class="field"><label for="lPass">Contrasenya</label>
            <div class="pass"><input class="input" id="lPass" name="password" type="password" autocomplete="current-password" required>
              <button type="button" id="lShow" aria-label="Mostrar contrasenya">Mostrar</button></div></div>
          <div class="err" id="lErr" role="alert"></div>
          <button class="btn primary block" id="lBtn" type="submit">Entrar</button>
          <small class="login-note">La sessió caduca després de ${cfg.sessionMinutes} min d'inactivitat.</small>
        </form>
      </div>`;
    document.body.appendChild(wrap);
    const f = wrap.querySelector("#loginForm"), err = wrap.querySelector("#lErr"), btn = wrap.querySelector("#lBtn");
    const u = wrap.querySelector("#lUser"), p = wrap.querySelector("#lPass");
    u.focus();
    wrap.querySelector("#lShow").addEventListener("click", (e) => {
      const show = p.type === "password"; p.type = show ? "text" : "password"; e.target.textContent = show ? "Amagar" : "Mostrar";
    });
    f.addEventListener("submit", async (e) => {
      e.preventDefault();
      err.textContent = "";
      const lock = store.get(LOCK) || { n: 0, until: 0 };
      if (Date.now() < lock.until) { err.textContent = `Massa intents. Torna-ho a provar d'aquí a ${Math.ceil((lock.until - Date.now()) / 1000)} s.`; return; }
      const user = u.value.trim().toLowerCase(), pass = p.value;
      if (!user || !pass) { err.textContent = "Introdueix l'usuari i la contrasenya."; return; }
      btn.disabled = true; btn.textContent = "Comprovant…";
      let ok = false;
      try { ok = same(await derive(user, pass), cfg.hash); } catch { err.textContent = "El navegador no permet verificar la sessió (cal HTTPS)."; }
      btn.disabled = false; btn.textContent = "Entrar";
      if (ok) {
        store.del(LOCK);
        store.set(KEY, { user: u.value.trim(), exp: Date.now() + cfg.sessionMinutes * 60000 });
        wrap.remove(); root.classList.remove("locked"); showUser(u.value.trim()); addLogout();
      } else if (!err.textContent) {
        lock.n++; if (lock.n >= 5) { lock.until = Date.now() + 30000; lock.n = 0; }
        store.set(LOCK, lock);
        err.textContent = "Usuari o contrasenya incorrectes."; // missatge genèric (HU06)
        p.value = ""; p.focus();
      }
    });
  }

  if (!cfg) { console.info("AQUA-SMART: login desactivat (mode local, sense AUTH_CONFIG)."); return; }
  const s = validSession();
  if (s) {
    document.addEventListener("DOMContentLoaded", () => { showUser(s.user); addLogout(); });
    // caducitat per inactivitat
    ["click", "keydown"].forEach((ev) => document.addEventListener(ev, () => { if (!validSession()) location.reload(); }));
  } else {
    root.classList.add("locked");
    document.addEventListener("DOMContentLoaded", renderLogin);
  }
})();

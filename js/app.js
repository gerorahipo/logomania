/* ============================================================
   LogoMania — Application (routeur SPA + écrans + HUD)
   ============================================================ */
(function () {
  const { CATALOG, CATALOG_BY_ID } = window.LogoData;
  const DB = window.LogoDB;
  const app = document.getElementById('app');

  const LEVELS_PER_CAT = 5;
  const MODES = {
    letters: { label: 'Lettres', mod: () => window.LogoModes.letters,
      icon: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M5 4h14v3h-2V6H6v1H4V4zm6 1h2v14h2v2H9v-2h2V5z"/></svg>' },
    puzzle: { label: 'Puzzle', mod: () => window.LogoModes.puzzle,
      icon: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M10 3h4v3a2 2 0 104 0V3h3v4h-.5a2 2 0 100 4H21v6h-4v-.5a2 2 0 10-4 0V21H7v-4h.5a2 2 0 100-4H7V7h3V3z"/></svg>' },
  };

  let state = { screen: 'home' };

  // ---------- Icônes ----------
  const I = {
    heart: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 21s-7-4.35-9.5-8.5C.5 8.5 3 5 6.5 5 9 5 12 8 12 8s3-3 5.5-3C21 5 23.5 8.5 21.5 12.5 19 16.65 12 21 12 21z"/></svg>',
    coin: '<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="12" r="10"/><text x="12" y="16" font-size="12" font-weight="900" text-anchor="middle" fill="#fff" font-family="Baloo 2">₵</text></svg>',
    star: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l3 6.5 7 .6-5.3 4.6 1.7 6.8L12 17l-6.1 3.5 1.7-6.8L2.3 9.1l7-.6L12 2z"/></svg>',
    starOff: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2l3 6.5 7 .6-5.3 4.6 1.7 6.8L12 17l-6.1 3.5 1.7-6.8L2.3 9.1l7-.6L12 2z"/></svg>',
    back: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M15 5l-7 7 7 7-1.5 1.5L5 12l8.5-8.5z"/></svg>',
    lock: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M6 10V8a6 6 0 1112 0v2h1a1 1 0 011 1v9a1 1 0 01-1 1H5a1 1 0 01-1-1v-9a1 1 0 011-1h1zm2 0h8V8a4 4 0 10-8 0v2z"/></svg>',
  };

  // ---------- HUD ----------
  async function hud() {
    const p = await DB.getPlayer();
    const ms = DB.msToNextLife(p);
    const timer = ms > 0 ? `<small>${Math.ceil(ms / 60000)}m</small>` : '';
    return `<header class="hud">
      <div class="hud__brand">Logo<span>Mania</span></div>
      <div class="hud__spacer"></div>
      <div class="pill pill--lives" title="Vies">${I.heart}${p.lives}${timer}</div>
      <div class="pill pill--coins" title="Pièces">${I.coin}${p.coins}</div>
    </header>`;
  }

  function stars(n) {
    return `<span class="stars">${[1, 2, 3].map(i => i <= n ? I.star : I.starOff).join('')}</span>`;
  }

  // ---------- Navigation ----------
  function go(screen, params = {}) { state = { screen, ...params }; render(); }
  window.LogoApp = { go };

  async function render() {
    const head = await hud();
    let body = '';
    switch (state.screen) {
      case 'home': body = await homeScreen(); break;
      case 'categories': body = await categoriesScreen(); break;
      case 'levels': body = await levelsScreen(); break;
      case 'play': return playScreen(head); // gère son propre rendu
    }
    app.innerHTML = head + body + tabbar();
    bindTabbar();
    if (state.screen === 'home') bindHome();
    if (state.screen === 'categories') bindCategories();
    if (state.screen === 'levels') bindLevels();
  }

  // ---------- Écran : Accueil ----------
  async function homeScreen() {
    const canBonus = await DB.dailyBonusAvailable();
    return `<main class="screen">
      <div class="mt center">
        <h1 class="hero-title">Logo<span>Mania</span></h1>
        <p class="hero-sub">Devine la marque · marques 🇨🇮 & du monde</p>
      </div>

      ${canBonus ? `<button class="btn btn--accent btn--block mt" id="bonus">
        ${I.coin} Récupérer le bonus quotidien (+${DB.ECON.DAILY_BONUS})</button>` : ''}

      <p class="section-title">Choisis un mode</p>
      <div class="stack">
        <button class="btn btn--primary btn--lg btn--block mode-btn" data-mode="letters">
          ${MODES.letters.icon} Lettres à assembler</button>
        <button class="btn btn--secondary btn--lg btn--block mode-btn" data-mode="puzzle">
          ${MODES.puzzle.icon} Puzzle rotation</button>
      </div>

      <div class="card mt">
        <p class="muted center" style="font-size:14px">Reconstitue le nom des marques ou fais pivoter
        les pièces des logos. Vies et pièces sont partagées entre les deux modes.</p>
      </div>
    </main>`;
  }
  function bindHome() {
    document.querySelectorAll('.mode-btn').forEach(b =>
      b.onclick = () => go('categories', { mode: b.dataset.mode }));
    const bonus = document.getElementById('bonus');
    if (bonus) bonus.onclick = async () => { await DB.claimDailyBonus(); toast(`+${DB.ECON.DAILY_BONUS} pièces !`); render(); };
  }

  // ---------- Écran : Catégories ----------
  async function categoriesScreen() {
    const prog = await DB.allProgress(state.mode);
    const byCat = Object.fromEntries(prog.map(p => [p.cat, p]));
    const cards = CATALOG.map((cat, idx) => {
      const p = byCat[cat.id];
      const done = p ? Object.values(p.stars).filter(Boolean).length : 0;
      // Déblocage : 1ère catégorie ouverte ; suivantes ouvertes si la précédente
      // a au moins 1 niveau terminé.
      const prevDone = idx === 0 || (byCat[CATALOG[idx - 1].id]?.level > 1);
      const locked = !prevDone;
      return `<button class="cat-card" data-cat="${cat.id}" ${locked ? 'disabled' : ''}
        style="background:linear-gradient(160deg, ${cat.color}, ${shade(cat.color)})">
        <div class="cat-card__icon">${cat.icon}</div>
        <div>
          <div class="cat-card__name">${cat.name}</div>
          <div class="cat-card__meta">${done}/${LEVELS_PER_CAT} niveaux</div>
        </div>
        ${locked ? `<div class="cat-card__lock">${I.lock}</div>` : ''}
      </button>`;
    }).join('');
    return `<main class="screen">
      <div class="row mt">
        <button class="icon-btn" id="back">${I.back}</button>
        <h2 style="font-size:24px">Mode ${MODES[state.mode].label}</h2>
      </div>
      <p class="section-title">Catégories</p>
      <div class="bento">${cards}</div>
    </main>`;
  }
  function bindCategories() {
    document.getElementById('back').onclick = () => go('home');
    document.querySelectorAll('.cat-card').forEach(b =>
      b.onclick = () => go('levels', { mode: state.mode, cat: b.dataset.cat }));
  }

  // ---------- Écran : Niveaux ----------
  async function levelsScreen() {
    const cat = CATALOG_BY_ID[state.cat];
    const pr = await DB.getProgress(state.mode, state.cat);
    const nodes = [];
    for (let lvl = 1; lvl <= LEVELS_PER_CAT; lvl++) {
      const st = pr.stars[lvl] || 0;
      let cls = 'level-node';
      if (st > 0) cls += ' level-node--done';
      else if (lvl === pr.level) cls += ' level-node--current';
      else if (lvl > pr.level) cls += ' level-node--locked';
      const locked = lvl > pr.level;
      nodes.push(`<button class="${cls}" data-lvl="${lvl}" ${locked ? 'disabled' : ''}>
        ${st > 0 ? '' : (locked ? I.lock : lvl)}${st > 0 ? lvl : ''}${st > 0 ? stars(st) : ''}</button>`);
    }
    return `<main class="screen">
      <div class="row mt">
        <button class="icon-btn" id="back">${I.back}</button>
        <h2 style="font-size:24px">${cat.name}</h2>
      </div>
      <p class="section-title">Niveaux · difficulté croissante</p>
      <div class="levels">${nodes.join('')}</div>
    </main>`;
  }
  function bindLevels() {
    document.getElementById('back').onclick = () => go('categories', { mode: state.mode });
    document.querySelectorAll('.level-node').forEach(b => {
      if (b.disabled) return;
      b.onclick = () => go('play', { mode: state.mode, cat: state.cat, level: +b.dataset.lvl });
    });
  }

  // ---------- Écran : Jeu ----------
  function pickBrand(mode, cat, level) {
    const modImpl = MODES[mode].mod();
    const pool = CATALOG_BY_ID[cat].brands.filter(modImpl.eligible);
    return pool[(level - 1) % pool.length];
  }

  async function playScreen(head) {
    const p = await DB.getPlayer();
    if (p.lives <= 0) return outOfLives();

    const brand = pickBrand(state.mode, state.cat, state.level);
    app.innerHTML = head + `<main class="screen">
      <div class="row between mt mb">
        <button class="icon-btn" id="back">${I.back}</button>
        <span class="muted">${CATALOG_BY_ID[state.cat].name} · Niv. ${state.level}</span>
      </div>
      <div id="game"></div>
    </main>`;
    document.getElementById('back').onclick = () => go('levels', { mode: state.mode, cat: state.cat });

    const api = {
      async win({ stars: s }) {
        await DB.addCoins(DB.ECON.COINS_PER_WIN);
        await DB.saveLevelResult(state.mode, state.cat, state.level, s);
        winModal(s);
      },
      async wrong() {
        const pl = await DB.loseLife();
        await refreshHud();
        if (pl.lives <= 0) setTimeout(outOfLives, 500);
        else toast('Raté ! -1 vie');
      },
      async buyHint() {
        const r = await DB.spendCoins(DB.ECON.HINT_COST);
        if (!r) { toast('Pas assez de pièces'); return false; }
        await refreshHud();
        return true;
      },
    };
    MODES[state.mode].mod().render(document.getElementById('game'), { brand, level: state.level, api });
  }

  async function refreshHud() {
    const h = await hud();
    const cur = app.querySelector('.hud');
    if (cur) cur.outerHTML = h;
  }

  // ---------- Modales ----------
  function winModal(s) {
    const next = state.level < LEVELS_PER_CAT;
    overlay(`<h2>Bravo ! 🎉</h2>
      <div class="row" style="justify-content:center;gap:6px;margin-bottom:8px;color:var(--gold)">
        ${[1,2,3].map(i => `<span style="width:38px;height:38px">${i <= s ? I.star : I.starOff}</span>`).join('')}
      </div>
      <p>+${DB.ECON.COINS_PER_WIN} pièces</p>
      ${next ? `<button class="btn btn--primary btn--block" id="mnext">Niveau suivant</button>` : `<p class="muted">Catégorie terminée dans ce mode !</p>`}
      <button class="btn btn--ghost btn--block" id="mmap">Carte des niveaux</button>`, () => {
      const nx = document.getElementById('mnext');
      if (nx) nx.onclick = () => { closeOverlay(); go('play', { mode: state.mode, cat: state.cat, level: state.level + 1 }); };
      document.getElementById('mmap').onclick = () => { closeOverlay(); go('levels', { mode: state.mode, cat: state.cat }); };
    });
  }

  async function outOfLives() {
    const p = await DB.getPlayer();
    const ms = DB.msToNextLife(p);
    overlay(`<h2>Plus de vies</h2>
      <p>Prochaine vie dans ~${Math.ceil(ms / 60000)} min.<br>Les vies remontent aussi au max chaque jour.</p>
      <button class="btn btn--primary btn--block" id="mhome">Retour à l'accueil</button>`, () => {
      document.getElementById('mhome').onclick = () => { closeOverlay(); go('home'); };
    });
  }

  // ---------- Tabbar ----------
  function tabbar() {
    const t = (id, label, icon) =>
      `<button class="tab ${state.screen === id ? 'tab--active' : ''}" data-tab="${id}">${icon}<span>${label}</span></button>`;
    return `<nav class="tabbar">
      ${t('home', 'Accueil', '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 3l9 8h-3v9h-4v-6h-4v6H6v-9H3l9-8z"/></svg>')}
      ${t('letters', 'Lettres', MODES.letters.icon)}
      ${t('puzzle', 'Puzzle', MODES.puzzle.icon)}
    </nav>`;
  }
  function bindTabbar() {
    document.querySelectorAll('.tab').forEach(b => b.onclick = () => {
      const id = b.dataset.tab;
      if (id === 'home') go('home');
      else go('categories', { mode: id });
    });
  }

  // ---------- Helpers UI ----------
  function toast(msg) {
    const el = document.createElement('div');
    el.className = 'toast'; el.textContent = msg;
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 1600);
  }
  function overlay(html, bind) {
    closeOverlay();
    const o = document.createElement('div');
    o.className = 'overlay'; o.id = 'overlay';
    o.innerHTML = `<div class="modal pop">${html}</div>`;
    document.body.appendChild(o);
    if (bind) bind();
  }
  function closeOverlay() { const o = document.getElementById('overlay'); if (o) o.remove(); }

  function shade(hex) {
    // assombrit une couleur hex pour le dégradé de carte
    const c = hex.replace('#', '');
    const n = parseInt(c, 16);
    const r = Math.max(0, ((n >> 16) & 255) - 40);
    const g = Math.max(0, ((n >> 8) & 255) - 40);
    const b = Math.max(0, (n & 255) - 40);
    return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, '0')}`;
  }

  // ---------- Boot ----------
  render();
})();

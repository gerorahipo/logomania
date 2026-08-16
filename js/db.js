/* ============================================================
   LogoMania — Stockage local (IndexedDB via Dexie) + Économie
   Tout est local à l'appareil (PRD §7, §9 : pas de cloud).
   ============================================================ */

const db = new Dexie('logomania');
db.version(1).stores({
  // progression par (mode, catégorie) : niveau atteint + étoiles par niveau
  progress: '[mode+cat], mode, cat',
  // état joueur (singleton id=1)
  player: 'id',
});

// ---- Constantes d'économie (PRD §6, valeurs indicatives à équilibrer) ----
const ECON = {
  MAX_LIVES: 3,
  LIFE_REGEN_MS: 30 * 60 * 1000, // 1 vie / 30 min
  COINS_PER_WIN: 5,
  DAILY_BONUS: 20,
  HINT_COST: 10,
};

function todayKey() {
  return new Date().toISOString().slice(0, 10); // AAAA-MM-JJ
}

// Charge (ou initialise) l'état joueur, en appliquant régén + resets temporels.
async function getPlayer() {
  let p = await db.player.get(1);
  if (!p) {
    p = {
      id: 1,
      lives: ECON.MAX_LIVES,
      coins: 30,
      lastLifeAt: Date.now(),  // référence de régénération
      lastDailyReset: todayKey(),
      lastDailyBonus: null,
    };
    await db.player.put(p);
  }
  return applyTime(p);
}

// Applique la régénération temporelle + le reset quotidien des vies.
async function applyTime(p) {
  const now = Date.now();
  let changed = false;

  // Régénération : 1 vie toutes les LIFE_REGEN_MS, plafonnée à MAX_LIVES.
  if (p.lives < ECON.MAX_LIVES) {
    const elapsed = now - p.lastLifeAt;
    const gained = Math.floor(elapsed / ECON.LIFE_REGEN_MS);
    if (gained > 0) {
      p.lives = Math.min(ECON.MAX_LIVES, p.lives + gained);
      p.lastLifeAt = p.lives >= ECON.MAX_LIVES ? now : p.lastLifeAt + gained * ECON.LIFE_REGEN_MS;
      changed = true;
    }
  } else {
    p.lastLifeAt = now;
  }

  // Reset quotidien : les vies remontent au max chaque jour (PRD §6.1).
  const today = todayKey();
  if (p.lastDailyReset !== today) {
    p.lives = ECON.MAX_LIVES;
    p.lastDailyReset = today;
    p.lastLifeAt = now;
    changed = true;
  }

  if (changed) await db.player.put(p);
  return p;
}

// Temps restant (ms) avant la prochaine vie régénérée, ou 0 si plein.
function msToNextLife(p) {
  if (p.lives >= ECON.MAX_LIVES) return 0;
  return Math.max(0, ECON.LIFE_REGEN_MS - (Date.now() - p.lastLifeAt));
}

async function loseLife() {
  const p = await getPlayer();
  if (p.lives > 0) {
    if (p.lives === ECON.MAX_LIVES) p.lastLifeAt = Date.now(); // démarre le timer
    p.lives -= 1;
    await db.player.put(p);
  }
  return p;
}

async function addCoins(n) {
  const p = await getPlayer();
  p.coins += n;
  await db.player.put(p);
  return p;
}

async function spendCoins(n) {
  const p = await getPlayer();
  if (p.coins < n) return null;
  p.coins -= n;
  await db.player.put(p);
  return p;
}

// Bonus quotidien : disponible une fois par jour.
async function dailyBonusAvailable() {
  const p = await getPlayer();
  return p.lastDailyBonus !== todayKey();
}
async function claimDailyBonus() {
  const p = await getPlayer();
  if (p.lastDailyBonus === todayKey()) return null;
  p.coins += ECON.DAILY_BONUS;
  p.lastDailyBonus = todayKey();
  await db.player.put(p);
  return p;
}

// ---- Progression ----
async function getProgress(mode, cat) {
  return (await db.progress.get([mode, cat])) || { mode, cat, level: 1, stars: {} };
}
async function saveLevelResult(mode, cat, level, stars) {
  const pr = await getProgress(mode, cat);
  pr.stars[level] = Math.max(pr.stars[level] || 0, stars);
  pr.level = Math.max(pr.level, level + 1); // débloque le suivant
  await db.progress.put(pr);
  return pr;
}
async function allProgress(mode) {
  return db.progress.where('mode').equals(mode).toArray();
}

window.LogoDB = {
  db, ECON, getPlayer, applyTime, msToNextLife, loseLife, addCoins, spendCoins,
  dailyBonusAvailable, claimDailyBonus, getProgress, saveLevelResult, allProgress,
};

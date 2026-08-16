/* ============================================================
   LogoMania — Mode 1 : Lettres à assembler (PRD §5.2)
   Difficulté croissante = nombre de lettres pièges ajoutées.
   ============================================================ */
(function () {
  const ALPHA = 'AZERTYUIOPQSDFGHJKLMWXCVBN';

  // Nombre de lettres pièges selon le niveau (1..5).
  function decoyCount(level) { return [2, 3, 4, 5, 6][Math.min(level - 1, 4)]; }

  function shuffle(a) {
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  // brand: {name, svg}; solution = lettres A-Z sans accents ni espaces.
  function normalize(name) {
    return name.toUpperCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
      .replace(/[^A-Z]/g, '');
  }

  // Construit le layout des slots (avec espaces d'origine) mappés à la solution.
  function buildSlots(name) {
    const slots = [];
    let solIdx = 0;
    for (const ch of name.toUpperCase()) {
      const n = ch.normalize('NFD').replace(/[̀-ͯ]/g, '');
      if (/[A-Z]/.test(n)) { slots.push({ type: 'letter', sol: solIdx++ }); }
      else if (n === ' ') { slots.push({ type: 'space' }); }
      // ignore ponctuation (ex. "Canal+") -> pas de slot
    }
    return slots;
  }

  function render(root, { brand, level, api }) {
    const solution = normalize(brand.name);
    const slots = buildSlots(brand.name);

    // Banque : lettres solution + pièges, mélangées
    const decoys = [];
    const nD = decoyCount(level);
    for (let i = 0; i < nD; i++) decoys.push(ALPHA[Math.floor(Math.random() * ALPHA.length)]);
    const bank = shuffle([...solution.split(''), ...decoys].map((ch, i) => ({ id: i, ch })));

    // État : quelle lettre remplit quel slot
    const filled = new Array(solution.length).fill(null); // {tileId, ch}
    const revealed = new Set(); // slots révélés par indice

    root.innerHTML = `
      <div class="stage pop" aria-label="Logo à deviner">${brand.svg}</div>
      <div class="answer-slots" id="slots"></div>
      <div class="letter-bank" id="bank"></div>
      <div class="row between mt">
        <button class="btn btn--ghost" id="hint">
          <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><path d="M9 21h6v-1H9v1zm3-19a7 7 0 00-4 12.7V17h8v-2.3A7 7 0 0012 2z"/></svg>
          Indice · ${window.LogoDB.ECON.HINT_COST}
        </button>
        <button class="btn btn--ghost" id="clear">Effacer</button>
      </div>`;

    const slotsEl = root.querySelector('#slots');
    const bankEl = root.querySelector('#bank');

    function firstEmpty() { return filled.findIndex((v, i) => v === null && !revealed.has(i)); }

    function drawSlots() {
      slotsEl.innerHTML = '';
      slots.forEach(s => {
        const d = document.createElement('div');
        if (s.type === 'space') { d.className = 'slot slot--space'; slotsEl.appendChild(d); return; }
        d.className = 'slot';
        if (revealed.has(s.sol)) { d.classList.add('slot--revealed'); d.textContent = solution[s.sol]; }
        else if (filled[s.sol]) { d.classList.add('slot--filled'); d.textContent = filled[s.sol].ch; }
        d.onclick = () => { if (filled[s.sol] && !revealed.has(s.sol)) removeAt(s.sol); };
        slotsEl.appendChild(d);
      });
    }

    function drawBank() {
      bankEl.innerHTML = '';
      bank.forEach(t => {
        const b = document.createElement('button');
        b.className = 'tile';
        b.textContent = t.ch;
        if (filled.some(f => f && f.tileId === t.id)) b.classList.add('tile--used');
        b.onclick = () => place(t);
        bankEl.appendChild(b);
      });
    }

    function place(tile) {
      const idx = firstEmpty();
      if (idx === -1) return;
      filled[idx] = { tileId: tile.id, ch: tile.ch };
      drawSlots(); drawBank();
      checkComplete();
    }
    function removeAt(solIdx) { filled[solIdx] = null; drawSlots(); drawBank(); }

    function currentGuess() {
      return solution.split('').map((c, i) => revealed.has(i) ? c : (filled[i]?.ch || '')).join('');
    }

    function checkComplete() {
      const done = solution.split('').every((c, i) => revealed.has(i) || filled[i]);
      if (!done) return;
      if (currentGuess() === solution) {
        slotsEl.classList.add('pop');
        api.win({ stars: revealed.size === 0 ? 3 : revealed.size === 1 ? 2 : 1 });
      } else {
        slotsEl.classList.remove('shake'); void slotsEl.offsetWidth; slotsEl.classList.add('shake');
        api.wrong();
        // vide les lettres non révélées pour réessayer
        for (let i = 0; i < filled.length; i++) if (!revealed.has(i)) filled[i] = null;
        setTimeout(() => { drawSlots(); drawBank(); }, 400);
      }
    }

    root.querySelector('#clear').onclick = () => {
      for (let i = 0; i < filled.length; i++) if (!revealed.has(i)) filled[i] = null;
      drawSlots(); drawBank();
    };

    root.querySelector('#hint').onclick = async () => {
      const ok = await api.buyHint();
      if (!ok) return;
      // révèle la première lettre non encore révélée
      const idx = solution.split('').findIndex((c, i) => !revealed.has(i));
      if (idx === -1) return;
      revealed.add(idx);
      filled[idx] = null;
      drawSlots(); drawBank();
      checkComplete();
    };

    drawSlots();
    drawBank();
  }

  window.LogoModes = window.LogoModes || {};
  window.LogoModes.letters = { render, eligible: () => true };
})();

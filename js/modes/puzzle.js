/* ============================================================
   LogoMania — Mode 2 : Puzzle rotation (PRD §5.3)
   Pièces bien placées, orientation aléatoire. Rotation 90°/tap.
   Grille : 2×2 → 3×3 → 4×4 selon le niveau.
   Le nom de la marque est affiché (le joueur sait quoi reconstituer).
   ============================================================ */
(function () {
  function gridFor(level) { return level <= 2 ? 2 : level <= 4 ? 3 : 4; }

  function render(root, { brand, level, api }) {
    const n = gridFor(level);
    const total = n * n;
    // rotation cible = 0 ; on tire une rotation initiale non nulle par pièce
    const rot = [];
    for (let i = 0; i < total; i++) {
      let r = (Math.floor(Math.random() * 3) + 1) * 90; // 90,180,270
      rot.push(r);
    }

    root.innerHTML = `
      <p class="center muted mb">Reconstitue le logo</p>
      <h2 class="center" style="font-size:28px;color:var(--primary-dark);margin-bottom:14px">${brand.name}</h2>
      <div class="puzzle-grid" id="grid" style="grid-template-columns:repeat(${n},1fr)"></div>
      <p class="center muted mt">Tape une pièce pour la faire pivoter (90°)</p>`;

    const grid = root.querySelector('#grid');
    // SVG -> data URI : sert de background, chaque pièce montre un crop.
    const uri = `url("data:image/svg+xml;utf8,${encodeURIComponent(brand.svg)}")`;

    for (let i = 0; i < total; i++) {
      const r = Math.floor(i / n), c = i % n;
      const piece = document.createElement('button');
      piece.className = 'puzzle-piece';
      piece.setAttribute('aria-label', `Pièce ${i + 1}`);
      const inner = document.createElement('div');
      inner.className = 'piece-rot';
      // Layer = taille de la pièce ; background = logo entier (n×), positionné
      // pour n'afficher que la portion (c,r). Rotation autour du centre de la pièce.
      Object.assign(inner.style, {
        width: '100%', height: '100%',
        backgroundImage: uri,
        backgroundRepeat: 'no-repeat',
        backgroundSize: `${n * 100}% ${n * 100}%`,
        backgroundPosition: `${(c / (n - 1)) * 100}% ${(r / (n - 1)) * 100}%`,
        transform: `rotate(${rot[i]}deg)`,
        transition: 'transform .2s cubic-bezier(.34,1.56,.64,1)',
      });
      piece.appendChild(inner);
      piece.onclick = () => {
        rot[i] = (rot[i] + 90) % 360;
        inner.style.transform = `rotate(${rot[i]}deg)`;
        piece.classList.toggle('puzzle-piece--ok', rot[i] === 0);
        check();
      };
      grid.appendChild(piece);
    }

    let solved = false;
    function check() {
      if (solved) return;
      if (rot.every(r => r === 0)) {
        solved = true;
        grid.classList.add('pop');
        // étoiles selon efficacité : ici 3 par défaut (mode sans échec dur)
        setTimeout(() => api.win({ stars: 3 }), 300);
      }
    }
  }

  // Éligibilité : exclut les logos marqués puzzle:false (PRD point 11).
  function eligible(brand) { return brand.puzzle !== false; }

  window.LogoModes = window.LogoModes || {};
  window.LogoModes.puzzle = { render, eligible };
})();

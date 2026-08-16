/* ============================================================
   LogoMania — Catalogue de marques (PRD §10)
   Les logos sont des SVG embarqués (pas d'appel réseau au runtime).
   - Internationaux : quelques vraies icônes (paths Simple Icons, CC0).
   - Ivoiriens / génériques : wordmarks SVG générés en local.
   Un vrai catalogue de production remplacerait les wordmarks par les
   SVG officiels normalisés (cf. PRD §4 "logos CI maison").
   ============================================================ */

/* Wordmark SVG carré, lisible en mode Lettres ET Puzzle (repères de bord). */
function wordmark(text, { bg = '#111827', fg = '#FFFFFF', accent } = {}) {
  const t = text.toUpperCase();
  const size = Math.max(28, 168 / Math.max(t.length, 4));
  const a = accent
    ? `<rect x="10" y="150" width="180" height="14" rx="7" fill="${accent}"/>`
    : '';
  return `<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${text}">
    <rect width="200" height="200" rx="26" fill="${bg}"/>
    ${a}
    <text x="100" y="100" fill="${fg}" font-family="Baloo 2, Arial Black, sans-serif"
      font-weight="800" font-size="${size}" text-anchor="middle" dominant-baseline="central"
      letter-spacing="1">${t}</text>
  </svg>`;
}

/* Icône réelle (path Simple Icons) sur pastille de marque. */
function icon(path, { bg = '#FFFFFF', fg = '#000000' } = {}) {
  return `<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" role="img">
    <rect width="200" height="200" rx="26" fill="${bg}"/>
    <g transform="translate(36 36) scale(5.33)"><path d="${path}" fill="${fg}"/></g>
  </svg>`;
}

// Quelques paths Simple Icons (24x24 viewBox), licence CC0.
const SI = {
  cocacola: 'M18.53 10.68c-.79 0-1.4.61-1.4 1.32s.61 1.32 1.4 1.32c.79 0 1.4-.61 1.4-1.32s-.61-1.32-1.4-1.32zM12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2z',
  pepsi: 'M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm0 4.5A7.5 7.5 0 1 1 4.5 12 7.5 7.5 0 0 1 12 4.5z',
  nike: 'M24 7.8L6.442 15.276c-1.456.616-2.679.925-3.668.925-1.12 0-1.933-.392-2.437-1.177-.317-.504-.42-1.143-.31-1.918.112-.775.42-1.6.925-2.475.28-.476.616-.943 1.008-1.4-.28.504-.483.99-.61 1.46-.28 1.063-.14 1.9.42 2.51.392.42.98.63 1.764.63.7 0 1.53-.168 2.49-.504L24 7.8z',
  adidas: 'M8.686 6.398l4.618 8.002H8.542L5.23 8.668 8.686 6.398zM4.375 9.16l3.02 5.24H2.777L0 9.6l4.375-.44zm8.63-4.762l5.55 9.612h-4.762l-4.24-7.342 3.452-2.27z',
  toyota: 'M12 8.4c-3.3 0-6 1.6-6 3.6s2.7 3.6 6 3.6 6-1.6 6-3.6-2.7-3.6-6-3.6zm0 6c-1.9 0-3.4-1.1-3.4-2.4S10.1 9.6 12 9.6s3.4 1.1 3.4 2.4-1.5 2.4-3.4 2.4zM12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2z',
  renault: 'M12 1.5L5 12l7 10.5L19 12 12 1.5zm0 4.2L15.9 12 12 18.3 8.1 12 12 5.7z',
  mercedes: 'M12 0a12 12 0 100 24 12 12 0 000-24zm0 2.4l1.2 8.4L12 12 6 5.4A9.6 9.6 0 0112 2.4zm-6.6 3.9L12 12l-6 1.2A9.6 9.6 0 015.4 6.3zM12 12l6-1.2a9.6 9.6 0 01.6 7.5L12 12z',
  ecobank: 'M2 12C2 6.48 6.48 2 12 2s10 4.48 10 10-4.48 10-10 10S2 17.52 2 12zm10-6a6 6 0 100 12 6 6 0 000-12z',
  canal: 'M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm4 12.5c-1 1.5-2.5 2.5-4.5 2.5-3 0-5-2.2-5-5s2-5 5-5c2 0 3.5 1 4.5 2.5l-2 1.2C13.5 10 12.8 9.5 12 9.5c-1.4 0-2.3 1.1-2.3 2.5s.9 2.5 2.3 2.5c.8 0 1.5-.5 2-1.2l2 1.2z',
};

/* Le catalogue : catégories -> marques.
   puzzle:false exclut du mode Puzzle (logo à grande zone unie, PRD §5.3/point 11). */
const CATALOG = [
  {
    id: 'boissons', name: 'Boissons', color: '#DC2626',
    icon: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M5 3h14l-1 4H6L5 3zm1 6h12l-1 12H7L6 9z"/></svg>',
    brands: [
      { name: 'Coca-Cola', svg: icon(SI.cocacola, { bg: '#F40009', fg: '#fff' }), puzzle: false },
      { name: 'Pepsi', svg: icon(SI.pepsi, { bg: '#004883', fg: '#fff' }) },
      { name: 'Fanta', svg: wordmark('Fanta', { bg: '#FF6D00', fg: '#fff', accent: '#1565C0' }), puzzle: false },
      { name: 'SOLIBRA', svg: wordmark('Solibra', { bg: '#B71C1C', fg: '#FFD600' }) },
      { name: 'Brassivoire', svg: wordmark('Brassivoire', { bg: '#0B6E4F', fg: '#fff', accent: '#F97316' }) },
      { name: 'NBCI', svg: wordmark('NBCI', { bg: '#1D4ED8', fg: '#fff' }) },
      { name: 'Ivoire', svg: wordmark('Ivoire', { bg: '#004D40', fg: '#FFD54F' }) },
      { name: 'Rhino', svg: wordmark('Rhino', { bg: '#37474F', fg: '#fff', accent: '#FFB300' }) },
      { name: 'Beaufort', svg: wordmark('Beaufort', { bg: '#0D47A1', fg: '#fff' }) },
      { name: 'Flag', svg: wordmark('Flag', { bg: '#C62828', fg: '#fff' }) },
      { name: 'Djino', svg: wordmark('Djino', { bg: '#FF8F00', fg: '#fff' }) },
      { name: 'Youki', svg: wordmark('Youki', { bg: '#E53935', fg: '#FFEB3B' }) },
      { name: 'Awa', svg: wordmark('Awa', { bg: '#0277BD', fg: '#fff' }) },
      { name: 'Aquafina', svg: wordmark('Aquafina', { bg: '#0288D1', fg: '#fff' }) },
    ],
  },
  {
    id: 'telecom', name: 'Télécom', color: '#7C3AED',
    icon: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M6.6 10.8a15 15 0 006.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1A17 17 0 013 4c0-.6.4-1 1-1h3.4c.6 0 1 .4 1 1 0 1.2.2 2.4.6 3.6.1.4 0 .8-.3 1l-2.1 2.2z"/></svg>',
    brands: [
      { name: 'Orange', svg: wordmark('Orange', { bg: '#000', fg: '#FF7900' }), puzzle: false },
      { name: 'MTN', svg: wordmark('MTN', { bg: '#FFCB05', fg: '#004F9F' }), puzzle: false },
      { name: 'Moov', svg: wordmark('Moov', { bg: '#00539F', fg: '#fff', accent: '#E30613' }) },
    ],
  },
  {
    id: 'banques', name: 'Banques', color: '#0E7490',
    icon: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2L2 8h20L12 2zM4 10v8H2v2h20v-2h-2v-8h-2v8h-3v-8h-2v8h-2v-8H9v8H6v-8H4z"/></svg>',
    brands: [
      { name: 'NSIA', svg: wordmark('NSIA', { bg: '#00529B', fg: '#fff', accent: '#E30613' }) },
      { name: 'SGCI', svg: wordmark('SGCI', { bg: '#E30613', fg: '#fff' }) },
      { name: 'BICICI', svg: wordmark('BICICI', { bg: '#009639', fg: '#fff' }) },
      { name: 'Ecobank', svg: icon(SI.ecobank, { bg: '#00537F', fg: '#00A9E0' }) },
      { name: 'Atlantique', svg: wordmark('Atlantique', { bg: '#003366', fg: '#F7941D' }) },
      { name: 'SIB', svg: wordmark('SIB', { bg: '#C8102E', fg: '#fff' }) },
      { name: 'BOA', svg: wordmark('BOA', { bg: '#004990', fg: '#F58220' }) },
      { name: 'UBA', svg: wordmark('UBA', { bg: '#D2232A', fg: '#fff' }) },
      { name: 'Coris', svg: wordmark('Coris', { bg: '#F58220', fg: '#fff' }) },
      { name: 'Orabank', svg: wordmark('Orabank', { bg: '#6D2077', fg: '#fff' }) },
    ],
  },
  {
    id: 'sport', name: 'Sport', color: '#16A34A',
    icon: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a10 10 0 100 20 10 10 0 000-20zm0 3l2.5 1.8-1 3h-3l-1-3L12 5zm-6 4.5l3 .5.9 3-2 2.3L5 14l1-4.5zM12 19l-2.8-1.6 1.3-2.4h3l1.3 2.4L12 19zm6.9-4.9l-2.9 1.3-2-2.3.9-3 3-.5 1 4.5z"/></svg>',
    brands: [
      { name: 'Nike', svg: icon(SI.nike, { bg: '#111', fg: '#fff' }), puzzle: false },
      { name: 'Adidas', svg: icon(SI.adidas, { bg: '#fff', fg: '#000' }) },
      { name: 'ASEC', svg: wordmark('ASEC', { bg: '#FFD600', fg: '#000' }) },
      { name: 'Africa', svg: wordmark('Africa', { bg: '#E30613', fg: '#fff' }) },
      { name: 'Real Madrid', aliases: ['Real'], svg: wordmark('Real', { bg: '#FEBE10', fg: '#00529F' }) },
      { name: 'PSG', svg: wordmark('PSG', { bg: '#004170', fg: '#fff', accent: '#DA291C' }) },
      { name: 'Barcelone', aliases: ['Barca'], svg: wordmark('Barca', { bg: '#A50044', fg: '#EDBB00' }) },
      { name: 'Liverpool', svg: wordmark('Liverpool', { bg: '#C8102E', fg: '#fff' }) },
    ],
  },
  {
    id: 'auto', name: 'Automobile', color: '#B45309',
    icon: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M5 11l1.5-4.5A2 2 0 018.4 5h7.2a2 2 0 011.9 1.5L19 11h1a1 1 0 011 1v4a1 1 0 01-1 1h-1v1a1 1 0 01-1 1h-1a1 1 0 01-1-1v-1H8v1a1 1 0 01-1 1H6a1 1 0 01-1-1v-1H4a1 1 0 01-1-1v-4a1 1 0 011-1h1zm2.5 4a1.5 1.5 0 100-3 1.5 1.5 0 000 3zm9 0a1.5 1.5 0 100-3 1.5 1.5 0 000 3z"/></svg>',
    brands: [
      { name: 'Toyota', svg: icon(SI.toyota, { bg: '#EB0A1E', fg: '#fff' }) },
      { name: 'Renault', svg: icon(SI.renault, { bg: '#FFCC33', fg: '#000' }) },
      { name: 'Mercedes', svg: icon(SI.mercedes, { bg: '#000', fg: '#fff' }) },
      { name: 'Hyundai', svg: wordmark('Hyundai', { bg: '#002C5F', fg: '#fff' }) },
      { name: 'Kia', svg: wordmark('Kia', { bg: '#05141F', fg: '#fff', accent: '#BB162B' }) },
      { name: 'Nissan', svg: wordmark('Nissan', { bg: '#C3002F', fg: '#fff' }) },
      { name: 'Suzuki', svg: wordmark('Suzuki', { bg: '#004098', fg: '#E30613' }) },
      { name: 'CFAO', svg: wordmark('CFAO', { bg: '#003DA5', fg: '#fff' }) },
    ],
  },
  {
    id: 'distribution', name: 'Distribution', color: '#DB2777',
    icon: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 4V2h10v2h3l-1.5 15.5A2 2 0 0116.5 21h-9a2 2 0 01-2-1.8L4 4h3zm2 0h6V4H9z"/></svg>',
    brands: [
      { name: 'Carrefour', svg: wordmark('Carrefour', { bg: '#004E9F', fg: '#EE1C2E' }), puzzle: false },
      { name: 'PlaYce', svg: wordmark('PlaYce', { bg: '#00A94F', fg: '#fff' }) },
      { name: 'Cap Nord', aliases: ['CapNord'], svg: wordmark('Cap Nord', { bg: '#1565C0', fg: '#fff' }) },
      { name: 'Sococe', svg: wordmark('Sococe', { bg: '#E30613', fg: '#fff' }) },
      { name: 'Casino', svg: wordmark('Casino', { bg: '#E2001A', fg: '#fff' }) },
      { name: 'Prosuma', svg: wordmark('Prosuma', { bg: '#0057B8', fg: '#F7941D' }) },
    ],
  },
  {
    id: 'assurance', name: 'Assurance', color: '#4338CA',
    icon: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l8 3v6c0 5-3.4 9.4-8 11-4.6-1.6-8-6-8-11V5l8-3zm0 4.5L8 8v3c0 2.9 1.7 5.6 4 6.8 2.3-1.2 4-3.9 4-6.8V8l-4-1.5z"/></svg>',
    brands: [
      { name: 'NSIA', svg: wordmark('NSIA', { bg: '#00529B', fg: '#fff', accent: '#E30613' }) },
      { name: 'SUNU', svg: wordmark('SUNU', { bg: '#E4002B', fg: '#fff' }) },
      { name: 'SAHAM', svg: wordmark('Saham', { bg: '#009A44', fg: '#fff' }) },
      { name: 'Allianz', svg: wordmark('Allianz', { bg: '#003781', fg: '#fff' }) },
      { name: 'AXA', svg: wordmark('AXA', { bg: '#00008F', fg: '#fff', accent: '#FF1721' }) },
    ],
  },
  {
    id: 'medias', name: 'Médias', color: '#0891B2',
    icon: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M3 5h18a1 1 0 011 1v12a1 1 0 01-1 1H3a1 1 0 01-1-1V6a1 1 0 011-1zm2 3v8h9V8H5zm11 0v2h3V8h-3zm0 4v2h3v-2h-3z"/></svg>',
    brands: [
      { name: 'RTI', svg: wordmark('RTI', { bg: '#E30613', fg: '#fff' }) },
      { name: 'NCI', svg: wordmark('NCI', { bg: '#F7941D', fg: '#fff' }) },
      { name: 'La 3', aliases: ['La3'], svg: wordmark('La 3', { bg: '#0057B8', fg: '#fff' }) },
      { name: 'Canal+', aliases: ['Canal'], svg: icon(SI.canal, { bg: '#000', fg: '#fff' }), puzzle: false },
      { name: 'Life TV', aliases: ['Life'], svg: wordmark('Life', { bg: '#00A651', fg: '#fff' }) },
    ],
  },
];

// Index rapide par id
const CATALOG_BY_ID = Object.fromEntries(CATALOG.map(c => [c.id, c]));

window.LogoData = { CATALOG, CATALOG_BY_ID, wordmark };

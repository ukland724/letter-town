// 그림: 아이 인형(사진 얼굴 + 그림 몸), 마을 배경, 건물, 단추 그림
(() => {
  const { media, kids } = window.Store;
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

  // ── 얼굴 사진 · 영상 ──
  const faces = { a: {}, b: {} };
  const loadFaces = async () => {
    for (const k of kids) for (const slot of ['face', 'happy', 'still', 'party']) {
      const old = faces[k.id][slot];
      if (old) URL.revokeObjectURL(old.url);
      delete faces[k.id][slot];
      if (media.has(`pic:${k.id}:${slot}`)) {
        const m = await media.get(`pic:${k.id}:${slot}`);
        faces[k.id][slot] = { url: URL.createObjectURL(m.blob), video: m.blob.type.startsWith('video') };
      }
    }
  };
  const stillOf = (id) => { const f = faces[id]; return f.face && !f.face.video ? f.face.url : f.still?.url; };

  const drawnFace = (kid) => `<svg class="drawn" viewBox="0 0 100 100" aria-hidden="true">
    <rect width="100" height="100" fill="#FFE3C8"/>
    <path d="M0 0H100V30Q84 12 62 20Q40 8 0 34Z" fill="${kid.id === 'a' ? '#5B3A29' : '#3E2B23'}"/>
    <g class="eyes" fill="#3A2A26"><ellipse cx="33" cy="52" rx="5" ry="7"/><ellipse cx="67" cy="52" rx="5" ry="7"/><circle cx="35" cy="49.500" r="1.800" fill="#fff"/><circle cx="69" cy="49.500" r="1.800" fill="#fff"/></g>
    <circle cx="20" cy="66" r="8" fill="#FFA99A" opacity=".7"/><circle cx="80" cy="66" r="8" fill="#FFA99A" opacity=".7"/>
    <path class="smile" d="M38 66Q50 80 62 66Z" fill="#C94F43" stroke="#8E2F28" stroke-width="2" stroke-linejoin="round"/></svg>`;

  const faceHTML = (kid, slot) => {
    const f = faces[kid.id][slot];
    if (!f) return '';
    return f.video ? `<video class="f-${slot}" src="${f.url}" muted loop autoplay playsinline></video>` : `<img class="f-${slot}" src="${f.url}" alt="">`;
  };

  // 사진 속 얼굴이 동물 옷 사이로 나오는 인형. mood: idle talk happy think
  const buddy = (kid, cls = '') => {
    const el = document.createElement('div');
    el.className = `buddy ${cls}`;
    el.dataset.mood = 'idle';
    el.style.setProperty('--kid', kid.color); el.style.setProperty('--deep', kid.deep); el.style.setProperty('--soft', kid.soft);
    const ears = kid.animal === 'rabbit'
      ? `<g class="ear l"><path d="M62 50C40 22 44-2 58-2S82 22 84 44Z" fill="var(--kid)"/><path d="M65 42C52 22 54 8 60 8S73 24 76 40Z" fill="var(--soft)"/></g>
         <g class="ear r"><path d="M138 50C160 22 156-2 142-2S118 22 116 44Z" fill="var(--deep)"/><path d="M135 42C148 22 146 8 140 8S127 24 124 40Z" fill="var(--soft)"/></g>`
      : `<g class="ear l"><circle cx="46" cy="44" r="24" fill="var(--kid)"/><circle cx="48" cy="46" r="13" fill="var(--soft)"/></g>
         <g class="ear r"><circle cx="154" cy="44" r="24" fill="var(--deep)"/><circle cx="152" cy="46" r="13" fill="var(--soft)"/></g>`;
    el.innerHTML = `<div class="b-in">
      <svg class="b-back" viewBox="0 -8 200 268" aria-hidden="true">
        <g class="leg l"><path d="M72 222V244Q72 254 60 254H58" fill="none" stroke="var(--deep)" stroke-width="20" stroke-linecap="round"/></g>
        <g class="leg r"><path d="M128 222V244Q128 254 140 254H142" fill="none" stroke="var(--deep)" stroke-width="20" stroke-linecap="round"/></g>
        <g class="arm l"><path d="M62 182Q40 190 34 210" fill="none" stroke="var(--kid)" stroke-width="20" stroke-linecap="round"/></g>
        <g class="arm r"><path d="M138 182Q160 190 166 210" fill="none" stroke="var(--deep)" stroke-width="20" stroke-linecap="round"/></g>
        <path d="M100 150C64 150 52 190 54 214C56 236 78 240 100 240S144 236 146 214C148 190 136 150 100 150Z" fill="var(--kid)"/>
        <path d="M112 151C138 156 148 190 146 214C144 236 122 240 100 240C128 232 130 176 112 151Z" fill="var(--deep)" opacity=".55"/>
        <ellipse cx="96" cy="208" rx="25" ry="23" fill="var(--soft)"/>
        ${ears}
        <circle cx="100" cy="100" r="73" fill="var(--kid)"/>
        <path d="M128 33A73 73 0 1 1 60 161A80 80 0 0 0 128 33Z" fill="var(--deep)" opacity=".45"/>
      </svg>
      <div class="face">${faceHTML(kid, 'face') || drawnFace(kid)}${faceHTML(kid, 'happy')}</div>
      ${window.Deco.layer(kid.id)}
    </div>`;
    el.mood = (m, ms) => {
      el.dataset.mood = m;
      clearTimeout(el._t);
      if (ms) el._t = setTimeout(() => { el.dataset.mood = 'idle'; }, ms);
    };
    el.querySelectorAll('video').forEach((v) => v.play?.().catch(() => {}));
    return el;
  };

  // ── 마을 배경 ──
  const scene = () => `<svg class="scene" viewBox="0 0 1200 900" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
    <defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7CCBEA"/><stop offset=".75" stop-color="#D8F1EA"/></linearGradient>
    <linearGradient id="h3" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#A4D86E"/><stop offset="1" stop-color="#6DBB58"/></linearGradient>
    <linearGradient id="h2" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#BFE389"/><stop offset="1" stop-color="#8ACB74"/></linearGradient></defs>
    <rect width="1200" height="900" fill="url(#sky)"/>
    <circle cx="430" cy="120" r="92" fill="#FFF3B8" opacity=".5"/><circle cx="430" cy="120" r="62" fill="#FFD95A"/>
    <g class="cloud c1" fill="#fff"><path d="M690 168a34 34 0 0 1 8-67 52 52 0 0 1 98-12 42 42 0 0 1 58 40 20 20 0 0 1-6 39Z"/></g>
    <g class="cloud c2" fill="#fff" opacity=".8"><path d="M320 290a24 24 0 0 1 6-47 37 37 0 0 1 69-9 30 30 0 0 1 41 28 14 14 0 0 1-4 28Z"/></g>
    <path d="M0 520Q170 400 360 470T720 440T1200 500V900H0Z" fill="#C9EBC0"/>
    <path d="M0 610Q240 480 520 570T960 540T1200 590V900H0Z" fill="url(#h2)"/>
    <g><path d="M180 560v-40" stroke="#8A5A3B" stroke-width="10"/><circle cx="180" cy="498" r="34" fill="#4FA35A"/><path d="M192 467a34 34 0 0 1-8 65a44 44 0 0 0 8-65Z" fill="#37854A"/>
    <path d="M1010 556v-40" stroke="#8A5A3B" stroke-width="10"/><circle cx="1010" cy="492" r="38" fill="#4FA35A"/><path d="M1024 458a38 38 0 0 1-9 72a48 48 0 0 0 9-72Z" fill="#37854A"/></g>
    <path d="M0 730Q300 610 640 700T1200 690V900H0Z" fill="url(#h3)"/>
    <path d="M470 900C520 820 690 800 640 742C610 712 560 712 566 690" fill="none" stroke="#5A5F7D" stroke-width="54" stroke-linecap="round"/>
    <path d="M470 900C520 820 690 800 640 742C610 712 560 712 566 690" fill="none" stroke="#FFD65A" stroke-width="6" stroke-dasharray="20 20"/>
    ${[[250, 800, '#F2695C'], [300, 840, '#fff'], [860, 780, '#FFD65A'], [920, 830, '#F2695C'], [780, 850, '#fff'], [390, 770, '#FFD65A']].map(([x, y, c]) =>
      `<g transform="translate(${x} ${y})">${[0, 72, 144, 216, 288].map((r) => `<ellipse cy="-9" rx="6" ry="9" fill="${c}" transform="rotate(${r})"/>`).join('')}<circle r="5" fill="#E79A1C"/></g>`).join('')}
  </svg>`;

  // ── 건물 네 채 ──
  const houses = {
    make: `<svg viewBox="0 0 240 190" aria-hidden="true"><ellipse cx="120" cy="180" rx="108" ry="9" fill="#2E6B3C" opacity=".25"/>
      <g class="puff" fill="#fff"><circle cx="188" cy="22" r="11"/><circle cx="203" cy="13" r="8"/></g>
      <rect x="174" y="32" width="26" height="70" fill="#E0574A"/><rect x="187" y="32" width="13" height="70" fill="#B93F35"/><rect x="170" y="30" width="34" height="10" rx="3" fill="#FFF1D6"/>
      <path d="M24 96L64 62V96L112 62V96L160 62V96H216V180H24Z" fill="#FFB84D"/><path d="M160 96H216V180H160Z" fill="#E8932B"/>
      <path d="M24 96L64 62V96ZM64 96L112 62V96ZM112 96L160 62V96Z" fill="#FFD890"/>
      <rect x="38" y="112" width="162" height="50" rx="8" fill="#6B3F2A"/><rect x="38" y="148" width="162" height="14" rx="7" fill="#4A4E69"/>
      <g class="blk1"><rect x="50" y="116" width="36" height="34" rx="6" fill="#F2695C"/><path d="M60 125H76V142" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></g>
      <g class="blk2"><rect x="150" y="116" width="36" height="34" rx="6" fill="#2F9BD6"/><path d="M164 123V144M164 133H174" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/></g></svg>`,
    trace: `<svg viewBox="0 0 240 190" aria-hidden="true"><ellipse cx="120" cy="180" rx="108" ry="9" fill="#2E6B3C" opacity=".25"/>
      <path d="M12 180Q22 70 120 52T228 180Z" fill="#8FD16A"/><path d="M120 52Q214 58 228 180H150Q190 110 120 52Z" fill="#62B257"/>
      <path d="M66 98H162V180" fill="none" stroke="#4A4E69" stroke-width="32" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M66 98H162V180" fill="none" stroke="#FFD65A" stroke-width="4" stroke-dasharray="11 11"/>
      <g class="car"><path d="M50 92Q52 76 68 76H82Q92 76 96 90L106 93V106H44V96Z" fill="#F2695C"/><path d="M80 76Q92 76 96 90L106 93V106H84Z" fill="#C9402F"/><path d="M60 90Q61 82 69 82H78V90ZM82 82Q88 82 90 90H82Z" fill="#DDF3FB"/><circle cx="58" cy="107" r="8" fill="#2B2D42"/><circle cx="92" cy="107" r="8" fill="#2B2D42"/><circle cx="58" cy="107" r="3" fill="#fff"/><circle cx="92" cy="107" r="3" fill="#fff"/></g>
      <path d="M202 118V66" stroke="#8A5A3B" stroke-width="7" stroke-linecap="round"/><path d="M202 40L222 56L202 72L182 56Z" fill="#FFD65A"/></svg>`,
    quiz: `<svg viewBox="0 0 240 190" aria-hidden="true"><ellipse cx="120" cy="180" rx="108" ry="9" fill="#2E6B3C" opacity=".25"/>
      <path d="M120 18V40" stroke="#8A5A3B" stroke-width="6" stroke-linecap="round"/><path class="flag" d="M122 14L154 23L122 33Z" fill="#FFD65A"/>
      <path d="M36 98H204V180H36Z" fill="#FFF1D6"/><path d="M36 98H70V180H36ZM104 98H136V180H104ZM170 98H204V180H170Z" fill="#8F6BC9"/>
      <path d="M120 36Q96 78 18 98H222Q144 78 120 36Z" fill="#FFF1D6"/><path d="M120 36Q96 78 18 98H64Q104 76 120 36ZM120 36Q118 76 100 98H140Q124 76 120 36ZM120 36Q136 76 176 98H222Q144 78 120 36Z" fill="#8F6BC9"/>
      ${[18, 59, 100, 141, 182].map((x, i) => `<path d="M${x} 98a20.500 16 0 0 0 41 0Z" fill="${i % 2 ? '#FFD65A' : '#F2695C'}"/>`).join('')}
      <path d="M94 180V146a26 26 0 0 1 52 0V180Z" fill="#4B2F7A"/><path d="M111 146q0-10 10-10t10 9q0 7-9 10v6" fill="none" stroke="#FFD65A" stroke-width="6" stroke-linecap="round"/><circle cx="122" cy="172" r="3.600" fill="#FFD65A"/></svg>`,
    math: `<svg viewBox="0 0 240 190" aria-hidden="true"><ellipse cx="120" cy="180" rx="108" ry="9" fill="#2E6B3C" opacity=".25"/>
      <path d="M34 66H206V180H34Z" fill="#FFF1D6"/><path d="M168 66H206V180H168Z" fill="#E5D2AC"/>
      <rect x="74" y="14" width="92" height="38" rx="8" fill="#1F8A7C"/><path d="M92 24V42M110 28Q111 23 117 23T123 29Q123 33 110 42H124M139 24H151L144 31Q152 32 151 37T139 41" fill="none" stroke="#fff" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M22 58H218L206 92H34Z" fill="#fff"/><path d="M22 58H50L56 92H34ZM78 58H106L108 92H82ZM134 58H162L158 92H132ZM190 58H218L206 92H184Z" fill="#1F8A7C"/>
      <path d="M40 138H200V180H40Z" fill="#B5703C"/><path d="M40 138H200V148H40Z" fill="#D18B52"/>
      ${[[62, '#E0574A'], [86, '#E0574A'], [110, '#E0574A'], [142, '#FFB84D'], [166, '#FFB84D']].map(([x, c]) => `<g class="fruit"><circle cx="${x}" cy="127" r="12" fill="${c}"/><circle cx="${x - 4}" cy="123" r="3" fill="#fff" opacity=".6"/><path d="M${x} 116q2-6 7-6" fill="none" stroke="#2F8F4E" stroke-width="3" stroke-linecap="round"/></g>`).join('')}</svg>`,
    en: `<svg viewBox="0 0 240 190" aria-hidden="true"><ellipse cx="120" cy="180" rx="112" ry="9" fill="#2E6B3C" opacity=".25"/>
      <g class="busbody"><path d="M18 60Q18 40 38 40H186Q202 40 208 56L216 92Q226 94 226 106V158H18Z" fill="#FFCB3D"/><path d="M18 128H226V158H18Z" fill="#E8A41E"/><path d="M18 120H226V127H18Z" fill="#4A4E69"/>
      ${[['#E0574A', 30, 'M44 100L54 72L64 100M48 91H60'], ['#2589C4', 80, 'M97 72V100H106Q114 100 114 93T106 86H97M106 86Q112 85 112 79T105 72H97'], ['#2F8F4E', 130, 'M164 78Q160 71 153 71Q144 72 144 86T153 101Q160 101 164 94']].map(([c, x, p]) => `<rect x="${x}" y="58" width="44" height="54" rx="8" fill="#EAF7FC"/><path d="${p}" fill="none" stroke="${c}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`).join('')}
      <path d="M182 58H194Q199 58 201 65L209 98H182Z" fill="#EAF7FC"/><circle cx="218" cy="142" r="6" fill="#FFF3B8"/></g>
      ${[64, 178].map((x) => `<circle cx="${x}" cy="160" r="20" fill="#2B2D42"/><circle cx="${x}" cy="160" r="8" fill="#D9E4EA"/>`).join('')}</svg>`,
    draw: `<svg viewBox="0 0 240 190" aria-hidden="true"><ellipse cx="120" cy="180" rx="108" ry="9" fill="#2E6B3C" opacity=".25"/>
      <rect x="44" y="44" width="140" height="136" rx="8" fill="#fff"/><path d="M166 44H176Q184 44 184 52V172Q184 180 176 180H166Z" fill="#D9E4EA"/>
      ${[60, 82, 104, 126, 148, 170].map((x) => `<path d="M${x} 34V54" stroke="#4A4E69" stroke-width="6" stroke-linecap="round"/>`).join('')}
      <path d="M66 148L98 104L122 134L138 116L160 148Z" fill="#8FD16A"/><circle cx="136" cy="88" r="13" fill="#FFD65A"/><path d="M62 80q10-12 20 0t20 0" fill="none" stroke="#F2695C" stroke-width="6" stroke-linecap="round"/>
      <g class="pen"><path d="M206 56L222 66L176 152L158 160L160 141Z" fill="#2F9BD6"/><path d="M214 61L222 66L176 152L167 147Z" fill="#1C6FA0"/><path d="M160 141L176 152L158 160Z" fill="#FFE3C8"/><path d="M206 56L211 47Q215 43 221 46T226 57L222 66Z" fill="#F2695C"/></g></svg>`,
  };

  const I = (p, extra = '') => `<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" ${extra}>${p}</svg>`;
  const icon = {
    back: I('<path d="M15 5L8 12L15 19"/>'), next: I('<path d="M9 5L16 12L9 19"/>'),
    home: I('<path d="M4 11L12 4L20 11V20H14V14H10V20H4Z"/>'),
    ear: I('<path d="M4 10V14H8L13 18V6L8 10Z" fill="currentColor"/><path d="M16.500 9Q18.500 12 16.500 15M19.500 6.500Q23 12 19.500 17.500"/>'),
    eraser: I('<path d="M8 20L3.500 15.500Q2.500 14.500 3.500 13.500L13 4Q14 3 15 4L20.500 9.500Q21.500 10.500 20.500 11.500L12 20ZM8 9L15.500 16.500M8 20H21"/>'),
    pencil: I('<path d="M4 20L5 15L16 4Q17 3 18 4L20 6Q21 7 20 8L9 19Z"/>'),
    show: I('<path d="M8 5L19 12L8 19Z" fill="currentColor"/>'), check: I('<path d="M4 12.500L10 18L20 6"/>'),
    again: I('<path d="M4 12A8 8 0 1 1 7 18.300M4 18V12.500H9.500"/>'), gear: I('<circle cx="12" cy="8" r="4"/><path d="M4 21Q4 14 12 14T20 21"/>'),
    mic: I('<rect x="9" y="3" width="6" height="11" rx="3" fill="currentColor"/><path d="M5 11Q5 18 12 18T19 11M12 18V21"/>'),
    stop: I('<rect x="6" y="6" width="12" height="12" rx="2" fill="currentColor"/>'), trash: I('<path d="M4 7H20M9 7V4H15V7M6 7L7 20H17L18 7"/>'),
    off: I('<path d="M12 3V11M7 6.300A8 8 0 1 0 17 6.300"/>'), close: I('<path d="M6 6L18 18M18 6L6 18"/>'), undo: I('<path d="M9 6L4 11L9 16M4 11H14Q20 11 20 17V19"/>'),
  };

  window.Art = { esc, faces, loadFaces, stillOf, drawnFace, buddy, scene, houses, icon };
})();

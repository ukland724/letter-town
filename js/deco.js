// 스티커: 사진 위에 겹쳐 씌운다. 사진 파일은 건드리지 않는다. 놀이를 한 판 끝낼 때마다 하나씩 모은다.
(() => {
  const S = window.Store;
  // 자리마다 하나씩 씌운다. x · y · s 는 인형 너비를 1로 본 가운데 위치와 크기
  const SPOT = { head: { x: 0.5, y: 0.17, s: 0.5 }, eyes: { x: 0.5, y: 0.5, s: 0.46 }, face: { x: 0.5, y: 0.63, s: 0.44 }, neck: { x: 0.5, y: 0.87, s: 0.3 } };
  const star = (x, y, r, fill, extra = '') => `<path d="M${Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * 0.5 : r; return `${(x + q * Math.cos(a)).toFixed(1)} ${(y + q * Math.sin(a)).toFixed(1)}`; }).join('L')}Z" fill="${fill}" stroke-linejoin="round" ${extra}/>`;
  const heart = (x, y, r, fill, extra = '') => `<path d="M${x} ${y + r * 0.9}C${x - r * 1.5} ${y - r * 0.1} ${x - r * 0.8} ${y - r * 1.1} ${x} ${y - r * 0.35}C${x + r * 0.8} ${y - r * 1.1} ${x + r * 1.5} ${y - r * 0.1} ${x} ${y + r * 0.9}Z" fill="${fill}" ${extra}/>`;
  const flower = (x, y, r, c) => `<g fill="${c}">${[0, 72, 144, 216, 288].map((a) => `<circle cx="${(x + r * Math.sin(a * Math.PI / 180)).toFixed(1)}" cy="${(y - r * Math.cos(a * Math.PI / 180)).toFixed(1)}" r="${r * 0.72}"/>`).join('')}</g><circle cx="${x}" cy="${y}" r="${r * 0.6}" fill="#FFD65A"/>`;
  const ITEMS = [
    ['crown', 'head', '왕관', `<path d="M12 78L6 32L30 52L50 18L70 52L94 32L88 78Z" fill="#FFC93C" stroke="#E39A12" stroke-width="4" stroke-linejoin="round"/><path d="M12 78H88V88H12Z" fill="#F2A91E"/><circle cx="50" cy="66" r="7" fill="#F2695C"/><circle cx="27" cy="68" r="5" fill="#2F9BD6"/><circle cx="73" cy="68" r="5" fill="#2F9BD6"/><circle cx="50" cy="18" r="6" fill="#F2695C"/>`],
    ['starspecs', 'eyes', '별 안경', `${star(26, 50, 25, '#FFD65A', 'fill-opacity=".45" stroke="#F2695C" stroke-width="6"')}${star(74, 50, 25, '#FFD65A', 'fill-opacity=".45" stroke="#F2695C" stroke-width="6"')}<path d="M43 46Q50 40 57 46" fill="none" stroke="#F2695C" stroke-width="6" stroke-linecap="round"/>`],
    ['cat', 'face', '고양이 수염', `<path d="M50 44L41 34H59Z" fill="#F08BB4" stroke="#F08BB4" stroke-width="5" stroke-linejoin="round"/><path d="M50 46V54M50 54Q42 64 35 56M50 54Q58 64 65 56M24 44L2 36M24 52H0M24 60L2 68M76 44L98 36M76 52H100M76 60L98 68" fill="none" stroke="#3B3B4F" stroke-width="4" stroke-linecap="round"/>`],
    ['party', 'head', '고깔모자', `<path d="M50 14L22 90Q50 100 78 90Z" fill="#2F9BD6"/><path d="M42 36L62 46L66 58L35 45ZM31 65L72 75L77 87L26 78Z" fill="#FFD65A"/><circle cx="50" cy="14" r="10" fill="#F2695C"/>`],
    ['bow', 'neck', '나비넥타이', `<path d="M50 50L10 26Q4 50 10 74ZM50 50L90 26Q96 50 90 74Z" fill="#F2695C" stroke="#C9402F" stroke-width="4" stroke-linejoin="round"/><rect x="40" y="38" width="20" height="24" rx="8" fill="#C9402F"/>`],
    ['blush', 'face', '하트 볼', `${heart(12, 42, 12, '#FF7D9C')}${heart(88, 42, 12, '#FF7D9C')}`],
    ['ribbon', 'head', '리본', `<path d="M50 56Q20 18 8 36Q0 60 12 80Q30 82 50 56ZM50 56Q80 18 92 36Q100 60 88 80Q70 82 50 56Z" fill="#F08BB4" stroke="#D8628F" stroke-width="4" stroke-linejoin="round"/><circle cx="50" cy="57" r="11" fill="#D8628F"/><circle cx="24" cy="50" r="4" fill="#fff"/><circle cx="76" cy="50" r="4" fill="#fff"/><circle cx="22" cy="66" r="4" fill="#fff"/><circle cx="78" cy="66" r="4" fill="#fff"/>`],
    ['round', 'eyes', '동그란 안경', `<g fill="#fff" fill-opacity=".25" stroke="#3B3B4F" stroke-width="6"><circle cx="26" cy="50" r="20"/><circle cx="74" cy="50" r="20"/></g><path d="M46 48Q50 43 54 48" fill="none" stroke="#3B3B4F" stroke-width="6"/>`],
    ['medal', 'neck', '금메달', `<path d="M24 0L44 46H58L38 0Z" fill="#2F9BD6"/><path d="M76 0L56 46H42L62 0Z" fill="#F2695C"/><circle cx="50" cy="68" r="27" fill="#FFC93C" stroke="#E39A12" stroke-width="5"/>${star(50, 68, 15, '#fff')}`],
    ['flowers', 'head', '꽃 화관', `<path d="M6 70Q50 34 94 70" fill="none" stroke="#57B35C" stroke-width="8" stroke-linecap="round"/>${flower(12, 66, 10, '#F08BB4')}${flower(31, 54, 11, '#F29A2E')}${flower(50, 49, 13, '#F2695C')}${flower(69, 54, 11, '#F29A2E')}${flower(88, 66, 10, '#8F6BC9')}`],
    ['heartspecs', 'eyes', '하트 안경', `${heart(26, 50, 23, '#FF7D9C', 'fill-opacity=".5" stroke="#E0457B" stroke-width="6"')}${heart(74, 50, 23, '#FF7D9C', 'fill-opacity=".5" stroke="#E0457B" stroke-width="6"')}<path d="M44 45H56" stroke="#E0457B" stroke-width="6"/>`],
    ['clown', 'face', '빨간 코', `<circle cx="50" cy="38" r="15" fill="#F2433A"/><circle cx="45" cy="32" r="4.500" fill="#fff" opacity=".8"/>`],
    ['wizard', 'head', '마법사 모자', `<path d="M58 4L24 80H78Q72 34 58 4Z" fill="#6B4FB3"/><ellipse cx="50" cy="82" rx="48" ry="11" fill="#54399A"/>${star(50, 58, 11, '#FFD65A')}${star(60, 32, 6, '#FFD65A')}`],
    ['scarf', 'neck', '목도리', `<path d="M6 30Q50 58 94 30V52Q50 80 6 52Z" fill="#57B35C"/><path d="M58 58H82V96H58Z" fill="#3E9447"/><path d="M58 70H82M58 82H82" stroke="#FFD65A" stroke-width="6"/><path d="M24 40V62M42 46V68" stroke="#FFD65A" stroke-width="6"/>`],
    ['mustache', 'face', '콧수염', `<path d="M50 50Q38 36 24 46Q14 54 4 44Q8 68 28 66Q44 64 50 54Q56 64 72 66Q92 68 96 44Q86 54 76 46Q62 36 50 50Z" fill="#5B3A29"/>`],
    ['chef', 'head', '요리사 모자', `<path d="M24 60Q4 54 10 36Q16 22 32 28Q36 10 52 12Q66 10 70 28Q88 22 92 38Q94 54 76 60V86H24Z" fill="#fff" stroke="#C9CEDD" stroke-width="4" stroke-linejoin="round"/><path d="M24 74H76" stroke="#C9CEDD" stroke-width="4"/>`],
    ['shades', 'eyes', '선글라스', `<path d="M4 38H96" stroke="#23263C" stroke-width="7" stroke-linecap="round"/><path d="M6 40H46Q46 68 27 68Q8 68 6 40ZM54 40H94Q92 68 73 68Q54 68 54 40Z" fill="#23263C"/><path d="M14 46L24 60M62 46L72 60" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".6"/>`],
    ['unicorn', 'head', '유니콘 뿔', `<path d="M50 4L36 78H64Z" fill="#FFE9A8" stroke="#F2A91E" stroke-width="4" stroke-linejoin="round"/><path d="M46 26L56 32M43 42L59 50M40 58L62 68" stroke="#F2A91E" stroke-width="4" stroke-linecap="round"/>${flower(28, 80, 10, '#F08BB4')}${flower(50, 84, 11, '#8F6BC9')}${flower(72, 80, 10, '#2F9BD6')}`],
  ].map(([id, spot, name, art]) => ({ id, spot, name, art }));
  const FREE = ['crown', 'starspecs', 'cat']; // 처음부터 있는 것
  const byId = (id) => ITEMS.find((x) => x.id === id);
  const pic = (id) => `<svg viewBox="0 0 100 100" aria-hidden="true">${byId(id).art}</svg>`;

  // 기록: got 모은 것 · on 자리마다 지금 쓴 것 · at 자리마다 옮겨 둔 위치
  const of = (kid) => { S.data.deco ??= {}; return S.data.deco[kid] ??= { got: [...FREE], on: {}, at: {} }; };
  const place = (kid, spot) => ({ ...SPOT[spot], ...of(kid).at[spot] });
  const wear = (kid, id) => { const d = of(kid), { spot } = byId(id); d.on[spot] = d.on[spot] === id ? null : id; S.save(); return d.on[spot] === id; };
  const give = (kid) => { // 다음 스티커 하나. 다 모았으면 null
    const d = of(kid), next = ITEMS.find((x) => !d.got.includes(x.id));
    if (!next) return null;
    d.got.push(next.id); S.save();
    return next;
  };
  const layer = (kid) => `<div class="deco">${['neck', 'face', 'eyes', 'head'].filter((s) => byId(of(kid).on[s])).map((s) => { const p = place(kid, s); return `<span data-spot="${s}" style="--x:${p.x};--y:${p.y};--s:${p.s}">${pic(of(kid).on[s])}</span>`; }).join('')}</div>`;

  // ── 꾸미기 방 ──
  const room = () => {
    const P = window.Play, V = window.Voice, A = window.Art, { $, $$, me, go, bar, setKid, kidNow } = P.kit;
    const app = document.getElementById('app');
    app.className = 'dress';
    app.innerHTML = `${bar('꾸미기 방', P.town)}<main><section class="mirror"></section>
      <section class="closet"><div class="row"><button class="big lite" data-a="small" aria-label="작게">－</button><button class="big lite" data-a="large" aria-label="크게">＋</button><button class="big lite" data-a="off">다 벗기</button>${me.who === 'both' ? '<button class="big go" data-a="swap">바꾸기</button>' : ''}</div><div class="tray-s"></div></section></main>`;
    setKid(); P.kit.wireBack(P.town);
    let last = null; // 마지막으로 만진 자리
    const id = () => kidNow().id;
    const draw = (mood) => {
      const b = A.buddy(kidNow()), d = of(id());
      $('.mirror').replaceChildren(b);
      if (mood) b.mood('happy', 1200);
      if (!d.on[last]) last = ['head', 'eyes', 'face', 'neck'].find((s) => d.on[s]) || null;
      $$('[data-a=small],[data-a=large],[data-a=off]').forEach((x) => { x.disabled = !last; });
      $('.tray-s').innerHTML = ITEMS.map((x) => (d.got.includes(x.id)
        ? `<button class="stk" data-s="${x.id}" aria-pressed="${d.on[x.spot] === x.id}" aria-label="${x.name}">${pic(x.id)}</button>`
        : '<span class="stk lock" aria-label="아직 못 모은 스티커">?</span>')).join('');
      $$('.deco span').forEach(drag);
    };
    const move = (spot, p) => {
      const lim = (v, a, z) => Math.min(z, Math.max(a, v)), at = { x: lim(p.x, 0.05, 0.95), y: lim(p.y, 0, 1.25), s: lim(p.s, 0.15, 0.9) };
      of(id()).at[spot] = at;
      const el = $(`.deco [data-spot=${spot}]`); for (const k of ['x', 'y', 's']) el.style.setProperty(`--${k}`, at[k]);
    };
    const drag = (el) => {
      const spot = el.dataset.spot; let from = null;
      el.addEventListener('pointerdown', (e) => { e.preventDefault(); el.setPointerCapture(e.pointerId); last = spot; from = { x: e.clientX, y: e.clientY, p: place(id(), spot) }; });
      el.addEventListener('pointermove', (e) => { if (!from) return; const w = $('.mirror .buddy').offsetWidth; move(spot, { ...from.p, x: from.p.x + (e.clientX - from.x) / w, y: from.p.y + (e.clientY - from.y) / w }); });
      const end = () => { if (from) { from = null; S.save(); } };
      el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end);
    };
    $('.closet').addEventListener('click', (e) => {
      const s = e.target.closest('[data-s]')?.dataset.s, a = e.target.closest('[data-a]')?.dataset.a;
      if (s) {
        const put = wear(id(), s), y = $('.tray-s').scrollTop;
        if (put) { last = byId(s).spot; V.fx.yay(); } else V.fx.soft();
        draw(put); $('.tray-s').scrollTop = y;
      } else if (a === 'swap') { me.turn++; go(room); } else if (a === 'off') { Object.assign(of(id()), { on: {}, at: {} }); S.save(); V.fx.soft(); draw(); } else if (a && last) {
        const p = place(id(), last); move(last, { ...p, s: p.s * (a === 'large' ? 1.12 : 1 / 1.12) }); S.save(); V.fx.pop();
      }
    });
    draw();
  };

  window.Deco = { ITEMS, FREE, of, wear, give, pic, layer, room };
})();

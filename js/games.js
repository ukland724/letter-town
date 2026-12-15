// 숫자 가게와 영어 버스. 배우기 → 퀴즈 → 쓰기 세 가지씩 있다
(() => {
  const H = window.Hangul, V = window.Voice, A = window.Art, L = window.Level, Y = window.Symbols, P = window.Play;
  const { icon, esc } = A;
  const { go, me, $, $$, bar, wireBack, setKid, kidNow, wait, cast, sparkle, runQuiz, chartOf } = P.kit;
  const app = document.getElementById('app');

  // 10 은 1 과 0 을 한 그림 안에 나란히 놓는다
  const num = (n) => `<span class="num">${n < 10 ? H.glyph(String(n)) : `<svg class="glyph ten" viewBox="0 0 132 100" aria-hidden="true">${[['1', -24], ['0', 32]].map(([c, x]) => H.glyph(c).replace('<svg', `<svg x="${x}" width="100" height="100"`)).join('')}</svg>`}</span>`;
  const cols = (n) => (n <= 3 ? n : n === 4 ? 2 : n <= 6 ? 3 : 5);
  // 물건 n개. 뒤에서 gone개는 없어진 것
  const items = (pic, n, { gone = 0, col = cols(n) } = {}) => `<span class="items" style="--n:${col};--r:${Math.ceil(n / col)}">${Array.from({ length: n }, (_, i) => (i >= n - gone ? `<i class="gone"><span>${pic}</span></i>` : `<i>${pic}</i>`)).join('')}</span>`;

  // ── 세 갈래 고르기 ──
  const hub = (cls, title, doors) => (alive, hello) => {
    app.className = `hub ${cls}`;
    app.innerHTML = `${bar(title)}<main>${doors.map(([name, art], i) => `<button class="door" data-d="${i}"><span class="art">${art()}</span><b>${name}</b></button>`).join('')}</main>`;
    setKid(); wireBack(P.town);
    $$('.door').forEach((d) => d.addEventListener('click', () => { V.fx.pop(); go(doors[+d.dataset.d][2]()); }));
  };
  const shop = hub('math', '숫자 가게', [
    ['세어 보기', () => items('🍎', 3), () => counting],
    ['숫자 퀴즈', () => `${num(1)}${num(2)}<em>?</em>`, () => mathQuiz],
    ['숫자 쓰기', () => num(5), () => digits],
  ]);
  const bus = hub('en', '영어 버스', [
    ['그림 카드', () => `${H.glyph('A')}<i class="pic">🍎</i>`, () => cards],
    ['영어 퀴즈', () => `${H.glyph('B')}${H.glyph('C')}<em>?</em>`, () => enQuiz],
    ['ABC 쓰기', () => `${H.glyph('A')}${H.glyph('a')}`, () => abc],
  ]);

  // ── 세어 보기: 하나씩 누르면 함께 센다 ──
  const THINGS = ['🍎', '🐥', '🍓', '🐟', '⭐', '🎈', '🍪', '🐞', '🌼', '🚗'];
  const wide = (n) => (n <= 4 ? Math.min(n, 2) : n <= 9 ? 3 : 4);
  let upTo = 1;
  const counting = (alive) => {
    app.className = 'learn math';
    app.innerHTML = `${bar('세어 보기')}<main><section class="side"><div class="cast"></div><button class="total" aria-label="다시 듣기"></button></section><section class="tray-box"></section>
      <section class="tools"><button class="big lite" data-a="prev" aria-label="앞 수">${icon.back}</button><button class="big lite" data-a="again">${icon.again}다시</button><button class="big lite" data-a="next">다음${icon.next}</button></section></main>`;
    wireBack(shop);
    let n = upTo, k = 0, b;
    const start = () => {
      upTo = n; k = 0; setKid(); b = cast();
      $('.total').innerHTML = '<em>?</em>';
      $('[data-a=prev]').disabled = n === 1; $('[data-a=next]').classList.remove('go'); $('[data-a=next]').classList.add('lite');
      $('.tray-box').innerHTML = `<div class="field" style="--n:${wide(n)};--r:${Math.ceil(n / wide(n))}">${Array.from({ length: n }, () => `<button class="thing" aria-label="세기">${THINGS[n - 1]}</button>`).join('')}</div>`;
      V.say([`call:${kidNow().id}`, 'say:tapcount']);
    };
    $('.tray-box').addEventListener('click', async (e) => {
      const t = e.target.closest('.thing');
      if (!t || t.classList.contains('on')) return;
      t.classList.add('on'); t.dataset.k = ++k; V.fx.step(k - 1);
      const my = n, at = k, said = V.say([`cnt:${k}`]);
      if (at < n) return;
      await said;
      if (!alive() || my !== n || k !== n) return;
      $('.total').innerHTML = num(n); b.mood('happy', 2400); V.fx.yay(); sparkle($('.tray-box'));
      $('[data-a=next]').classList.replace('lite', 'go');
      V.say([`cnt:${n}`, 'say:inall', V.good()]);
    });
    $('.total').addEventListener('click', () => k === n && V.say([`cnt:${n}`, `num:${n}`]));
    $('.tools').addEventListener('click', (e) => {
      const a = e.target.closest('[data-a]')?.dataset.a;
      if (!a) return;
      V.fx.pop();
      if (a === 'prev') n--;
      if (a === 'next') { if (me.who === 'both') me.turn++; if (n === 10) { n = 1; upTo = 1; P.party(() => go(shop), start); return; } n++; }
      start();
    });
    start();
  };

  // ── 숫자 퀴즈 ──
  const countUp = (n) => ['say:count', ...Array.from({ length: n }, (_, i) => `cnt:${i + 1}`)];
  const hop = (id) => { // 셀 때마다 그 물건이 통통 튄다
    if (!id.startsWith('cnt:')) return;
    const el = $$('.ask .items i:not(.gone)')[+id.slice(4) - 1];
    if (el) { el.classList.remove('hop'); void el.offsetWidth; el.classList.add('hop'); }
  };
  const mathQuiz = (alive) => runQuiz(alive, {
    subj: 'math', title: '숫자 퀴즈', cls: 'math wide', back: shop, again: mathQuiz,
    next: (id, last) => L.math(id, last),
    say: (q) => ({
      count: ['say:howmany'], find: [`cnt:${q.a}`, 'say:find'], more: ['say:more'],
      next: [`num:${q.a}`, `num:${q.a + 1}`, `num:${q.a + 2}`, 'say:nextnum'],
      add: [`cnt:${q.a}`, 'say:plus', `cnt:${q.b}`, 'say:allhow'], sub: [`cnt:${q.a}`, 'say:minus', `cnt:${q.b}`, 'say:left'],
    }[q.type]),
    stage: (q) => ({
      count: () => items(q.pic, q.a), find: () => num(q.a), more: () => '<b>어느 쪽이 더 많을까?</b>',
      next: () => `<span class="row-n">${num(q.a)}${num(q.a + 1)}${num(q.a + 2)}<em>?</em></span>`,
      add: () => (q.bare ? `<span class="row-n">${num(q.a)}<u>+</u>${num(q.b)}<u>=</u><em>?</em></span>` : `<span class="sum">${items(q.pic, q.a, { col: Math.min(3, q.a) })}<u>+</u>${items(q.pic, q.b, { col: Math.min(3, q.b) })}</span>`),
      sub: () => items(q.pic, q.a, { gone: q.b }),
    }[q.type]()),
    card: (q, o) => (q.type === 'find' || q.type === 'more' ? items(q.pic, o, { col: o <= 4 ? Math.min(o, 2) : 3 }) : num(o)),
    // 틀리면 혼내지 않고 같이 세어 본다
    wrong: (q) => (['count', 'sub'].includes(q.type) || (q.type === 'add' && !q.bare) ? [countUp(q.ans), hop] : [['say:retry', ...({ find: [`cnt:${q.a}`], more: ['say:more'], next: [`num:${q.a}`, `num:${q.a + 1}`, `num:${q.a + 2}`] }[q.type] || [])]]),
    win: (q) => [q.type === 'next' ? `num:${q.ans}` : `cnt:${q.ans}`],
    won: (q) => { const e = $('.ask em'); if (e) e.outerHTML = num(q.ans); },
  });

  // ── 그림 카드: A, apple, 사과 ──
  let cardAt = 0;
  const cards = (alive) => {
    app.className = 'learn en';
    app.innerHTML = `${bar('그림 카드')}<main><section class="side"><div class="cast"></div></section><section class="tray-box"><button class="flash" aria-label="다시 듣기"></button></section>
      <section class="tools"><button class="big lite" data-a="-1">${icon.back}앞으로</button><button class="big go" data-a="1">다음${icon.next}</button></section></main>`;
    wireBack(bus);
    let w;
    const tell = () => V.say([`abc:${w.letter}`, `en:${w.word}`, `word:${w.ko}`]);
    const start = () => {
      w = Y.CARDS[cardAt]; setKid(); cast();
      $('.flash').innerHTML = `<span class="pair">${H.glyph(w.letter)}${H.glyph(w.letter.toLowerCase())}</span><i class="pic">${w.pic}</i><b lang="en">${esc(w.word)}</b><small>${esc(w.ko)}</small>`;
      tell();
    };
    $('.flash').addEventListener('click', () => { V.fx.pop(); tell(); });
    $('.tools').addEventListener('click', (e) => {
      const a = +e.target.closest('[data-a]')?.dataset.a;
      if (!a) return;
      V.fx.pop();
      if (me.who === 'both') me.turn++;
      if (a === 1 && cardAt === Y.CARDS.length - 1) { cardAt = 0; P.party(() => go(bus), start); return; }
      cardAt = (cardAt + a + Y.CARDS.length) % Y.CARDS.length; start();
    });
    start();
  };

  // ── 영어 퀴즈 ──
  const picOf = (word) => Y.ENG.find((w) => w.word === word).pic;
  const enQuiz = (alive) => runQuiz(alive, {
    subj: 'en', title: '영어 퀴즈', cls: 'en wide', back: bus, again: enQuiz,
    next: (id, last) => L.english(id, last),
    say: (q) => ({ abc: [`abc:${q.v}`, 'say:find'], low: [`abc:${q.v.toUpperCase()}`, 'say:find'], word: [`en:${q.v}`, 'say:find'], pair: [`abc:${q.v}`, 'say:pair'], first: [`en:${q.v}`, 'say:firstq'], read: ['say:read'] }[q.type]),
    stage: (q) => ({
      abc: () => `${icon.ear}<b>듣고 찾아봐!</b>`, low: () => `${icon.ear}<b>듣고 찾아봐!</b>`, word: () => `${icon.ear}<b>듣고 찾아봐!</b>`,
      pair: () => `<span class="one-g">${H.glyph(q.v)}</span><b>작은 글자 짝은?</b>`,
      first: () => `<i class="pic">${q.word.pic}</i><b lang="en" class="en-w"><s>?</s>${esc(q.word.word.slice(1))}</b>`,
      read: () => `<b lang="en" class="en-w">${esc(q.v)}</b>`,
    }[q.type]()),
    card: (q, o) => (q.type === 'word' || q.type === 'read' ? `<i class="pic">${picOf(o)}</i>` : H.glyph(o)),
    wrong: (q) => [['say:retry', q.type === 'read' ? '' : q.word ? `en:${q.v}` : `abc:${q.v.toUpperCase()}`]],
    win: (q) => (q.word ? [`en:${q.v}`, `word:${q.word.ko}`] : [`abc:${q.v.toUpperCase()}`]),
    won: (q) => {
      if (q.type === 'first') $('.ask s').outerHTML = `<s class="ok">${esc(q.word.word[0])}</s>`;
      if (q.type === 'word') $('.ask').innerHTML = `<i class="pic">${q.word.pic}</i><b lang="en" class="en-w">${esc(q.v)}</b>`;
    },
  });

  // ── 쓰기: 글자 길과 같은 판 ──
  const digits = chartOf('숫자 쓰기', 'math', () => shop, () => [{ id: '0', name: '숫자', rows: [Y.DIGITS] }]);
  const abc = chartOf('ABC 쓰기', 'en', () => bus, () => [{ id: 'A', name: '큰 글자', rows: [Y.UPPER] }, { id: 'a', name: '작은 글자', rows: [Y.LOWER] }]);

  P.PLACES.splice(3, 0, ['math', '숫자 가게', () => shop], ['en', '영어 버스', () => bus]);
})();

// 난이도: 아이마다 · 과목마다 따로, 앱이 스스로 맞춘다. 계산은 모두 이 기기 안에서 한다.
(() => {
  const H = window.Hangul, S = window.Store, Y = window.Symbols;
  const DAY = 86400000;
  const BASE = ['ㅏ', 'ㅓ', 'ㅗ', 'ㅜ', 'ㅣ'];
  // opts 보기 수 · near 비슷한 것을 몇 개 섞을지
  const KO = [
    { cons: 7, vows: ['ㅏ'], opts: 2, near: 0, words: ['wpic'], text: '가~사, 낱말 듣고 그림 찾기, 보기 2개' },
    { cons: 14, vows: ['ㅏ'], opts: 3, near: 0, words: ['wpic'], text: '가~하, 낱말 듣고 그림 찾기, 보기 3개' },
    { cons: 14, vows: ['ㅏ'], opts: 3, near: 1, words: ['wpic', 'wtxt'], text: '가~하, 비슷한 글자 섞기, 낱말 듣고 글자 찾기' },
    { cons: 14, vows: BASE, opts: 3, near: 0, words: ['wtxt', 'wread'], text: '가 거 고 구 기, 받침 없는 낱말 읽기' },
    { cons: 14, vows: BASE, opts: 4, near: 2, words: ['wtxt', 'wread'], text: '가 거 고 구 기, 비슷한 글자 섞기, 받침 낱말 읽기' },
    { cons: 14, vows: H.VOWS, opts: 4, near: 2, words: ['wtxt', 'wread'], text: '모든 모음, 비슷한 글자 섞기, 받침 낱말 읽기' },
  ];
  const MATH = [
    { opts: 2, text: '3까지 세기' },
    { opts: 3, text: '5까지 세기, 더 많은 쪽 찾기' },
    { opts: 3, text: '10까지 세기, 더 많은 쪽 찾기' },
    { opts: 3, text: '다음 수, 5까지 더하기' },
    { opts: 3, text: '10까지 더하기, 5까지 빼기' },
    { opts: 4, text: '그림 없이 더하기, 10까지 빼기' },
  ];
  const EN = [
    { letters: 7, words: 8, opts: 2, near: 0, text: 'A~G 듣고 찾기, 낱말 8개' },
    { letters: 14, words: 16, opts: 3, near: 0, text: 'A~N 듣고 찾기, 낱말 16개' },
    { letters: 26, words: 99, opts: 3, near: 1, text: 'A~Z 듣고 찾기, 낱말 전부' },
    { letters: 26, words: 99, opts: 3, near: 1, text: '대문자와 소문자 짝 찾기' },
    { letters: 26, words: 99, opts: 3, near: 1, text: '낱말의 첫 글자 찾기' },
    { letters: 26, words: 99, opts: 4, near: 2, text: '소문자 듣고 찾기, 짧은 낱말 읽기' },
  ];
  const SUBJ = { ko: { name: '한글', levels: KO, start: 2 }, math: { name: '숫자', levels: MATH, start: 2 }, en: { name: '영어', levels: EN, start: 1 } };
  const UP = 5, AGAIN = 8, DOWN = 2; // 다섯 번 이어 맞히면 한 단계 위, 두 번 이어 틀리면 한 단계 아래. 내려왔던 단계로는 여덟 번 맞혀야 다시 올라간다
  const GAP = [0, 1, 2, 4, 8, 16].map((d) => d * DAY); // 맞힐수록 다음 복습까지 멀어진다

  const LIKE_C = ['ㄱㅋ', 'ㄴㄷㄹ', 'ㄷㅌ', 'ㄹㅌ', 'ㅁㅂㅇ', 'ㅂㅍ', 'ㅅㅈㅊ', 'ㅇㅎ'];
  const LIKE_V = ['ㅏㅓ', 'ㅏㅑ', 'ㅓㅕ', 'ㅑㅕ', 'ㅗㅜ', 'ㅗㅛ', 'ㅜㅠ', 'ㅛㅠ', 'ㅡㅣ'];
  const LIKE_E = ['MNW', 'BDP', 'EF', 'OQC', 'CG', 'VWU', 'IL', 'PR', 'bdpq', 'mnu', 'vwy', 'ilj', 'hn', 'ceo', 'ft'];
  const alike = (groups, x) => [...new Set(groups.filter((g) => g.includes(x)).flatMap((g) => [...g]))].filter((y) => y !== x);

  const rnd = (a) => a[Math.floor(Math.random() * a.length)];
  const shuffle = (a) => a.map((v) => [Math.random(), v]).sort((x, y) => x[0] - y[0]).map((x) => x[1]);
  const draw = (items, weight) => { // 무게만큼 자주 뽑기
    const w = items.map(weight); let t = Math.random() * w.reduce((s, v) => s + v, 0);
    for (let i = 0; i < items.length; i++) { t -= w[i]; if (t <= 0) return items[i]; }
    return items.at(-1);
  };

  // 한글 기록은 처음 자리(a · b) 그대로, 수학 · 영어는 a.math 처럼 따로 둔다
  const key = (id, subj) => (subj === 'ko' ? id : `${id}.${subj}`);
  const logOf = (id, subj = 'ko') => S.data.quiz[key(id, subj)] ??= {};
  const state = (id, subj = 'ko') => {
    const log = logOf(id, subj);
    S.data.level ??= {};
    // 예전 판에서 한글 25문제 넘게 맞힌 아이는 그때의 난이도에서 이어 간다
    const old = subj === 'ko' && Object.values(log).reduce((s, r) => s + r.ok, 0) >= 25;
    return S.data.level[key(id, subj)] ??= { lv: old ? 5 : SUBJ[subj].start, up: 0, down: 0, ease: false, auto: true };
  };
  const isDue = (r, now) => r?.due != null && r.due <= now;
  // 새것 1.5 · 잊을 때가 됐거나 틀렸던 것 2~4 · 잘 아는 것 0.8
  const choose = (id, subj, items, now) => {
    const log = logOf(id, subj);
    return draw(items, (x) => { const r = log[x]; return !r ? 1.5 : isDue(r, now) ? 2 + 0.7 * Math.min(3, r.miss) : 0.8; });
  };
  const sureOf = (id, subj, items) => { const log = logOf(id, subj); return items.filter((x) => log[x] && log[x].ok >= 1 && !log[x].miss); };
  const deal = (ans, near, far, count) => shuffle([...new Set([ans, ...near, ...far])].slice(0, count));

  // ── 한글 문제. type: hear(듣고 찾기) · pic(그림 보고 첫 글자) ──
  const question = (id, type, last, now = Date.now()) => {
    const st = state(id), lv = KO[st.lv - 1];
    const pool = H.CONS.slice(0, lv.cons).flatMap((c) => lv.vows.map((v) => H.join(c, v)));
    let list = pool.filter((s) => s !== last && (type !== 'pic' || H.wordFor(s).length > 0));
    const ease = st.ease;
    if (ease) { const sure = sureOf(id, 'ko', list); list = sure.length ? sure : list.filter((s) => H.split(s).v === 'ㅏ'); }
    if (!list.length) list = pool.filter((s) => s !== last);
    const ans = choose(id, 'ko', list, now), { c, v } = H.split(ans);
    const near = ease ? [] : shuffle([...alike(LIKE_C, c).map((x) => H.join(x, v)), ...alike(LIKE_V, v).filter((x) => lv.vows.includes(x)).map((x) => H.join(c, x))]).slice(0, lv.near);
    const far = shuffle(pool.filter((s) => !(ease && alike(LIKE_C, c).includes(H.split(s).c))));
    return { type, ans, item: ans, ease, word: type === 'pic' ? rnd(H.wordFor(ans)) || null : null, opts: deal(ans, near, far, ease ? 2 : lv.opts) };
  };

  // ── 기초 낱말 문제. 이름표: wpic:우유 듣고 그림 찾기 · wtxt:우유 듣고 낱말 찾기 · wread:우유 읽고 그림 찾기 ──
  const word = (id, last, now = Date.now()) => {
    const st = state(id), lv = KO[st.lv - 1], ease = st.ease, type = ease ? 'wpic' : rnd(lv.words);
    const set = H.BASIC.filter((w) => type === 'wpic' || st.lv >= 5 || w.easy), was = last?.split(':')[1];
    const item = choose(id, 'ko', set.filter((w) => w.word !== was).map((w) => `${type}:${w.word}`), now), ans = item.split(':')[1];
    return { type, item, ans, ease, word: set.find((w) => w.word === ans), opts: deal(ans, [], shuffle(set.map((w) => w.word)), ease ? 2 : lv.opts) };
  };

  // ── 수학 문제. 이름표(item) 예: count:3 · find:4 · more:5:2 · next:4 · add:2:3 · sub:5:2 ──
  const range = (a, b) => Array.from({ length: Math.max(0, b - a + 1) }, (_, i) => a + i);
  const pairs = (max, ok) => range(1, max).flatMap((a) => range(1, max).filter((b) => ok(a, b)).map((b) => `${a}:${b}`));
  const mathPool = (n) => {
    const one = (kind, a, b) => range(a, b).map((x) => `${kind}:${x}`);
    const more = (max, gap) => pairs(max, (a, b) => a - b >= gap).map((p) => `more:${p}`);
    const add = (max, min = 2) => pairs(max, (a, b) => a + b <= max && a + b >= min).map((p) => `add:${p}`);
    const sub = (max, min = 2) => pairs(max, (a, b) => a > b && a >= min).map((p) => `sub:${p}`);
    return [
      { count: one('count', 1, 3), find: one('find', 1, 3) },
      { count: one('count', 1, 5), find: one('find', 1, 5), more: more(5, 2) },
      { count: one('count', 4, 10), find: one('find', 3, 9), more: more(9, 2) },
      { count: one('count', 6, 10), next: one('next', 1, 7), add: add(5), more: more(9, 1) },
      { next: one('next', 1, 7), add: add(10, 5), sub: sub(5) },
      { next: one('next', 4, 7), add: add(10, 5), sub: sub(10, 5) },
    ][n - 1];
  };
  // 갈래를 하나 고르고(바로 앞과 다른 갈래로) 그 안에서 이름표를 뽑는다
  const take = (id, subj, pool, last, now) => {
    const kinds = Object.keys(pool), was = last?.split(':')[0];
    const list = pool[rnd(kinds.length > 1 ? kinds.filter((k) => k !== was) : kinds)], rest = list.filter((x) => x !== last);
    return choose(id, subj, rest.length ? rest : list, now);
  };
  const PICS = ['🍎', '🍓', '🐥', '🐟', '⭐', '🎈', '🍪', '🐞', '🌼', '🚗'];
  const math = (id, last, now = Date.now()) => {
    const st = state(id, 'math'), lv = MATH[st.lv - 1], ease = st.ease;
    let pool = mathPool(st.lv);
    if (ease) { const sure = sureOf(id, 'math', Object.values(pool).flat()).filter((x) => !x.startsWith('more') && x !== last); pool = sure.length > 1 ? { sure } : mathPool(1); }
    const item = take(id, 'math', pool, last, now), [type, a, b] = item.split(':').map((x, i) => (i ? +x : x));
    const q = { type, item, a, b, pic: rnd(PICS), ease, bare: type === 'add' && st.lv === 6 && !ease };
    if (type === 'more') { q.ans = a; q.opts = shuffle([a, b]); return q; }
    q.ans = { count: a, find: a, next: a + 3, add: a + b, sub: a - b }[type];
    const top = type === 'find' ? 9 : 10, ok = (n) => n >= 1 && n <= top;
    const near = shuffle([q.ans - 1, q.ans + 1]).filter(ok), far = [...shuffle([q.ans - 2, q.ans + 2]), ...shuffle([q.ans + 3, q.ans - 3, q.ans + 4])].filter(ok);
    q.opts = ease ? deal(q.ans, [], far, 2) : deal(q.ans, near, far, lv.opts);
    return q;
  };

  // ── 영어 문제. 이름표 예: abc:A · word:apple · pair:A · first:apple · low:a · read:cat ──
  const enPool = (n) => {
    const lv = EN[n - 1], tag = (k, a) => a.map((x) => `${k}:${x}`), names = (a) => a.map((w) => w.word);
    const abc = tag('abc', Y.UPPER.slice(0, lv.letters)), word = tag('word', names(Y.ENG.slice(0, lv.words)));
    const pair = tag('pair', Y.UPPER), first = tag('first', names(Y.ENG.filter((w) => w.letter !== 'X'))), read = tag('read', names(Y.ENG.filter((w) => w.word.length <= 4)));
    return [{ abc, word }, { abc, word }, { abc, word }, { pair, word, abc }, { first, pair, word }, { low: tag('low', Y.LOWER), first, read }][n - 1];
  };
  const english = (id, last, now = Date.now()) => {
    const st = state(id, 'en'), lv = EN[st.lv - 1], ease = st.ease;
    let pool = enPool(st.lv);
    if (ease) { const sure = sureOf(id, 'en', Object.values(pool).flat()).filter((x) => x !== last); pool = sure.length > 1 ? { sure } : { word: enPool(1).word }; }
    const item = take(id, 'en', pool, last, now), i = item.indexOf(':'), type = item.slice(0, i), v = item.slice(i + 1), count = ease ? 2 : lv.opts;
    const q = { type, item, ease, v, word: ['word', 'read', 'first'].includes(type) ? Y.ENG.find((w) => w.word === v) : null };
    if (type === 'word' || type === 'read') {
      q.ans = v;
      q.opts = deal(v, [], shuffle(Y.ENG.slice(0, type === 'read' ? 99 : lv.words).map((w) => w.word)), count);
      return q;
    }
    q.ans = type === 'pair' ? v.toLowerCase() : type === 'first' ? q.word.letter : v;
    const set = Y.LOWER.includes(q.ans) ? Y.LOWER : Y.UPPER.slice(0, lv.letters), like = alike(LIKE_E, q.ans).filter((x) => set.includes(x));
    q.opts = deal(q.ans, ease ? [] : shuffle(like).slice(0, lv.near), shuffle(set.filter((x) => !ease || !like.includes(x))), count);
    return q;
  };

  // 결과 하나. how: ok(한 번에) · help(힌트 보고) · miss(틀린 적 있음)
  const answer = (id, item, how, subj = 'ko', now = Date.now()) => {
    const st = state(id, subj), r = logOf(id, subj)[item] ??= { ok: 0, miss: 0 }, top = SUBJ[subj].levels.length;
    st.ease = false;
    if (how === 'ok') {
      r.ok++; r.miss = Math.max(0, r.miss - 1);
      if (r.due == null || r.due <= now) { r.box = Math.min(GAP.length - 1, (r.box || 0) + 1); r.due = now + GAP[r.box]; }
      st.down = 0; st.up++;
      if (st.up >= (st.lv + 1 >= (st.wall || 99) ? AGAIN : UP)) {
        st.up = 0;
        if (st.auto && st.lv < top) { st.lv++; if (st.lv > (st.wall || 99)) st.wall = 0; }
      }
    } else {
      st.up = 0; r.due = now;
      if (how === 'miss') {
        r.miss++; r.box = 0; st.down++;
        if (st.down >= DOWN) { st.down = 0; st.ease = true; if (st.auto && st.lv > 1) { st.wall = st.lv; st.lv--; } }
      }
    }
    S.save();
  };
  const setLevel = (id, lv, subj = 'ko') => { Object.assign(state(id, subj), { lv, up: 0, down: 0, ease: false, auto: false }); S.save(); };
  const setAuto = (id, subj = 'ko') => { Object.assign(state(id, subj), { auto: true, up: 0, down: 0 }); S.save(); };

  // 부모가 멀리서 정한 난이도. levels.json 에는 a · b 와 숫자만 있다(이름 없음). v 가 커졌을 때 한 번만 따른다
  const remote = async () => {
    try {
      const r = await fetch('levels.json', { cache: 'no-cache' });
      if (!r.ok) return;
      const all = await r.json(), seen = S.data.remote ??= {};
      for (const { id } of S.kids) for (const subj of Object.keys(SUBJ)) {
        const o = all[id]?.[subj], k = key(id, subj);
        if (!o || !(o.v > (seen[k] || 0)) || !SUBJ[subj].levels[o.lv - 1]) continue;
        setLevel(id, o.lv, subj);
        if (!o.fix) { state(id, subj).wall = 0; setAuto(id, subj); }
        seen[k] = o.v; S.save();
      }
    } catch { /* 인터넷이 없으면 다음에 */ }
  };

  // ── 쓰기: 0 길이 또렷 → 1 흐림 → 2 아주 흐림 → 3 혼자 쓰기부터 ──
  const steps = (id) => { S.data.write ??= {}; return S.data.write[id] ??= {}; };
  const writeStep = (id, ch) => steps(id)[ch] ?? Math.min(2, S.data.done[id]?.[ch] || 0);
  const wrote = (id, ch, result) => { // clean 잘 따라감 · hard 자주 벗어남 · solo 혼자 성공 · lost 혼자 쓰기가 아직 어려움
    const s = writeStep(id, ch);
    steps(id)[ch] = { clean: Math.min(3, s + 1), hard: Math.max(0, s - 1), solo: 3, lost: Math.min(s, 1) }[result] ?? s;
    S.save();
  };

  window.Level = { SUBJ, state, logOf, question, word, math, english, answer, setLevel, setAuto, remote, writeStep, wrote };
})();

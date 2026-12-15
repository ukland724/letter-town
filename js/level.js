// 난이도: 아이마다 따로, 앱이 스스로 맞춘다. 계산은 모두 이 기기 안에서 한다.
(() => {
  const H = window.Hangul, S = window.Store;
  const DAY = 86400000;
  const BASE = ['ㅏ', 'ㅓ', 'ㅗ', 'ㅜ', 'ㅣ'];
  // cons 자음 개수 · vows 모음 · opts 보기 수 · near 비슷한 글자를 몇 개 섞을지
  const LEVELS = [
    { cons: 7, vows: ['ㅏ'], opts: 2, near: 0, text: '가~사, 보기 2개' },
    { cons: 14, vows: ['ㅏ'], opts: 3, near: 0, text: '가~하, 보기 3개' },
    { cons: 14, vows: ['ㅏ'], opts: 3, near: 1, text: '가~하, 비슷한 글자 섞기' },
    { cons: 14, vows: BASE, opts: 3, near: 0, text: '가 거 고 구 기, 보기 3개' },
    { cons: 14, vows: BASE, opts: 4, near: 2, text: '가 거 고 구 기, 비슷한 글자 섞기' },
    { cons: 14, vows: H.VOWS, opts: 4, near: 2, text: '모든 모음, 비슷한 글자 섞기' },
  ];
  const UP = 5, AGAIN = 8, DOWN = 2; // 다섯 번 이어 맞히면 한 단계 위, 두 번 이어 틀리면 한 단계 아래. 내려왔던 단계로는 여덟 번 맞혀야 다시 올라간다
  const GAP = [0, 1, 2, 4, 8, 16].map((d) => d * DAY); // 맞힐수록 다음 복습까지 멀어진다

  const LIKE_C = ['ㄱㅋ', 'ㄴㄷㄹ', 'ㄷㅌ', 'ㄹㅌ', 'ㅁㅂㅇ', 'ㅂㅍ', 'ㅅㅈㅊ', 'ㅇㅎ'];
  const LIKE_V = ['ㅏㅓ', 'ㅏㅑ', 'ㅓㅕ', 'ㅑㅕ', 'ㅗㅜ', 'ㅗㅛ', 'ㅜㅠ', 'ㅛㅠ', 'ㅡㅣ'];
  const alike = (groups, x) => [...new Set(groups.filter((g) => g.includes(x)).flatMap((g) => [...g]))].filter((y) => y !== x);

  const rnd = (a) => a[Math.floor(Math.random() * a.length)];
  const shuffle = (a) => a.map((v) => [Math.random(), v]).sort((x, y) => x[0] - y[0]).map((x) => x[1]);
  const draw = (items, weight) => { // 무게만큼 자주 뽑기
    const w = items.map(weight); let t = Math.random() * w.reduce((s, v) => s + v, 0);
    for (let i = 0; i < items.length; i++) { t -= w[i]; if (t <= 0) return items[i]; }
    return items.at(-1);
  };

  const state = (id) => {
    const log = S.data.quiz[id] ??= {};
    S.data.level ??= {};
    // 예전 판에서 25문제 넘게 맞힌 아이는 그때의 난이도에서 이어 간다
    return S.data.level[id] ??= { lv: Object.values(log).reduce((s, r) => s + r.ok, 0) >= 25 ? 5 : 2, up: 0, down: 0, ease: false, auto: true };
  };
  const poolOf = (lv) => { const L = LEVELS[lv - 1]; return H.CONS.slice(0, L.cons).flatMap((c) => L.vows.map((v) => H.join(c, v))); };

  // 문제 하나. type: hear(듣고 찾기) · pic(그림 보고 첫 글자)
  const question = (id, type, last, now = Date.now()) => {
    const st = state(id), L = LEVELS[st.lv - 1], log = S.data.quiz[id], pool = poolOf(st.lv);
    const fits = (s) => s !== last && (type !== 'pic' || H.wordFor(s).length > 0);
    const isDue = (s) => log[s]?.due != null && log[s].due <= now;
    let list = pool.filter(fits);
    const sure = list.filter((s) => log[s] && log[s].ok >= 1 && !log[s].miss);
    const ease = st.ease;
    if (ease) list = sure.length ? sure : list.filter((s) => H.split(s).v === 'ㅏ');
    if (!list.length) list = pool.filter((s) => s !== last);
    const ans = draw(list, (s) => {
      const r = log[s];
      if (ease || !r) return 1.5;                 // 새 글자
      if (isDue(s)) return 2 + 0.7 * Math.min(3, r.miss); // 잊을 때가 됐거나 틀렸던 글자
      return 0.8;                                  // 잘 아는 글자는 가끔
    });
    const { c, v } = H.split(ans), count = ease ? 2 : L.opts;
    const near = ease ? [] : shuffle([...alike(LIKE_C, c).map((x) => H.join(x, v)), ...alike(LIKE_V, v).filter((x) => L.vows.includes(x)).map((x) => H.join(c, x))]).slice(0, L.near);
    const far = shuffle(pool.filter((s) => s !== ans && !near.includes(s) && !(ease && alike(LIKE_C, c).includes(H.split(s).c))));
    return { type, ans, ease, word: type === 'pic' ? rnd(H.wordFor(ans)) || null : null, opts: shuffle([ans, ...near, ...far].slice(0, count)) };
  };

  // 결과 하나. how: ok(한 번에) · help(힌트 보고) · miss(틀린 적 있음)
  const answer = (id, syl, how, now = Date.now()) => {
    const st = state(id), r = S.data.quiz[id][syl] ??= { ok: 0, miss: 0 };
    st.ease = false;
    if (how === 'ok') {
      r.ok++; r.miss = Math.max(0, r.miss - 1);
      if (r.due == null || r.due <= now) { r.box = Math.min(GAP.length - 1, (r.box || 0) + 1); r.due = now + GAP[r.box]; }
      st.down = 0; st.up++;
      if (st.up >= (st.lv + 1 >= (st.wall || 99) ? AGAIN : UP)) {
        st.up = 0;
        if (st.auto && st.lv < LEVELS.length) { st.lv++; if (st.lv > (st.wall || 99)) st.wall = 0; }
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
  const setLevel = (id, lv) => { Object.assign(state(id), { lv, up: 0, down: 0, ease: false, auto: false }); S.save(); };
  const setAuto = (id) => { Object.assign(state(id), { auto: true, up: 0, down: 0 }); S.save(); };

  // ── 쓰기: 0 길이 또렷 → 1 흐림 → 2 아주 흐림 → 3 혼자 쓰기부터 ──
  const steps = (id) => { S.data.write ??= {}; return S.data.write[id] ??= {}; };
  const writeStep = (id, ch) => steps(id)[ch] ?? Math.min(2, S.data.done[id]?.[ch] || 0);
  const wrote = (id, ch, result) => { // clean 잘 따라감 · hard 자주 벗어남 · solo 혼자 성공 · lost 혼자 쓰기가 아직 어려움
    const s = writeStep(id, ch);
    steps(id)[ch] = { clean: Math.min(3, s + 1), hard: Math.max(0, s - 1), solo: 3, lost: Math.min(s, 1) }[result] ?? s;
    S.save();
  };

  window.Level = { LEVELS, state, question, answer, setLevel, setAuto, writeStep, wrote };
})();

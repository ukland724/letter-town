// 아이 화면: 누구랑 놀까 → 마을 → 글자 공장 · 글자 길 · 퀴즈 극장 · 그림 집 (숫자 가게 · 영어 버스는 games.js)
(() => {
  const H = window.Hangul, S = window.Store, V = window.Voice, A = window.Art;
  const { icon, esc } = A;
  const app = document.getElementById('app'), over = document.getElementById('over');
  const $ = (q, el = app) => el.querySelector(q);
  const $$ = (q, el = app) => [...el.querySelectorAll(q)];
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const rnd = (a) => a[Math.floor(Math.random() * a.length)];

  const me = { who: 'a', turn: 0 }; // who: a · b · both
  const kidNow = () => (me.who === 'both' ? S.kids[me.turn % 2] : S.kids.find((k) => k.id === me.who));
  const friend = () => S.kids.find((k) => k !== kidNow());

  // ── 화면 바꾸기 ──
  let leave = null, visit = 0;
  const go = (fn, ...args) => {
    V.stop(); leave?.(); leave = null; over.innerHTML = ''; app.innerHTML = ''; app.className = '';
    const id = ++visit;
    leave = fn(() => id === visit, ...args) || null;
  };
  const bar = (title, back) => `<header class="bar"><button class="rb" data-back aria-label="뒤로">${icon.back}</button><h1>${esc(title)}</h1><div class="turn"></div></header>`;
  const wireBack = (fn) => $('[data-back]').addEventListener('click', () => { V.fx.pop(); go(fn); });
  const showTurn = () => { const k = kidNow(), t = $('.turn'); if (t) { t.textContent = me.who === 'both' ? `${k.name} 차례` : k.name; t.style.background = k.deep; } };
  const setKid = () => { const k = kidNow(); app.style.setProperty('--kid', k.color); app.style.setProperty('--deep', k.deep); app.style.setProperty('--soft', k.soft); showTurn(); };

  // 말하는 동안 인형도 같이 움직인다
  let talker = null;
  V.onTalk((on) => {
    if (!talker?.isConnected) return;
    if (on && talker.dataset.mood !== 'happy') talker.mood('talk');
    else if (!on && talker.dataset.mood === 'talk') talker.mood('idle');
  });

  const cast = () => { const b = A.buddy(kidNow()); $('.cast').replaceChildren(b); talker = b; return b; };

  // ── 1. 누구랑 놀까 ──
  const who = () => {
    const only = S.mine(), kids = only ? [only] : S.kids; // 주인을 정한 기기에서는 그 아이만 나온다
    app.className = only ? 'who solo' : 'who';
    app.innerHTML = `${A.scene()}<button class="parent" data-parent>${icon.gear}<span>부모 방</span></button><button class="parent quit" data-quit>${icon.off}<span>끄기</span></button>
      <h1 class="logo" aria-label="글자 마을">${[...'글자마을'].map((c, i) => `<span style="--i:${i}">${H.glyph(c, { w: 15, mono: ['#E0574A', '#E8932B', '#2F8F4E', '#1C6FA0'][i] })}</span>`).join('')}</h1>
      <div class="pair">${kids.map((k) => `<button class="pick" data-who="${k.id}" style="--kid:${k.color};--deep:${k.deep}"><span class="slot"></span><b>${esc(k.name)}</b></button>`).join('')}</div>
      ${only ? '' : '<button class="both" data-who="both">둘이 같이 놀래요</button>'}`;
    kids.forEach((k) => { const b = A.buddy(k); $(`[data-who="${k.id}"] .slot`).append(b); });
    $$('[data-who]').forEach((b) => b.addEventListener('click', () => {
      V.audio(); V.fx.yay();
      me.who = b.dataset.who; me.turn = 0;
      go(town, true);
    }));
    $('[data-parent]').addEventListener('click', () => go(window.Parent.gate));
    $('[data-quit]').addEventListener('click', askQuit);
  };

  // ── 끄기 ── 새로 열면(reload) 서비스 워커가 인터넷에서 새 판을 받아 온다
  const askQuit = () => {
    V.stop();
    over.innerHTML = `<div class="modal"><div class="sheet-box"><h2>글자 마을을 끌까요?</h2><button class="big go" data-off>${icon.off}끄기</button><button class="big lite" data-re>${icon.again}새로 열기</button><p class="foot">새로 열면 업데이트가 들어와요.</p><button class="link" data-no>더 놀래요</button></div></div>`;
    $('[data-no]', over).addEventListener('click', () => { over.innerHTML = ''; });
    $('[data-re]', over).addEventListener('click', () => location.reload());
    $('[data-off]', over).addEventListener('click', () => { go(bye); window.close(); });
  };
  // 기기가 앱을 스스로 닫지 못하게 하면 이 화면이 남는다. 다시 돌아오면 main.js 가 새로 연다
  const bye = () => {
    app.className = 'gate bye';
    app.innerHTML = `${A.scene()}<div class="card-box"><span class="slot"></span><h1>안녕, 또 만나요!</h1><p class="foot">이제 화면을 꺼도 돼요.</p><button class="big go" data-re>${icon.again}다시 열기</button></div>`;
    $('.slot').append(A.buddy(S.mine() || S.kids[0]));
    $('[data-re]').addEventListener('click', () => location.reload());
  };

  // ── 2. 마을 ──
  const PLACES = [['make', '글자 공장', () => make], ['trace', '글자 길', () => chart], ['quiz', '퀴즈 극장', () => quiz], ['draw', '그림 집', () => sketch]];
  const town = (alive, hello) => {
    app.className = 'town';
    app.innerHTML = `${A.scene()}<header class="bar clear"><button class="rb" data-back aria-label="처음으로">${icon.back}</button><h1></h1><button class="parent" data-parent>${icon.gear}<span>부모 방</span></button></header>
      <nav class="places">${PLACES.map(([id, name]) => `<button class="place" data-go="${id}">${A.houses[id]}<b>${name}</b></button>`).join('')}</nav>
      <div class="crew"></div>`;
    setKid();
    wireBack(who);
    $('[data-parent]').addEventListener('click', () => go(window.Parent.gate));
    const crew = (me.who === 'both' ? S.kids : [kidNow()]).map((k) => { const b = A.buddy(k); $('.crew').append(b); return b; });
    crew.forEach((b) => b.addEventListener('click', () => { b.mood('happy', 1400); V.fx.yay(); }));
    $('.crew').insertAdjacentHTML('beforeend', `<button class="dressup">${window.Deco.pic('crown')}<b>꾸미기</b></button>`);
    $('.dressup').addEventListener('click', () => { V.fx.pop(); go(window.Deco.room); });
    talker = crew[0];
    $$('[data-go]').forEach((b) => b.addEventListener('click', () => { V.fx.pop(); go(PLACES.find((p) => p[0] === b.dataset.go)[2]()); }));
    if (hello) wait(350).then(() => alive() && V.say([...(me.who === 'both' ? S.kids.map((k) => `call:${k.id}`) : [`call:${me.who}`]), 'say:hello']));
  };

  // ── 3. 글자 공장: 자음 + 모음 = 글자 ──
  const make = (alive) => {
    app.className = 'make';
    app.innerHTML = `${bar('글자 공장')}<main>
      <section class="stage"><div class="cast"></div>
        <div class="belt"><div class="blk c empty"></div><div class="blk v empty"></div><button class="blk out" hidden aria-label="다시 듣기"></button></div>
        <p class="line" aria-live="polite"></p>
        <div class="after"><button class="big" data-write disabled>${icon.pencil}써 보기</button></div></section>
      <section class="trays"><div class="tray cons">${H.CONS.map((c) => `<button class="key c" data-c="${c}">${H.glyph(c, { w: 14, mono: '#fff' })}</button>`).join('')}</div>
        <div class="tray vows">${H.VOWS.map((v) => `<button class="key v" data-v="${v}">${H.glyph(v, { w: 14, mono: '#fff' })}</button>`).join('')}</div></section></main>`;
    setKid(); wireBack(town);
    let c = null, v = null, b = cast(), job = 0;
    const belt = $('.belt'), line = $('.line'), outB = $('.blk.out');
    const put = (el, ch) => { el.classList.toggle('empty', !ch); el.innerHTML = ch ? H.glyph(ch, { w: 14, mono: '#fff' }) : ''; el.classList.remove('pop'); void el.offsetWidth; if (ch) el.classList.add('pop'); };
    const mark = () => $$('.key').forEach((k) => k.classList.toggle('on', k.dataset.c === c || k.dataset.v === v));
    line.textContent = '빨강 하나, 파랑 하나 골라 봐!';

    const tell = async () => {
      const my = ++job, syl = H.join(c, v), ok = () => alive() && my === job;
      const merge = () => { if (!ok() || belt.classList.contains('merged')) return; belt.classList.add('merged'); outB.hidden = false; outB.innerHTML = H.glyph(syl); V.fx.yay(); b.mood('happy', 1500); };
      belt.classList.remove('merged'); outB.hidden = true; b.mood('talk');
      line.innerHTML = `<i class="c">${H.NAMES[c]}</i> 그리고 <i class="v">${H.NAMES[v]}</i>`;
      $('[data-write]').disabled = false;
      const key = c + v, called = `call:${kidNow().id}`;
      let fine;
      if (V.hasStory(key)) { const t = setTimeout(merge, 2600); fine = await V.say([called, `story:${key}`]); clearTimeout(t); if (ok()) merge(); } else {
        const hop = (id) => {
          if (!ok()) return;
          const el = id === `jamo:${c}` ? $('.blk.c') : id === `jamo:${v}` ? $('.blk.v') : null;
          if (el) { el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop'); }
          if (id === `syl:${syl}`) merge();
        };
        fine = await V.say([called, 'say:this', `jamo:${c}`, 'say:and', `jamo:${v}`, 'say:meet', `syl:${syl}`], hop);
      }
      if (!fine || !ok()) return;
      const w = rnd(H.wordFor(syl));
      line.innerHTML = `<b>${syl}!</b>`;
      if (w) { line.innerHTML = `<span class="pic">${w.pic}</span><b>${esc(w.word)}</b>`; await wait(250); if (ok()) await V.say([`word:${w.word}`]); }
      if (ok() && me.who === 'both') { me.turn++; setKid(); b = cast(); }
    };
    const choose = (k) => {
      if (c && v && belt.classList.contains('merged')) { // 다 만든 뒤 새로 고르면 그 칸만 바뀐다
        belt.classList.remove('merged'); outB.hidden = true;
      }
      if (k.dataset.c) { c = k.dataset.c; put($('.blk.c'), c); } else { v = k.dataset.v; put($('.blk.v'), v); }
      V.fx.pop(); mark();
      if (c && v) tell(); else { job++; line.textContent = c ? '이번엔 파랑을 골라 봐!' : '이번엔 빨강을 골라 봐!'; V.say([`jamo:${c || v}`]); }
    };
    $$('.key').forEach((k) => k.addEventListener('click', () => choose(k)));
    outB.addEventListener('click', () => V.say([`syl:${H.join(c, v)}`]));
    $('[data-write]').addEventListener('click', () => go(write, [H.join(c, v)], 0, make));
    return () => { job++; };
  };

  // ── 4. 글자 길: 고르는 판 ──
  const sets = () => {
    const k = kidNow(), can = (w) => [...w].every((ch) => H.strokes(ch));
    const ours = [k.full, friend().full, ...window.FAMILY.words].filter((w) => w && can(w));
    return [
      { id: 'c', name: '자음', rows: [H.CONS] }, { id: 'v', name: '모음', rows: [H.VOWS] },
      { id: 's', name: '가나다', rows: [H.CONS.map((c) => H.join(c, 'ㅏ')), H.CONS.map((c) => H.join(c, 'ㅗ')), H.CONS.map((c) => H.join(c, 'ㅜ')), H.CONS.map((c) => H.join(c, 'ㅣ'))] },
      { id: 'w', name: '낱말', levels: window.Words.LEVELS },
      { id: 'n', name: '우리 이름', words: ours },
    ];
  };
  // 써 본 낱말 기록: { 아이: { 낱말: 횟수 } }
  const wroteWords = (id) => { S.data.words ??= {}; return S.data.words[id] ??= {}; };
  const wordSheet = (levels, lv) => {
    const did = wroteWords(kidNow().id);
    return `<div class="lvs">${levels.map((l, i) => `<button data-lv="${i + 1}" aria-pressed="${i + 1 === lv}" aria-label="${i + 1}단계 ${l.name}">${i + 1}</button>`).join('')}<b>${levels[lv - 1].name}</b></div>
      <div class="wcards">${levels[lv - 1].words.map((w, i) => `<button class="wcard ${did[w.word] ? 'did' : ''}" data-w="${i}" aria-label="${w.word}"><i>${w.pic}</i>${[...w.word].map((c) => H.glyph(c)).join('')}${did[w.word] ? '<em aria-label="써 봤어요">⭐</em>' : ''}</button>`).join('')}</div>`;
  };
  const chartOf = (title, cls, back, setsOf) => {
    let tab = null; const picked = {}; // 낱말 단계: 고르지 않으면 그 아이의 한글 단계
    const chart = () => {
      app.className = `chart ${cls}`;
      const all = setsOf(), k = kidNow(), done = S.data.done[k.id], set = all.find((s) => s.id === tab) || all[0];
      const lv = picked[k.id] || window.Level.state(k.id).lv;
      const tile = (ch, list, i) => `<button class="tile ${done[ch] ? 'did' : ''}" data-l="${esc(list.join(''))}" data-n="${i}">${H.glyph(ch)}${done[ch] ? '<em aria-label="써 봤어요"></em>' : ''}</button>`;
      app.innerHTML = `${bar(title)}${all.length > 1 ? `<div class="tabs" role="tablist">${all.map((s) => `<button role="tab" aria-selected="${s === set}" data-t="${s.id}">${s.name}</button>`).join('')}</div>` : ''}
        <main class="sheet">${set.levels ? wordSheet(set.levels, lv) : set.words ? `<div class="words">${set.words.map((w) => `<div class="word">${[...w].map((ch, i) => tile(ch, [...w], i)).join('')}</div>`).join('')}</div>`
          : set.rows.map((r) => `<div class="grid">${r.map((ch, i) => tile(ch, r, i)).join('')}</div>`).join('')}</main>`;
      setKid(); wireBack(back());
      $$('[data-t]').forEach((b) => b.addEventListener('click', () => { tab = b.dataset.t; V.fx.pop(); go(chart); }));
      $$('[data-lv]').forEach((b) => b.addEventListener('click', () => { picked[k.id] = +b.dataset.lv; V.fx.pop(); go(chart); }));
      $$('.wcard').forEach((b) => b.addEventListener('click', () => { const words = set.levels[lv - 1].words, i = +b.dataset.w; V.fx.pop(); go(write, [...words[i].word], 0, chart, title, cls, { words, i, n: 0 }); }));
      $$('.tile').forEach((b) => b.addEventListener('click', () => { V.fx.pop(); go(write, [...b.dataset.l], +b.dataset.n, chart, title, cls); }));
    };
    return chart;
  };
  const chart = chartOf('글자 길', '', () => town, sets);
  const soundOf = (ch) => (H.NAMES[ch] ? `jamo:${ch}` : /[0-9]/.test(ch) ? `num:${ch}` : /[a-z]/i.test(ch) ? `abc:${ch.toUpperCase()}` : `syl:${ch}`);

  // ── 5. 쓰기판 ──
  const write = (alive, list, at, back, title = '글자 길', cls = '', run = null) => { // run: 낱말 쓰기 { words, i 지금 낱말, n 끝낸 낱말 수 }
    app.className = `write ${cls}`;
    app.innerHTML = `${bar(title)}<main>
      <section class="side"><div class="cast"></div><button class="hear" data-hear aria-label="소리 듣기"><span class="now"></span>${icon.ear}</button></section>
      <section class="board"><div class="paper"></div></section>
      <section class="tools"></section></main>`;
    setKid(); wireBack(back);
    let road, ink, solo = false, b, fails = 0;
    const step = () => window.Level.writeStep(kidNow().id, ch());
    const grade = (r) => window.Level.wrote(kidNow().id, ch(), r);
    const count = () => { const d = S.data.done[kidNow().id]; d[ch()] = (d[ch()] || 0) + 1; S.save(); };
    const paper = $('.paper'), tools = $('.tools');
    const ch = () => list[at];
    let got = new Set(); // 이 낱말에서 써 낸 자리
    const theWord = () => run && `word:${run.words[run.i].word}`;
    const lone = () => run && list.length === 1; // 한 글자 낱말은 글자 소리와 낱말이 같다
    const head = () => { if (run) $('.bar h1').innerHTML = `${run.words[run.i].pic} ${list.map((c, i) => `<span class="${i === at ? 'on' : ''}">${c}</span>`).join('')}`; };
    // 한 글자를 써 냈을 때 들려줄 소리. 낱말을 다 썼으면 낱말을 읽어 준다
    const wrote = () => {
      count(); got.add(at);
      if (!run || got.size < list.length) return soundOf(ch());
      for (const k of me.who === 'both' ? S.kids : [kidNow()]) { const d = wroteWords(k.id), w = run.words[run.i].word; d[w] = (d[w] || 0) + 1; }
      S.save(); got = new Set(); return theWord();
    };

    const buttons = (won) => {
      tools.innerHTML = solo
        ? `<button class="big lite" data-a="clear">${icon.eraser}지우기</button><button class="big lite" data-a="road">${icon.back}길 보기</button>${won ? `<button class="big go" data-a="next">다음 글자${icon.next}</button>` : `<button class="big go" data-a="check">${icon.check}다 썼어요</button>`}`
        : `<button class="big lite" data-a="demo">${icon.show}보여 줘</button><button class="big ${won ? 'go' : 'lite'}" data-a="solo">${icon.pencil}혼자 쓰기</button><button class="big ${won ? 'go' : 'lite'}" data-a="next">다음${icon.next}</button>`;
    };
    const praise = (extra) => { V.fx.yay(); b.mood('happy', 2600); sparkle(paper); return V.say([`call:${kidNow().id}`, V.good(), extra]); };

    // quiet: 「길 보기」 로 돌아온 때. 이때는 늘 길을 보여 준다
    const start = (quiet) => {
      solo = false; ink?.destroy(); ink = null; paper.innerHTML = ''; paper.className = 'paper';
      const k = kidNow();
      setKid(); b = cast(); buttons(false); head();
      $('.now').innerHTML = H.glyph(ch());
      if (!quiet) { fails = 0; if (step() >= 3) { road?.halt(); alone(); return; } }
      road = new window.Trace.Road(paper, {
        kid: k, still: A.stillOf(k.id), face: A.drawnFace(k),
        onStroke: (n) => { V.fx.step(n); },
        onDone: () => { grade(road.slips <= 2 ? 'clean' : road.slips >= 6 ? 'hard' : 'same'); praise(wrote()); buttons(true); },
      });
      road.load(ch());
      road.fade(Math.min(2, step())); // 잘 쓰는 글자일수록 길이 흐려진다
      if (!quiet) { V.say([`call:${k.id}`, at === 0 && theWord(), !lone() && soundOf(ch()), 'say:write']); if (!S.data.done[k.id][ch()]) road.demo(); }
    };
    const alone = () => {
      solo = true; road?.halt(); road = null; paper.innerHTML = '<i class="guide h"></i><i class="guide v"></i>'; paper.className = 'paper solo';
      ink = new window.Trace.Ink(paper, { color: kidNow().deep, width: Math.min(8, H.roomy(ch()) * 0.8), onInk: () => paper.querySelector('.ghost')?.remove() });
      buttons(false); V.say([`call:${kidNow().id}`, 'say:solo', soundOf(ch())]);
    };
    const check = () => {
      if (!ink.list.length) return;
      const ok = ink.likeness(ch()) >= 0.72;
      paper.querySelector('.ghost')?.remove();
      const g = document.createElement('div'); g.className = 'ghost'; g.innerHTML = H.glyph(ch(), { w: 12 }); paper.prepend(g);
      if (ok) { grade('solo'); praise(wrote()); buttons(true); return; }
      b.mood('think', 2000); fails++;
      const my = ink, said = V.say([`call:${kidNow().id}`, 'say:retry']);
      // 두 번 어려워하면 길을 다시 보여 준다
      if (fails >= 2) { fails = 0; grade('lost'); said.then(() => alive() && solo && ink === my && start(true)); }
    };
    tools.addEventListener('click', (e) => {
      const a = e.target.closest('[data-a]')?.dataset.a;
      if (!a) return;
      V.fx.pop();
      if (a === 'demo') { road.demo(); buttons(false); }
      if (a === 'solo') alone();
      if (a === 'road') start(true);
      if (a === 'clear') { ink.clear(); paper.querySelector('.ghost')?.remove(); buttons(false); }
      if (a === 'check') check();
      if (a === 'next') {
        at++; if (me.who === 'both') me.turn++;
        if (at >= list.length && run) { // 다음 낱말로. 낱말 세 개마다 축하한다
          run.i = (run.i + 1) % run.words.length; run.n++; list = [...run.words[run.i].word]; at = 0; got = new Set();
          if (run.n % 3 === 0) { party(() => go(back), () => start()); return; }
        } else if (at >= list.length) { at = 0; party(() => go(back), () => start()); return; }
        start();
      }
    });
    $('[data-hear]').addEventListener('click', () => V.say([theWord(), !lone() && soundOf(ch())]));
    start();
    return () => { road?.halt(); ink?.destroy(); };
  };
  const sparkle = (host) => {
    const s = document.createElement('div'); s.className = 'sparkle';
    s.innerHTML = Array.from({ length: 14 }, (_, i) => `<i style="--a:${i * 25.7}deg;--c:${['#F2695C', '#FFD65A', '#2F9BD6', '#8FD16A'][i % 4]}"></i>`).join('');
    host.append(s); setTimeout(() => s.remove(), 1200);
  };

  // ── 6. 퀴즈: 한글 · 숫자 · 영어가 같은 틀을 쓴다 ──
  // spec: next 문제 내기 · say 묻는 말 · stage 무대 그림 · card 보기 그림 · wrong 틀렸을 때 할 말 · win 맞혔을 때 할 말 · won 무대에 답 채우기
  const ROUND = 5;
  const runQuiz = (alive, spec) => {
    app.className = `quiz ${spec.cls || ''}`;
    app.innerHTML = `${bar(spec.title)}<main><div class="lamps">${'<i></i>'.repeat(ROUND)}</div>
      <section class="show"><div class="cast"></div><button class="ask" aria-label="다시 듣기"></button></section><section class="cards"></section></main>`;
    setKid(); wireBack(spec.back);
    let n = 0, q, b, locked = true, last = '', hint = 0;
    const calm = () => clearTimeout(hint);
    // 오래 망설이면 정답이 살짝 흔들린다. 힌트를 보고 맞히면 단계는 그대로 둔다
    const nudge = (ms = 9000) => { calm(); hint = setTimeout(() => {
      if (!alive() || locked) return;
      const c = $$('.card')[q.opts.indexOf(q.ans)]; q.helped = true;
      c.classList.remove('hint'); void c.offsetWidth; c.classList.add('hint');
      nudge(6000);
    }, ms); };
    const ask = async () => { calm(); if (await V.say([`call:${kidNow().id}`, ...spec.say(q)]) && alive() && !locked) nudge(); };
    const next = () => {
      setKid();
      q = spec.next(kidNow().id, last, n); last = q.item; locked = false;
      b = cast();
      $('.ask').innerHTML = spec.stage(q); $('.ask').dataset.type = q.type;
      $('.cards').innerHTML = q.opts.map((o, i) => `<button class="card" data-i="${i}">${spec.card(q, o)}</button>`).join('');
      ask();
    };
    $('.ask').addEventListener('click', () => !locked && ask());
    $('.cards').addEventListener('click', async (e) => {
      const c = e.target.closest('.card');
      if (!c || locked || c.classList.contains('no')) return;
      calm();
      if (q.opts[+c.dataset.i] !== q.ans) {
        c.classList.add('no'); V.fx.soft(); b.mood('think', 1500);
        q.missed = true;
        V.say(...spec.wrong(q)).then((said) => said && alive() && !locked && nudge(6000));
        return;
      }
      locked = true; c.classList.add('yes'); V.fx.yay(); b.mood('happy'); sparkle($('.show'));
      window.Level.answer(kidNow().id, q.item, q.missed ? 'miss' : q.helped ? 'help' : 'ok', spec.subj);
      $$('.lamps i')[n].classList.add('on');
      spec.won?.(q);
      await Promise.all([V.say([`call:${kidNow().id}`, V.good(), ...spec.win(q)]), wait(1500)]);
      if (!alive()) return;
      n++; if (me.who === 'both') me.turn++;
      if (n < ROUND) next(); else party(() => go(spec.back), () => go(spec.again));
    });
    next();
    return calm;
  };
  // 한 판 다섯 문제: 글자 셋, 기초 낱말 둘. 둘이 번갈아 해도 고루 나온다
  const MIX = ['hear', 'word', 'word', 'pic', 'hear'];
  const isWord = (q) => q.type[0] === 'w';
  const quiz = (alive) => runQuiz(alive, {
    subj: 'ko', title: '퀴즈 극장', back: town, again: quiz,
    next: (id, last, n) => (MIX[n] === 'word' ? window.Level.word(id, last) : window.Level.question(id, MIX[n], last)),
    say: (q) => ({ pic: () => [`word:${q.word.word}`, 'say:firstq'], hear: () => [`syl:${q.ans}`, 'say:find'], wread: () => ['say:read'] }[q.type] || (() => [`word:${q.ans}`, 'say:find']))(),
    stage: (q) => ({
      pic: () => `<span class="pic">${q.word.pic}</span><b><i>?</i>${esc(q.word.word.slice(1))}</b>`,
      wtxt: () => `<span class="pic">${q.word.pic}</span><b>낱말을 찾아봐!</b>`, wread: () => `<b class="wd-big">${esc(q.ans)}</b>`,
    }[q.type] || (() => `${icon.ear}<b>듣고 찾아봐!</b>`))(),
    card: (q, o) => (!isWord(q) ? H.glyph(o) : q.type === 'wtxt' ? `<b class="wd" style="--n:${o.length}">${esc(o)}</b>` : `<i class="pic">${H.BASIC.find((w) => w.word === o).pic}</i>`),
    wrong: (q) => [['say:retry', q.word ? `word:${q.word.word}` : `syl:${q.ans}`]],
    win: (q) => [isWord(q) ? `word:${q.ans}` : `syl:${q.ans}`],
    won: (q) => {
      if (isWord(q)) $('.ask').innerHTML = `<span class="pic">${q.word.pic}</span><b class="wd-big">${esc(q.ans)}</b>`;
      else if (q.word) $('.ask b i').textContent = q.ans;
    },
  });

  // ── 7. 축하 무대 ──
  const party = (home, again) => {
    const mine = me.who === 'both' ? rnd(S.kids) : kidNow(), f = A.faces[mine.id].party;
    const gifts = (me.who === 'both' ? S.kids : [mine]).map((k) => [k.id, window.Deco.give(k.id)]), gift = gifts.find(([id]) => id === mine.id)[1];
    over.innerHTML = `<div class="party"><div class="conf">${Array.from({ length: 36 }, (_, i) => `<i style="left:${(i * 37) % 100}%;--d:${(i % 9) * 0.28}s;--c:${['#F2695C', '#FFD65A', '#2F9BD6', '#8FD16A', '#8F6BC9'][i % 5]}"></i>`).join('')}</div>
      <h2>참 잘했어요!</h2>${f ? `<div class="frame">${f.video ? `<video src="${f.url}" playsinline autoplay></video>` : `<img src="${f.url}" alt="">`}</div>` : ''}
      <div class="dance"></div>${gift ? `<button class="gift" data-x="dress">${window.Deco.pic(gift.id)}<b>새 스티커!</b></button>` : ''}<div class="row"><button class="big lite" data-x="home">${icon.home}나가기</button><button class="big go" data-x="again">${icon.again}또 할래요</button></div></div>`;
    S.kids.forEach((k) => { const d = A.buddy(k); d.mood('happy'); $('.dance', over).append(d); });
    V.fx.fanfare();
    const vid = $('video', over);
    if (vid) vid.play().catch(() => {});
    else wait(900).then(() => over.firstChild && V.say([...(me.who === 'both' ? S.kids.map((k) => `call:${k.id}`) : [`call:${mine.id}`]), 'say:done', gift && 'say:sticker']));
    $('[data-x=dress]', over)?.addEventListener('click', () => { me.turn = S.kids.indexOf(mine); go(window.Deco.room); });
    $('[data-x=home]', over).addEventListener('click', () => { over.innerHTML = ''; home(); });
    $('[data-x=again]', over).addEventListener('click', () => { over.innerHTML = ''; V.stop(); again(); });
  };

  // ── 8. 그림 집 ──
  const COLORS = ['#E0574A', '#F29A2E', '#FFD23F', '#57B35C', '#2F9BD6', '#8F6BC9', '#F08BB4', '#3B3B4F'];
  const sketch = () => {
    app.className = 'sketch';
    app.innerHTML = `${bar('그림 집')}<main><section class="board"><div class="paper free"></div></section>
      <section class="crayons">${COLORS.map((c, i) => `<button class="cray" style="--c:${c}" data-c="${c}" aria-label="크레파스 ${i + 1}" aria-pressed="${i === 0}"></button>`).join('')}</section>
      <section class="tools"><button class="big lite" data-a="undo">${icon.undo}되돌리기</button><button class="big lite" data-a="clear">${icon.eraser}새 종이</button><button class="big go" data-a="done">${icon.check}다 그렸어요</button></section></main>`;
    setKid();
    const ink = new window.Trace.Ink($('.paper'), { color: COLORS[0], width: 4.5 });
    // 그린 것이 있으면 저장할지 묻고 나서 next (새 종이 · 나가기)
    const ask = (next) => {
      if (!ink.list.length) { next(); return; }
      const cv = document.createElement('canvas'), c = cv.getContext('2d'); cv.width = ink.cv.width; cv.height = ink.cv.height;
      c.fillStyle = '#FFFDF6'; c.fillRect(0, 0, cv.width, cv.height); c.drawImage(ink.cv, 0, 0);
      over.innerHTML = `<div class="modal"><div class="sheet-box"><h2>그림을 저장할까요?</h2><img class="keep-pic" alt="" src="${cv.toDataURL()}"><div class="row"><button class="big go" data-yes>${icon.check}저장하기</button><button class="big lite" data-no>${icon.close}저장 안 하기</button></div><button class="link" data-more>더 그릴래요</button></div></div>`;
      const shut = () => { over.innerHTML = ''; };
      $('[data-more]', over).addEventListener('click', shut);
      $('[data-no]', over).addEventListener('click', () => { shut(); V.fx.soft(); next(); });
      $('[data-yes]', over).addEventListener('click', async () => {
        $$('button', over).forEach((b) => { b.disabled = true; });
        try {
          const how = await window.Gallery.save(await new Promise((ok) => cv.toBlob(ok, 'image/png')), me.who);
          window.toast(how === 'fail' ? '앱 안에 저장했어요. 폴더에는 못 넣었으니 부모 방 → 그림에서 봐 주세요.' : '그림을 저장했어요!');
          V.fx.yay(); shut(); next();
        } catch (e) { console.error(e); window.toast('저장하지 못했어요. 한 번 더 눌러 주세요.'); shut(); }
      });
    };
    $('[data-back]').addEventListener('click', () => { V.fx.pop(); ask(() => go(town)); });
    $('[data-a=done]').addEventListener('click', () => { V.fx.pop(); ask(() => ink.clear()); });
    $$('.cray').forEach((b) => b.addEventListener('click', () => { ink.color = b.dataset.c; V.fx.pop(); $$('.cray').forEach((x) => x.setAttribute('aria-pressed', x === b)); }));
    $('[data-a=undo]').addEventListener('click', () => ink.undo());
    $('[data-a=clear]').addEventListener('click', () => { V.fx.soft(); ask(() => ink.clear()); });
    return () => ink.destroy();
  };

  window.Play = { go, who, town, party, me, PLACES, kit: { go, me, $, $$, bar, wireBack, setKid, kidNow, wait, cast, sparkle, runQuiz, chartOf } };
})();

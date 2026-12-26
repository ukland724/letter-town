// 목소리: 말을 조각으로 나눠 이어 말한다. 녹음이 있는 조각은 가족 목소리로, 없는 조각은 기기 목소리로.
(() => {
  const { NAMES, CONS, VOWS, join, hasBatchim, WORDS, BASIC } = window.Hangul;
  const { media, data, kids } = window.Store;
  const Y = window.Symbols;

  const SAY = {
    this: '이건', and: '그리고', meet: '둘이 만나면~',
    hello: '안녕! 오늘은 뭐 하고 놀까?',
    write: '길을 따라가 볼까?', solo: '이번엔 혼자 써 보자!',
    find: '어디 있을까?', firstq: '무슨 글자로 시작할까?',
    good1: '우와, 잘했어!', good2: '최고야!', good3: '정말 멋지다!',
    retry: '괜찮아, 다시 해 보자!', done: '오늘도 정말 잘했어! 사랑해!',
    tapcount: '하나씩 눌러서 세어 봐!', count: '괜찮아, 같이 세어 보자!', inall: '모두 다 셌어!', howmany: '몇 개일까?', more: '어느 쪽이 더 많을까?', nextnum: '다음은 뭘까?',
    plus: '더하기', allhow: '모두 몇 개일까?', minus: '빼기', left: '몇 개가 남을까?',
    sticker: '새 스티커를 받았어!',
    pair: '작은 글자 짝은 뭘까?', read: '이 낱말은 뭘까?',
  };
  const call = (kid) => (kid.name ? kid.name + (hasBatchim(kid.name) ? '아' : '야') : '친구야');

  // 조각 이름 → 글
  const textOf = (id) => {
    const i = id.indexOf(':'), kind = id.slice(0, i), v = id.slice(i + 1);
    if (kind === 'call') return call(kids.find((k) => k.id === v)) + '!';
    if (kind === 'jamo') return NAMES[v];
    if (kind === 'say') return SAY[v];
    if (kind === 'story') { const [c, w] = v; return `이건 ${NAMES[c]}${hasBatchim(NAMES[c]) ? '과' : '와'} ${NAMES[w]}야. 그래서 ${join(c, w)}야~`; }
    if (kind === 'num') return Y.NUM[v];
    if (kind === 'cnt') return Y.COUNT[v];
    return v; // syl, word, abc, en
  };

  const GROUPS = [
    { id: 'start', name: '먼저 녹음하면 좋아요', note: '이것만 녹음해도 우리 집 목소리 앱이 돼요.', ids: [...kids.map((k) => `call:${k.id}`), 'say:good1', 'say:good2', 'say:good3', 'say:retry', 'say:done', 'say:hello'] },
    { id: 'story', name: '가나다 이야기', note: '한 문장을 통째로 녹음해요. 이름은 빼고 말해 주세요.', ids: CONS.map((c) => `story:${c}ㅏ`) },
    { id: 'guide', name: '놀이 말', note: '놀이하는 동안 나오는 말이에요.', ids: ['say:this', 'say:and', 'say:meet', 'say:write', 'say:solo', 'say:find', 'say:firstq', 'say:sticker'] },
    { id: 'jamo', name: '자음과 모음 이름', note: '', ids: [...CONS, ...VOWS].map((j) => `jamo:${j}`) },
    { id: 'syl', name: '글자 소리', note: '가나다 줄부터 하고, 나머지는 천천히 해도 돼요.', ids: VOWS.flatMap((v) => CONS.map((c) => `syl:${join(c, v)}`)) },
    { id: 'word', name: '낱말', note: '', ids: [...new Set([...BASIC.map((w) => w.word), ...WORDS.map((w) => w.word), ...Y.ENG.map((w) => w.ko)])].map((w) => `word:${w}`) },
    { id: 'write', name: '글자 길 낱말', note: '글자 길에서 써 보는 낱말이에요. 녹음하지 않으면 기기 목소리가 말해요.', ids: [...new Set(window.Words.ALL.map((w) => w.word))].filter((w) => ![...BASIC, ...WORDS].some((x) => x.word === w) && !Y.ENG.some((x) => x.ko === w)).map((w) => `word:${w}`) },
    { id: 'math', name: '숫자', note: '하나 둘 셋과 일 이 삼을 따로 녹음해요.', ids: ['tapcount', 'count', 'inall', 'howmany', 'more', 'nextnum', 'plus', 'allhow', 'minus', 'left'].map((x) => `say:${x}`).concat(Array.from({ length: 10 }, (_, i) => `cnt:${i + 1}`), Array.from({ length: 11 }, (_, i) => `num:${i}`)) },
    { id: 'en', name: '영어', note: '녹음하지 않으면 휴대폰의 영어 목소리가 말해요.', ids: ['say:pair', 'say:read', ...Y.UPPER.map((x) => `abc:${x}`), ...Y.ENG.map((w) => `en:${w.word}`)] },
  ];
  const langOf = (id) => (/^(abc|en):/.test(id) ? 'en' : 'ko');
  const SPEAKERS = () => [{ id: 'mom', name: '엄마' }, { id: 'dad', name: '아빠' }, ...kids.map((k) => ({ id: k.id, name: k.name }))];

  let ctx, out;
  const audio = () => {
    if (!ctx) {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      out = ctx.createGain(); out.connect(ctx.destination);
    }
    if (ctx.state !== 'running') ctx.resume();
    return ctx;
  };

  // 녹음 앞뒤의 조용한 부분을 찾아 잘라 쓴다 (조각을 이을 때 뚝뚝 끊기지 않게)
  const trim = (buf) => {
    const ch = buf.getChannelData(0), win = Math.floor(buf.sampleRate * 0.02), rms = [];
    for (let i = 0; i + win <= ch.length; i += win) {
      let s = 0; for (let j = i; j < i + win; j++) s += ch[j] * ch[j];
      rms.push(Math.sqrt(s / win));
    }
    const top = Math.max(0, ...rms);
    if (top < 0.004) return null; // 아무 소리도 없음
    const on = rms.map((r) => r > top * 0.08);
    const s = Math.max(0, on.indexOf(true) * 0.02 - 0.06), e = Math.min(buf.duration, (on.lastIndexOf(true) + 1) * 0.02 + 0.12);
    return { s, e, g: Math.min(6, 0.25 / top) };
  };
  const prepare = async (blob) => {
    const buf = await audio().decodeAudioData(await blob.arrayBuffer());
    const t = trim(buf);
    return t && { blob, ...t };
  };

  const cache = new Map();
  const load = async (key) => {
    if (!cache.has(key)) {
      const m = await media.get(key);
      cache.set(key, { buf: await audio().decodeAudioData(await m.blob.arrayBuffer()), ...m });
      if (cache.size > 80) cache.delete(cache.keys().next().value);
    }
    return cache.get(key);
  };

  let turn = 0, stopNow = () => {};
  const listeners = new Set();
  const talking = (on, text) => listeners.forEach((f) => f(on, text));

  const playClip = (key) => new Promise((ok, no) => {
    load(key).then(({ buf, s = 0, e = buf.duration, g = 1 }) => {
      const src = ctx.createBufferSource(), gain = ctx.createGain();
      src.buffer = buf; gain.gain.value = g;
      src.connect(gain).connect(out);
      src.onended = ok;
      stopNow = () => { try { src.stop(); } catch { /* 이미 끝남 */ } ok(); };
      src.start(0, s, e - s);
    }, no);
  });

  const voices = {};
  const pickVoice = () => {
    const all = speechSynthesis.getVoices().map((v) => [v.lang.replace('_', '-'), v]);
    voices.ko = all.find(([l]) => l.startsWith('ko'))?.[1];
    voices.en = (all.find(([l]) => l === 'en-US') || all.find(([l]) => l.startsWith('en')))?.[1];
  };
  if ('speechSynthesis' in window) { pickVoice(); speechSynthesis.addEventListener?.('voiceschanged', pickVoice); }
  const playText = (text, lang = 'ko') => new Promise((ok) => {
    const wait = 900 + text.length * 230;
    if (!('speechSynthesis' in window)) { setTimeout(ok, wait); return; }
    const u = new SpeechSynthesisUtterance(text);
    u.lang = lang === 'en' ? 'en-US' : 'ko-KR'; u.rate = 0.82; u.pitch = lang === 'en' ? 1.1 : 1.2;
    if (voices[lang]) u.voice = voices[lang];
    const end = () => { clearTimeout(t); ok(); };
    const t = setTimeout(end, wait + 1500); // 끝 신호가 안 오는 기기 대비
    u.onend = u.onerror = end;
    stopNow = () => { speechSynthesis.cancel(); end(); };
    speechSynthesis.speak(u);
  });

  const speakersFor = (id) => SPEAKERS().map((s) => s.id).filter((s) => media.has(`clip:${s}:${id}`));
  const pick = (id, prefer) => {
    const all = speakersFor(id);
    const want = data.voice === 'any' ? null : data.voice;
    if (want) return all.includes(want) ? want : all[0];
    return all.includes(prefer) ? prefer : all[Math.floor(Math.random() * all.length)];
  };

  const stop = () => { turn++; stopNow(); stopNow = () => {}; talking(false); };

  // say('call:a', 'say:this', 'jamo:ㄱ' …) 또는 {text:'…'}
  // on(i) 는 i번째 조각을 말하기 직전에 불린다
  const say = async (ids, on) => {
    stop();
    const me = ++turn;
    const list = ids.filter(Boolean);
    let prefer, i = 0;
    talking(true, list.map(textOf).join(' '));
    while (i < list.length && me === turn) {
      const who = pick(list[i], prefer);
      on?.(list[i]);
      if (who) {
        prefer = who;
        try { await playClip(`clip:${who}:${list[i]}`); } catch { await playText(textOf(list[i]), langOf(list[i])); }
        i++;
      } else {
        // 화면과 맞춰야 할 때는 한 조각씩, 아니면 이어서 자연스럽게
        const lang = langOf(list[i]);
        let text = textOf(list[i++]);
        while (!on && i < list.length && langOf(list[i]) === lang && !pick(list[i], prefer)) text += ' ' + textOf(list[i++]);
        await playText(text, lang);
      }
    }
    if (me === turn) talking(false);
    return me === turn;
  };

  // 효과음
  const note = (f, at, len, type = 'sine', v = 0.16) => {
    const c = audio(), o = c.createOscillator(), g = c.createGain(), t = c.currentTime + at;
    o.type = type; o.frequency.value = f;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 0.015); g.gain.exponentialRampToValueAtTime(0.001, t + len);
    o.connect(g).connect(out); o.start(t); o.stop(t + len + 0.02);
  };
  const fx = {
    pop: () => note(620, 0, 0.12, 'triangle'),
    step: (n = 0) => { note([523, 587, 659, 784, 880, 988][n % 6], 0, 0.25, 'triangle'); },
    soft: () => note(300, 0, 0.18),
    yay: () => [523, 659, 784, 1047].forEach((f, i) => note(f, i * 0.09, 0.35, 'triangle')),
    fanfare: () => [523, 523, 659, 784, 659, 784, 1047].forEach((f, i) => note(f, i * 0.13, 0.4, 'triangle')),
  };
  const good = () => `say:good${1 + Math.floor(Math.random() * 3)}`;

  window.Voice = { say, stop, fx, good, call, textOf, GROUPS, SPEAKERS, audio, prepare, forget: (k) => cache.delete(k), clearCache: () => cache.clear(), onTalk: (f) => { listeners.add(f); return () => listeners.delete(f); }, hasStory: (v) => speakersFor(`story:${v}`).length > 0 };
})();

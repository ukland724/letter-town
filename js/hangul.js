// 한글 데이터: 획순(길), 글자 조합, 낱말
// 획 하나 = 점 목록. 0~100 네모 안의 좌표이고, 순서가 곧 쓰는 순서다.
(() => {
  const line = (...p) => p;

  // 둥근 획은 점을 촘촘히 만들어 준다
  const curve = (p0, c, p1, n = 14) => Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n, u = 1 - t;
    return [u * u * p0[0] + 2 * u * t * c[0] + t * t * p1[0], u * u * p0[1] + 2 * u * t * c[1] + t * t * p1[1]];
  });
  const circle = (cx, cy, rx, ry, n = 40) => Array.from({ length: n + 1 }, (_, i) => {
    const a = -Math.PI / 2 - (i / n) * Math.PI * 2; // 위에서 시작해 왼쪽으로 돈다
    return [cx + rx * Math.cos(a), cy + ry * Math.sin(a)];
  });

  const CHO = {
    'ㄱ': [line([12, 16], [84, 16], [84, 90])],
    'ㄴ': [line([18, 10], [18, 84], [90, 84])],
    'ㄷ': [line([16, 16], [88, 16]), line([16, 16], [16, 84], [90, 84])],
    'ㄹ': [line([14, 12], [84, 12], [84, 49]), line([84, 49], [16, 49]).reverse(), line([16, 49], [16, 88], [90, 88])],
    'ㅁ': [line([18, 14], [18, 86]), line([18, 14], [84, 14], [84, 86]), line([18, 86], [84, 86])],
    'ㅂ': [line([18, 10], [18, 88]), line([82, 10], [82, 88]), line([18, 48], [82, 48]), line([18, 88], [82, 88])],
    'ㅅ': [curve([52, 10], [46, 58], [10, 90]), curve([48, 42], [60, 74], [92, 90])],
    'ㅇ': [circle(50, 50, 38, 38)],
    'ㅈ': [[[14, 16], ...curve([84, 16], [60, 66], [10, 90])], curve([54, 50], [66, 76], [92, 90])],
    'ㅊ': [line([38, 4], [62, 4]), [[14, 26], ...curve([84, 26], [60, 70], [10, 92])], curve([54, 56], [66, 80], [92, 92])],
    'ㅋ': [line([12, 14], [84, 14], [84, 90]), line([14, 50], [84, 50])],
    'ㅌ': [line([16, 12], [88, 12]), line([16, 48], [84, 48]), line([16, 12], [16, 86], [90, 86])],
    'ㅍ': [line([10, 14], [90, 14]), line([34, 14], [34, 84]), line([66, 14], [66, 84]), line([8, 84], [92, 84])],
    'ㅎ': [line([38, 4], [62, 4]), line([10, 26], [90, 26]), circle(50, 66, 27, 26)],
  };
  // 「가」처럼 모음이 오른쪽에 서면 ㄱ · ㅋ 은 비스듬히 내려온다
  const SLANT = {
    'ㄱ': [[[12, 16], ...curve([84, 16], [80, 66], [22, 94])]],
    'ㅋ': [[[12, 14], ...curve([84, 14], [80, 66], [22, 94])], line([14, 50], [78, 46])],
  };
  const DOUBLE = { 'ㄲ': 'ㄱ', 'ㄸ': 'ㄷ', 'ㅃ': 'ㅂ', 'ㅆ': 'ㅅ', 'ㅉ': 'ㅈ' };

  const JUNG = {
    'ㅏ': [line([38, 4], [38, 96]), line([38, 48], [88, 48])],
    'ㅑ': [line([38, 4], [38, 96]), line([38, 35], [88, 35]), line([38, 62], [88, 62])],
    'ㅓ': [line([14, 48], [64, 48]), line([64, 4], [64, 96])],
    'ㅕ': [line([14, 35], [64, 35]), line([14, 62], [64, 62]), line([64, 4], [64, 96])],
    'ㅗ': [line([50, 16], [50, 72]), line([6, 72], [94, 72])],
    'ㅛ': [line([32, 16], [32, 72]), line([68, 16], [68, 72]), line([6, 72], [94, 72])],
    'ㅜ': [line([6, 26], [94, 26]), line([50, 26], [50, 92])],
    'ㅠ': [line([6, 26], [94, 26]), line([32, 26], [32, 88]), line([68, 26], [68, 92])],
    'ㅡ': [line([6, 50], [94, 50])],
    'ㅣ': [line([50, 4], [50, 96])],
    'ㅐ': [line([26, 6], [26, 94]), line([26, 48], [78, 48]), line([78, 2], [78, 98])],
    'ㅔ': [line([4, 48], [44, 48]), line([44, 6], [44, 94]), line([80, 2], [80, 98])],
  };
  const FLAT = new Set(['ㅗ', 'ㅛ', 'ㅜ', 'ㅠ', 'ㅡ']);

  const CONS = [...'ㄱㄴㄷㄹㅁㅂㅅㅇㅈㅊㅋㅌㅍㅎ'];
  const VOWS = [...'ㅏㅑㅓㅕㅗㅛㅜㅠㅡㅣ'];
  const NAMES = {
    'ㄱ': '기역', 'ㄴ': '니은', 'ㄷ': '디귿', 'ㄹ': '리을', 'ㅁ': '미음', 'ㅂ': '비읍', 'ㅅ': '시옷', 'ㅇ': '이응',
    'ㅈ': '지읒', 'ㅊ': '치읓', 'ㅋ': '키읔', 'ㅌ': '티읕', 'ㅍ': '피읖', 'ㅎ': '히읗',
    'ㅏ': '아', 'ㅑ': '야', 'ㅓ': '어', 'ㅕ': '여', 'ㅗ': '오', 'ㅛ': '요', 'ㅜ': '우', 'ㅠ': '유', 'ㅡ': '으', 'ㅣ': '이',
  };

  const L = [...'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ'];
  const V = [...'ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ'];
  const T = ['', ...'ㄱㄲㄳㄴㄵㄶㄷㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅄㅅㅆㅇㅈㅊㅋㅌㅍㅎ'];
  const join = (c, v) => String.fromCharCode(0xAC00 + (L.indexOf(c) * 21 + V.indexOf(v)) * 28);
  const split = (s) => {
    const n = s.charCodeAt(0) - 0xAC00;
    if (n < 0 || n > 11171) return null;
    return { c: L[Math.floor(n / 588)], v: V[Math.floor((n % 588) / 28)], t: T[n % 28] };
  };
  const hasBatchim = (word) => { const s = split(word.at(-1)); return !!(s && s.t); };

  // 네모(x0,y0,x1,y1) 안으로 옮기기
  const fit = (strokes, [x0, y0, x1, y1], part) => strokes.map((pts) => ({
    part, pts: pts.map(([x, y]) => [x0 + (x / 100) * (x1 - x0), y0 + (y / 100) * (y1 - y0)]),
  }));
  const consonant = (c, box, part, slant) => {
    if (DOUBLE[c]) {
      const [x0, y0, x1, y1] = box, m = (x0 + x1) / 2, one = DOUBLE[c];
      return [...fit(CHO[one], [x0, y0, m - 2, y1], part), ...fit(CHO[one], [m + 2, y0, x1, y1], part)];
    }
    const src = slant && SLANT[c] ? SLANT[c] : CHO[c];
    return src ? fit(src, box, part) : null;
  };

  // 글자 하나를 획 목록으로. 못 만드는 글자는 null
  const extra = {}; // 숫자 · 알파벳은 symbols.js 가 채운다
  const strokes = (ch) => {
    if (extra[ch]) return extra[ch].strokes;
    if (CHO[ch]) return fit(CHO[ch], [18, 18, 82, 82], 'c');
    if (JUNG[ch]) return fit(JUNG[ch], [15, 12, 85, 88], 'v');
    const s = split(ch);
    if (!s || !JUNG[s.v] || (s.t && !CHO[s.t])) return null;
    const flat = FLAT.has(s.v);
    const box = s.t
      ? (flat ? { c: [29, 5, 71, 32], v: [8, 33, 92, 60], t: [27, 66, 73, 95] }
        : { c: [10, 8, 54, 50], v: [58, 5, 94, 56], t: [26, 62, 80, 94] })
      : (flat ? { c: [25, 8, 75, 51], v: [7, 52, 93, 96] }
        : { c: [8, 20, 54, 78], v: [57, 6, 97, 94] });
    if (s.t && s.v === 'ㅜ') box.v = [8, 32, 92, 62];
    const c = consonant(s.c, box.c, 'c', !flat);
    if (!c) return null;
    return [...c, ...fit(JUNG[s.v], box.v, 'v'), ...(s.t ? fit(CHO[s.t], box.t, 't') : [])];
  };

  const d = (pts) => pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join('');

  // 화면의 큰 글자도 같은 획으로 그린다 (배우는 모양과 보는 모양이 늘 같다)
  // 받침이나 쌍자음이 있으면 획 사이가 좁으니 가늘게
  const roomy = (ch) => { const s = split(ch); return extra[ch] ? extra[ch].width : !s ? 99 : DOUBLE[s.c] ? 7 : s.t ? 8 : 99; };
  const PART = { c: 'var(--cons)', v: 'var(--vow)', t: 'var(--bat)', n: 'var(--num)', e: 'var(--eng)' };
  const glyph = (ch, { w = 13, mono = '' } = {}) => {
    const st = strokes(ch);
    if (!st) return `<span class="glyph-text">${ch}</span>`;
    w = Math.min(w, roomy(ch));
    return `<svg class="glyph" viewBox="0 0 100 100" role="img" aria-label="${ch}">${st.map((s) =>
      `<path d="${d(s.pts)}" fill="none" stroke="${mono || PART[s.part]}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`).join('')}</svg>`;
  };

  const WORDS = [
    ['가방', '🎒'], ['거북이', '🐢'], ['고양이', '🐱'], ['고래', '🐳'], ['구름', '☁️'], ['기차', '🚂'], ['기린', '🦒'],
    ['나비', '🦋'], ['나무', '🌳'], ['다람쥐', '🐿️'], ['도넛', '🍩'], ['라면', '🍜'], ['로봇', '🤖'], ['로켓', '🚀'],
    ['마이크', '🎤'], ['모자', '👒'], ['무지개', '🌈'], ['바나나', '🍌'], ['바지', '👖'], ['버스', '🚌'], ['비행기', '✈️'], ['부엉이', '🦉'],
    ['사과', '🍎'], ['사자', '🦁'], ['소', '🐮'], ['수박', '🍉'], ['시계', '⏰'], ['아이스크림', '🍦'], ['아기', '👶'],
    ['여우', '🦊'], ['오리', '🦆'], ['오이', '🥒'], ['우산', '☂️'], ['우유', '🥛'], ['이', '🦷'],
    ['자동차', '🚗'], ['자전거', '🚲'], ['주사위', '🎲'], ['지구', '🌏'], ['차', '🍵'], ['초콜릿', '🍫'], ['치즈', '🧀'],
    ['카메라', '📷'], ['코끼리', '🐘'], ['커피', '☕'], ['쿠키', '🍪'], ['키위', '🥝'],
    ['타조', ''], ['토끼', '🐰'], ['토마토', '🍅'], ['트럭', '🚚'], ['파인애플', '🍍'], ['포도', '🍇'], ['피자', '🍕'], ['피아노', '🎹'],
    ['하마', '🦛'], ['하트', '❤️'], ['호랑이', '🐯'], ['호박', '🎃'],
  ].filter((w) => w[1]).map(([word, pic]) => ({ word, pic, first: word[0] }));
  const wordFor = (syl) => WORDS.filter((w) => w.first === syl);

  window.Hangul = { CONS, VOWS, NAMES, join, split, hasBatchim, strokes, d, glyph, roomy, extra, WORDS, wordFor };
})();

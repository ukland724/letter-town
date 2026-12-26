// 부모 방: 사진 · 영상, 목소리 녹음, 이름, 다른 기기로 옮기기
(() => {
  const H = window.Hangul, S = window.Store, V = window.Voice, A = window.Art;
  const { icon, esc } = A;
  const app = document.getElementById('app'), over = document.getElementById('over');
  const $ = (q, el = app) => el.querySelector(q);
  const $$ = (q, el = app) => [...el.querySelectorAll(q)];
  const toast = window.toast = (t) => { const d = document.createElement('div'); d.className = 'toast'; d.setAttribute('role', 'status'); d.textContent = t; document.body.append(d); setTimeout(() => d.remove(), 3200); };
  const pickFile = (accept, capture) => new Promise((ok) => {
    const i = document.createElement('input');
    i.type = 'file'; i.accept = accept; if (capture) i.capture = capture;
    i.onchange = () => ok(i.files[0]); i.oncancel = () => ok(null);
    i.click();
  });

  // ── 어른 확인 ──
  const gate = () => {
    const a = 3 + Math.floor(Math.random() * 6), b = 4 + Math.floor(Math.random() * 6), r = a * b;
    const opts = [r, r + a, r - b, r + 1].sort(() => Math.random() - 0.5);
    app.className = 'gate';
    app.innerHTML = `${A.scene()}<div class="card-box"><h1>어른만 들어가요</h1><p>${a} × ${b} 은(는) 얼마일까요?</p><div class="opts">${opts.map((o) => `<button class="big lite">${o}</button>`).join('')}</div><button class="link" data-back>돌아가기</button></div>`;
    $$('.opts button').forEach((x) => x.addEventListener('click', () => window.Play.go(+x.textContent === r ? room : window.Play.who)));
    $('[data-back]').addEventListener('click', () => window.Play.go(window.Play.who));
  };

  // ── 처음 열 때: 아이 이름 ──
  const HAN = /^[가-힣]+$/;
  const setup = () => {
    app.className = 'gate setup';
    app.innerHTML = `${A.scene()}<form class="card-box"><h1>누가 놀러 왔나요?</h1>
      <div class="two">${S.kids.map((k, i) => `<div class="one"><span class="slot"></span>
        <label>이름 전체<input id="set-full-${k.id}" value="${esc(k.full)}" maxlength="6" autocomplete="off" placeholder="${i ? '홍길순' : '홍길동'}"></label>
        <label>부르는 이름<input id="set-name-${k.id}" value="${esc(k.name)}" maxlength="5" autocomplete="off" placeholder="${i ? '길순' : '길동'}"></label></div>`).join('')}</div>
      <p class="foot" role="status">이름은 이 기기 안에만 저장돼요.</p>
      <button class="big go">시작하기</button><button type="button" class="link" data-load>다른 기기에서 만든 파일 불러오기</button></form>`;
    S.kids.forEach((k, i) => {
      $$('.slot')[i].append(A.buddy(k));
      const full = $(`#set-full-${k.id}`), name = $(`#set-name-${k.id}`);
      let touched = !!k.name;
      name.addEventListener('input', () => { touched = true; });
      full.addEventListener('input', () => { const f = full.value.trim(); if (!touched) name.value = f.slice(f.length > 2 ? 1 : 0); });
    });
    $('form').addEventListener('submit', (e) => {
      e.preventDefault();
      const all = S.kids.map((k) => [k.id, $(`#set-full-${k.id}`).value.trim(), $(`#set-name-${k.id}`).value.trim()]);
      if (all.some(([, f, n]) => !HAN.test(f) || !HAN.test(n))) { $('.foot').textContent = '두 아이 이름을 모두 한글로 적어 주세요.'; return; }
      all.forEach((v) => S.rename(...v));
      document.activeElement?.blur();
      window.Play.go(S.data.mine === undefined ? whose : window.Play.who);
    });
    $('[data-load]').addEventListener('click', unpack);
  };
  // ── 이 기기를 쓰는 아이 ──
  const mineChips = () => [...S.kids.map((k) => [k.id, k.name]), ['', '둘이 같이']];
  const whose = () => {
    app.className = 'gate';
    app.innerHTML = `${A.scene()}<div class="card-box"><h1>이 기기는 누가 써요?</h1><p class="foot">고른 아이만 나와요. 부모 방에서 바꿀 수 있어요.</p><div class="opts">${mineChips().map(([id, n]) => `<button class="big lite" data-mine="${id}">${esc(n)}</button>`).join('')}</div></div>`;
    $$('[data-mine]').forEach((b) => b.addEventListener('click', () => { S.setMine(b.dataset.mine); window.Play.go(window.Play.who); }));
  };
  const unpack = async () => {
    const f = await pickFile('');
    if (!f) return;
    try { const r = await S.importAll(f); alert(`사진과 녹음 ${r.count}개를 불러왔어요. 공부 기록은 이 기기 것 그대로예요. 앱을 새로 열게요.`); location.reload(); } catch (e) { console.error(e); toast('글자 마을에서 만든 파일이 아니에요.'); }
  };

  const TABS = [['pic', '사진 · 영상'], ['voice', '목소리'], ['kid', '아이 이름'], ['log', '배운 글자 · 난이도'], ['art', '그림'], ['move', '옮기기']];
  let tab = 'pic', speaker = 'mom';
  const room = () => {
    app.className = 'room';
    app.innerHTML = `<header class="bar"><button class="rb" data-back aria-label="나가기">${icon.back}</button><h1>부모 방</h1></header>
      <div class="tabs" role="tablist">${TABS.map(([id, n]) => `<button role="tab" data-t="${id}" aria-selected="${id === tab}">${n}</button>`).join('')}</div><main></main>`;
    $('[data-back]').addEventListener('click', () => window.Play.go(window.Play.who));
    $$('[data-t]').forEach((b) => b.addEventListener('click', () => { tab = b.dataset.t; $$('[data-t]').forEach((x) => x.setAttribute('aria-selected', x === b)); b.scrollIntoView({ inline: 'center', block: 'nearest' }); V.stop(); show(); }));
    show();
  };
  const show = () => { const m = $('main'); m.innerHTML = ''; m.scrollTop = 0; VIEW[tab](m); };

  // ── 사진 · 영상 ──
  const SLOTS = [
    { id: 'face', name: '평소 얼굴', note: '정면 사진이나 짧은 영상. 놀이 내내 나와요.' },
    { id: 'happy', name: '신난 얼굴', note: '맞혔을 때 이 얼굴로 바뀌어요.' },
    { id: 'party', name: '축하 무대', note: '춤추는 온몸 사진이나 영상. 소리도 나와요.' },
  ];
  const picView = (m) => {
    m.innerHTML = S.kids.map((k) => `<section class="box" style="--kid:${k.color};--deep:${k.deep}"><h2>${esc(k.name)}</h2><div class="slots">
      <div class="preview" data-p="${k.id}"></div>${SLOTS.map((s) => {
        const f = A.faces[k.id][s.id];
        return `<div class="slot-card"><div class="thumb ${s.id === 'party' ? 'sq' : ''}">${f ? (f.video ? `<video src="${f.url}" muted loop autoplay playsinline></video>` : `<img src="${f.url}" alt="">`) : ''}</div>
          <div><b>${s.name}</b><p>${s.note}</p><div class="row"><button class="small" data-up="${k.id}:${s.id}">${f ? '바꾸기' : '고르기'}</button>${f ? `<button class="small plain" data-rm="${k.id}:${s.id}">지우기</button>` : ''}</div></div></div>`;
      }).join('')}</div></section>`).join('') + '<p class="foot">사진과 영상은 이 기기 안에만 저장돼요. 인터넷으로 보내지 않아요.</p>';
    S.kids.forEach((k) => { const b = A.buddy(k); $(`[data-p="${k.id}"]`).append(b); b.addEventListener('click', () => b.mood('happy', 1800)); });
    $$('[data-up]').forEach((b) => b.addEventListener('click', async () => {
      const [id, slot] = b.dataset.up.split(':');
      const file = await pickFile('image/*,video/*');
      if (!file) return;
      try {
        let blob = file;
        if (file.type.startsWith('video')) {
          if (file.size > 80e6) { toast('영상이 너무 커요. 10초 안팎으로 잘라서 넣어 주세요.'); return; }
          if (slot === 'face') await S.media.put(`pic:${id}:still`, { blob: await videoStill(file) });
        } else blob = slot === 'party' ? await shrink(file) : await cropper(file);
        if (!blob) return;
        await S.media.put(`pic:${id}:${slot}`, { blob });
        if (slot === 'face' && !blob.type.startsWith('video')) await S.media.del(`pic:${id}:still`);
        await A.loadFaces(); show(); toast('넣었어요.');
      } catch (e) { console.error(e); toast('이 파일은 열 수 없어요. 다른 사진이나 영상을 골라 주세요.'); }
    }));
    $$('[data-rm]').forEach((b) => b.addEventListener('click', async () => {
      if (!confirm('앱에서 지울까요? (휴대폰 사진첩의 원본은 그대로예요)')) return;
      const [id, slot] = b.dataset.rm.split(':');
      await S.media.del(`pic:${id}:${slot}`);
      if (slot === 'face') await S.media.del(`pic:${id}:still`);
      await A.loadFaces(); show();
    }));
  };
  const loadImg = (file) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = URL.createObjectURL(file); });
  const toJpeg = (cv) => new Promise((ok) => cv.toBlob(ok, 'image/jpeg', 0.88));
  const shrink = async (file) => {
    const i = await loadImg(file), k = Math.min(1, 1280 / Math.max(i.naturalWidth, i.naturalHeight)), cv = document.createElement('canvas');
    cv.width = i.naturalWidth * k; cv.height = i.naturalHeight * k;
    cv.getContext('2d').drawImage(i, 0, 0, cv.width, cv.height);
    URL.revokeObjectURL(i.src);
    return toJpeg(cv);
  };
  const videoStill = (file) => new Promise((ok, no) => {
    const v = document.createElement('video'), t = setTimeout(() => no(new Error('video')), 8000);
    v.muted = true; v.playsInline = true; v.preload = 'auto'; v.onerror = no;
    v.onloadeddata = () => { v.currentTime = Math.min(0.3, v.duration / 2 || 0); };
    v.onseeked = async () => {
      clearTimeout(t);
      const n = Math.min(v.videoWidth, v.videoHeight), cv = document.createElement('canvas'); cv.width = cv.height = 480;
      cv.getContext('2d').drawImage(v, (v.videoWidth - n) / 2, (v.videoHeight - n) / 2, n, n, 0, 0, 480, 480);
      URL.revokeObjectURL(v.src); ok(await toJpeg(cv));
    };
    v.src = URL.createObjectURL(file);
  });

  // 동그라미 안에 얼굴 맞추기
  const cropper = async (file) => {
    const img = await loadImg(file);
    over.innerHTML = `<div class="modal"><div class="sheet-box"><h2>동그라미에 얼굴을 맞춰 주세요</h2><div class="crop"><canvas width="640" height="640"></canvas><div class="hole"></div></div>
      <label class="zoom">크기<input type="range" id="zoom" min="1" max="5" step="0.01" value="1"></label><p class="foot">사진을 손가락으로 끌어 옮겨요.</p>
      <div class="row"><button class="big lite" data-x>취소</button><button class="big go" data-ok>이걸로 할게요</button></div></div></div>`;
    const cv = $('canvas', over), c = cv.getContext('2d'), z = $('#zoom', over), N = 640;
    const base = N / Math.min(img.naturalWidth, img.naturalHeight);
    let k = 1, x = N / 2, y = N / 2; // 사진 가운데가 놓일 자리
    const draw = () => {
      const w = img.naturalWidth * base * k, h = img.naturalHeight * base * k;
      x = Math.min(w / 2, Math.max(N - w / 2, x)); y = Math.min(h / 2, Math.max(N - h / 2, y));
      c.clearRect(0, 0, N, N); c.drawImage(img, x - w / 2, y - h / 2, w, h);
    };
    const zoomTo = (v) => { v = Math.min(5, Math.max(1, v)); x = N / 2 + (x - N / 2) * v / k; y = N / 2 + (y - N / 2) * v / k; k = v; z.value = v; draw(); };
    draw();
    z.addEventListener('input', () => zoomTo(+z.value));
    const pts = new Map();
    cv.addEventListener('pointerdown', (e) => { cv.setPointerCapture(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]); });
    cv.addEventListener('pointermove', (e) => {
      if (!pts.has(e.pointerId)) return;
      const u = N / cv.getBoundingClientRect().width, old = pts.get(e.pointerId), gap = () => { const [a, b] = [...pts.values()]; return Math.hypot(a[0] - b[0], a[1] - b[1]); };
      if (pts.size === 2) { const g = gap(); pts.set(e.pointerId, [e.clientX, e.clientY]); zoomTo(k * gap() / Math.max(1, g)); return; }
      x += (e.clientX - old[0]) * u; y += (e.clientY - old[1]) * u; pts.set(e.pointerId, [e.clientX, e.clientY]); draw();
    });
    for (const t of ['pointerup', 'pointercancel']) cv.addEventListener(t, (e) => pts.delete(e.pointerId));
    return new Promise((ok) => {
      const end = (v) => { over.innerHTML = ''; URL.revokeObjectURL(img.src); ok(v); };
      $('[data-x]', over).addEventListener('click', () => end(null));
      $('[data-ok]', over).addEventListener('click', async () => end(await toJpeg(cv)));
    });
  };

  // ── 목소리 ──
  const keyOf = (id, who = speaker) => `clip:${who}:${id}`;
  const voiceView = (m) => {
    const sp = V.SPEAKERS();
    const groups = V.GROUPS.map((g) => ({ ...g, have: g.ids.filter((id) => S.media.has(keyOf(id))).length }));
    m.innerHTML = `<section class="box"><h2>놀이할 때 누구 목소리로 들려줄까요?</h2><div class="chips" id="use">${[{ id: 'any', name: '섞어서' }, ...sp].map((s) => `<button aria-pressed="${S.data.voice === s.id}" data-use="${s.id}">${esc(s.name)}</button>`).join('')}</div>
        <p class="foot">녹음이 없는 말은 휴대폰 목소리가 대신 말해요.</p></section>
      <section class="box"><h2>누가 녹음할까요?</h2><div class="chips">${sp.map((s) => `<button aria-pressed="${s.id === speaker}" data-sp="${s.id}">${esc(s.name)}</button>`).join('')}</div>
      ${groups.map((g, gi) => `<details ${gi === 0 ? 'open' : ''}><summary><b>${g.name}</b><span>${g.have} / ${g.ids.length}</span></summary>${g.note ? `<p class="foot">${g.note}</p>` : ''}
        <button class="big go" data-seq="${g.id}">${icon.mic}${g.have && g.have < g.ids.length ? '이어서 녹음' : '차례로 녹음'}</button>
        <div class="clips">${g.ids.map((id, i) => `<button class="clip ${S.media.has(keyOf(id)) ? 'have' : ''}" data-g="${g.id}" data-i="${i}">${esc(V.textOf(id))}</button>`).join('')}</div></details>`).join('')}</section>`;
    $$('[data-use]').forEach((b) => b.addEventListener('click', () => { S.data.voice = b.dataset.use; S.save(); $$('[data-use]').forEach((x) => x.setAttribute('aria-pressed', x === b)); V.say([`call:a`, 'say:good1']); }));
    $$('[data-sp]').forEach((b) => b.addEventListener('click', () => { speaker = b.dataset.sp; show(); }));
    $$('[data-seq]').forEach((b) => b.addEventListener('click', () => { const g = groups.find((x) => x.id === b.dataset.seq); recorder(g, Math.max(0, g.ids.findIndex((id) => !S.media.has(keyOf(id))))); }));
    $$('.clip').forEach((b) => b.addEventListener('click', () => recorder(groups.find((x) => x.id === b.dataset.g), +b.dataset.i)));
  };

  const recorder = (g, i) => {
    V.stop(); V.audio();
    const live = !!(navigator.mediaDevices?.getUserMedia && window.MediaRecorder);
    let stream, rec, t, busy = false, closed = false;
    const name = V.SPEAKERS().find((s) => s.id === speaker).name;
    over.innerHTML = `<div class="modal"><div class="sheet-box rec"><button class="rb x" data-x aria-label="닫기">${icon.close}</button><p class="foot who-l"></p><p class="say-this"></p>
      <button class="mic" data-mic>${icon.mic}</button><p class="state" role="status"></p>
      <div class="row"><button class="big lite" data-prev aria-label="이전">${icon.back}</button><button class="big lite" data-play>${icon.ear}듣기</button><button class="big lite" data-del aria-label="지우기">${icon.trash}</button><button class="big lite" data-next aria-label="다음">${icon.next}</button></div></div></div>`;
    const el = (q) => $(q, over), state = (s) => { const x = el('.state'); if (x) x.textContent = s; };
    const id = () => g.ids[i];
    const draw = () => {
      const have = S.media.has(keyOf(id()));
      el('.who-l').textContent = `${name} 목소리 · ${i + 1} / ${g.ids.length}`;
      el('.say-this').textContent = V.textOf(id());
      el('[data-play]').disabled = el('[data-del]').disabled = !have;
      el('[data-prev]').disabled = i === 0; el('[data-next]').disabled = i === g.ids.length - 1;
      state(have ? '녹음돼 있어요. 다시 누르면 새로 녹음해요.' : live ? '마이크를 누르고 말한 다음, 한 번 더 눌러요.' : '마이크를 누르면 휴대폰 녹음기가 열려요.');
    };
    const keep = async (blob) => {
      try {
        const p = await V.prepare(blob);
        if (!p) { state('소리가 들리지 않았어요. 다시 해 주세요.'); return; }
        await S.media.put(keyOf(id()), p); V.forget(keyOf(id()));
        if (closed) return;
        draw(); await playMine();
        if (!closed && i < g.ids.length - 1 && !rec) { i++; draw(); }
      } catch (e) { console.error(e); state('이 녹음은 열 수 없어요. 다시 해 주세요.'); }
    };
    const playMine = async () => { const old = S.data.voice; S.data.voice = speaker; const p = V.say([id()]); S.data.voice = old; state('이렇게 들려요.'); await p; };
    const tap = async () => {
      if (busy) return;
      V.stop();
      if (!live) { const f = await pickFile('audio/*', 'user'); if (f) await keep(f); return; }
      if (rec) { rec.stop(); return; }
      busy = true;
      try {
        stream ??= await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: true, autoGainControl: true } });
        if (closed) { stream.getTracks().forEach((x) => x.stop()); return; }
        const parts = [], r = new MediaRecorder(stream);
        r.ondataavailable = (e) => e.data.size && parts.push(e.data);
        r.onstop = () => { clearTimeout(t); rec = null; el('.mic')?.classList.remove('on'); if (!closed) { el('.mic').innerHTML = icon.mic; keep(new Blob(parts, { type: r.mimeType })); } };
        rec = r; r.start(); t = setTimeout(() => r.state === 'recording' && r.stop(), 15000);
        el('.mic').classList.add('on'); el('.mic').innerHTML = icon.stop; state('녹음하고 있어요. 다 말했으면 눌러요.');
        ['[data-prev]', '[data-next]', '[data-play]', '[data-del]'].forEach((q) => { el(q).disabled = true; });
      } catch { state('마이크를 쓸 수 없어요. 브라우저 설정에서 이 앱의 마이크를 허용해 주세요.'); } finally { busy = false; }
    };
    el('[data-mic]').addEventListener('click', tap);
    el('[data-play]').addEventListener('click', playMine);
    el('[data-del]').addEventListener('click', async () => { if (!confirm('이 녹음을 지울까요?')) return; await S.media.del(keyOf(id())); V.forget(keyOf(id())); draw(); });
    el('[data-prev]').addEventListener('click', () => { V.stop(); i--; draw(); });
    el('[data-next]').addEventListener('click', () => { V.stop(); i++; draw(); });
    el('[data-x]').addEventListener('click', () => {
      closed = true; V.stop(); if (rec?.state === 'recording') rec.stop();
      stream?.getTracks().forEach((x) => x.stop()); over.innerHTML = '';
      const open = $$('details').map((d) => d.open); show(); $$('details').forEach((d, n) => { d.open = open[n]; });
    });
    draw();
  };

  // ── 이름 ──
  const kidView = (m) => {
    m.innerHTML = `<section class="box"><h2>이 기기를 쓰는 아이</h2><div class="chips">${mineChips().map(([id, n]) => `<button aria-pressed="${(S.mine()?.id || '') === id}" data-mine="${id}">${esc(n)}</button>`).join('')}</div><p class="foot">한 아이를 고르면 첫 화면에 그 아이만 나와요.</p></section>`
      + S.kids.map((k) => `<section class="box"><h2>${esc(k.name)}</h2><label>이름 전체<input id="full-${k.id}" value="${esc(k.full)}" maxlength="6"></label><label>부르는 이름<input id="name-${k.id}" value="${esc(k.name)}" maxlength="5"></label></section>`).join('')
      + '<button class="big go" id="save-names">저장</button><p class="foot">「이름 전체」 는 글자 길의 「우리 이름」 에서 쓰기 연습으로 나와요.</p>';
    $$('[data-mine]').forEach((b) => b.addEventListener('click', () => { S.setMine(b.dataset.mine); toast('저장했어요.'); show(); }));
    $('#save-names').addEventListener('click', () => {
      for (const k of S.kids) {
        const full = $(`#full-${k.id}`).value.trim(), name = $(`#name-${k.id}`).value.trim();
        if (!/^[가-힣]+$/.test(full) || !/^[가-힣]+$/.test(name)) { toast('이름은 한글로 적어 주세요.'); return; }
        S.rename(k.id, full, name);
      }
      toast('저장했어요.'); show();
    });
  };

  // ── 배운 글자 ──
  const labelOf = (item) => { // add:2:3 → 2 + 3
    const [k, a, b] = item.split(':');
    return { count: `${a}개 세기`, find: `${a}개 찾기`, more: `${a}와 ${b} 중 많은 쪽`, next: `${+a + 2} 다음 수`, add: `${a} + ${b}`, sub: `${a} - ${b}`, abc: a, low: a, word: a, wpic: a, wtxt: `${a} 읽기`, wread: `${a} 읽기`, read: `${a} 읽기`, pair: `${a} 짝`, first: `${a} 첫 글자` }[a ? k : ''] || item;
  };
  const logView = (m) => {
    m.innerHTML = (S.mine() ? [S.mine()] : S.kids).map((k) => {
      const L = window.Level, did = Object.entries(S.data.done[k.id]);
      const block = ([subj, info]) => {
        const st = L.state(k.id, subj), hard = Object.entries(L.logOf(k.id, subj)).filter(([, r]) => r.miss > 0).sort((a, b) => b[1].miss - a[1].miss).slice(0, 8);
        return `<div class="subj"><h3>${info.name}</h3><div class="chips tight"><button aria-pressed="${st.auto}" data-auto="${k.id}:${subj}">자동</button>${info.levels.map((_, n) => `<button class="${st.lv === n + 1 ? 'at' : ''}" aria-pressed="${!st.auto && st.lv === n + 1}" aria-label="${info.name} ${n + 1}단계로 고정" data-lv="${k.id}:${n + 1}:${subj}">${n + 1}</button>`).join('')}</div>
          <p class="foot">${st.auto ? '지금' : '고정'} ${st.lv}단계: ${info.levels[st.lv - 1].text}</p>${hard.length ? `<p class="foot">헷갈린 문제</p><div class="got warm">${hard.map(([c]) => `<span>${esc(labelOf(c))}</span>`).join('')}</div>` : ''}</div>`;
      };
      return `<section class="box"><h2>${esc(k.name)}</h2>${Object.entries(L.SUBJ).map(block).join('')}
        <p>써 본 글자 ${did.length}개</p><div class="got">${did.map(([c, n]) => `<span>${esc(c)}<small>${L.writeStep(k.id, c) >= 3 ? '혼자 써요' : `${n}번`}</small></span>`).join('') || '<em>아직 없어요. 쓰기 놀이를 하면 여기 모여요.</em>'}</div></section>`;
    }).join('') + '<p class="foot">「자동」 이면 아이에게 맞춰 앱이 알아서 조절해요. 숫자를 누르면 그 단계로 고정돼요.</p>';
    const redraw = () => { const y = m.scrollTop; show(); m.scrollTop = y; };
    $$('[data-auto]').forEach((b) => b.addEventListener('click', () => { window.Level.setAuto(...b.dataset.auto.split(':')); redraw(); }));
    $$('[data-lv]').forEach((b) => b.addEventListener('click', () => { const [id, lv, subj] = b.dataset.lv.split(':'); window.Level.setLevel(id, +lv, subj); redraw(); }));
  };

  // ── 옮기기 ──
  const moveView = (m) => {
    m.innerHTML = `<section class="box"><h2>다른 기기로 보내기</h2><p>사진, 영상, 목소리를 파일 하나로 만들어요. 배운 글자와 난이도, 스티커는 넣지 않아요.</p><button class="big go" id="pack">파일 만들기</button></section>
      <section class="box"><h2>파일 불러오기</h2><p>다른 기기에서 만든 파일을 골라 주세요. 같은 자리에 있던 사진과 녹음은 파일 것으로 바뀌고, 이 기기에서 공부한 기록은 그대로 있어요. 구글 드라이브에 둔 파일도 고를 수 있어요.</p><button class="big lite" id="unpack">파일 고르기</button></section>
      <p class="foot">파일에는 아이들 사진과 목소리가 들어 있어요. 가족끼리만 주고받으세요.</p>`;
    $('#pack').addEventListener('click', async () => {
      toast('파일을 만들고 있어요.');
      const blob = await S.exportAll(), now = new Date();
      const a = document.createElement('a');
      a.download = `글자마을_${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}.json`;
      a.href = URL.createObjectURL(blob); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 60000);
    });
    $('#unpack').addEventListener('click', unpack);
  };

  const VIEW = { art: (m) => window.Gallery.view(m, () => tab === 'art' && m.isConnected && show(), toast), pic: picView, voice: voiceView, kid: kidView, log: logView, move: moveView };
  window.Parent = { gate, room, setup, whose };
})();

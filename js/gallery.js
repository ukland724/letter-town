// 그림 모음: 그림 집에서 저장한 그림. 늘 앱 안에 먼저 남기고, 부모 방에서 고른 폴더에도 넣는다. 인터넷으로 보내지 않는다.
(() => {
  const S = window.Store, DIR = 'dir:art';
  const two = (n) => String(n).padStart(2, '0');
  const list = () => S.media.keys().filter((k) => k.startsWith('art:')).sort((a, b) => b.split(':')[2] - a.split(':')[2]); // art:<a · b · both>:<시각>
  const nameOf = (who) => S.kids.find((k) => k.id === who)?.name || '둘이 같이';
  const fileOf = (key) => {
    const [, who, t] = key.split(':'), d = new Date(+t);
    return `그림_${nameOf(who).replaceAll(' ', '')}_${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}_${two(d.getHours())}${two(d.getMinutes())}${two(d.getSeconds())}.png`;
  };
  const folder = async () => (S.media.has(DIR) ? (await S.media.get(DIR)).handle : null);
  const canPick = () => typeof window.showDirectoryPicker === 'function';

  const allowed = async (h) => { const o = { mode: 'readwrite' }; return !h.queryPermission || (await h.queryPermission(o)) === 'granted' || (await h.requestPermission(o)) === 'granted'; };
  // 아직 폴더에 없는 그림을 모두 넣는다. 넣지 못하면 false (그림은 앱 안에 그대로 있다)
  const flush = async () => {
    try {
      const h = await folder();
      if (!h || !(await allowed(h))) return false;
      for (const k of list()) {
        const m = await S.media.get(k);
        if (m.out) continue;
        const f = await (await h.getFileHandle(fileOf(k), { create: true })).createWritable();
        await f.write(m.blob); await f.close();
        await S.media.put(k, { ...m, out: true });
      }
      return true;
    } catch (e) { console.warn('폴더에 넣지 못했어요', e); return false; }
  };
  const download = async (k) => {
    const a = document.createElement('a'); a.download = fileOf(k); a.href = URL.createObjectURL((await S.media.get(k)).blob);
    a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 60000);
  };
  // 저장. 돌려주는 값: app 앱에만 · folder 폴더에도 · down 다운로드에도 · fail 폴더에는 못 넣음
  const save = async (blob, who) => {
    const k = `art:${who}:${Date.now()}`;
    await S.media.put(k, { blob });
    if (S.data.artTo === 'folder') return (await flush()) ? 'folder' : 'fail';
    if (S.data.artTo === 'down') { await download(k); return 'down'; }
    return 'app';
  };

  // ── 부모 방의 그림 칸 ──
  const view = async (m, show, toast) => {
    const dir = await folder().catch(() => null), to = S.data.artTo || '', all = list();
    const items = await Promise.all(all.map(async (k) => [k, await S.media.get(k)]));
    if (!m.isConnected) return;
    const left = items.filter(([, x]) => !x.out).length;
    m.innerHTML = `<section class="box"><h2>그림을 어디에 저장할까요?</h2><div class="chips">${[['', '앱 안에만'], ...(canPick() ? [['folder', '고른 폴더에도']] : []), ['down', '다운로드 폴더에도']].map(([id, n]) => `<button aria-pressed="${to === id}" data-to="${id}">${n}</button>`).join('')}</div>
        ${to === 'folder' ? `<p>지금 폴더: <b class="dir"></b></p><div class="row"><button class="small" data-pick>폴더 바꾸기</button>${left ? `<button class="small" data-flush>폴더에 없는 그림 ${left}개 넣기</button>` : ''}</div>` : ''}
        <p class="foot">${canPick() ? '「고른 폴더에도」 를 누르면 이 기기의 폴더를 고를 수 있어요. 새 폴더를 만들어 고르는 것이 좋아요.' : '이 기기에서는 폴더를 고를 수 없어요. 「다운로드 폴더에도」 를 쓰면 파일로 남아요.'}</p></section>
      <section class="box"><h2>저장한 그림 ${items.length}장</h2><div class="arts">${items.map(([k]) => { const [, who, t] = k.split(':'), d = new Date(+t); return `<figure data-k="${k}"><img alt=""><figcaption></figcaption><div class="row"><button class="small" data-down>내려받기</button><button class="small plain" data-del>지우기</button></div></figure>`.replace('<figcaption>', `<figcaption>${window.Art.esc(nameOf(who))} · ${d.getMonth() + 1}월 ${d.getDate()}일`); }).join('') || '<p class="foot">아직 없어요. 그림 집에서 「다 그렸어요」 를 누르면 여기 모여요.</p>'}</div></section>`;
    if (dir && m.querySelector('.dir')) m.querySelector('.dir').textContent = dir.name;
    m.querySelectorAll('figure').forEach((f, i) => {
      const img = f.querySelector('img'), k = f.dataset.k; img.onload = () => URL.revokeObjectURL(img.src); img.src = URL.createObjectURL(items[i][1].blob);
      f.querySelector('[data-down]').addEventListener('click', () => download(k));
      f.querySelector('[data-del]').addEventListener('click', async () => { if (!confirm('앱에서 이 그림을 지울까요? (폴더에 넣은 파일은 그대로예요)')) return; await S.media.del(k); show(); });
    });
    const push = async () => { toast((await flush()) ? '폴더에 넣었어요.' : '폴더에 넣지 못했어요. 폴더를 다시 골라 주세요.'); show(); };
    const pick = async () => {
      let h;
      try { h = await window.showDirectoryPicker({ id: 'drawings', mode: 'readwrite', startIn: 'pictures' }); } catch (e) { if (e.name !== 'AbortError') { console.warn(e); toast('이 폴더는 쓸 수 없어요. 다른 폴더를 골라 주세요.'); } return; }
      await S.media.put(DIR, { handle: h });
      for (const k of list()) { const x = await S.media.get(k); if (x.out) await S.media.put(k, { ...x, out: false }); } // 새 폴더에는 처음부터 다시 넣는다
      S.data.artTo = 'folder'; S.save(); await push();
    };
    m.querySelectorAll('[data-to]').forEach((b) => b.addEventListener('click', () => {
      if (b.dataset.to === 'folder' && !dir) { pick(); return; }
      S.data.artTo = b.dataset.to; S.save(); show();
    }));
    m.querySelector('[data-pick]')?.addEventListener('click', pick);
    m.querySelector('[data-flush]')?.addEventListener('click', push);
  };
  window.Gallery = { save, list, flush, view, fileOf };
})();

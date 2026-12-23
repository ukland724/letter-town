// 저장소. 사진 · 영상 · 녹음은 모두 이 기기 안(IndexedDB)에만 남는다. 인터넷으로 보내는 코드는 없다.
(() => {
  const open = new Promise((ok, no) => {
    const r = indexedDB.open('letter-town', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('media');
    r.onsuccess = () => ok(r.result);
    r.onerror = () => no(r.error);
  });
  const run = async (mode, fn) => {
    const db = await open;
    return new Promise((ok, no) => {
      const tx = db.transaction('media', mode);
      const req = fn(tx.objectStore('media'));
      tx.oncomplete = () => ok(req && req.result);
      tx.onerror = tx.onabort = () => no(tx.error);
    });
  };

  const keys = new Set();
  const media = {
    get: (k) => run('readonly', (s) => s.get(k)),
    has: (k) => keys.has(k),
    keys: () => [...keys],
    async put(k, v) { await run('readwrite', (s) => s.put(v, k)); keys.add(k); },
    async del(k) { await run('readwrite', (s) => s.delete(k)); keys.delete(k); },
  };

  // 작은 값(이름, 설정, 배운 글자)
  const KEY = 'letter-town';
  let data = {};
  try { data = JSON.parse(localStorage.getItem(KEY)) || {}; } catch { /* 처음 여는 기기 */ }
  data.names ??= {};
  data.voice ??= 'any';
  data.done ??= { a: {}, b: {} };
  data.quiz ??= { a: {}, b: {} };
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(data)); } catch { /* 저장 공간 없음 */ } };

  const kids = window.FAMILY.kids.map((k) => ({ ...k, ...(data.names[k.id] || {}) }));
  const rename = (id, full, name) => {
    data.names[id] = { full, name };
    Object.assign(kids.find((k) => k.id === id), { full, name });
    save();
  };

  // 이 기기를 쓰는 아이: a · b, 둘이 같이 쓰면 빈칸
  const mine = () => kids.find((k) => k.id === data.mine) || null;
  const setMine = (id) => { data.mine = id; data.askMine = false; save(); };

  // 다른 기기로 옮기기: 전부 파일 하나로
  const toB64 = (blob) => new Promise((ok, no) => {
    const r = new FileReader();
    r.onload = () => ok(r.result); r.onerror = () => no(r.error);
    r.readAsDataURL(blob);
  });
  const fromB64 = (url) => {
    const [head, body] = url.split(',');
    const bin = atob(body), buf = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) buf[i] = bin.charCodeAt(i);
    return new Blob([buf], { type: head.slice(5).replace(/;base64$/, '') });
  };
  const exportAll = async () => {
    const parts = [`{"app":"letter-town","v":1,"data":${JSON.stringify(data)},"media":{`];
    let first = true;
    for (const k of keys) {
      const m = await media.get(k);
      parts.push(`${first ? '' : ','}${JSON.stringify(k)}:${JSON.stringify({ ...m, blob: await toB64(m.blob) })}`);
      first = false;
    }
    parts.push('}}');
    return new Blob(parts, { type: 'application/json' });
  };
  const importAll = async (file) => {
    const pack = JSON.parse(await file.text());
    if (pack.app !== 'letter-town') throw new Error('not-a-pack');
    const items = Object.entries(pack.media).map(([k, m]) => [k, { ...m, blob: fromB64(m.blob) }]);
    // 이 기기에서 이미 공부했으면 사진 · 목소리만 받고, 배운 기록과 난이도는 이 기기 것을 지킨다
    const kept = [data.done, data.quiz].some((g) => Object.values(g).some((r) => Object.keys(r).length));
    const first = !data.names.a?.name;
    for (const [k, m] of items) await media.put(k, m);
    const { mine: _m, askMine: _a, ...rest } = pack.data;
    if (kept) data.names = { ...rest.names, ...data.names };
    else Object.assign(data, { remote: {} }, rest);
    if (first && data.mine === undefined) data.askMine = true;
    save();
    return { count: items.length, kept };
  };

  const ready = run('readonly', (s) => s.getAllKeys()).then((all) => {
    all.forEach((k) => keys.add(k));
    navigator.storage?.persist?.().catch(() => {});
  });

  window.Store = { media, data, save, kids, rename, mine, setMine, exportAll, importAll, ready };
})();

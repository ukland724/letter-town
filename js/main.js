(async () => {
  try { await window.Store.ready; await window.Art.loadFaces(); } catch (e) { console.error('저장소를 열지 못했어요', e); }
  const S = window.Store;
  window.Play.go(!S.kids.every((k) => k.name) ? window.Parent.setup : S.data.askMine ? window.Parent.whose : window.Play.who);
  window.Level.remote();
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => {});
  document.addEventListener('contextmenu', (e) => { if (!e.target.closest('input')) e.preventDefault(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) window.Voice.stop(); else if (document.querySelector('.bye')) location.reload(); else window.Level.remote(); });
})();

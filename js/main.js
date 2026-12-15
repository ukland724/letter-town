(async () => {
  try { await window.Store.ready; await window.Art.loadFaces(); } catch (e) { console.error('저장소를 열지 못했어요', e); }
  window.Play.go(window.Store.kids.every((k) => k.name) ? window.Play.who : window.Parent.setup);
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => {});
  document.addEventListener('contextmenu', (e) => { if (!e.target.closest('input')) e.preventDefault(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) window.Voice.stop(); });
})();

// 쓰기판 두 가지
//  Road : 글자 길. 아이 얼굴을 손가락으로 밀고 가며 획순대로 길을 색칠한다
//  Ink  : 빈 종이. 손가락이 지나간 대로 그려진다 (혼자 써 보기 · 스케치북)
(() => {
  const { strokes, d } = window.Hangul;
  const NS = 'http://www.w3.org/2000/svg';
  const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);

  // 점 사이를 1칸 간격으로 채운다
  const sample = (pts, gap = 1) => {
    const out = [pts[0]];
    let left = gap;
    for (let i = 1; i < pts.length; i++) {
      let a = pts[i - 1]; const b = pts[i];
      let L = dist(a, b);
      while (L >= left) {
        const t = left / L;
        a = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
        out.push(a); L = dist(a, b); left = gap;
      }
      left -= L;
    }
    out.push(pts.at(-1));
    return out;
  };

  class Road {
    constructor(host, { kid, still, face, onStroke, onDone }) {
      Object.assign(this, { host, kid, onStroke, onDone });
      this.svg = document.createElementNS(NS, 'svg');
      this.svg.setAttribute('viewBox', '0 0 100 100');
      this.svg.classList.add('road');
      host.append(this.svg);
      this.faceMark = still
        ? `<image href="${still}" x="-1" y="-1" width="2" height="2" clip-path="url(#fc)" preserveAspectRatio="xMidYMid slice"/>`
        : `<g clip-path="url(#fc)"><g transform="translate(-1 -1) scale(.02)">${face}</g></g>`;
      this.svg.addEventListener('pointerdown', (e) => this.down(e));
      this.svg.addEventListener('pointermove', (e) => this.move(e));
      for (const t of ['pointerup', 'pointercancel']) this.svg.addEventListener(t, (e) => { if (e.pointerId === this.pid) { this.pid = null; this.last = null; this.svg.classList.remove('drag'); } });
    }

    load(ch) {
      this.halt();
      this.ch = ch;
      this.st = strokes(ch).map((s) => ({ ...s, smp: sample(s.pts) }));
      const syl = window.Hangul.split(ch);
      this.w = Math.min(!syl ? 15 : 10.5, window.Hangul.roomy(ch));
      this.r = !syl ? Math.min(10, this.w * 0.8) : syl.t ? 6.5 : 8;
      const w = this.w;
      const all = (cls, width) => this.st.map((s, i) => `<path class="${cls}" data-i="${i}" d="${d(s.pts)}" stroke-width="${width}"/>`).join('');
      this.svg.innerHTML = `<defs><clipPath id="fc"><circle r="1"/></clipPath></defs>
        <g class="edge">${all('', w + 3)}</g><g class="tar">${all('', w)}</g><g class="mid">${all('', w * 0.07)}</g>
        <g class="paint">${all('', w * 0.82)}</g><path class="arrow" d="M-1.600 -2.600L1.600 0L-1.600 2.600"/><g class="flagend"><circle r="${w * 0.3}"/></g>
        <g class="me"><circle class="halo" r="${this.r * 1.25}"/><circle class="ring" r="${this.r + 1.3}" fill="${this.kid.color}"/><g transform="scale(${this.r})">${this.faceMark}</g></g>`;
      this.paint = [...this.svg.querySelectorAll('.paint path')];
      this.tar = [...this.svg.querySelectorAll('.tar path')];
      this.mid = [...this.svg.querySelectorAll('.mid path')];
      this.me = this.svg.querySelector('.me');
      this.paint.forEach((p) => { p.style.stroke = this.kid.color; });
      this.len = this.paint.map((p) => p.getTotalLength());
      this.reset();
    }

    fade(n) { this.svg.classList.toggle('f1', n === 1); this.svg.classList.toggle('f2', n === 2); }

    reset() { this.halt(); this.i = 0; this.n = 0; this.slips = 0; this.finished = false; this.svg.classList.remove('done'); this.draw(); }

    draw() {
      this.st.forEach((s, i) => {
        const p = this.paint[i], part = i < this.i ? 1 : i === this.i ? this.n / (s.smp.length - 1) : 0;
        const len = this.len[i];
        p.style.visibility = part > 0 ? '' : 'hidden';
        p.style.strokeDasharray = `${part * len} ${len + 5}`;
        this.tar[i].classList.toggle('now', i === this.i);
        this.mid[i].classList.toggle('now', i === this.i);
      });
      const s = this.st[Math.min(this.i, this.st.length - 1)], end = this.i >= this.st.length;
      const at = end ? s.smp.at(-1) : s.smp[this.n];
      this.me.setAttribute('transform', `translate(${at[0]} ${at[1]})`);
      const arrow = this.svg.querySelector('.arrow'), goal = this.svg.querySelector('.flagend');
      const a = s.smp[Math.min(this.n + Math.round(this.r + 5), s.smp.length - 1)], b = s.smp[Math.min(this.n + Math.round(this.r + 8), s.smp.length - 1)];
      const show = !end && dist(a, b) > 0.5;
      arrow.style.visibility = show ? '' : 'hidden';
      if (show) arrow.setAttribute('transform', `translate(${a[0]} ${a[1]}) rotate(${Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI}) scale(${this.w / 10})`);
      goal.style.visibility = end ? 'hidden' : '';
      const g = s.smp.at(-1);
      goal.setAttribute('transform', `translate(${g[0]} ${g[1]})`);
    }

    pos(e) {
      const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(this.svg.getScreenCTM().inverse());
      return [p.x, p.y];
    }
    down(e) {
      e.preventDefault();
      if (this.finished || this.pid != null) return;
      if (this.demoing) this.reset();
      try { this.svg.setPointerCapture(e.pointerId); } catch { /* 합성 이벤트 */ }
      this.pid = e.pointerId; this.last = this.pos(e); this.held = false;
      this.svg.classList.add('drag');
      this.feed(this.last);
      if (!this.finished) this.draw();
    }
    move(e) {
      if (e.pointerId !== this.pid || this.finished) return;
      const p = this.pos(e), from = this.last, n = Math.max(1, Math.ceil(dist(from, p) / 2));
      for (let k = 1; k <= n; k++) this.feed([from[0] + (p[0] - from[0]) * k / n, from[1] + (p[1] - from[1]) * k / n]);
      this.last = p;
      if (!this.finished) this.draw();
    }
    // 손가락 위치 하나를 먹인다. 지금 자리에서 조금 앞까지만 보므로 길을 건너뛸 수 없다
    feed(p) {
      if (this.finished) return;
      const s = this.st[this.i].smp, tol = Math.max(this.r + 3, 11);
      if (!this.held && dist(p, s[this.n]) > tol) return;
      let best = -1, bd = tol;
      for (let k = this.n; k <= Math.min(this.n + 16, s.length - 1); k++) { const q = dist(p, s[k]); if (q <= bd) { bd = q; best = k; } }
      if (best < 0) { this.held = false; this.slips++; return; } // 길에서 벗어난 횟수
      this.held = true;
      if (best > this.n) this.n = best;
      if (s.length < 7 || this.n >= s.length - 1 - Math.min(10, s.length * 0.55)) { // 끝이 가까우면 닿은 것으로 본다
        this.i++; this.n = 0; this.held = false;
        if (this.i >= this.st.length) { this.finished = true; this.svg.classList.add('done'); this.draw(); this.onDone?.(); return; }
        this.onStroke?.(this.i);
      }
    }

    halt() { this.demoing = false; cancelAnimationFrame(this.raf); this.svg.classList.remove('demo'); }
    // 얼굴이 길을 따라 달려가며 쓰는 순서를 보여 준다
    demo() {
      this.reset(); this.demoing = true; this.svg.classList.add('demo');
      let prev = performance.now(), hold = 350;
      const tick = (t) => {
        if (!this.demoing) return;
        const dt = Math.min(60, t - prev); prev = t;
        if (hold > 0) hold -= dt;
        else {
          this.f = (this.f ?? 0) + dt * 0.07;
          const s = this.st[this.i].smp;
          this.n = Math.min(s.length - 1, Math.floor(this.f));
          if (this.n >= s.length - 1) {
            this.i++; this.n = 0; this.f = 0; hold = 320;
            if (this.i >= this.st.length) { this.draw(); setTimeout(() => { if (this.demoing) this.reset(); }, 700); return; }
          }
          this.draw();
        }
        this.raf = requestAnimationFrame(tick);
      };
      this.f = 0;
      this.raf = requestAnimationFrame(tick);
    }
  }

  // 숫자 · 알파벳 판정: 모양이 단순해 서로 닮았으므로, 쓴 글씨가 다른 글자보다 이 글자에 더 가까운지 본다
  const even = (list) => { // 크기와 자리를 맞추고 점마다 [x, y, 방향] 을 붙인다
    const all = list.flat(), xs = all.map((p) => p[0]), ys = all.map((p) => p[1]);
    const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)], k = 80 / Math.max(1, x1 - x0, y1 - y0);
    return list.flatMap((pts) => {
      const q = sample(pts.map(([x, y]) => [(x - (x0 + x1) / 2) * k, (y - (y0 + y1) / 2) * k]), 3);
      return q.map((p, i) => { const a = q[Math.max(0, i - 2)], b = q[Math.min(q.length - 1, i + 2)]; return [...p, q.length < 3 ? null : Math.atan2(b[1] - a[1], b[0] - a[0])]; });
    });
  };
  const apart = (A, B) => { // 두 글씨가 얼마나 다른가 (0 이면 같음)
    const one = (a, b) => a.reduce((sum, p) => sum + Math.min(30, ...b.map((q) => dist(p, q) + (p[2] == null || q[2] == null ? 0 : 10 * Math.abs(Math.sin(p[2] - q[2]))))), 0) / a.length;
    return (one(A, B) + one(B, A)) / 2;
  };
  const closest = (list, ch) => {
    const { DIGITS, UPPER, LOWER } = window.Symbols, mine = even(list);
    if (mine.length < 5) return false;
    const to = (c) => apart(mine, even(strokes(c).map((s) => s.pts))), d = to(ch);
    return d <= 11 && [DIGITS, UPPER, LOWER].find((g) => g.includes(ch)).every((c) => c === ch || to(c) > d - 1);
  };

  class Ink {
    constructor(host, { color = '#4A4E69', width = 8, onInk } = {}) {
      Object.assign(this, { host, color, width, onInk, list: [] });
      this.cv = document.createElement('canvas');
      this.cv.className = 'ink';
      host.append(this.cv);
      this.ro = new ResizeObserver(() => this.size()); this.ro.observe(host);
      this.live = new Map();
      this.cv.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        try { this.cv.setPointerCapture(e.pointerId); } catch { /* 합성 이벤트 */ }
        const s = { color: this.color, width: this.width, pts: [this.pos(e)] };
        this.live.set(e.pointerId, s); this.list.push(s); this.render(); this.onInk?.();
      });
      this.cv.addEventListener('pointermove', (e) => {
        const s = this.live.get(e.pointerId);
        if (!s) return;
        for (const q of e.getCoalescedEvents?.().length ? e.getCoalescedEvents() : [e]) s.pts.push(this.pos(q));
        this.render();
      });
      for (const t of ['pointerup', 'pointercancel']) this.cv.addEventListener(t, (e) => this.live.delete(e.pointerId));
    }
    size() {
      const r = this.host.getBoundingClientRect(), k = window.devicePixelRatio || 1;
      this.cw = r.width; this.chh = r.height;
      this.cv.width = r.width * k; this.cv.height = r.height * k;
      this.render();
    }
    // 짧은 변을 100으로 보는 좌표
    pos(e) { const r = this.cv.getBoundingClientRect(), u = 100 / Math.min(r.width, r.height); return [(e.clientX - r.left) * u, (e.clientY - r.top) * u]; }
    render() {
      const c = this.cv.getContext('2d'), k = this.cv.width / this.cw * Math.min(this.cw, this.chh) / 100;
      c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, this.cv.width, this.cv.height);
      c.setTransform(k, 0, 0, k, 0, 0); c.lineCap = c.lineJoin = 'round';
      for (const s of this.list) {
        c.strokeStyle = c.fillStyle = s.color; c.lineWidth = s.width;
        const p = s.pts;
        c.beginPath();
        if (p.length < 3) { c.arc(p[0][0], p[0][1], s.width / 2, 0, 7); c.fill(); continue; }
        c.moveTo(...p[0]);
        for (let i = 1; i < p.length - 1; i++) c.quadraticCurveTo(...p[i], (p[i][0] + p[i + 1][0]) / 2, (p[i][1] + p[i + 1][1]) / 2);
        c.lineTo(...p.at(-1)); c.stroke();
      }
    }
    undo() { this.list.pop(); this.render(); }
    clear() { this.list = []; this.live.clear(); this.render(); }
    destroy() { this.ro.disconnect(); this.cv.remove(); }

    // 쓴 글씨가 글자와 얼마나 닮았는지 0~1. 크기와 자리는 달라도 된다
    likeness(ch) {
      if (window.Hangul.extra[ch]) return closest(this.list.map((s) => s.pts), ch) ? 1 : 0;
      const mine = this.list.flatMap((s) => (s.pts.length > 1 ? sample(s.pts, 2) : s.pts));
      const goal = strokes(ch).flatMap((s) => sample(s.pts, 2));
      if (mine.length < 5) return 0;
      const box = (a) => { const x = a.map((p) => p[0]), y = a.map((p) => p[1]); return [Math.min(...x), Math.min(...y), Math.max(...x), Math.max(...y)]; };
      const g = box(goal), m = box(mine);
      const k = Math.max(g[2] - g[0], g[3] - g[1]) / Math.max(1, m[2] - m[0], m[3] - m[1]);
      const cx = (m[0] + m[2]) / 2, cy = (m[1] + m[3]) / 2, gx = (g[0] + g[2]) / 2, gy = (g[1] + g[3]) / 2;
      const put = mine.map(([x, y]) => [gx + (x - cx) * k, gy + (y - cy) * k]);
      const near = (a, b) => a.filter((p) => b.some((q) => dist(p, q) < 13)).length / a.length;
      return Math.min(near(goal, put), near(put, goal));
    }
  }

  window.Trace = { Road, Ink };
})();

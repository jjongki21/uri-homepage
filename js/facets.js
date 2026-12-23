/* 첫 화면: 회사소개서의 다각형 배경. 조각마다 실제 작업물이 차례로 드러난다. */
(() => {
const SHOTS = [
  ["hwasan-battle", "경북 봉화군 화산이씨 문화원형 영상"],
  ["vr-forest", "우리유리 VR"],
  ["chimac-title", "2025 대구 치맥 페스티벌 영상"],
  ["twin-seowon", "서원 디지털 트윈"],
  ["webtoon-a", "웹툰 홍하의 별"],
  ["abc-box", "우리유리 ABC"],
  ["gamff", "GAMFF 2025 오프닝 영상"],
];
const HOLD = 5.5, TURN = 1.7;
const cv = document.getElementById("facets"), g = cv.getContext("2d");
const now = document.getElementById("now"), hold = document.getElementById("hold");
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
let W, H, D, tris = [], pats = [], cur = 0, prev = -1, t = 0, playing = !still, visible = true, last = 0, queued = false;
const ptr = { x: -999, y: -999, k: 0, to: 0 };

const pics = SHOTS.map(([n]) => { const i = new Image(); i.onload = () => { pats = []; ask(); }; i.src = `images/${n}.webp`; return i; });
let seed = 7;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const ss = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };

function mesh() {
  D = Math.min(devicePixelRatio || 1, 2); W = cv.clientWidth; H = cv.clientHeight;
  cv.width = W * D; cv.height = H * D; pats = []; tris = []; seed = 7;
  const small = W < 821, s = small ? 84 : Math.max(120, W / 11), nx = Math.ceil(W / s) + 1, ny = Math.ceil(H / s) + 1, P = [];
  for (let y = 0; y <= ny; y++) for (let x = 0; x <= nx; x++)
    P.push([(x - .5 + (rnd() - .5) * .85) * s, (y - .5 + (rnd() - .5) * .85) * s]);
  const add = (a, b, c) => {
    const x = (a[0] + b[0] + c[0]) / 3, y = (a[1] + b[1] + c[1]) / 3;
    // 글자가 놓이는 쪽은 어둡게 남긴다
    const max = small ? 1 - ss(.36, .56, y / H) : ss(.36, .62, x / W + (y / H - .5) * .12);
    tris.push({ a, b, c, x, y, max, g: 18 + Math.pow(rnd(), 2) * 44, f: (rnd() - .5) * .3, d: (x / W * .55 + y / H * .2 + rnd() * .25) });
  };
  for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) {
    const i = y * (nx + 1) + x, a = P[i], b = P[i + 1], c = P[i + nx + 1], d = P[i + nx + 2];
    if (rnd() > .5) { add(a, b, c); add(b, d, c); } else { add(a, b, d); add(a, d, c); }
  }
}
function pattern(i) {
  const im = pics[i];
  if (pats[i] || !im.complete || !im.naturalWidth) return pats[i];
  const small = W < 821, bx = small ? 0 : W * .3, bw = W - bx, bh = small ? H * .56 : H;
  const k = Math.max(bw / im.naturalWidth, bh / im.naturalHeight), w = im.naturalWidth * k, h = im.naturalHeight * k;
  const o = document.createElement("canvas"); o.width = cv.width; o.height = cv.height;
  const q = o.getContext("2d"); q.scale(D, D); q.imageSmoothingQuality = "high";
  q.drawImage(im, bx + (bw - w) / 2, (bh - h) / 2, w, h);
  const p = g.createPattern(o, "no-repeat"); p.setTransform(new DOMMatrix().scale(1 / D));
  return (pats[i] = p);
}
function draw(ts) {
  queued = false;
  if (!visible) { last = 0; return; }
  const dt = last ? Math.min((ts - last) / 1000, .05) : 0; last = ts;
  if (playing || t < TURN) t += dt;
  if (still && !playing) t = TURN;
  if (playing && t > TURN + HOLD) {
    const next = (cur + 1) % SHOTS.length;
    if (pattern(next)) { prev = cur; cur = next; t = 0; now.textContent = SHOTS[cur][1]; pats = pats.map((p, i) => (i === cur || i === prev ? p : undefined)); }
  }
  ptr.k += (ptr.to - ptr.k) * Math.min(1, dt * 6);
  const pc = pattern(cur), pp = prev >= 0 ? pattern(prev) : null;
  g.setTransform(D, 0, 0, D, 0, 0); g.lineWidth = .8; g.lineJoin = "round";
  for (const q of tris) {
    g.beginPath(); g.moveTo(...q.a); g.lineTo(...q.b); g.lineTo(...q.c); g.closePath();
    const near = ptr.k * Math.max(0, 1 - Math.hypot(q.x - ptr.x, q.y - ptr.y) / 300);
    const v = Math.round(q.g + near * 60), show = ss(q.d * .75, q.d * .75 + .25, t / TURN);
    g.globalAlpha = 1; g.fillStyle = g.strokeStyle = `rgb(${v},${v},${v})`; g.fill(); g.stroke();
    if (q.max > .01) {
      if (pp && show < 1) { g.globalAlpha = q.max * (1 - show); g.fillStyle = g.strokeStyle = pp; g.fill(); g.stroke(); }
      if (pc && show > 0) { g.globalAlpha = q.max * show; g.fillStyle = g.strokeStyle = pc; g.fill(); g.stroke(); }
      const f = q.f * q.max + near * .12;
      g.globalAlpha = Math.abs(f); g.fillStyle = f > 0 ? "#fff" : "#000"; g.fill();
    }
  }
  g.globalAlpha = 1;
  if (playing || t < TURN || Math.abs(ptr.to - ptr.k) > .01 || (ptr.k > .01 && !still)) ask();
}
const ask = () => { if (!queued) { queued = true; requestAnimationFrame(draw); } };

const label = () => (hold.textContent = playing ? "멈춤" : "재생");
hold.addEventListener("click", () => { playing = !playing; if (playing && still) t = TURN + HOLD; label(); ask(); });
label();
document.getElementById("hero").addEventListener("pointermove", (e) => {
  if (still || e.pointerType === "touch") return;
  const r = cv.getBoundingClientRect(); ptr.x = e.clientX - r.left; ptr.y = e.clientY - r.top; ptr.to = 1; ask();
});
document.getElementById("hero").addEventListener("pointerleave", () => { ptr.to = 0; ask(); });
new ResizeObserver(() => { mesh(); ask(); }).observe(cv);
new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) ask(); }).observe(cv);
})();

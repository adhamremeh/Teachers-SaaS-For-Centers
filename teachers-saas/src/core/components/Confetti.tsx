const COLORS = ["#155dfc", "#16a34a", "#111827", "#60a5fa", "#9aa3b5"];

type Opts = { particleCount?: number; origin?: { x: number; y: number } };

export function fireConfetti({ particleCount = 80, origin = { x: 0.5, y: 0.4 } }: Opts = {}) {
  if (typeof window === "undefined") return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const canvas = document.createElement("canvas");
  canvas.setAttribute("aria-hidden", "true");
  canvas.style.cssText = "position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:100";
  const dpr = window.devicePixelRatio || 1;
  canvas.width = window.innerWidth * dpr;
  canvas.height = window.innerHeight * dpr;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.scale(dpr, dpr);
  document.body.appendChild(canvas);

  const ox = origin.x * window.innerWidth;
  const oy = origin.y * window.innerHeight;
  const parts = Array.from({ length: particleCount }, () => {
    const a = Math.random() * Math.PI * 2;
    const s = 4 + Math.random() * 8;
    return {
      x: ox, y: oy, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 5,
      w: 5 + Math.random() * 5, h: 3 + Math.random() * 4,
      r: Math.random() * 6, vr: (Math.random() - 0.5) * 0.4,
      c: COLORS[Math.floor(Math.random() * COLORS.length)],
    };
  });

  const DURATION = 2500;
  const t0 = performance.now();
  const frame = (now: number) => {
    const k = (now - t0) / DURATION;
    if (k >= 1) { canvas.remove(); return; }
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    ctx.globalAlpha = k < 0.6 ? 1 : 1 - (k - 0.6) / 0.4;
    for (const p of parts) {
      p.vy += 0.25; p.vx *= 0.99; p.x += p.vx; p.y += p.vy; p.r += p.vr;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.r);
      ctx.fillStyle = p.c;
      ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      ctx.restore();
    }
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}

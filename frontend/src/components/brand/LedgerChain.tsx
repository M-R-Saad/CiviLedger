import { useEffect, useRef } from "react";

/**
 * Animated background for the dark hero: a faint grid of ledger cells where blocks
 * appear one after another and link to the previous block, like records being
 * anchored on a chain. Each chain grows a few links, holds, then fades.
 *
 * Cheap by design: one canvas, ~30 draw calls per frame, paused off-screen and in
 * hidden tabs. With reduced motion it renders a single static frame.
 */

interface Node {
  c: number;
  r: number;
  born: number;
}

interface Chain {
  nodes: Node[];
  maxLen: number;
  doneAt: number | null;
}

const CELL = 64;
const STEP_MS = 620;
const LINK_MS = 420;
const HOLD_MS = 2200;
const FADE_MS = 1400;
const MAX_CHAINS = 3;

const LINE = "rgba(190, 200, 255, 0.07)";
const DOT = "rgba(200, 210, 255, 0.22)";
const LINK = "rgba(170, 185, 255, 0.55)";
const BLOCK_EDGE = "rgba(215, 225, 255, 0.75)";
const HEAD = "rgba(232, 245, 140, 1)"; // citron head block

const easeOut = (t: number) => 1 - Math.pow(1 - Math.min(Math.max(t, 0), 1), 4);

export function LedgerChain({ className = "" }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let w = 0;
    let h = 0;
    let cols = 0;
    let rows = 0;
    let raf = 0;
    let running = false;
    let visible = true;
    let lastStep = 0;
    const chains: Chain[] = [];

    function resize() {
      const rect = canvas!.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = rect.width;
      h = rect.height;
      canvas!.width = Math.round(w * dpr);
      canvas!.height = Math.round(h * dpr);
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      cols = Math.ceil(w / CELL) + 1;
      rows = Math.ceil(h / CELL) + 1;
    }

    const occupied = (c: number, r: number) =>
      chains.some((ch) => ch.nodes.some((n) => n.c === c && n.r === r));

    function spawn(now: number) {
      // Favour the right half so the headline column stays calm.
      for (let tries = 0; tries < 12; tries++) {
        const c = Math.floor(cols * 0.45 + Math.random() * cols * 0.5);
        const r = 1 + Math.floor(Math.random() * Math.max(rows - 2, 1));
        if (!occupied(c, r)) {
          chains.push({
            nodes: [{ c, r, born: now }],
            maxLen: 4 + Math.floor(Math.random() * 4),
            doneAt: null,
          });
          return;
        }
      }
    }

    function extend(chain: Chain, now: number) {
      const last = chain.nodes[chain.nodes.length - 1];
      const options = [
        { c: last.c + 1, r: last.r },
        { c: last.c + 1, r: last.r },
        { c: last.c, r: last.r + 1 },
        { c: last.c, r: last.r - 1 },
      ].filter(
        (p) => p.c >= 0 && p.c < cols && p.r >= 0 && p.r < rows && !occupied(p.c, p.r)
      );
      if (!options.length || chain.nodes.length >= chain.maxLen) {
        chain.doneAt = now;
        return;
      }
      const next = options[Math.floor(Math.random() * options.length)];
      chain.nodes.push({ ...next, born: now });
    }

    function tick(now: number) {
      if (now - lastStep > STEP_MS) {
        lastStep = now;
        const growing = chains.filter((c) => c.doneAt === null);
        growing.forEach((c) => extend(c, now));
        if (chains.length < MAX_CHAINS && Math.random() < 0.55) spawn(now);
      }
      for (let i = chains.length - 1; i >= 0; i--) {
        const c = chains[i];
        if (c.doneAt !== null && now - c.doneAt > HOLD_MS + FADE_MS) chains.splice(i, 1);
      }
    }

    function draw(now: number) {
      ctx!.clearRect(0, 0, w, h);

      // Grid rules
      ctx!.strokeStyle = LINE;
      ctx!.lineWidth = 1;
      ctx!.beginPath();
      for (let c = 0; c < cols; c++) {
        ctx!.moveTo(c * CELL + 0.5, 0);
        ctx!.lineTo(c * CELL + 0.5, h);
      }
      for (let r = 0; r < rows; r++) {
        ctx!.moveTo(0, r * CELL + 0.5);
        ctx!.lineTo(w, r * CELL + 0.5);
      }
      ctx!.stroke();

      // Intersection dots
      ctx!.fillStyle = DOT;
      for (let c = 0; c < cols; c++) {
        for (let r = 0; r < rows; r++) {
          ctx!.fillRect(c * CELL - 1, r * CELL - 1, 2, 2);
        }
      }

      for (const chain of chains) {
        const fade =
          chain.doneAt === null
            ? 1
            : 1 - easeOut((now - chain.doneAt - HOLD_MS) / FADE_MS);
        if (fade <= 0) continue;
        ctx!.globalAlpha = Math.max(fade, 0);

        chain.nodes.forEach((n, i) => {
          const x = n.c * CELL;
          const y = n.r * CELL;
          const p = easeOut((now - n.born) / LINK_MS);

          // Link from previous block, drawn growing.
          if (i > 0) {
            const prev = chain.nodes[i - 1];
            const px = prev.c * CELL;
            const py = prev.r * CELL;
            ctx!.strokeStyle = LINK;
            ctx!.lineWidth = 1.5;
            ctx!.beginPath();
            ctx!.moveTo(px, py);
            ctx!.lineTo(px + (x - px) * p, py + (y - py) * p);
            ctx!.stroke();
          }

          const isHead = i === chain.nodes.length - 1 && chain.doneAt === null;
          const size = 7 + 5 * p;
          ctx!.save();
          ctx!.translate(x, y);
          ctx!.rotate(Math.PI / 4);
          if (isHead) {
            ctx!.fillStyle = HEAD;
            ctx!.fillRect(-size / 2, -size / 2, size, size);
          } else {
            ctx!.fillStyle = "rgba(30, 40, 110, 0.9)";
            ctx!.fillRect(-size / 2, -size / 2, size, size);
            ctx!.strokeStyle = BLOCK_EDGE;
            ctx!.lineWidth = 1.25;
            ctx!.strokeRect(-size / 2, -size / 2, size, size);
          }
          ctx!.restore();
        });
        ctx!.globalAlpha = 1;
      }
    }

    function frame(now: number) {
      tick(now);
      draw(now);
      if (running) raf = requestAnimationFrame(frame);
    }

    function start() {
      if (running || reduce || !visible || document.hidden) return;
      running = true;
      raf = requestAnimationFrame(frame);
    }

    function stop() {
      running = false;
      cancelAnimationFrame(raf);
    }

    resize();

    if (reduce) {
      // One static, composed frame: two finished chains.
      const t = -100000;
      chains.push(
        {
          nodes: [
            { c: Math.floor(cols * 0.6), r: 2, born: t },
            { c: Math.floor(cols * 0.6) + 1, r: 2, born: t },
            { c: Math.floor(cols * 0.6) + 1, r: 3, born: t },
            { c: Math.floor(cols * 0.6) + 2, r: 3, born: t },
          ],
          maxLen: 4,
          doneAt: null,
        }
      );
      draw(0);
    } else {
      spawn(performance.now());
      start();
    }

    const ro = new ResizeObserver(() => {
      resize();
      if (reduce) draw(0);
    });
    ro.observe(canvas);

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) start();
      else stop();
    });
    io.observe(canvas);

    const onVis = () => (document.hidden ? stop() : start());
    document.addEventListener("visibilitychange", onVis);

    return () => {
      stop();
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);

  return (
    <canvas
      ref={ref}
      className={`pointer-events-none h-full w-full ${className}`}
      aria-hidden="true"
    />
  );
}

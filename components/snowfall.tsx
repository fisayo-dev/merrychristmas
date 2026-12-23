"use client";

import { useEffect, useRef } from "react";

type Flake = { x: number; y: number; r: number; speed: number; phase: number };

export function Snowfall() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const pen = canvas?.getContext("2d");
    if (!canvas || !pen) return;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
    let width = 0;
    let height = 0;
    let flakes: Flake[] = [];
    let frame = 0;
    let last = 0;

    const draw = () => {
      pen.clearRect(0, 0, width, height);
      pen.fillStyle = "#fff";
      for (const { x, y, r } of flakes) {
        pen.globalAlpha = 0.3 + r * 0.17;
        pen.beginPath();
        pen.arc(x, y, r, 0, Math.PI * 2);
        pen.fill();
      }
    };

    const tick = (now: number) => {
      const seconds = Math.min(0.05, (now - last) / 1000);
      last = now;
      for (const flake of flakes) {
        flake.y += flake.speed * seconds;
        flake.x += Math.sin(now / 1400 + flake.phase) * 14 * seconds;
        if (flake.y > height + 5) {
          flake.y = -5;
          flake.x = Math.random() * width;
        }
      }
      draw();
      frame = requestAnimationFrame(tick);
    };

    const restart = () => {
      cancelAnimationFrame(frame);
      if (calm.matches) return draw();
      if (document.hidden) return;
      last = performance.now();
      frame = requestAnimationFrame(tick);
    };

    const resize = () => {
      const ratio = Math.min(2, window.devicePixelRatio);
      // Phones resize when the address bar hides; only reseed on real changes.
      const reseed = window.innerWidth !== width;
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * ratio;
      canvas.height = height * ratio;
      pen.setTransform(ratio, 0, 0, ratio, 0, 0);
      if (reseed) {
        const count = Math.min(140, Math.round((width * height) / 9000));
        flakes = Array.from({ length: count }, () => {
          const r = 0.8 + Math.random() * 2.2;
          return {
            x: Math.random() * width,
            y: Math.random() * height,
            r,
            speed: 16 + r * 18,
            phase: Math.random() * 6.28,
          };
        });
      }
      restart();
    };

    resize();
    window.addEventListener("resize", resize);
    document.addEventListener("visibilitychange", restart);
    calm.addEventListener("change", restart);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", restart);
      calm.removeEventListener("change", restart);
    };
  }, []);

  return (
    <canvas
      ref={ref}
      aria-hidden
      className="pointer-events-none fixed inset-0 z-30 h-full w-full"
    />
  );
}

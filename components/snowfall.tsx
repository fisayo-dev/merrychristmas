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

    // White on ivory needs an edge, so each flake carries a faint shadow.
    const sprite = document.createElement("canvas");
    sprite.width = sprite.height = 32;
    const stamp = sprite.getContext("2d")!;
    const glow = stamp.createRadialGradient(16, 17, 6, 16, 17, 14);
    glow.addColorStop(0, "#a9834f70");
    glow.addColorStop(1, "#a9834f00");
    stamp.fillStyle = glow;
    stamp.fillRect(0, 0, 32, 32);
    stamp.fillStyle = "#fff";
    stamp.beginPath();
    stamp.arc(16, 15, 8, 0, Math.PI * 2);
    stamp.fill();

    const draw = () => {
      pen.clearRect(0, 0, width, height);
      for (const { x, y, r } of flakes) {
        pen.globalAlpha = 0.45 + r * 0.17;
        pen.drawImage(sprite, x - r * 2, y - r * 2, r * 4, r * 4);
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
      className="pointer-events-none fixed inset-0 z-[5] h-full w-full"
    />
  );
}

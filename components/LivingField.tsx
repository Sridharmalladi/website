"use client";

import CityScene from "./CityScene";
import { useEffect, useRef, useState } from "react";

export default function LivingField() {
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const pausedRef = useRef(false);
  const updatePlayback = useRef<(() => void) | null>(null);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const host = root.current;
    const element = canvas.current;
    if (!host || !element) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let cleanup = () => {};

    const setup = () => {
      cleanup();
      host.dataset.ready = "false";
      if (motion.matches || (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData) return;
      const context = element.getContext("2d", { alpha: true });
      if (!context) return;

      const petals = Array.from({ length: window.innerWidth < 760 ? 26 : 54 }, (_, index) => ({
        start: ((index * 0.61803398875) % 1),
        height: ((Math.sin(index * 91.345 + 8) * 43758.5453) % 1 + 1) % 1,
        size: 5 + (index * 7 % 12),
        speed: 22 + (index * 13 % 32),
        phase: index * 2.39,
        color: ["#e0b6c3", "#c4b4d6", "#f1d4dd"][index % 3],
      }));
      const shape = new Path2D("M -0.1 -1 C 0.7 -0.95, 0.9 0.1, 0.15 1 C -0.7 0.65, -1 -0.3, -0.1 -1 Z");
      const pointer = { x: 0, y: 0, targetX: 0, targetY: 0 };
      let width = window.innerWidth;
      let height = window.innerHeight;
      let time = 0;
      let previous = 0;
      let frame = 0;

      const draw = () => {
        context.clearRect(0, 0, width, height);
        for (const petal of petals) {
          const x = ((petal.start * (width + 100) + time * petal.speed) % (width + 100)) - 50;
          const y = petal.height * height + Math.sin(time * .65 + petal.phase) * 34 + pointer.y * petal.size;
          const flutter = Math.sin(time * 1.3 + petal.phase);
          context.save();
          context.translate(x, y);
          context.rotate(petal.phase + time * .45 + pointer.x * .12);
          context.scale(petal.size * (.35 + Math.abs(flutter) * .65), petal.size * .7);
          context.globalAlpha = .36 + petal.size / 36;
          context.fillStyle = petal.color;
          context.fill(shape);
          context.restore();
        }
      };
      const render = (now: number) => {
        time += Math.min((now - previous) / 1000, .05);
        previous = now;
        pointer.x += (pointer.targetX - pointer.x) * .04;
        pointer.y += (pointer.targetY - pointer.y) * .04;
        draw();
        frame = requestAnimationFrame(render);
      };
      const resize = () => {
        width = window.innerWidth;
        height = window.innerHeight;
        const ratio = Math.min(window.devicePixelRatio, width < 760 ? 1 : 1.5);
        element.width = width * ratio;
        element.height = height * ratio;
        context.setTransform(ratio, 0, 0, ratio, 0, 0);
        draw();
      };
      const move = (event: PointerEvent) => {
        pointer.targetX = event.clientX / width * 2 - 1;
        pointer.targetY = event.clientY / height * 2 - 1;
      };
      const reset = () => { pointer.targetX = 0; pointer.targetY = 0; };
      const visibility = () => {
        cancelAnimationFrame(frame);
        if (!document.hidden && !pausedRef.current) {
          previous = performance.now();
          frame = requestAnimationFrame(render);
        }
      };
      resize();
      visibility();
      updatePlayback.current = visibility;
      host.dataset.ready = "true";
      window.addEventListener("resize", resize, { passive: true });
      window.addEventListener("pointermove", move, { passive: true });
      window.addEventListener("blur", reset);
      document.addEventListener("visibilitychange", visibility);
      cleanup = () => {
        cancelAnimationFrame(frame);
        updatePlayback.current = null;
        window.removeEventListener("resize", resize);
        window.removeEventListener("pointermove", move);
        window.removeEventListener("blur", reset);
        document.removeEventListener("visibilitychange", visibility);
      };
    };
    setup();
    motion.addEventListener("change", setup);
    return () => { motion.removeEventListener("change", setup); cleanup(); };
  }, []);

  return (
    <>
      <CityScene paused={paused} />
      <div ref={root} className="living-field" aria-hidden="true" data-ready="false" data-flow="left-to-right">
        <div className="living-field__still" data-living-fallback>{Array.from({ length: 10 }, (_, index) => <i key={index} />)}</div>
        <canvas ref={canvas} className="living-field__canvas" data-living-canvas />
      </div>
      <button className="motion-control" type="button" aria-pressed={paused} onClick={() => {
        pausedRef.current = !pausedRef.current;
        setPaused(pausedRef.current);
        updatePlayback.current?.();
      }}><svg viewBox="0 0 24 24" aria-hidden="true">{paused ? <path d="m9 5 10 7-10 7Z" /> : <path d="M9 5v14M15 5v14" />}</svg>{paused ? "Resume background" : "Pause background"}</button>
    </>
  );
}

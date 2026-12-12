"use client";

import { useEffect, useRef, useState } from "react";

const vertexShader = `
  uniform float uTime;
  uniform float uSeed;
  uniform vec2 uPointer;
  varying vec2 vUv;
  varying float vFold;
  void main() {
    vUv = uv;
    vec3 p = position;
    float wave = sin(p.x * .72 + uTime * .24 + uSeed);
    float twist = cos(p.x * .48 - uTime * .18 + uSeed);
    p.y += wave * .75 + sin(p.x * 1.2 + uTime * .17) * .14;
    p.z += twist * .8 + p.y * sin(p.x * .7 + uTime * .2) * .7;
    p.y += uPointer.y * sin(uv.x * 3.14159) * .22;
    p.z += uPointer.x * sin(uv.x * 3.14159) * .3;
    vFold = twist;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.);
  }
`;

const fragmentShader = `
  uniform vec3 uColor;
  varying vec2 vUv;
  varying float vFold;
  void main() {
    float edge = pow(abs(vUv.y - .5) * 2., 3.);
    float light = .45 + .55 * pow(.5 + .5 * vFold, 2.);
    float sheen = pow(max(0., 1. - abs(vUv.y - .46) * 4.), 7.) * .22;
    vec3 color = uColor * light + vec3(.95, .89, .91) * sheen;
    float ends = smoothstep(0., .12, vUv.x) * (1. - smoothstep(.87, 1., vUv.x));
    gl_FragColor = vec4(color, (.65 + edge * .3) * ends);
    #include <colorspace_fragment>
  }
`;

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
    let disposed = false;
    let generation = 0;

    const setup = async () => {
      const current = ++generation;
      cleanup();
      host.dataset.ready = "false";
      if (motion.matches || (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData) return;
      try {
        const THREE = await import("three");
        if (disposed || current !== generation) return;
        const renderer = new THREE.WebGLRenderer({ canvas: element, alpha: true, antialias: false, powerPreference: "low-power" });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, window.innerWidth < 760 ? 1 : 1.5));
        renderer.outputColorSpace = THREE.SRGBColorSpace;
        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(42, 1, .1, 30);
        camera.position.z = 8.5;
        const geometry = new THREE.PlaneGeometry(16, .66, 112, 8);
        const ribbons = [0xc4b4d6, 0xd7a9b9, 0x929eb7].map((color, index) => {
          const material = new THREE.ShaderMaterial({
            vertexShader, fragmentShader, transparent: true, side: THREE.DoubleSide,
            depthWrite: false,
            uniforms: { uTime: { value: 0 }, uSeed: { value: index * 2.2 }, uPointer: { value: new THREE.Vector2() }, uColor: { value: new THREE.Color(color) } },
          });
          const mesh = new THREE.Mesh(geometry, material);
          mesh.rotation.set(index * .22, -.1, -.45 + index * .24);
          mesh.position.set(1.9, .4 - index * .85, -.7 - index * .9);
          scene.add(mesh);
          return mesh;
        });
        const pointer = new THREE.Vector2();
        let frame = 0;
        let time = 0;
        let previous = 0;
        const render = (now: number) => {
          time += Math.min((now - previous) / 1000 || 0, .05);
          previous = now;
          ribbons.forEach((ribbon, index) => {
            const uniforms = ribbon.material.uniforms;
            uniforms.uTime.value = time;
            uniforms.uPointer.value.lerp(pointer, .035);
            ribbon.rotation.z = -.45 + index * .24 + Math.sin(time * .12 + index) * .12;
            ribbon.position.y = .4 - index * .85 + Math.sin(time * .16 + index) * .3;
          });
          renderer.render(scene, camera);
          frame = requestAnimationFrame(render);
        };
        const resize = () => {
          renderer.setSize(window.innerWidth, window.innerHeight, false);
          camera.aspect = window.innerWidth / window.innerHeight;
          camera.position.z = window.innerWidth < 760 ? 12 : 8.5;
          camera.updateProjectionMatrix();
        };
        const move = (event: PointerEvent) => {
          pointer.x = event.clientX / window.innerWidth * 2 - 1;
          pointer.y = 1 - event.clientY / window.innerHeight * 2;
        };
        const reset = () => { pointer.x = 0; pointer.y = 0; };
        const visibility = () => {
          cancelAnimationFrame(frame);
          if (!document.hidden && !pausedRef.current) { previous = performance.now(); frame = requestAnimationFrame(render); }
        };
        const lost = (event: Event) => { event.preventDefault(); cancelAnimationFrame(frame); host.dataset.ready = "false"; };
        resize();
        renderer.render(scene, camera);
        visibility();
        updatePlayback.current = visibility;
        host.dataset.ready = "true";
        window.addEventListener("resize", resize, { passive: true });
        window.addEventListener("pointermove", move, { passive: true });
        window.addEventListener("blur", reset);
        document.addEventListener("visibilitychange", visibility);
        element.addEventListener("webglcontextlost", lost);
        cleanup = () => {
          cancelAnimationFrame(frame);
          updatePlayback.current = null;
          window.removeEventListener("resize", resize);
          window.removeEventListener("pointermove", move);
          window.removeEventListener("blur", reset);
          document.removeEventListener("visibilitychange", visibility);
          element.removeEventListener("webglcontextlost", lost);
          geometry.dispose();
          ribbons.forEach(ribbon => ribbon.material.dispose());
          renderer.dispose();
        };
      } catch {
        host.dataset.ready = "false";
      }
    };
    void setup();
    motion.addEventListener("change", setup);
    return () => { disposed = true; generation++; motion.removeEventListener("change", setup); cleanup(); };
  }, []);

  return (
    <><div ref={root} className="living-field" aria-hidden="true" data-ready="false">
      <div className="living-field__still" data-living-fallback><i /><i /><i /></div>
      <canvas ref={canvas} className="living-field__canvas" data-living-canvas />
    </div><button className="motion-control" type="button" aria-pressed={paused} onClick={() => {
      pausedRef.current = !pausedRef.current;
      setPaused(pausedRef.current);
      updatePlayback.current?.();
    }}><svg viewBox="0 0 24 24" aria-hidden="true">{paused ? <path d="m9 5 10 7-10 7Z" /> : <path d="M9 5v14M15 5v14" />}</svg>{paused ? "Resume background" : "Pause background"}</button></>
  );
}

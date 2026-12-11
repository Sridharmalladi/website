"use client";

import { useEffect, useRef, useState } from "react";

const PLANE_COUNT = 14;

export default function SpatialField() {
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const host = root.current;
    const element = canvas.current;
    if (!host || !element) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const coarsePointer = window.matchMedia("(hover: none), (pointer: coarse)");
    if (reducedMotion.matches || coarsePointer.matches || window.innerWidth < 720) return;

    let disposed = false;
    let frame = 0;
    let visible = true;
    let scrollProgress = 0;
    const pointer = { x: 0, y: 0 };
    const target = { x: 0, y: 0 };
    const cleanups: Array<() => void> = [];

    void Promise.all([import("three"), import("gsap"), import("gsap/ScrollTrigger")]).then(
      ([THREE, gsapModule, triggerModule]) => {
        if (disposed) return;

        try {
          const renderer = new THREE.WebGLRenderer({
            canvas: element,
            alpha: true,
            antialias: true,
            powerPreference: "high-performance",
          });
          renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
          renderer.outputColorSpace = THREE.SRGBColorSpace;

          const scene = new THREE.Scene();
          const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 40);
          camera.position.set(0.4, 0.15, 8.4);

          const assembly = new THREE.Group();
          assembly.rotation.set(-0.12, -0.28, -0.04);
          scene.add(assembly);

          const carbon = new THREE.MeshStandardMaterial({ color: 0x161a1d, roughness: 0.34, metalness: 0.68 });
          const steel = new THREE.MeshStandardMaterial({ color: 0x717b80, roughness: 0.22, metalness: 0.8 });
          const porcelain = new THREE.MeshStandardMaterial({ color: 0xe7ebed, roughness: 0.48, metalness: 0.08 });
          const signal = new THREE.MeshStandardMaterial({ color: 0xc44732, roughness: 0.38, metalness: 0.35 });
          const materials = [carbon, steel, porcelain, carbon, steel, signal];

          const railGeometry = new THREE.BoxGeometry(6.7, 0.08, 0.12);
          const rail = new THREE.Mesh(railGeometry, carbon);
          rail.position.y = -1.15;
          assembly.add(rail);

          const plateGeometry = new THREE.BoxGeometry(0.055, 2.12, 1.12);
          const edgeGeometry = new THREE.EdgesGeometry(plateGeometry, 24);
          const edgeMaterial = new THREE.LineBasicMaterial({ color: 0x3b4246, transparent: true, opacity: 0.42 });

          for (let index = 0; index < PLANE_COUNT; index += 1) {
            const plate = new THREE.Mesh(plateGeometry, materials[index % materials.length]);
            plate.position.set(-3 + index * 0.46, -0.04 + Math.sin(index * 0.72) * 0.08, Math.sin(index * 0.58) * 0.38);
            plate.rotation.y = -0.4 + index * 0.062;
            plate.rotation.z = Math.sin(index * 0.8) * 0.045;
            assembly.add(plate);

            const edge = new THREE.LineSegments(edgeGeometry, edgeMaterial);
            edge.position.copy(plate.position);
            edge.rotation.copy(plate.rotation);
            assembly.add(edge);
          }

          const footGeometry = new THREE.CylinderGeometry(0.09, 0.13, 0.22, 20);
          for (const x of [-2.75, 2.75]) {
            const foot = new THREE.Mesh(footGeometry, steel);
            foot.position.set(x, -1.29, 0);
            assembly.add(foot);
          }

          scene.add(new THREE.HemisphereLight(0xf4f6f7, 0x182533, 2.25));
          const key = new THREE.DirectionalLight(0xffffff, 4.2);
          key.position.set(4, 5, 7);
          scene.add(key);
          const warm = new THREE.PointLight(0xc44732, 14, 12, 2);
          warm.position.set(-3.8, -0.7, 3.5);
          scene.add(warm);

          const resize = () => {
            const width = host.clientWidth;
            const height = host.clientHeight;
            renderer.setSize(width, height, false);
            camera.aspect = width / Math.max(height, 1);
            camera.updateProjectionMatrix();
          };

          const onPointerMove = (event: PointerEvent) => {
            const bounds = host.getBoundingClientRect();
            target.x = ((event.clientX - bounds.left) / bounds.width - 0.5) * 2;
            target.y = ((event.clientY - bounds.top) / bounds.height - 0.5) * 2;
          };
          const onPointerLeave = () => {
            target.x = 0;
            target.y = 0;
          };
          const onVisibility = () => {
            visible = !document.hidden;
          };

          const observer = new IntersectionObserver(([entry]) => {
            visible = entry.isIntersecting && !document.hidden;
          });
          observer.observe(host);

          const gsap = gsapModule.gsap;
          const ScrollTrigger = triggerModule.ScrollTrigger;
          gsap.registerPlugin(ScrollTrigger);
          const scrollTrigger = ScrollTrigger.create({
            trigger: host.closest(".hero"),
            start: "top top",
            end: "bottom top",
            scrub: true,
            onUpdate: self => {
              scrollProgress = self.progress;
            },
          });

          resize();
          host.addEventListener("pointermove", onPointerMove, { passive: true });
          host.addEventListener("pointerleave", onPointerLeave);
          window.addEventListener("resize", resize, { passive: true });
          document.addEventListener("visibilitychange", onVisibility);

          cleanups.push(
            () => observer.disconnect(),
            () => scrollTrigger.kill(),
            () => host.removeEventListener("pointermove", onPointerMove),
            () => host.removeEventListener("pointerleave", onPointerLeave),
            () => window.removeEventListener("resize", resize),
            () => document.removeEventListener("visibilitychange", onVisibility),
            () => {
              railGeometry.dispose();
              plateGeometry.dispose();
              edgeGeometry.dispose();
              footGeometry.dispose();
              edgeMaterial.dispose();
              materials.forEach(material => material.dispose());
              renderer.dispose();
            },
          );

          const render = () => {
            if (disposed) return;
            if (visible) {
              pointer.x += (target.x - pointer.x) * 0.045;
              pointer.y += (target.y - pointer.y) * 0.045;
              assembly.rotation.y = -0.28 + pointer.x * 0.16 + scrollProgress * 0.34;
              assembly.rotation.x = -0.12 - pointer.y * 0.09 + scrollProgress * 0.08;
              assembly.position.y = scrollProgress * 0.34;
              renderer.render(scene, camera);
            }
            frame = window.requestAnimationFrame(render);
          };

          renderer.render(scene, camera);
          setReady(true);
          frame = window.requestAnimationFrame(render);
        } catch {
          setReady(false);
        }
      },
    );

    return () => {
      disposed = true;
      window.cancelAnimationFrame(frame);
      cleanups.reverse().forEach(cleanup => cleanup());
    };
  }, []);

  return (
    <div ref={root} className="spatial-field" data-ready={ready ? "true" : "false"} aria-hidden="true">
      <div className="spatial-field__fallback" data-spatial-fallback>
        {Array.from({ length: PLANE_COUNT }, (_, index) => <span key={index} />)}
      </div>
      <canvas ref={canvas} className="spatial-field__canvas" data-spatial-canvas />
    </div>
  );
}

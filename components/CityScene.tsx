"use client";
import type { BufferGeometry, Object3D } from "three";
import { useEffect, useRef } from "react";

type TreeKind = "cherry" | "green" | "autumn" | "pine" | "bamboo";

export default function CityScene({ paused }: { paused: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const pause = useRef(paused);
  const wake = useRef<(() => void) | null>(null);
  useEffect(() => { pause.current = paused; wake.current?.(); }, [paused]);
  useEffect(() => {
    let disposed = false;
    let cleanup = () => {};
    void Promise.all([import("three"), import("three/examples/jsm/utils/BufferGeometryUtils.js")]).then(([T, U]) => {
      if (disposed || !canvas.current) return;
      let renderer: InstanceType<typeof T.WebGLRenderer>;
      try { renderer = new T.WebGLRenderer({ canvas: canvas.current, antialias: true, alpha: true }); } catch { return; }
      renderer.toneMapping = T.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.22;
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = T.PCFSoftShadowMap;
      renderer.shadowMap.autoUpdate = false;
      renderer.shadowMap.needsUpdate = true;
      const scene = new T.Scene();
      scene.background = new T.Color(0x6b7d84);
      scene.fog = new T.FogExp2(0x6b7d84, .0105);
      const camera = new T.PerspectiveCamera(46, 1, .1, 420);
      scene.add(new T.HemisphereLight(0xe9d0dd, 0x36434c, 2.35));
      const sun = new T.DirectionalLight(0xffd0a8, 2.9);
      sun.position.set(-26, 46, 30);
      scene.add(sun);
      sun.castShadow = true;
      sun.shadow.mapSize.set(innerWidth < 760 ? 1024 : 2048, innerWidth < 760 ? 1024 : 2048);
      Object.assign(sun.shadow.camera, { left: -78, right: 78, top: 78, bottom: -78, near: .1, far: 170 });
      sun.shadow.normalBias = .09;
      sun.shadow.bias = -.0004;

      // Deterministic variation so every visit builds the same neighborhood.
      let seed = 0x5eed1234;
      const rnd = () => {
        seed = (seed + 0x6d2b79f5) | 0;
        let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
      };
      const pick = <X,>(list: X[]) => list[Math.floor(rnd() * list.length)];
      const range = (a: number, b: number) => a + rnd() * (b - a);

      // Static geometry is batched by color and merged into a handful of meshes.
      const batches = new Map<number, BufferGeometry[]>();
      const flat = (g: BufferGeometry) => (g.index ? g.toNonIndexed() : g);
      const add = (color: number, g: BufferGeometry, x = 0, y = 0, z = 0, ry = 0, rx = 0, rz = 0) => {
        if (g.attributes.uv) g.deleteAttribute("uv");
        if (rx) g.rotateX(rx);
        if (ry) g.rotateY(ry);
        if (rz) g.rotateZ(rz);
        g.translate(x, y, z);
        const list = batches.get(color);
        if (list) list.push(g); else batches.set(color, [g]);
      };
      const box = (w: number, h: number, d: number, color: number, x: number, y: number, z: number, ry = 0) =>
        add(color, flat(new T.BoxGeometry(w, h, d)), x, y, z, ry);
      const cyl = (rt: number, rb: number, h: number, color: number, x: number, y: number, z: number, seg = 6, ry = 0, rz = 0) =>
        add(color, flat(new T.CylinderGeometry(rt, rb, h, seg)), x, y, z, ry, 0, rz);
      const cone = (r: number, h: number, color: number, x: number, y: number, z: number, seg = 6, ry = 0) =>
        add(color, flat(new T.ConeGeometry(r, h, seg)), x, y, z, ry);
      const blob = (r: number, color: number, x: number, y: number, z: number, sx = 1, sy = 1, sz = 1, detail = 1) => {
        const g = flat(new T.IcosahedronGeometry(r, detail));
        g.scale(sx, sy, sz);
        add(color, g, x, y, z, rnd() * 6.28);
      };

      const tileMaterial = new T.LineBasicMaterial({ color: 0x8a938d, transparent: true, opacity: .38 });
      const ribPos: number[] = [];
      const roof = (color: number, x: number, y: number, z: number, s = 1) => {
        const vertices: number[] = [], indices: number[] = [];
        const height = (t: number) => 1.1 - 1.5 * Math.abs(t) + .65 * Math.pow(t, 4);
        for (let a = 0; a <= 16; a++) for (let b = 0; b <= 16; b++) {
          const u = a / 16 * 2 - 1, v = b / 16 * 2 - 1;
          vertices.push(u * 2.6, height(v) + Math.pow(Math.abs(u), 6) * .18, v * 2.25);
          if (a < 16 && b < 16) { const n = a * 17 + b; indices.push(n, n + 1, n + 17, n + 1, n + 18, n + 17); }
        }
        const g = new T.BufferGeometry();
        g.setAttribute("position", new T.Float32BufferAttribute(vertices, 3));
        g.setIndex(indices);
        g.computeVertexNormals();
        const surface = flat(g);
        surface.scale(s, s, s);
        surface.translate(x, y, z);
        add(color, surface);
        for (let a = 0; a <= 16; a++) for (let b = 0; b < 16; b++) {
          for (const n of [a * 17 + b, a * 17 + b + 1]) {
            ribPos.push(x + vertices[n * 3] * s, y + vertices[n * 3 + 1] * s + .025, z + vertices[n * 3 + 2] * s);
          }
        }
        box(5.3 * s, .14 * s, .17 * s, color, x, y + 1.12 * s, z);
      };

      const blossom = [0xe7b5c3, 0xf1cad6, 0xd99fb5, 0xf6dde3];
      const leaves = [0x5c7d5c, 0x6c8f66, 0x4f7057, 0x7a9b6c];
      const embers = [0xb86a4e, 0xcb8b4d, 0xa5574a, 0xd4a052];
      const tree = (kind: TreeKind, x: number, z: number, s: number) => {
        const base = -.2;
        if (kind === "pine") {
          cyl(.07 * s, .14 * s, 1.4 * s, 0x5f4b43, x, base + .7 * s, z, 5, rnd() * 6);
          for (let k = 0; k < 3; k++) {
            cone((1.05 - k * .24) * s, 1.15 * s, [0x3d5b4f, 0x476858, 0x527565][k % 3], x + range(-.08, .08), base + (1.5 + k * .72) * s, z + range(-.08, .08), 7, rnd() * 3);
          }
          return;
        }
        if (kind === "bamboo") {
          const count = 4 + Math.floor(rnd() * 4);
          for (let k = 0; k < count; k++) {
            const a = rnd() * 6.28, d = rnd() * .6 * s, h = (3.1 + rnd() * 2.1) * s;
            const bx = x + Math.cos(a) * d, bz = z + Math.sin(a) * d;
            cyl(.03 * s, .05 * s, h, [0x6f8f5c, 0x7c9c66, 0x628253][k % 3], bx, base + h / 2, bz, 5, 0, range(-.06, .06));
            blob(.34 * s, [0x6f915f, 0x86a56d, 0x5c7f55][k % 3], bx + range(-.2, .2), base + h - .2 * s, bz + range(-.2, .2), 1.5, .62, 1.35, 0);
          }
          return;
        }
        const colors = kind === "cherry" ? blossom : kind === "green" ? leaves : embers;
        const bark = kind === "cherry" ? 0x6f545c : 0x6d5a4b;
        const h = range(1.4, 2.5) * s;
        add(bark, flat(new T.CylinderGeometry(.07 * s, .16 * s, h, 5)), x, base + h / 2, z, rnd() * 6, 0, range(-.1, .1));
        const n = 4 + Math.floor(rnd() * 5);
        for (let k = 0; k < n; k++) {
          const a = k * 2.4 + rnd();
          const branch = flat(new T.CylinderGeometry(.025 * s, .06 * s, .9 * s, 6));
          add(bark, branch, x + Math.cos(a) * .25 * s, base + h - .25 * s, z + Math.sin(a) * .25 * s, a, .55);
          blob(range(.55, .86) * s, pick(colors), x + Math.cos(a) * range(.25, .6) * s, base + h + (.05 + k * .28) * s, z + Math.sin(a) * range(.22, .55) * s, 1.06, range(.78, .96), 1.02, 1);
        }
        if (rnd() < .4) blob(.4 * s, pick(colors), x + range(-.55, .55) * s, base + h - .1 * s, z + range(-.55, .55) * s, 1.1, .7, 1, 1);
      };
      const shrub = (x: number, z: number, s: number) => {
        const color = pick(leaves);
        blob(.46 * s, color, x, -.16 + .34 * s, z, 1.3, .78, 1.1, 1);
        if (rnd() < .7) blob(.32 * s, pick(leaves), x + range(-.5, .5) * s, -.16 + .28 * s, z + range(-.4, .4) * s, 1.1, .72, 1, 1);
        if (rnd() < .35) blob(.11 * s, pick([0xe0b6c3, 0xf1d48a, 0xd9a2b1, 0xf4efe6]), x + range(-.3, .3) * s, -.16 + .58 * s, z + range(-.3, .3) * s, 1, 1, 1, 0);
      };

      const propColors = [0xc9524c, 0x4f7d95, 0xdcd3c0];
      const prop = (kind: number, x: number, z: number) => {
        const base = -.12;
        if (kind === 0) {
          // Stone garden lantern with a warm core.
          box(.42, .13, .42, 0x858983, x, base + .065, z);
          cyl(.085, .12, .66, 0x92958f, x, base + .45, z, 6);
          box(.36, .32, .36, 0x8d918a, x, base + .94, z);
          box(.17, .2, .38, 0xf4b56e, x, base + .94, z);
          box(.17, .2, .38, 0xf4b56e, x, base + .94, z, Math.PI / 2);
          cone(.35, .25, 0x787d78, x, base + 1.23, z, 4);
        } else if (kind === 1) {
          // A single paper lantern on a timber post.
          const side = rnd() < .5 ? 1 : -1;
          box(.08, 1.72, .08, 0x5c463d, x, base + .86, z);
          box(.5, .07, .09, 0x5c463d, x + side * .2, base + 1.69, z);
          add(pick([0xf2b46b, 0xf7c27a, 0xe59a63]), flat(new T.SphereGeometry(.17, 8, 6)), x + side * .38, base + 1.48, z, 0);
        } else if (kind === 2) {
          // Bench facing the road.
          box(1.25, .09, .42, 0x7a5a44, x, base + .42, z);
          box(1.25, .34, .07, 0x7a5a44, x, base + .66, z - .19);
          for (const s of [-1, 1]) box(.09, .42, .38, 0x49433f, x + s * .5, base + .21, z);
        } else if (kind === 3) {
          // Crates and a barrel outside a shop.
          box(.55, .46, .55, 0x97765a, x - .28, base + .23, z, range(-.2, .2));
          box(.44, .38, .44, 0xab8a68, x + .12, base + .19, z - .12, range(-.3, .3));
          cyl(.2, .22, .46, 0x6c5848, x + .44, base + .23, z + .2, 7);
          if (rnd() < .5) box(.34, .28, .34, 0xc4a37c, x - .24, base + .6, z + .04, range(-.4, .4));
        } else if (kind === 4) {
          // Parked bicycle.
          const frame = pick([0x486b7c, 0x9c4f45, 0x51594f, 0xc7ab6e]);
          const yaw = rnd() < .5 ? 0 : Math.PI / 2;
          const fx = yaw ? 0 : 1, fz = yaw ? 1 : 0;
          for (const s of [-1, 1]) {
            add(0x35383d, flat(new T.TorusGeometry(.21, .028, 5, 10)), x + fx * s * .34, base + .23, z + fz * s * .34, yaw ? 0 : Math.PI / 2);
          }
          box(.62, .035, .035, frame, x, base + .44, z, yaw);
          box(.035, .44, .035, frame, x + fx * .1, base + .45, z + fz * .1);
          box(.035, .46, .035, frame, x - fx * .26, base + .56, z - fz * .26, yaw);
          box(.24, .05, .1, 0x4a3a32, x - fx * .26, base + .8, z - fz * .26, yaw);
        } else if (kind === 5) {
          // Planter box with flowers.
          const wood = pick([0x7b6050, 0x6d5546, 0x88705c]);
          box(.95, .34, .42, wood, x, base + .17, z);
          blob(.3, pick(leaves), x - .22, base + .5, z, 1.1, .8, 1, 1);
          blob(.28, pick(leaves), x + .22, base + .48, z, 1.1, .8, 1, 1);
          for (let k = 0; k < 2; k++) blob(.09, pick([0xe0b6c3, 0xf1d48a, 0xd9a2b1, 0xc4b4d6, 0xf5f0e7]), x + range(-.36, .36), base + .68, z + range(-.1, .1), 1, 1, 1, 0);
        } else if (kind === 6) {
          // Vending machine or shop sign box.
          const body = pick(propColors);
          box(.66, 1.35, .48, body, x, base + .68, z);
          box(.54, .84, .04, 0xe9e2d5, x, base + .86, z + .25);
          box(.5, .16, .04, 0xf4b56e, x, base + .42, z + .25);
          box(.7, .08, .52, 0x3f4347, x, base + .04, z);
        } else if (kind === 7) {
          // Postbox or hydrant.
          if (rnd() < .5) {
            cyl(.16, .18, .5, 0xb95750, x, base + .25, z, 8);
            cyl(.21, .21, .07, 0xb95750, x, base + .52, z, 8);
          } else {
            cyl(.11, .13, .46, 0xb95750, x, base + .23, z, 7);
            blob(.13, 0xb95750, x, base + .48, z, 1, 1, 1, 0);
            box(.34, .07, .07, 0xb95750, x, base + .32, z);
          }
        } else {
          // Mossy stones and a grass tuft.
          blob(.3, pick([0x7d827e, 0x8a8d85]), x, base + .16, z, 1.2, .68, 1, 0);
          blob(.19, 0x8f928b, x + .34, base + .11, z + .12, 1.1, .7, 1, 0);
          blob(.16, pick(leaves), x - .3, base + .2, z - .1, 1, 1.15, 1, 0);
        }
      };

      // City ground, canal and surrounding hills.
      box(600, .5, 600, 0x485951, 0, -.5, 0);
      for (let i = 0; i < 40; i++) {
        const angle = i / 40 * Math.PI * 2, radius = 104 + (i % 5) * 15;
        const g = flat(new T.IcosahedronGeometry(1, 2));
        g.scale(22 + (i % 3) * 8, 20 + (i % 7) * 6, 19 + (i % 4) * 5);
        add(i % 2 ? 0x50695f : 0x5d756c, g, Math.cos(angle) * radius, 4, Math.sin(angle) * radius);
      }
      const waterMaterial = new T.MeshStandardMaterial({ color: 0x62858d, roughness: .22, metalness: .35 });
      const water = new T.Mesh(new T.BoxGeometry(4, .08, 600), waterMaterial);
      water.position.set(0, -.18, 0);
      water.receiveShadow = true;
      scene.add(water);
      for (const bank of [-1, 1]) box(.26, .18, 172, 0x8b8a82, bank * 2.12, -.13, -22);
      for (let i = 0; i < 34; i++) {
        box(range(.05, .13), .012, range(.7, 2.4), 0x7699a1, range(-1.65, 1.65), -.132, range(-72, 28), range(-.08, .08));
      }

      const treeKinds: TreeKind[] = ["cherry", "cherry", "green", "green", "autumn", "pine", "bamboo"];
      for (let row = -8; row <= 3; row++) {
        const roadZ = row * 8;
        box(196, .06, 1.9, 0x777370, 0, -.15, roadZ);
        for (const bank of [-1, 1]) box(60, .05, 1.15, 0x7a7774, bank * 32.2, -.17, roadZ + 1.67);
        if (row % 2 === 0) {
          for (let step = 0; step < 12; step++) {
            const bx = -2.75 + step * .5, rise = Math.sin(step / 11 * Math.PI) * .65;
            box(.52, .25, 2, 0x9a8d7e, bx, rise, roadZ);
            for (const side of [-1, 1]) box(.12, .65, .12, 0x674c43, bx, rise + .4, roadZ + side * .9);
          }
        }
        for (let col = -7; col <= 6; col++) {
          if (col === 0) continue;
          const id = (row + 8) * 16 + (col + 8);
          const x = col * 7 + range(-.45, .45), z = roadZ + range(3.6, 4.05);
          const h = 1.8 + rnd() * 3.9;
          const width = range(2.8, 4.7), depth = range(2.7, 3.9);
          const facade = pick([0xb3a59d, 0x9b9c8d, 0xc1ad94, 0xa9a59f, 0xb7a691, 0xa1a89c]);
          const roofColor = pick([0x45515a, 0x6b5951, 0x53675e, 0x696778, 0x746351, 0x39484f]);
          const tall = h > 3.05;
          box(width, h, depth, facade, x, h / 2, z);
          box(width + .3, .28, depth + .3, 0x707b79, x, .05, z);
          for (const side of [-1, 1]) box(.14, h, .14, 0x604c40, x + side * 1.9, h / 2, z + 1.72);
          box(4, .16, .13, 0x604c40, x, h * .72, z + 1.75);
          // Each address has a distinct combination of massing, roof and facade details.
          const roofType = id % 6;
          if (roofType === 0) roof(roofColor, x, h, z, width / 4.5);
          else if (roofType === 1) {
            box(width + .45, .16, depth + .45, roofColor, x, h + .08, z);
            box(width * .55, .8, depth * .65, facade, x + width * .16, h + .4, z);
            box(width * .6, .12, depth * .7, roofColor, x + width * .16, h + .85, z);
          } else if (roofType === 2) {
            const g = flat(new T.CylinderGeometry(0, 1, 1, 4));
            g.rotateY(Math.PI / 4); g.scale(width * .8, range(.9, 1.7), depth * .8);
            add(roofColor, g, x, h + .6, z);
          } else if (roofType === 3) {
            box(width + .4, .18, depth + .45, roofColor, x, h + .12, z);
            for (const side of [-1, 1]) box(width + .35, .35, .12, facade, x, h + .3, z + side * depth / 2);
            for (let k = 0; k < 3; k++) box(.65, .07, 1.1, 0x354d65, x - .8 + k * .8, h + .25, z, .12);
          } else if (roofType === 4) {
            roof(roofColor, x, h, z, width / 4.8);
            roof(roofColor, x + width * .26, h + .42, z - .25, width / 8);
          } else {
            add(roofColor, flat(new T.BoxGeometry(width + .4, .15, depth + .4)), x, h + .3, z, 0, .18);
            box(.4, range(.7, 1.3), .45, 0x796052, x - width * .28, h + .5, z - .4);
          }
          // Side glazing, lintels and street-level masonry add depth from the aerial view.
          const floors = Math.max(1, Math.floor(h / 1.5));
          for (let floor = 0; floor < floors; floor++) {
            for (let win = 0; win < 3; win++) {
              const wz = z - depth * .32 + win * depth * .32;
              box(.035, .55, range(.35, .6), pick([0x718b91, 0xd9b883, 0x536c79]), x + width / 2 + .02, .9 + floor * 1.4, wz);
            }
            box(width + .08, .08, depth + .08, 0x827c70, x, .25 + floor * 1.4, z);
          }
          const fabric = pick([0x93585a, 0x526d7a, 0xb28a58, 0x647a60, 0x8d6b8a]);
          const variant = id % 5;
          if (variant === 0) {
            // Shop canopy with split fabric panels and a hanging sign.
            const cy = Math.min(1.72, h - .28);
            for (let panel = 0; panel < 5; panel++) box(.7, .08, 1.2, panel % 2 ? fabric : 0xc9bca4, x - 1.4 + panel * .7, cy, z + 2.1);
            box(.7, .9, .12, fabric, x + 2.05, cy + .08, z + 1.85);
          } else if (variant === 1 && tall) {
            // Upper timber balcony.
            box(3.8, .16, .85, 0x6e5645, x, h * .68, z + 2);
            for (let rail = 0; rail < 9; rail++) box(.07, .62, .07, 0x6e5645, x - 1.6 + rail * .4, h * .68 + .32, z + 2.35);
            box(3.8, .08, .08, 0x6e5645, x, h * .68 + .64, z + 2.35);
          } else if (variant === 2) {
            // Side wing or low annex.
            const side = id % 2 ? 1 : -1;
            box(1.2, h * .6, 2.1, 0x8c8878, x + side * 2.35, h * .3, z);
            roof(0x65746c, x + side * 2.35, h * .6, z, .5);
          } else if (variant === 3) {
            // Quiet courtyard wall with planters.
            box(3.5, .45, .18, 0x8d8b7b, x, .2, z + 2.5);
            for (const side of [-1, 1]) {
              box(.45, .5, .45, 0x8e6551, x + side * 1.8, .25, z + 2.5);
              blob(.38, pick(leaves), x + side * 1.8, .72, z + 2.5, 1, .9, 1, 1);
            }
          } else {
            // Trellis with climbing greenery above the door.
            const side = id % 2 ? 1 : -1;
            for (const p of [-1, 1]) box(.07, 1.6, .07, 0x6e5645, x + side * 1.2 + p * .7, 1.0, z + 2.05);
            box(1.6, .07, .07, 0x6e5645, x + side * 1.2, 1.78, z + 2.05);
            for (let t = 0; t < 3; t++) box(.05, 1.05, .05, 0x6e5645, x + side * 1.2 - .48 + t * .48, 1.25, z + 2.05);
            blob(.36, pick(leaves), x + side * 1.05, 1.86, z + 2.02, 1.5, .7, .7, 1);
            blob(.24, pick(leaves), x + side * 1.55, 1.4, z + 2.06, 1, 1.2, .7, 1);
          }
          // Ground-floor windows and door, with upper windows on taller houses.
          for (const w of [-1, 1]) {
            box(.65, .85, .04, 0xe5b877, x + w * 1.05, .98, z + 1.73);
            for (const bar of [-1, 1]) box(.035, .85, .05, 0x604c40, x + w * 1.05 + bar * .2, .98, z + 1.77);
            box(.65, .04, .05, 0x604c40, x + w * 1.05, .98, z + 1.77);
            if (tall) {
              box(.6, .62, .04, 0xe5b877, x + w * 1.05, h * .78, z + 1.73);
              box(.04, .62, .05, 0x604c40, x + w * 1.05, h * .78, z + 1.77);
              box(.6, .04, .05, 0x604c40, x + w * 1.05, h * .78, z + 1.77);
            }
          }
          box(.55, 1.3, .08, 0x614943, x, .65, z + 1.75);
          // A small garden behind the house.
          box(3.4, .05, .9, pick([0x50695b, 0x566f5e, 0x4b6355]), x, -.19, z + 2.42);
          if (rnd() < .6) shrub(x + range(-1.3, 1.3), z + 2.42, range(.7, 1.05));
          // A varied tree in the gap beside the house.
          if (rnd() < .7) {
            const side = rnd() < .5 ? 1 : -1;
            const kind = pick(treeKinds);
            tree(kind, x + side * 3.5 + range(-.35, .35), z + range(-.7, 1.4), kind === "bamboo" ? range(.78, 1.02) : range(.72, 1.1));
          }
        }
        // Scattered street objects on both sides of the road.
        for (let k = 0; k < 9; k++) {
          const px = range(-46, 42);
          if (Math.abs(px) < 3.8) continue;
          prop(pick([0, 1, 1, 2, 2, 3, 3, 4, 5, 5, 6, 7, 8, 8]), px, roadZ + (rnd() < .25 ? -1.26 : 1.3));
        }
        // Canal-side trees and mooring posts between bridges.
        for (const bank of [-1, 1]) {
          if (rnd() < .62) {
            const kind = pick(treeKinds);
            tree(kind, bank * 3.68 + range(-.15, .15), roadZ + 4 + range(-.8, .8), kind === "bamboo" ? range(.8, 1.02) : range(.8, 1.12));
          }
          if (row % 2 === 0) {
            cyl(.055, .07, .5, 0x6b5a4c, bank * 2.22, -.02, roadZ + 4, 6);
            cyl(.1, .1, .05, 0x5a4a3e, bank * 2.22, .24, roadZ + 4, 6);
          }
        }
        // Canal promenade lantern posts on odd rows.
        if (row % 2 !== 0) for (const bank of [-1, 1]) {
          cyl(.05, .07, 1.35, 0x574740, bank * 2.5, .55, roadZ + 4, 5);
          add(0xf2b46b, flat(new T.SphereGeometry(.14, 8, 6)), bank * 2.5, 1.3, roadZ + 4, 0);
          box(.28, .05, .28, 0x51423b, bank * 2.5, 1.48, roadZ + 4);
        }
      }

      const materials = new Map<number, InstanceType<typeof T.MeshStandardMaterial>>();
      const glow = new Map<number, number>([[0xf4b56e, .6], [0xe5b877, .3], [0xf2b46b, .58], [0xf7c27a, .5], [0xe59a63, .45]]);
      const material = (color: number) => {
        let m = materials.get(color);
        if (!m) {
          m = new T.MeshStandardMaterial({ color, roughness: .84, flatShading: true, side: T.DoubleSide });
          const e = glow.get(color);
          if (e) { m.emissive = new T.Color(color); m.emissiveIntensity = e; }
          materials.set(color, m);
        }
        return m;
      };
      for (const [color, list] of batches) {
        const merged = U.mergeGeometries(list, false);
        list.forEach(g => g.dispose());
        if (!merged) continue;
        const m = new T.Mesh(merged, material(color));
        m.castShadow = true;
        m.receiveShadow = true;
        scene.add(m);
      }
      batches.clear();
      const ribs = new T.BufferGeometry();
      ribs.setAttribute("position", new T.Float32BufferAttribute(ribPos, 3));
      scene.add(new T.LineSegments(ribs, tileMaterial));

      // Residents: shared small geometries, varied builds, clothes and accessories.
      const rg = {
        body: new T.CylinderGeometry(.14, .19, .44, 7),
        head: new T.SphereGeometry(.13, 8, 6),
        leg: new T.CylinderGeometry(.045, .05, .34, 5),
        arm: new T.CylinderGeometry(.047, .052, .3, 5),
        hair: new T.SphereGeometry(.142, 8, 5, 0, Math.PI * 2, 0, Math.PI * .55),
        hat: new T.ConeGeometry(.27, .14, 8),
        beanie: new T.CylinderGeometry(.135, .142, .12, 8),
        bag: new T.BoxGeometry(.15, .19, .08),
        umbrella: new T.ConeGeometry(.5, .18, 8),
        pole: new T.CylinderGeometry(.012, .012, .8, 5),
        shoe: new T.BoxGeometry(.09, .06, .17),
      };
      const part = (geometry: BufferGeometry, color: number, parent: Object3D, x = 0, y = 0, z = 0) => {
        const m = new T.Mesh(geometry, material(color));
        m.position.set(x, y, z);
        parent.add(m);
        return m;
      };
      const coats = [0xb96b66, 0x51768a, 0xc3a265, 0x778d64, 0x8f79a5, 0x3f5b6e, 0xb7835a, 0x9c5f58, 0x6f8a80, 0xd1c3a8, 0x705f8c, 0x4d6b58];
      const pants = [0x3d454e, 0x4a4038, 0x54606b, 0x2f3942, 0x6f6659];
      const skins = [0xd8ae8e, 0xc89473, 0xa97552, 0xe4c2a1, 0x8b5e44];
      const hairs = [0x2f2a2b, 0x4a352c, 0x6e5a48, 0x8c8479, 0x1f1b1e];
      const bagColors = [0x7a5a44, 0x4c4640, 0x9c6b4a, 0x5a6470, 0x8b6e8a];
      const umbrellaColors = [0x62858d, 0x93585a, 0x526d7a, 0xe0c58f, 0x7f7393, 0xc46a5e];
      const shoes = [0x3a3533, 0x5a4a3c, 0x2e3238, 0xd8d3ca];
      const resident = (child = false) => {
        const group = new T.Group();
        const coat = pick(coats), pant = pick(pants);
        const build = range(.78, 1.22), stature = range(.87, 1.15);
        const long = rnd() < .42;
        const body = part(rg.body, coat, group, 0, long ? .56 : .62, 0);
        if (long) body.scale.set(1, 1.22, 1);
        part(rg.head, pick(skins), group, 0, .99, 0);
        const style = Math.floor(rnd() * 5);
        if (style === 0) part(rg.hat, 0xd0b27a, group, 0, 1.14, 0);
        else if (style === 1) part(rg.beanie, pick([0x8f79a5, 0x51768a, 0x93585a, 0x778d64]), group, 0, 1.08, 0).scale.set(1.02, 1, 1.02);
        else {
          const hair = part(rg.hair, pick(hairs), group, 0, 1.0, 0);
          if (style === 2) hair.scale.set(1.02, 1.45, 1.05);
        }
        const shoeColor = pick(shoes);
        const limbs = [-1, 1].map(side => {
          const leg = new T.Group();
          leg.position.set(side * .09, .43, 0);
          part(rg.leg, pant, leg, 0, -.16, 0);
          part(rg.shoe, shoeColor, leg, 0, -.35, .03);
          group.add(leg);
          const arm = new T.Group();
          arm.position.set(side * .19, .8, 0);
          part(rg.arm, coat, arm, 0, -.13, 0);
          group.add(arm);
          return { leg, arm, side };
        });
        const acc = rnd();
        let umbrella: InstanceType<typeof T.Group> | null = null;
        if (acc < .24) {
          umbrella = new T.Group();
          part(rg.umbrella, pick(umbrellaColors), umbrella, 0, 1.52, 0);
          part(rg.pole, 0x4b3a33, umbrella, 0, 1.16, 0);
          umbrella.position.set(.14, 0, 0);
          umbrella.rotation.z = -.16;
          group.add(umbrella);
        } else if (acc < .48) {
          part(rg.bag, pick(bagColors), group, .21, .62, -.02).rotation.y = .3;
        } else if (acc < .62) {
          part(rg.bag, pick(bagColors), group, 0, .7, -.17);
        }
        group.scale.set(build * (child ? .66 : 1), stature * (child ? .66 : 1), range(.85, 1.15) * (child ? .66 : 1));
        scene.add(group);
        return { group, limbs, umbrella };
      };

      const desktop = innerWidth >= 760;
      const walkers: {
        person: ReturnType<typeof resident>;
        axis: number;
        lane: number;
        lo: number;
        span: number;
        speed: number;
        phase: number;
        shift: number;
        dir: number;
        bridgeRow: number;
      }[] = [];
      const count = desktop ? 42 : 18;
      for (let i = 0; i < count; i++) {
        const pair = i % 8 === 0 && i + 1 < count;
        const axis = rnd() < .7 ? 0 : 1;
        const speed = range(.3, .52);
        const phase = rnd() * 600;
        const dir = rnd() < .5 ? 1 : -1;
        if (axis === 0) {
          const row = Math.floor(range(-8, 4));
          const lane = row * 8 + (dir > 0 ? -.34 : .34);
          const addWalker = (person: ReturnType<typeof resident>, cross: number, shift: number) =>
            walkers.push({ person, axis, lane: lane + cross, lo: -38, span: 76, speed, phase, shift, dir, bridgeRow: row % 2 === 0 ? row : 99 });
          addWalker(resident(false), -.12, 0);
          if (pair) {
            addWalker(resident(rnd() < .4), .12, range(.5, .85));
            i++;
          }
        } else {
          const bank = dir > 0 ? 1 : -1;
          const lane = bank * 3.02;
          const addWalker = (person: ReturnType<typeof resident>, cross: number, shift: number) =>
            walkers.push({ person, axis, lane: lane + cross, lo: -52, span: 68, speed: speed * .9, phase, shift, dir, bridgeRow: 99 });
          addWalker(resident(false), -.06, 0);
          if (pair) {
            addWalker(resident(rnd() < .4), .06, range(.5, .85));
            i++;
          }
        }
      }
      const idles: { person: ReturnType<typeof resident>; x: number; z: number; yaw: number; phase: number }[] = [];
      {
        const col = pick([-4, -2, -1, 2, 3, 4]);
        const pairX = col * 7 + range(-1.2, 1.2), pairZ = Math.floor(range(-5, 3)) * 8 + 1.45;
        idles.push({ person: resident(false), x: pairX - .3, z: pairZ, yaw: -Math.PI / 2, phase: .5 });
        idles.push({ person: resident(false), x: pairX + .3, z: pairZ + .06, yaw: Math.PI / 2, phase: 2.1 });
        for (let i = 0; i < (desktop ? 3 : 1); i++) {
          const c = pick([-5, -4, -3, -2, -1, 1, 2, 3, 4, 5]);
          idles.push({ person: resident(false), x: c * 7 + range(-1.5, 1.5), z: Math.floor(range(-6, 3)) * 8 + range(1.28, 1.55), yaw: rnd() * Math.PI * 2, phase: rnd() * 10 });
        }
      }

      // Boats drift along the canal.
      const boats = Array.from({ length: desktop ? 5 : 3 }, (_, i) => {
        const group = new T.Group();
        const hull = new T.Mesh(new T.SphereGeometry(1, 10, 6), material([0x705448, 0x5e6a75, 0x7a5c4c, 0x536b63][i % 4]));
        hull.scale.set(.5, .18, 1.15);
        hull.position.y = -.08;
        group.add(hull);
        const deck = new T.Mesh(new T.BoxGeometry(.5, .05, 1.5), material(0x9c8468));
        deck.position.y = .1;
        group.add(deck);
        if (i % 2 === 0) {
          const cabin = new T.Mesh(new T.BoxGeometry(.56, .3, .62), material([0x87918b, 0xb2776a, 0x6f8b9c, 0xc2a46e][i % 4]));
          cabin.position.set(0, .28, -.15);
          group.add(cabin);
          const cover = new T.Mesh(new T.BoxGeometry(.72, .05, .8), material(0x4b4f52));
          cover.position.set(0, .46, -.15);
          group.add(cover);
        } else {
          const pole = new T.Mesh(new T.CylinderGeometry(.015, .015, 1.4, 5), material(0x4b3a33));
          pole.position.set(.2, .4, .55);
          pole.rotation.x = .5;
          group.add(pole);
        }
        scene.add(group);
        return { group, lane: (i % 2 ? 1 : -1) * (.6 + (i % 3) * .35), speed: range(.22, .4), phase: rnd() * 102, dir: i % 2 ? 1 : -1, bob: rnd() * 6 };
      });

      // Birds bank along independent routes; each wing rotates around its shoulder.
      const wingGeometry = new T.BufferGeometry();
      wingGeometry.setAttribute("position", new T.Float32BufferAttribute([0,0,0, .95,0,-.2, .35,0,.22], 3));
      wingGeometry.computeVertexNormals();
      const birds = Array.from({ length: desktop ? 13 : 6 }, (_, i) => {
        const group = new T.Group();
        const body = part(rg.head, i % 3 ? 0x333d48 : 0xe3ddd2, group);
        body.scale.set(.65, .65, 2.3);
        const wings = [-1, 1].map(side => {
          const wing = part(wingGeometry, i % 3 ? 0x49535c : 0xd7d3cb, group);
          wing.scale.x = side;
          return { wing, side };
        });
        group.scale.setScalar(range(.55, .95)); scene.add(group);
        return { group, wings, phase: i * 2.31, radius: range(10, 31), altitude: range(7, 14), speed: range(.06, .12) };
      });

      // A red-shirt guide stands on the center bridge and carries Sridhar's portrait.
      const guide = new T.Group();
      const guideBody = new T.Mesh(new T.CylinderGeometry(.22, .27, .68, 8), material(0xb83b46));
      guideBody.position.y = .58;
      guide.add(guideBody);
      const guideHead = new T.Mesh(new T.SphereGeometry(.19, 12, 8), material(0xd59b7b));
      guideHead.position.y = 1.08;
      guide.add(guideHead);
      for (const side of [-1, 1]) {
        const lens = new T.Mesh(new T.TorusGeometry(.065, .012, 6, 12), material(0x262a31));
        lens.position.set(side * .07, 1.09, .18);
        lens.rotation.x = Math.PI / 2;
        guide.add(lens);
      }
      const glassesBridge = new T.Mesh(new T.BoxGeometry(.055, .012, .012), material(0x262a31));
      glassesBridge.position.set(0, 1.09, .18);
      guide.add(glassesBridge);
      const guideLegs = new T.Mesh(new T.BoxGeometry(.3, .46, .18), material(0x303745));
      guideLegs.position.y = .08;
      guide.add(guideLegs);
      const guideArm = new T.Mesh(new T.CylinderGeometry(.055, .065, .42, 7), material(0xb83b46));
      guideArm.position.set(.24, .62, .02);
      guideArm.rotation.z = -.35;
      guide.add(guideArm);
      const portraitTexture = new T.TextureLoader().load("/portrait.webp");
      const portraitMaterial = new T.SpriteMaterial({ map: portraitTexture, transparent: true, depthTest: false });
      const portrait = new T.Sprite(portraitMaterial);
      portrait.scale.set(.48, .62, 1);
      portrait.position.set(0, 1.08, 0);
      guide.add(portrait);
      guide.position.set(0, .34, 0);
      guide.rotation.z = -.08;
      guide.scale.setScalar(1.28);
      scene.add(guide);

      const reduce = matchMedia("(prefers-reduced-motion: reduce)");
      let frame = 0, time = 0, last = 0;
      const render = (now: number) => {
        if (!pause.current && !reduce.matches) time += Math.min((now - last) / 1000, .04);
        last = now;
        camera.position.set(7 + Math.sin(time * .04) * 1.35, 25 + Math.sin(time * .031) * .45, 18.5 + Math.cos(time * .037) * 1.5);
        camera.lookAt(0, 0, -2);
        for (const w of walkers) {
          const total = w.span * 2;
          const travel = ((time * w.speed + w.phase + w.shift) % total + total) % total;
          const forward = travel < w.span;
          const pos = w.lo + (forward ? travel : total - travel);
          const sign = forward ? w.dir : -w.dir;
          let y = -.12;
          if (w.axis === 0 && w.bridgeRow !== 99 && Math.abs(pos) < 2.75) y += Math.sin((pos + 2.75) / 5.5 * Math.PI) * .65;
          const stride = time * (w.speed * 8.5) + w.phase;
          w.person.group.position.set(w.axis === 0 ? pos : w.lane, y + Math.abs(Math.sin(stride)) * .024, w.axis === 0 ? w.lane : pos);
          if (w.axis === 0) w.person.group.rotation.y = sign > 0 ? Math.PI / 2 : -Math.PI / 2;
          else w.person.group.rotation.y = sign > 0 ? 0 : Math.PI;
          for (const limb of w.person.limbs) {
            const swing = Math.sin(stride) * .4 * limb.side;
            limb.leg.rotation.x = swing;
            limb.arm.rotation.x = -swing * .8;
          }
          if (w.person.umbrella) w.person.umbrella.rotation.z = -.16 + Math.sin(time * 2.4 + w.phase) * .04;
        }
        for (const idle of idles) {
          const g = idle.person.group;
          g.position.set(idle.x, -.12, idle.z + Math.sin(time * .9 + idle.phase) * .01);
          g.rotation.y = idle.yaw + Math.sin(time * .35 + idle.phase) * .16;
          for (const limb of idle.person.limbs) {
            limb.leg.rotation.x = 0;
            limb.arm.rotation.x = Math.sin(time * .8 + idle.phase + limb.side) * .06;
          }
          if (idle.person.umbrella) idle.person.umbrella.rotation.z = -.16 + Math.sin(time * 1.6 + idle.phase) * .05;
        }
        for (const b of boats) {
          const travel = (time * b.speed + b.phase) % 102;
          b.group.position.set(b.lane, -.11 + Math.sin(time * 1.3 + b.bob) * .018, b.dir > 0 ? -72 + travel : 30 - travel);
          b.group.rotation.y = b.dir > 0 ? 0 : Math.PI;
          b.group.rotation.z = Math.sin(time * .9 + b.bob) * .02;
        }
        portrait.position.y = 1.08 + Math.sin(time * 1.4) * .018;
        for (const bird of birds) {
          const angle = time * bird.speed + bird.phase;
          bird.group.position.set(Math.cos(angle) * bird.radius, bird.altitude + Math.sin(angle * 2) * .8, -12 + Math.sin(angle) * bird.radius * .6);
          bird.group.rotation.set(0, -angle, Math.sin(angle * 1.7) * .15);
          const flap = Math.sin(time * 4.5 + bird.phase) * (Math.sin(time * .45 + bird.phase) > 0 ? .55 : .08);
          for (const { wing, side } of bird.wings) wing.rotation.z = side * flap;
        }
        renderer.render(scene, camera);
        if (canvas.current) canvas.current.dataset.ready = "true";
        if (!pause.current && !reduce.matches && !document.hidden) frame = requestAnimationFrame(render);
      };
      const resize = () => {
        renderer.setSize(innerWidth, innerHeight, false);
        renderer.setPixelRatio(Math.min(devicePixelRatio, innerWidth < 760 ? 1 : 1.5));
        camera.aspect = innerWidth / innerHeight;
        camera.updateProjectionMatrix();
      };
      const visibility = () => {
        cancelAnimationFrame(frame);
        if (!document.hidden) { last = performance.now(); frame = requestAnimationFrame(render); }
      };
      const refresh = () => { resize(); visibility(); };
      wake.current = visibility;
      resize();
      visibility();
      window.addEventListener("resize", refresh);
      document.addEventListener("visibilitychange", visibility);
      reduce.addEventListener("change", visibility);
      cleanup = () => {
        cancelAnimationFrame(frame);
        wake.current = null;
        window.removeEventListener("resize", refresh);
        reduce.removeEventListener("change", visibility);
        document.removeEventListener("visibilitychange", visibility);
        const geos = new Set<BufferGeometry>();
        scene.traverse(o => { if (o instanceof T.Mesh || o instanceof T.LineSegments) geos.add(o.geometry); });
        geos.forEach(g => g.dispose());
        tileMaterial.dispose();
        waterMaterial.dispose();
        materials.forEach(m => m.dispose());
        renderer.dispose();
      };
    });
    return () => { disposed = true; cleanup(); };
  }, []);
  return <><canvas ref={canvas} className="city-scene" aria-hidden="true" /><div className="city-greeting" role="note">Hi, I’m Sridhar</div></>;
}

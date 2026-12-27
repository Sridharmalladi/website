"use client";
import type { BufferGeometry } from "three";
import { useEffect, useRef } from "react";

export default function CityScene({ paused }: { paused: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const pause = useRef(paused);
  useEffect(() => { pause.current = paused; }, [paused]);
  useEffect(() => {
    let disposed = false;
    let cleanup = () => {};
    void import("three").then(T => {
      if (disposed || !canvas.current) return;
      let renderer: InstanceType<typeof T.WebGLRenderer>;
      try { renderer = new T.WebGLRenderer({ canvas: canvas.current, antialias: true, alpha: true }); } catch { return; }
      const scene = new T.Scene();
      scene.background = new T.Color(0x697c84);
      scene.fog = new T.FogExp2(0x697c84, .009);
      const camera = new T.PerspectiveCamera(48, 1, .1, 400);
      scene.add(new T.HemisphereLight(0xe9c8e1, 0x33404b, 2.4));
      const sun = new T.DirectionalLight(0xffcfab, 3); sun.position.set(-15, 30, 20); scene.add(sun);
      const materials = new Map<number, InstanceType<typeof T.MeshStandardMaterial>>();
      const mesh = (geometry: BufferGeometry, color: number, x: number, y: number, z: number) => {
        if (!materials.has(color)) materials.set(color, new T.MeshStandardMaterial({ color, roughness: .85, flatShading: true }));
        const object = new T.Mesh(geometry, materials.get(color)); object.position.set(x, y, z); scene.add(object); return object;
      };
      const box = (w:number,h:number,d:number,c:number,x:number,y:number,z:number) => mesh(new T.BoxGeometry(w,h,d),c,x,y,z);
      box(600,.5,600,0x485951,0,-.5,0);
      for (let i=0;i<32;i++) {
        const angle=i/32*Math.PI*2, radius=65+(i%5)*12;
        const peak=mesh(new T.IcosahedronGeometry(1,2),i%2?0x526d65:0x607a72,Math.cos(angle)*radius,5,Math.sin(angle)*radius);
        peak.scale.set(18+(i%3)*7,18+(i%7)*5,16+(i%4)*4);
      }
      box(4,.08,600,0x62858d,0,-.18,0);
      for (let row=-3;row<=3;row++) {
        box(180,.06,1.8,0x777370,0,-.15,row*8);
        if (row%2===0) { box(5,.25,2,0xa46c60,0,.1,row*8); for(const side of [-1,1]) box(5,.5,.1,0x633e42,0,.45,row*8+side*.9); }
        for (let col=-3;col<=3;col++) {
          if(col===0) continue;
          const x=col*7, z=row*8+3.8, h=1.8+((row+col+8)%3)*.65;
          box(4,h,3.4,0xb3a59d,x,h/2,z);
          const roof=mesh(new T.ConeGeometry(3.5,1.4,4),0x455360,x,h+.5,z);roof.rotation.y=Math.PI/4;roof.scale.z=.85;
          for(let w=-1;w<=1;w++) box(.5,.7,.04,0xe5b877,x+w,h*.55,z+1.73);
          box(.55,1.3,.08,0x614943,x,.65,z+1.75);
          const tx=x+2.4,tz=z-2.8;
          mesh(new T.CylinderGeometry(.09,.16,1.8,5),0x795d63,tx,.9,tz);
          for(let k=0;k<3;k++) mesh(new T.IcosahedronGeometry(.8+(k%2)*.25,0),k%2?0xcb9cae:0xe4b5c2,tx+Math.sin(k*3)*.6,1.8+k*.3,tz+Math.cos(k*3)*.5);
        }
      }
      // A small torii at the canal's edge.
      for(const x of [3,5]) box(.2,3,.2,0xb95750,x,1.5,-5);
      box(3.2,.25,.35,0xb95750,4,2.8,-5);box(3.6,.22,.45,0x4d454c,4,3.2,-5);
      const reduce=matchMedia("(prefers-reduced-motion: reduce)");
      let frame=0,time=0,last=0;
      const render=(now:number) => {
        if(!pause.current && !reduce.matches) time+=Math.min((now-last)/1000,.04);
        last=now;
        camera.position.set(18+Math.sin(time*.035)*2,21,25+Math.cos(time*.035)*2);
        camera.lookAt(0,0,0);renderer.render(scene,camera);
        frame=requestAnimationFrame(render);
      };
      const resize=()=>{renderer.setSize(innerWidth,innerHeight,false);renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();};
      const visibility=()=>{cancelAnimationFrame(frame);if(!document.hidden){last=performance.now();frame=requestAnimationFrame(render);}};
      resize();visibility();window.addEventListener("resize",resize);document.addEventListener("visibilitychange",visibility);
      cleanup=()=>{cancelAnimationFrame(frame);window.removeEventListener("resize",resize);document.removeEventListener("visibilitychange",visibility);scene.traverse(o=>{if(o instanceof T.Mesh)o.geometry.dispose();});materials.forEach(m=>m.dispose());renderer.dispose();};
    });
    return()=>{disposed=true;cleanup();};
  }, []);
  return <canvas ref={canvas} className="city-scene" aria-hidden="true" />;
}

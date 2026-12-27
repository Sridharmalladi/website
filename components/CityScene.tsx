"use client";
import type { BufferGeometry } from "three";
import { useEffect, useRef } from "react";

export default function CityScene({ paused }: { paused: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const pause = useRef(paused);
  const wake = useRef<(() => void) | null>(null);
  useEffect(() => { pause.current = paused; wake.current?.(); }, [paused]);
  useEffect(() => {
    let disposed = false;
    let cleanup = () => {};
    void import("three").then(T => {
      if (disposed || !canvas.current) return;
      let renderer: InstanceType<typeof T.WebGLRenderer>;
      try { renderer = new T.WebGLRenderer({ canvas: canvas.current, antialias: true, alpha: true }); } catch { return; }
      renderer.toneMapping = T.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.25;
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = T.PCFSoftShadowMap;
      renderer.shadowMap.autoUpdate = false;
      renderer.shadowMap.needsUpdate = true;
      const scene = new T.Scene();
      scene.background = new T.Color(0x697c84);
      scene.fog = new T.FogExp2(0x697c84, .009);
      const camera = new T.PerspectiveCamera(48, 1, .1, 400);
      scene.add(new T.HemisphereLight(0xe9c8e1, 0x33404b, 2.4));
      const sun = new T.DirectionalLight(0xffcfab, 3); sun.position.set(-15, 30, 20); scene.add(sun);
      sun.castShadow = true; sun.shadow.mapSize.set(1024,1024);
      Object.assign(sun.shadow.camera, { left:-45, right:45, top:45, bottom:-45, near:.1, far:120 });
      sun.shadow.normalBias = .08;
      const materials = new Map<number, InstanceType<typeof T.MeshStandardMaterial>>();
      const mesh = (geometry: BufferGeometry, color: number, x: number, y: number, z: number) => {
        if (!materials.has(color)) materials.set(color, new T.MeshStandardMaterial({ color, roughness: .85, flatShading: true }));
        const object = new T.Mesh(geometry, materials.get(color)); object.position.set(x, y, z); object.castShadow = true; object.receiveShadow = true; scene.add(object); return object;
      };
      const box = (w:number,h:number,d:number,c:number,x:number,y:number,z:number) => mesh(new T.BoxGeometry(w,h,d),c,x,y,z);
      const tileMaterial = new T.LineBasicMaterial({ color: 0x87918b, transparent: true, opacity: .4 });
      const roof = (x:number,y:number,z:number,scale=1,color=0x45515a) => {
        const vertices:number[]=[], indices:number[]=[], lines:number[]=[];
        const height=(t:number)=>1.1-1.5*Math.abs(t)+.65*Math.pow(t,4);
        for(let a=0;a<=16;a++) for(let b=0;b<=16;b++) {
          const u=a/16*2-1,v=b/16*2-1;
          vertices.push(u*2.6*scale,(height(v)+Math.pow(Math.abs(u),6)*.18)*scale,v*2.25*scale);
          if(a<16 && b<16) {const n=a*17+b;indices.push(n,n+1,n+17,n+1,n+18,n+17);}
        }
        const geo=new T.BufferGeometry();geo.setAttribute("position",new T.Float32BufferAttribute(vertices,3));geo.setIndex(indices);geo.computeVertexNormals();
        mesh(geo,color,x,y,z).material!.side=T.DoubleSide;
        for(let a=0;a<=16;a++) for(let b=0;b<16;b++) {
          for(const n of [a*17+b,a*17+b+1]) lines.push(vertices[n*3],vertices[n*3+1]+.025,vertices[n*3+2]);
        }
        const ribs=new T.BufferGeometry();ribs.setAttribute("position",new T.Float32BufferAttribute(lines,3));
        const tiles=new T.LineSegments(ribs,tileMaterial);tiles.position.set(x,y,z);scene.add(tiles);
        box(5.3*scale,.14*scale,.17*scale,0x67747a,x,y+1.12*scale,z);
      };
      box(600,.5,600,0x485951,0,-.5,0);
      for (let i=0;i<32;i++) {
        const angle=i/32*Math.PI*2, radius=65+(i%5)*12;
        const peak=mesh(new T.IcosahedronGeometry(1,2),i%2?0x526d65:0x607a72,Math.cos(angle)*radius,5,Math.sin(angle)*radius);
        peak.scale.set(18+(i%3)*7,18+(i%7)*5,16+(i%4)*4);
      }
      box(4,.08,600,0x62858d,0,-.18,0);
      for (let row=-3;row<=3;row++) {
        box(180,.06,1.8,0x777370,0,-.15,row*8);
        if (row%2===0) {
          for(let step=0;step<12;step++) {
            const bx=-2.75+step*.5, rise=Math.sin(step/11*Math.PI)*.65;
            box(.52,.25,2,0x9a8d7e,bx,rise,row*8);
            for(const side of [-1,1]) box(.12,.65,.12,0x674c43,bx,rise+.4,row*8+side*.9);
          }
        }
        for (let col=-3;col<=3;col++) {
          if(col===0) continue;
          const id=(row+3)*6+(col<0?col+3:col+2);
          const start=scene.children.length;
          const x=col*7+Math.sin(row*9+col)*.5, z=row*8+3.8, h=1.8+((id*17)%31)/15;
          box(4,h,3.4,[0xb3a59d,0x9b9c8d,0xc1ad94][(row+col+9)%3],x,h/2,z);
          box(4.4,.28,3.8,0x707b79,x,.05,z);
          for(const side of [-1,1]) box(.14,h,.14,0x604c40,x+side*1.9,h/2,z+1.75);
          box(4,.16,.13,0x604c40,x,h*.75,z+1.75);
          roof(x,h,z,1,[0x45515a,0x6b5951,0x53675e,0x696778,0x746351,0x39484f][id%6]);
          const fabric=[0x93585a,0x526d7a,0xb28a58,0x647a60][id%4];
          if(id%4===0) {
            // Shop canopy with split fabric panels and a hanging sign.
            for(let panel=0;panel<5;panel++) box(.7,.08,1.2,panel%2?fabric:0xc9bca4,x-1.4+panel*.7,1.7,z+2.1);
            box(.7,.9,.12,fabric,x+2.1,1.8,z+1.9);
          } else if(id%4===1) {
            // Upper balcony with individual timber railings.
            box(3.8,.16,.85,0x6e5645,x,h*.7,z+2);
            for(let rail=0;rail<9;rail++) box(.07,.65,.07,0x6e5645,x-1.6+rail*.4,h*.7+.32,z+2.35);
            box(3.8,.08,.08,0x6e5645,x,h*.7+.65,z+2.35);
          } else if(id%4===2) {
            // A side wing breaks up the rectangular house silhouette.
            box(1.2,h*.6,2.1,0x8c8878,x+2.35,h*.3,z);
            roof(x+2.35,h*.6,z,.5,0x65746c);
          } else {
            // A quiet courtyard wall and planters.
            box(3.5,.45,.18,0x8d8b7b,x,.2,z+2.5);
            for(const side of [-1,1]) {box(.45,.5,.45,0x8e6551,x+side*1.8,.25,z+2.5);mesh(new T.IcosahedronGeometry(.4,1),0x6c8a65,x+side*1.8,.7,z+2.5);}
          }
          mesh(new T.SphereGeometry(.19,8,8),0xf4b56e,x+1.7,1.25,z+2.1);
          box(.06,.7,.06,0x604c40,x+1.7,1.65,z+2.1);
          for(let w=-1;w<=1;w++) {
            box(.65,.85,.04,0xe5b877,x+w,h*.5,z+1.73);
            for(let bar=-1;bar<=1;bar++) box(.035,.85,.05,0x604c40,x+w+bar*.2,h*.5,z+1.77);
          }
          box(.55,1.3,.08,0x614943,x,.65,z+1.75);
          const house=new T.Group();
          const parts=scene.children.slice(start);
          for(const part of parts) {part.position.x-=x;part.position.z-=z;house.add(part);}
          house.position.set(x,0,z);house.scale.set(.8+(id%7)*.055,1,.84+((id*3)%7)*.035);
          house.rotation.y=((id%5)-2)*.035;scene.add(house);
          const tx=x+2.4,tz=z-2.8;
          mesh(new T.CylinderGeometry(.09,.16,1.8,5),0x795d63,tx,.9,tz);
          for(let k=0;k<3;k++) mesh(new T.IcosahedronGeometry(.8+(k%2)*.25,1),k%2?0xcb9cae:0xe4b5c2,tx+Math.sin(k*3)*.6,1.8+k*.3,tz+Math.cos(k*3)*.5);
        }
      }
      for(let tier=0;tier<4;tier++) {
        const scale=1.5-tier*.24;
        box(3.6*scale,1.7,3*scale,0x8e6656,-11,1.2+tier*2.15,-24);
        roof(-11,2+tier*2.15,-24,scale);
      }
      mesh(new T.ConeGeometry(.2,2,8),0xc2a46e,-11,10,-24);
      // A small torii at the canal's edge.
      for(const x of [3,5]) box(.2,3,.2,0xb95750,x,1.5,-5);
      box(3.2,.25,.35,0xb95750,4,2.8,-5);box(3.6,.22,.45,0x4d454c,4,3.2,-5);
      for(const color of [0xe5b877,0xf4b56e]) {
        const material=materials.get(color); if(material) {material.emissive.set(color);material.emissiveIntensity=.45;}
      }
      const water=materials.get(0x62858d);if(water){water.roughness=.22;water.metalness=.35;}
      // Residents stay on the paved lanes on either side of the canal.
      const pedestrians=Array.from({length:innerWidth<760?14:28},(_,i)=>{
        const group=new T.Group();
        const attach=(part:InstanceType<typeof T.Mesh>)=>{part.castShadow=false;group.add(part);return part;};
        const coat=[0xb96b66,0x51768a,0xc3a265,0x778d64,0x8f79a5][i%5];
        attach(mesh(new T.CylinderGeometry(.14,.19,.42,7),coat,0,.62,0));
        attach(mesh(new T.SphereGeometry(.13,8,6),0xc8a183,0,.99,0));
        if(i%3===0) attach(mesh(new T.ConeGeometry(.27,.12,8),0xc7b17e,0,1.12,0));
        const limbs=[-1,1].map(side=>{
          const leg=new T.Group();leg.position.set(side*.09,.43,0);
          const shin=attach(mesh(new T.CylinderGeometry(.045,.05,.34,5),0x3d454e,0,-.16,0));leg.add(shin);group.add(leg);
          const arm=new T.Group();arm.position.set(side*.19,.77,0);
          const sleeve=attach(mesh(new T.CylinderGeometry(.05,.05,.3,5),coat,0,-.13,0));arm.add(sleeve);group.add(arm);
          return {leg,arm,side};
        });
        scene.add(group);return {group,limbs,phase:i*1.91,speed:.3+(i%4)*.06,lane:(i%7-3)*8+(i%2?.35:-.35),bank:i%2?1:-1};
      });
      const boats=Array.from({length:3},(_,i)=>{
        const boat=mesh(new T.SphereGeometry(1,10,6),0x705448,0,-.05,i*14-20);boat.scale.set(.48,.17,1.1);boat.castShadow=false;return boat;
      });
      const reduce=matchMedia("(prefers-reduced-motion: reduce)");
      let frame=0,time=0,last=0;
      const render=(now:number) => {
        if(!pause.current && !reduce.matches) time+=Math.min((now-last)/1000,.04);
        last=now;
        camera.position.set(18+Math.sin(time*.035)*2,21,25+Math.cos(time*.035)*2);
        for(const person of pedestrians) {
          const travel=(time*person.speed+person.phase)%40;
          const forward=travel<20, distance=forward?travel:40-travel;
          person.group.position.set(person.bank*(4+distance),-.12,person.lane);
          person.group.rotation.y=(forward?1:-1)*person.bank*Math.PI/2;
          person.group.position.y+=Math.abs(Math.sin(time*4+person.phase))*.025;
          for(const limb of person.limbs) {const stride=Math.sin(time*4+person.phase)*.38*limb.side;limb.leg.rotation.x=stride;limb.arm.rotation.x=-stride;}
        }
        boats.forEach((boat,i)=>{boat.position.z=((time*.23+i*17)%54)-27;boat.rotation.z=Math.sin(time+i)*.025;});
        camera.lookAt(0,0,0);renderer.render(scene,camera);
        if(canvas.current) canvas.current.dataset.ready="true";
        if(!pause.current && !reduce.matches && !document.hidden) frame=requestAnimationFrame(render);
      };
      const resize=()=>{renderer.setSize(innerWidth,innerHeight,false);renderer.setPixelRatio(Math.min(devicePixelRatio,innerWidth<760?1:1.5));camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();};
      const visibility=()=>{cancelAnimationFrame(frame);if(!document.hidden){last=performance.now();frame=requestAnimationFrame(render);}};
      const refresh=()=>{resize();visibility();};
      wake.current=visibility;
      resize();visibility();window.addEventListener("resize",refresh);document.addEventListener("visibilitychange",visibility);reduce.addEventListener("change",visibility);
      cleanup=()=>{cancelAnimationFrame(frame);wake.current=null;window.removeEventListener("resize",refresh);reduce.removeEventListener("change",visibility);document.removeEventListener("visibilitychange",visibility);scene.traverse(o=>{if(o instanceof T.Mesh)o.geometry.dispose();});scene.traverse(o=>{if(o instanceof T.LineSegments)o.geometry.dispose();});tileMaterial.dispose();materials.forEach(m=>m.dispose());renderer.dispose();};
    });
    return()=>{disposed=true;cleanup();};
  }, []);
  return <canvas ref={canvas} className="city-scene" aria-hidden="true" />;
}

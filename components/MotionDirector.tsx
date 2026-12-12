"use client";

import { useEffect } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

gsap.registerPlugin(ScrollTrigger);

export default function MotionDirector() {
  useEffect(() => {
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      const lenis = new Lenis({ duration: 1.05, smoothWheel: true, syncTouch: false, anchors: true });
      const tick = (seconds: number) => lenis.raf(seconds * 1000);
      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add(tick);

      gsap.timeline({ defaults: { ease: "power4.out" } })
        .from(".hero__line > span", { yPercent: 110, rotate: 4, stagger: .1, duration: 1.25, clearProps: "transform" }, 0)
        .from(".hero__intro, .hero__explore", { y: 22, opacity: 0, duration: .8, stagger: .08, clearProps: "all" }, .35)
        .from(".hero-preview", { rotateY: -15, rotateZ: -8, y: 70, opacity: 0, duration: 1.35, clearProps: "all" }, .2);

      gsap.timeline({ scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: .7 } })
        .to(".hero__line:first-child", { xPercent: -12 }, 0)
        .to(".hero__line:last-child", { xPercent: 8 }, 0)
        .to(".hero-preview", { yPercent: -22, rotation: 5 }, 0);

      gsap.utils.toArray<HTMLElement>(".project-row").forEach((row, index) => {
        gsap.fromTo(row.querySelector(".project-row__rule"), { scaleX: .08 }, {
          scaleX: 1, ease: "none", transformOrigin: index % 2 ? "right" : "left",
          scrollTrigger: { trigger: row, start: "top 94%", end: "top 60%", scrub: .5 },
        });
      });

      const refresh = () => ScrollTrigger.refresh();
      void document.fonts.ready.then(refresh);
      window.addEventListener("portfolio:layout", refresh);
      return () => {
        window.removeEventListener("portfolio:layout", refresh);
        gsap.ticker.remove(tick);
        lenis.destroy();
      };
    });
    return () => media.revert();
  }, []);
  return null;
}

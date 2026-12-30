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

      const scrollToProject = (event: Event) => {
        const request = event as CustomEvent<HTMLElement>;
        event.preventDefault();
        lenis.resize();
        lenis.scrollTo(request.detail, { duration: .85, force: true });
      };
      window.addEventListener("portfolio:scroll-to-project", scrollToProject);
      const lockScroll = (event: Event) => {
        if ((event as CustomEvent<boolean>).detail) lenis.stop();
        else lenis.start();
      };
      window.addEventListener("portfolio:scroll-lock", lockScroll);

      const refresh = () => ScrollTrigger.refresh();
      void document.fonts.ready.then(refresh);
      window.addEventListener("portfolio:layout", refresh);
      return () => {
        window.removeEventListener("portfolio:layout", refresh);
        gsap.ticker.remove(tick);
        window.removeEventListener("portfolio:scroll-to-project", scrollToProject);
        window.removeEventListener("portfolio:scroll-lock", lockScroll);
        lenis.destroy();
      };
    });
    return () => media.revert();
  }, []);
  return null;
}

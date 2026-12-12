"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import { flushSync } from "react-dom";
import { gsap } from "gsap";
import { Flip } from "gsap/Flip";
import LiveIndicator from "@/components/LiveIndicator";
import { site } from "@/config/site";

gsap.registerPlugin(Flip);

function Arrow() {
  return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 19 19 5M5 5h14v14" /></svg>;
}

export default function Work() {
  const root = useRef<HTMLDivElement>(null);
  const animation = useRef<gsap.core.Timeline | null>(null);
  const intendedActive = useRef<string | null>(null);
  const [active, setActive] = useState<string | null>(null);
  const [live, setLive] = useState<string | null>(null);
  const [enhanced, setEnhanced] = useState(false);

  useEffect(() => {
    setEnhanced(true);
    return () => { animation.current?.kill(); };
  }, []);

  const toggle = (id: string) => {
    if (!root.current) return;
    animation.current?.kill();
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const next = intendedActive.current === id ? null : id;
    intendedActive.current = next;
    const transition = () => {
      const elements = root.current!.querySelectorAll("[data-flip]");
      const movingMedia = [active, next].filter(Boolean).map(projectId => document.querySelector(`#project-${projectId} .project-row__media`)).filter((element): element is Element => element !== null);
      Flip.killFlipsOf(elements);
      const state = reduced ? null : Flip.getState(elements, { props: "fontSize" });
      flushSync(() => { setActive(next); setLive(null); });
      const finish = () => window.dispatchEvent(new Event("portfolio:layout"));
      if (state) {
        animation.current = Flip.from(state, {
          duration: .85, ease: "power4.inOut", nested: true,
          absolute: movingMedia, prune: true, onComplete: finish,
        });
        if (next) {
          const row = document.getElementById(`project-${next}`);
          animation.current.fromTo(row?.querySelectorAll(".detail-item") ?? [], { y: 24, opacity: 0 }, { y: 0, opacity: 1, stagger: .065, duration: .5, clearProps: "all" }, .36);
        }
      } else finish();
    };
    if (active && !reduced) {
      const details = document.querySelectorAll(`#project-${active} .detail-item`);
      animation.current = gsap.timeline().to(details, {
        y: -10, opacity: 0, duration: .15, stagger: .015,
        onComplete: () => {
          gsap.set(details, { clearProps: "all" });
          transition();
        },
      });
    } else {
      transition();
    }
  };

  const tilt = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== "mouse" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const surface = event.currentTarget;
    const bounds = surface.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width - .5;
    const y = (event.clientY - bounds.top) / bounds.height - .5;
    surface.style.setProperty("--rx", `${-y * 7}deg`);
    surface.style.setProperty("--ry", `${x * 9}deg`);
    surface.style.setProperty("--light-x", `${(x + .5) * 100}%`);
    surface.style.setProperty("--light-y", `${(y + .5) * 100}%`);
  };
  const resetTilt = (event: PointerEvent<HTMLDivElement>) => {
    event.currentTarget.style.setProperty("--rx", "0deg");
    event.currentTarget.style.setProperty("--ry", "0deg");
  };

  return (
    <section className="work page-frame" id="work" aria-label="Projects">
      <div className="work__heading"><h2>Projects</h2><span>{site.projects.length} experiments &amp; useful tools</span></div>
      <div ref={root} className="project-index" data-enhanced={enhanced}>
        {site.projects.map(project => {
          const isOpen = active === project.id;
          const isLive = Boolean(project.href && !project.href.includes("github.com/") && project.linkLabel !== "Download for Mac");
          const canEmbed = project.id === "readhelp" || project.id === "ab-analyze";
          return (
            <article className="project-row" id={`project-${project.id}`} key={project.id} data-open={isOpen} data-flip
              onKeyDown={event => {
                if (event.key === "Escape" && isOpen) {
                  event.preventDefault(); toggle(project.id);
                  event.currentTarget.querySelector<HTMLButtonElement>(".project-row__toggle")?.focus();
                }
              }}>
              <span className="project-row__rule" aria-hidden="true" />
              <div className="project-row__heading" data-flip>
                <span className="project-row__tags" data-flip>{project.tags.join(" / ")}</span>
                <h3 data-flip><button className="project-row__toggle" type="button" aria-expanded={isOpen} aria-controls={`details-${project.id}`} onClick={() => toggle(project.id)}>
                  {project.name}<span className="project-row__toggle-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M4 12h16M12 4v16" /></svg></span>
                  <span className="sr-only">{isOpen ? ", close showcase" : ", open showcase"}</span>
                </button></h3>
                <p className="project-row__teaser" data-flip>{project.teaser}</p>
              </div>
              <div className="project-row__media" data-flip>
                <div className="project-row__surface" onPointerMove={isOpen ? tilt : undefined} onPointerLeave={resetTilt}>
                  <Image src={project.featured ? `/shots/${project.id}-1440.webp` : project.shot} alt={project.alt} width={720} height={450} loading="lazy" sizes={isOpen ? "(max-width: 760px) 90vw, 65vw" : "(max-width: 760px) 25vw, 200px"} />
                  {isLive ? <LiveIndicator /> : <span className="project-row__status">{project.linkLabel === "Download for Mac" ? "Mac app" : "Source"}</span>}
                  {live === project.id && <iframe src={project.href} title={`${project.name} interactive demo`} className="project-row__embed" data-lenis-prevent />}
                </div>
              </div>
              <div className="project-row__details" id={`details-${project.id}`} hidden={enhanced && !isOpen}>
                <p className="project-row__summary detail-item">{project.summary}</p>
                <div className="project-row__technologies detail-item">{project.tags.map(tag => <span key={tag}>{tag}</span>)}</div>
                {canEmbed && <button type="button" className="project-row__demo detail-item" onClick={() => setLive(live === project.id ? null : project.id)} aria-pressed={live === project.id}>{live === project.id ? "Show screenshot" : "Use live demo"}<Arrow /></button>}
                {project.sourceHref && <a className="project-row__source detail-item" href={project.sourceHref} target="_blank" rel="noopener noreferrer">Source code<span className="sr-only"> for {project.name}, opens in a new tab</span><Arrow /></a>}
                <button className="project-row__close detail-item" type="button" onClick={() => {
                  toggle(project.id);
                  document.getElementById(`project-${project.id}`)?.querySelector<HTMLButtonElement>(".project-row__toggle")?.focus();
                }}>Close showcase</button>
              </div>
              <div className="project-row__actions" data-flip>
                {project.href && <a className="project-row__cta" href={project.href} target="_blank" rel="noopener noreferrer" aria-label={`${project.name}: ${project.linkLabel}, opens in a new tab`}>{project.linkLabel}<Arrow /></a>}
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

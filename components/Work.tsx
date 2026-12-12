"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import { flushSync } from "react-dom";
import { gsap } from "gsap";
import { Flip } from "gsap/Flip";
import LiveIndicator from "@/components/LiveIndicator";
import { site } from "@/config/site";

gsap.registerPlugin(Flip);
type Project = (typeof site.projects)[number];

function Arrow() {
  return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 19 19 5M5 5h14v14" /></svg>;
}

function ProjectImage({ project, large = false }: { project: Project; large?: boolean }) {
  return <Image src={large && project.featured ? `/shots/${project.id}-1440.webp` : project.shot} alt={project.alt} width={720} height={450} loading="lazy" sizes={large ? "(max-width: 760px) 90vw, 60vw" : "(max-width: 760px) 45vw, 33vw"} data-flip-id={`preview-${project.id}`} />;
}

function Status({ project }: { project: Project }) {
  return !project.href.includes("github.com/") && project.linkLabel !== "Download for Mac"
    ? <LiveIndicator />
    : <span className="project-row__status">{project.linkLabel === "Download for Mac" ? "Mac app" : "Source"}</span>;
}

function SourceLink({ project }: { project: Project }) {
  return project.sourceHref && <a className="project-row__source detail-item" href={project.sourceHref} target="_blank" rel="noopener noreferrer">Source code<span className="sr-only"> for {project.name}, opens in a new tab</span><Arrow /></a>;
}

function ProjectLink({ project }: { project: Project }) {
  return <a className="project-row__cta" href={project.href} target="_blank" rel="noopener noreferrer" aria-label={`${project.name}: ${project.linkLabel}, opens in a new tab`}>{project.linkLabel}<Arrow /></a>;
}

export default function Work() {
  const root = useRef<HTMLDivElement>(null);
  const grid = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const expandedScroll = useRef(0);
  const animation = useRef<gsap.core.Timeline | null>(null);
  const [active, setActive] = useState<string | null>(null);
  const [live, setLive] = useState(false);
  const [enhanced, setEnhanced] = useState(false);
  const project = site.projects.find(item => item.id === active);

  useEffect(() => {
    setEnhanced(true);
    return () => { animation.current?.kill(); };
  }, []);

  const select = (id: string | null) => {
    if (!root.current || !grid.current || !stage.current) return;
    animation.current?.kill();
    gsap.set(root.current.querySelectorAll(".project-row img, .project-showcase img, .detail-item"), { clearProps: "transform,opacity" });
    const closing = id === null;
    const source = closing ? stage.current.querySelector("img") : document.querySelector(`#project-${id} img`);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const state = source && !reduced ? Flip.getState(source) : null;
    const previous = active;
    const scrollTop = grid.current.scrollTop;
    if (!active && id) expandedScroll.current = scrollTop;
    flushSync(() => { setActive(id); setLive(false); });
    grid.current.scrollTop = id ? scrollTop : expandedScroll.current;
    if (id && !active) {
      const tile = document.getElementById(`project-${id}`);
      if (tile) grid.current.scrollTop = tile.offsetTop - grid.current.offsetTop;
    }
    if (id) {
      stage.current.querySelector<HTMLElement>("h3")?.focus({ preventScroll: true });
      stage.current.scrollIntoView({ behavior: "instant", block: "start" });
      const body = stage.current.querySelector(".project-showcase__body");
      if (body) body.scrollTop = 0;
    } else if (previous) {
      document.querySelector<HTMLButtonElement>(`#project-${previous} .project-row__toggle`)?.focus({ preventScroll: true });
    }
    const target = id ? stage.current.querySelector("img") : document.querySelector(`#project-${previous} img`);
    const finish = () => window.dispatchEvent(new Event("portfolio:layout"));
    if (state && target) {
      animation.current = gsap.timeline({ onComplete: finish });
      animation.current.add(Flip.from(state, { targets: target, scale: true, duration: .75, ease: "power4.inOut" }), 0);
      if (id) animation.current.fromTo(stage.current.querySelectorAll(".detail-item"), { y: 18, opacity: 0 }, { y: 0, opacity: 1, duration: .45, stagger: .055, clearProps: "transform,opacity" }, .25);
    } else finish();
  };

  const tilt = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== "mouse" || live || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const bounds = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width - .5;
    const y = (event.clientY - bounds.top) / bounds.height - .5;
    event.currentTarget.style.setProperty("--rx", `${-y * 5}deg`);
    event.currentTarget.style.setProperty("--ry", `${x * 7}deg`);
  };

  return (
    <section className="work page-frame" id="work" aria-label="Projects">
      <div className="work__heading"><h2>Projects</h2><span>{site.projects.length} experiments &amp; useful tools</span></div>
      <div ref={root} className="project-index" data-enhanced={enhanced} data-selected={Boolean(project)} onKeyDown={event => {
        if (event.key === "Escape" && active) { event.preventDefault(); select(null); }
      }}>
        <div ref={stage} id="project-showcase" className="project-showcase" role="region" aria-label={project ? `${project.name} showcase` : "Project showcase"} hidden={!project}>
          {project && <>
            <div className="project-showcase__header">
              <h3 tabIndex={-1}>{project.name}</h3>
              <button type="button" className="project-row__close" onClick={() => select(null)} aria-label="Close showcase"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M6 18 18 6" /></svg><span>Close</span><kbd>Esc</kbd></button>
            </div>
            <div className="project-showcase__body" data-lenis-prevent>
              <div className="project-showcase__media">
                <div className="project-row__surface" onPointerMove={tilt} onPointerLeave={event => { event.currentTarget.style.setProperty("--rx", "0deg"); event.currentTarget.style.setProperty("--ry", "0deg"); }}>
                  <ProjectImage project={project} large />
                  <Status project={project} />
                  {live && <iframe src={project.href} title={`${project.name} interactive demo`} className="project-row__embed" data-lenis-prevent />}
                </div>
              </div>
              <div className="project-showcase__details">
                <p className="project-showcase__teaser detail-item">{project.teaser}</p>
                <p className="project-row__summary detail-item">{project.summary}</p>
                <div className="project-row__technologies detail-item">{project.tags.map(tag => <span key={tag}>{tag}</span>)}</div>
                <div className="project-showcase__links detail-item"><ProjectLink project={project} /><SourceLink project={project} /></div>
                {(project.id === "readhelp" || project.id === "ab-analyze") && <button type="button" className="project-row__demo detail-item" onClick={() => setLive(!live)} aria-pressed={live}>{live ? "Show screenshot" : "Use live demo"}<Arrow /></button>}
              </div>
            </div>
          </>}
        </div>
        <div className="project-browser__caption" hidden={!enhanced}><span>{project ? "Keep exploring" : "Select a project to explore"}</span><span>Scroll to browse<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v16m-5-5 5 5 5-5" /></svg></span></div>
        <div ref={grid} className="project-grid" role="region" aria-label="Browse all projects" tabIndex={enhanced ? 0 : undefined} data-lenis-prevent>
          {site.projects.map(item => (
            <article className="project-row" id={`project-${item.id}`} key={item.id} data-open={active === item.id}>
              <button className="project-row__media" type="button" tabIndex={-1} aria-label={`Open ${item.name} showcase`} onClick={() => select(item.id)}><ProjectImage project={item} /><Status project={item} /></button>
              <div className="project-row__heading">
                <h3><button className="project-row__toggle" type="button" aria-expanded={active === item.id} aria-controls={enhanced ? "project-showcase" : `details-${item.id}`} onClick={() => select(active === item.id ? null : item.id)}>{item.name}<span className="project-row__toggle-icon" aria-hidden="true"><Arrow /></span><span className="sr-only">{active === item.id ? ", close showcase" : ", open showcase"}</span></button></h3>
                <p className="project-row__teaser">{item.teaser}</p>
              </div>
              <span className="project-row__tags">{item.tags.join(" / ")}</span>
              <div className="project-row__details" id={`details-${item.id}`} hidden={enhanced}>
                <p className="project-row__summary detail-item">{item.summary}</p>
                <SourceLink project={item} />
              </div>
              <div className="project-row__actions"><ProjectLink project={item} /></div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

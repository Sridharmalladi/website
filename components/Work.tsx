import Image from "next/image";
import LiveIndicator from "@/components/LiveIndicator";
import { site } from "@/config/site";

export default function Work() {
  return (
    <section className="work page-frame" id="work" aria-label="Projects">
      <div className="project-index">
        {site.projects.map(project => {
          const isLive = Boolean(project.href && !project.href.includes("github.com/") && project.linkLabel !== "Download for Mac");
          const cardContent = (
            <>
              <span className="project-row__media">
                <Image src={project.featured ? `/shots/${project.id}-1440.webp` : project.shot} alt={project.alt} width={720} height={450} loading="lazy" sizes="(max-width: 760px) 100vw, 58vw" />
                {isLive ? <LiveIndicator /> : <span className="project-row__status">{project.linkLabel === "Download for Mac" ? "Mac app" : "Source"}</span>}
              </span>
              <span className="project-row__content">
                <span className="project-row__tags">{project.tags.join(" · ")}</span>
                <span className="project-row__title">{project.name}</span>
                <span className="project-row__teaser">{project.teaser}</span>
                <span className="project-row__summary">{project.summary}</span>
                <span className="project-row__cta">{project.linkLabel}<span aria-hidden="true"> ↗</span></span>
              </span>
            </>
          );
          return (
            <article className="project-row" key={project.id}>
              {project.href ? (
                <a className="project-row__main" href={project.href} target="_blank" rel="noopener noreferrer" aria-label={`${project.name}: ${project.linkLabel}, opens in a new tab`}>{cardContent}</a>
              ) : (
                <div className="project-row__main" aria-label={`${project.name}: ${project.linkLabel}`}>{cardContent}</div>
              )}
              {project.sourceHref && <a className="project-row__source" href={project.sourceHref} target="_blank" rel="noopener noreferrer">Source code<span className="sr-only"> for {project.name}, opens in a new tab</span></a>}
            </article>
          );
        })}
      </div>
    </section>
  );
}

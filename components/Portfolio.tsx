import CentralClock from "@/components/CentralClock";
import CopyEmail from "@/components/CopyEmail";
import Image from "next/image";
import LivingField from "@/components/LivingField";
import MotionDirector from "@/components/MotionDirector";
import Work from "@/components/Work";
import { site } from "@/config/site";

export default function Portfolio() {
  return (
    <>
      <a href="#main" className="skip-link">Skip to content</a>
      <LivingField />
      <MotionDirector />
      <div className="site-shell" id="top">
        <header className="masthead page-frame">
          <a className="wordmark" href="#top" aria-label="Sridhar Malladi, home">
            <svg className="wordmark__mark" viewBox="0 0 32 32" aria-hidden="true" focusable="false">
              <path d="M16 29C15 22 18 15 16 8M16 21C11 18 9 15 8 12M17 18C22 15 24 12 24 9" />
              <path className="wordmark__petal" d="M16 9C12 3 4 4 4 10C4 15 11 17 16 13C21 17 28 15 28 10C28 4 20 3 16 9Z" />
              <circle cx="16" cy="11" r="3" />
            </svg>
            {site.name}
          </a>
          <CentralClock />
          <nav aria-label="Main navigation">
            <a href={site.socials.github} target="_blank" rel="noopener noreferrer">GitHub<span className="sr-only">, opens in a new tab</span></a>
            <a href={site.socials.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn<span className="sr-only">, opens in a new tab</span></a>
            <span className="masthead__email"><CopyEmail className="masthead__email-button" email={site.socials.email}>Email</CopyEmail></span>
          </nav>
        </header>
        <main id="main" tabIndex={-1}>
          <section className="hero page-frame" aria-labelledby="work-title">
            <div className="hero__copy">
              <h1 id="work-title" aria-label="Things I’ve built."><span className="hero__line" aria-hidden="true"><span>Things</span></span><span className="hero__line" aria-hidden="true"><span>I’ve built.</span></span></h1>
              <p className="hero__intro">I like useful tools, honest numbers, and small experiments.</p>
              <a className="hero__explore" href="#work">Explore projects<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v16m-6-6 6 6 6-6" /></svg></a>
            </div>
            <a className="hero-preview" href={site.projects[0].href} target="_blank" rel="noopener noreferrer" aria-label="ReadHelp: Try demo, opens in a new tab">
              <div className="hero-preview__image"><Image src={site.projects[0].shot} alt={site.projects[0].alt} width={720} height={450} priority sizes="(max-width: 760px) 78vw, 42vw" /></div>
              <span className="hero-preview__caption"><span>ReadHelp</span><span>Try demo <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 19 19 5M5 5h14v14" /></svg></span></span>
            </a>
          </section>
          <Work />
        </main>
        <footer className="footer page-frame"><span>© {new Date().getFullYear()} {site.name}</span><a href="#top">Back to top</a></footer>
      </div>
    </>
  );
}

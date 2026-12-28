import SocialIcon from "@/components/SocialIcon";
import Image from "next/image";
import LivingField from "@/components/LivingField";
import MotionDirector from "@/components/MotionDirector";
import Credentials from "@/components/Credentials";
import Work from "@/components/Work";
import { site } from "@/config/site";

export default function Portfolio() {
  return (
    <>
      <a href="#main" className="skip-link">Skip to content</a>
      <LivingField />
      <Credentials />
      <MotionDirector />
      <div className="site-shell" id="top">
        <header className="masthead page-frame">
          <a className="wordmark" href="#top" aria-label="Sridhar Malladi, home">
            <Image className="wordmark__portrait" src="/portrait.webp" alt="" width={48} height={48} priority />
            {site.name}
          </a>
          <nav aria-label="Main navigation">
            <a className="all-projects-link" href="#work">View all projects</a>
            <a href={site.socials.linkedin} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn, opens in a new tab" title="LinkedIn"><SocialIcon name="linkedin" /></a>
            <a href={`mailto:${site.socials.email}`} aria-label="Email Sridhar Malladi" title="Gmail"><SocialIcon name="gmail" /></a>
            <a href={site.socials.github} target="_blank" rel="noopener noreferrer" aria-label="GitHub, opens in a new tab" title="GitHub"><SocialIcon name="github" /></a>
          </nav>
        </header>
        <main id="main" tabIndex={-1}>
          <section className="introduction page-frame" aria-labelledby="intro-title">
            <div className="introduction__copy"><p className="introduction__name">Hello, I’m Sridhar.</p>
            <h1 id="intro-title">Data Scientist with 3+ years of experience building AI tools and machine learning models.</h1><p className="introduction__note">Explore my work in AI, data, and useful everyday tools.</p></div>
            <a className="introduction__scroll" href="#work">Explore my projects <span aria-hidden="true">↓</span></a>
          </section>
          <Work />

        </main>
        <footer className="footer page-frame"><span>© {new Date().getFullYear()} {site.name}</span><a href="#top">Back to top</a></footer>
      </div>
    </>
  );
}

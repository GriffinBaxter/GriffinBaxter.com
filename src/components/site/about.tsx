import Link from "next/link";
import type { SiteProfile } from "../../site-profile";
import { SiteContactForm } from "./contact";

export function SiteAbout({ profile }: { profile: SiteProfile }) {
  return (
    <main id="main-content" className="site-about">
      <div className="site-about__inner">
        <header className="site-about__head">
          <p className="site-kicker">About</p>
          <h1>{profile.name}</h1>
          <p className="site-about__deck">{profile.intro}</p>
        </header>

        <div className="site-about__grid">
          <div className="site-about__bio">
            {profile.bio.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
            <Link href="/projects" className="site-about__projects">
              Check out my completed projects <span aria-hidden="true">→</span>
            </Link>

            <div className="site-about__elsewhere">
              <h2>Elsewhere</h2>
              <div className="site-about__links">
                {profile.socials.map((social) => (
                  <a
                    key={social.label}
                    href={social.url}
                    target="_blank"
                    rel="noreferrer noopener"
                  >
                    {social.label} ↗
                  </a>
                ))}
              </div>
            </div>
          </div>

          <section
            id="contact"
            className="site-about__contact"
            aria-labelledby="about-contact-title"
          >
            <h2 id="about-contact-title">Get in touch</h2>
            <p className="site-about__contact-intro">
              Questions or thoughts about a project, or anything else? Send me a
              message.
            </p>
            <SiteContactForm />
          </section>
        </div>
      </div>
    </main>
  );
}

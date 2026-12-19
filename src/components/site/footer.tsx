import type { SiteProfile } from "../../site-profile";

export function SiteFooter({ profile }: { profile: SiteProfile }) {
  return (
    <footer
      className="site-footer"
      style={{ viewTransitionName: "site-footer" }}
    >
      <span>
        {profile.name} / {profile.location}
      </span>
      <span className="site-footer__links">
        {profile.socials.map((social) => (
          <a
            key={social.label}
            href={social.url}
            target="_blank"
            rel="noreferrer noopener"
          >
            {social.label}
          </a>
        ))}
      </span>
    </footer>
  );
}

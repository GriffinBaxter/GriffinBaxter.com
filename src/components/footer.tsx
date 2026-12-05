import { FaLinkedin, FaGithub, FaItchIo } from "react-icons/fa";
import Link from "next/link";
import DarkModeToggle from "./dark-mode-toggle";

const socialLinks = [
  {
    label: "LinkedIn",
    href: "https://www.linkedin.com/in/griffinbaxter/",
    Icon: FaLinkedin,
  },
  {
    label: "GitHub",
    href: "https://github.com/GriffinBaxter",
    Icon: FaGithub,
  },
  {
    label: "itch.io",
    href: "https://griffinbaxter.itch.io/",
    Icon: FaItchIo,
  },
] as const;

export default function FooterComponent() {
  return (
    <footer className="mt-auto bg-neutral py-6 text-neutral-content">
      <div className="container mx-auto flex max-w-300 flex-col items-center justify-between gap-4 px-6 sm:flex-row">
        <div className="flex items-center gap-4">
          {socialLinks.map(({ label, href, Icon }) => (
            <Link
              key={label}
              aria-label={label}
              className="rounded-field transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
              target="_blank"
              href={href}
              rel="noreferrer noopener"
            >
              <Icon size={24} aria-hidden="true" />
            </Link>
          ))}
          <DarkModeToggle />
        </div>
        <p className="text-sm">© {new Date().getFullYear()} Griffin Baxter</p>
      </div>
    </footer>
  );
}

"use client";

import { FaLinkedin, FaGithubSquare, FaItchIo } from "react-icons/fa";
import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { useRouter, useSearchParams } from "next/navigation";

const inputClasses =
  "peer w-full rounded-field border border-base-content/20 bg-base-100 px-3 text-lg text-base-content outline-none placeholder:text-transparent focus:border-base-content focus:outline-2 focus:outline-offset-2 focus:outline-base-content";
const labelClasses =
  "pointer-events-none absolute left-3 bg-base-100 px-1 text-lg text-base-content/70 transition-all peer-focus:top-0 peer-focus:text-xs peer-focus:text-base-content peer-[&:not(:placeholder-shown)]:top-0 peer-[&:not(:placeholder-shown)]:text-xs peer-[&:not(:placeholder-shown)]:text-base-content";

const socialLinks = [
  {
    label: "LinkedIn",
    href: "https://www.linkedin.com/in/griffinbaxter/",
    Icon: FaLinkedin,
    className: "text-primary",
  },
  {
    label: "GitHub",
    href: "https://github.com/GriffinBaxter",
    Icon: FaGithubSquare,
    className: "text-base-content",
  },
  {
    label: "itch.io",
    href: "https://griffinbaxter.itch.io/",
    Icon: FaItchIo,
    className: "text-error",
  },
] as const;

export default function ContactClient() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const shouldReduceMotion = useReducedMotion();
  const onSuccessPage = searchParams.has("success");

  return (
    <motion.div
      initial={shouldReduceMotion ? false : { opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="w-full max-w-2xl"
    >
      <div className="mx-auto grid w-full max-w-md grid-cols-3 gap-4 py-6">
        {socialLinks.map(({ label, href, Icon, className }) => (
          <motion.div
            key={label}
            className="flex flex-col items-center"
            whileHover={shouldReduceMotion ? undefined : { scale: 1.075 }}
            whileTap={shouldReduceMotion ? undefined : { scale: 0.925 }}
          >
            <Link
              target="_blank"
              href={href}
              rel="noreferrer noopener"
              className="flex flex-col items-center"
            >
              <Icon className={className} size={80} aria-hidden="true" />
              <span className="pt-2 text-center text-lg font-bold">
                {label}
              </span>
            </Link>
          </motion.div>
        ))}
      </div>

      <form
        action="https://api.web3forms.com/submit"
        method="POST"
        className="pt-4"
      >
        <fieldset className="grid w-full gap-1.5 rounded-box border border-base-300 bg-base-200 p-4 text-xs">
          <legend className="sr-only">Contact form</legend>
          {onSuccessPage ? (
            <div
              role="alert"
              aria-live="polite"
              className="flex flex-col items-center gap-4 rounded-box border border-success bg-success px-4 py-6 text-sm text-success-content"
            >
              <div className="flex items-center gap-3">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-6 w-6 shrink-0 stroke-current"
                  fill="none"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
                <span className="text-base font-semibold">Message sent!</span>
              </div>
              <button
                type="button"
                className="h-10 rounded-field border border-success-content/30 px-4 text-sm font-semibold transition hover:bg-success-content/10"
                onClick={() => {
                  router.replace("/contact", { scroll: false });
                }}
              >
                Send another message
              </button>
            </div>
          ) : (
            <>
              <label htmlFor="name" className="relative block">
                <input
                  id="name"
                  type="text"
                  name="name"
                  placeholder=" "
                  autoComplete="name"
                  className={`${inputClasses} h-12`}
                  required
                />
                <span className={`${labelClasses} top-1/2 -translate-y-1/2`}>
                  Name
                </span>
              </label>
              <label htmlFor="email" className="relative block">
                <input
                  id="email"
                  type="email"
                  name="email"
                  placeholder=" "
                  autoComplete="email"
                  inputMode="email"
                  className={`${inputClasses} h-12`}
                  required
                />
                <span className={`${labelClasses} top-1/2 -translate-y-1/2`}>
                  Email
                </span>
              </label>
              <label htmlFor="message" className="relative block">
                <textarea
                  id="message"
                  name="message"
                  className={`${inputClasses} h-48 py-2`}
                  placeholder=" "
                  required
                ></textarea>
                <span
                  className={`${labelClasses} top-3 peer-focus:-translate-y-1/2 peer-[&:not(:placeholder-shown)]:-translate-y-1/2`}
                >
                  Message
                </span>
              </label>
              <button className="h-10 w-full rounded-field bg-primary px-4 text-sm font-semibold text-primary-content transition hover:brightness-95 active:translate-y-px">
                Send Message
              </button>
              <input
                type="hidden"
                name="access_key"
                value={process.env.NEXT_PUBLIC_WEB3FORMS_KEY}
              />
              <input
                type="hidden"
                name="redirect"
                value="https://www.griffinbaxter.com/contact?success"
              />
            </>
          )}
        </fieldset>
      </form>
    </motion.div>
  );
}

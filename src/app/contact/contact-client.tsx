"use client";

import { FaLinkedin, FaGithubSquare, FaItchIo } from "react-icons/fa";
import Link from "next/link";
import { motion } from "motion/react";
import { useSearchParams } from "next/navigation";

export default function ContactClient() {
  const onSuccessPage = useSearchParams().get("success") !== null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <div className="grid grid-cols-3 items-center gap-x-6 gap-y-2 py-6">
        <motion.div whileHover={{ scale: 1.075 }} whileTap={{ scale: 0.925 }}>
          <Link
            target="_blank"
            href="https://www.linkedin.com/in/griffinbaxter/"
            rel="noreferrer"
          >
            <FaLinkedin className="text-primary" size={100} />
            <p className="pt-2 text-center text-lg font-bold">LinkedIn</p>
          </Link>
        </motion.div>
        <motion.div whileHover={{ scale: 1.075 }} whileTap={{ scale: 0.925 }}>
          <Link
            target="_blank"
            href="https://github.com/GriffinBaxter"
            rel="noreferrer"
          >
            <FaGithubSquare className="text-base-content" size={100} />
            <p className="pt-2 text-center text-lg font-bold">GitHub</p>
          </Link>
        </motion.div>
        <motion.div whileHover={{ scale: 1.075 }} whileTap={{ scale: 0.925 }}>
          <Link
            target="_blank"
            href="https://griffinbaxter.itch.io/"
            rel="noreferrer"
          >
            <FaItchIo className="text-error" size={100} />
            <p className="pt-2 text-center text-lg font-bold">itch.io</p>
          </Link>
        </motion.div>
      </div>

      <form
        action="https://api.web3forms.com/submit"
        method="POST"
        className="pt-8"
      >
        <fieldset className="grid w-full gap-1.5 rounded-box border border-base-300 bg-base-200 p-4 text-xs">
          {onSuccessPage ? (
            <div
              role="alert"
              className="flex items-center gap-4 rounded-box border border-success bg-success px-4 py-3 text-sm text-success-content"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-6 w-6 shrink-0 stroke-current"
                fill="none"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
              <span>Message Sent!</span>
            </div>
          ) : (
            <>
              <label htmlFor="name" className="relative block">
                <input
                  id="name"
                  type="text"
                  name="name"
                  placeholder=" "
                  className="peer h-12 w-full rounded-field border border-base-content/20 bg-base-100 px-3 text-lg text-base-content outline-none placeholder:text-transparent focus:border-base-content focus:outline-2 focus:outline-offset-2 focus:outline-base-content"
                  required
                />
                <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 bg-base-100 px-1 text-lg text-base-content/50 transition-all peer-focus:top-0 peer-focus:text-xs peer-focus:text-base-content peer-[&:not(:placeholder-shown)]:top-0 peer-[&:not(:placeholder-shown)]:text-xs peer-[&:not(:placeholder-shown)]:text-base-content">
                  Name
                </span>
              </label>
              <label htmlFor="email" className="relative block">
                <input
                  id="email"
                  type="email"
                  name="email"
                  placeholder=" "
                  className="peer h-12 w-full rounded-field border border-base-content/20 bg-base-100 px-3 text-lg text-base-content outline-none placeholder:text-transparent focus:border-base-content focus:outline-2 focus:outline-offset-2 focus:outline-base-content"
                  required
                />
                <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 bg-base-100 px-1 text-lg text-base-content/50 transition-all peer-focus:top-0 peer-focus:text-xs peer-focus:text-base-content peer-[&:not(:placeholder-shown)]:top-0 peer-[&:not(:placeholder-shown)]:text-xs peer-[&:not(:placeholder-shown)]:text-base-content">
                  Email
                </span>
              </label>
              <label htmlFor="message" className="relative block">
                <textarea
                  id="message"
                  name="message"
                  className="peer h-48 w-full rounded-field border border-base-content/20 bg-base-100 px-3 py-2 text-lg text-base-content outline-none placeholder:text-transparent focus:border-base-content focus:outline-2 focus:outline-offset-2 focus:outline-base-content"
                  placeholder=" "
                  required
                ></textarea>
                <span className="pointer-events-none absolute top-3 left-3 bg-base-100 px-1 text-lg text-base-content/50 transition-all peer-focus:top-0 peer-focus:-translate-y-1/2 peer-focus:text-xs peer-focus:text-base-content peer-[&:not(:placeholder-shown)]:top-0 peer-[&:not(:placeholder-shown)]:-translate-y-1/2 peer-[&:not(:placeholder-shown)]:text-xs peer-[&:not(:placeholder-shown)]:text-base-content">
                  Message
                </span>
              </label>
              <button className="h-10 w-full rounded-field bg-neutral px-4 text-sm font-semibold text-neutral-content transition hover:brightness-95 active:translate-y-px">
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

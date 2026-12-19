"use client";

import { useContactForm } from "./use-contact-form";

export function SiteContactForm() {
  const contact = useContactForm();

  if (contact.status === "success") {
    return (
      <div className="site-contact__status" role="status">
        <strong>Message sent.</strong>
        <p>
          Thanks for writing. I read every message and will reply if a reply
          makes sense.
        </p>
        <button type="button" onClick={contact.reset}>
          Write another
        </button>
      </div>
    );
  }

  return (
    <form className="site-contact__form" onSubmit={contact.onSubmit}>
      <label>
        <span>Name</span>
        <input name="name" type="text" autoComplete="name" required />
      </label>
      <label>
        <span>Email</span>
        <input
          name="email"
          type="email"
          autoComplete="email"
          inputMode="email"
          required
        />
      </label>
      <label>
        <span>Message</span>
        <textarea name="message" rows={7} required />
      </label>
      <button
        type="submit"
        className="site-contact__send"
        disabled={contact.status === "sending"}
      >
        {contact.status === "sending" ? "Sending…" : "Send message"}
      </button>
      {contact.status === "error" ? (
        <p className="site-contact__error" role="alert">
          {contact.error}
        </p>
      ) : null}
    </form>
  );
}

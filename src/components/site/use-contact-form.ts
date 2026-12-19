"use client";

import { useState, type SyntheticEvent } from "react";

export type ContactStatus = "idle" | "sending" | "success" | "error";

export function useContactForm() {
  const [status, setStatus] = useState<ContactStatus>("idle");
  const [error, setError] = useState<string | null>(null);

  const submit = async (event: SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (status === "sending") return;

    const form = event.currentTarget;
    const data = new FormData(form);
    data.append("access_key", process.env.NEXT_PUBLIC_WEB3FORMS_KEY ?? "");
    if (!data.get("subject")) {
      data.append("subject", "New message from griffinbaxter.com");
    }
    if (!data.get("from_name")) {
      data.append("from_name", "GriffinBaxter.com");
    }
    data.append("botcheck", "");

    setStatus("sending");
    setError(null);

    try {
      const response = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        body: data,
        headers: { Accept: "application/json" },
      });
      const result = (await response.json()) as {
        success?: boolean;
        message?: string;
      };

      if (!response.ok || !result.success) {
        throw new Error(result.message ?? "The message could not be sent.");
      }

      form.reset();
      setStatus("success");
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "The message could not be sent. Please try again.",
      );
      setStatus("error");
    }
  };

  return {
    status,
    error,
    onSubmit: (event: SyntheticEvent<HTMLFormElement>) => {
      event.preventDefault();
      void submit(event);
    },
    reset: () => {
      setStatus("idle");
      setError(null);
    },
  };
}

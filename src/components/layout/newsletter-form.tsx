"use client";

import { useState } from "react";
import { ArrowRight } from "lucide-react";

/**
 * Newsletter sign-up — showcase only for now.
 *
 * No mailing-list provider is wired up yet, so submitting says so rather than
 * faking a successful subscription. To make it real, POST the address to your
 * provider inside the submit handler and switch `state` to `"subscribed"`.
 */
type FormState = "idle" | "launching";

export default function NewsletterForm() {
  const [state, setState] = useState<FormState>("idle");

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setState("launching");
  }

  return (
    <div className="space-y-3">
      <form onSubmit={handleSubmit} className="flex items-stretch gap-2">
        <input
          type="email"
          name="email"
          required
          autoComplete="email"
          placeholder="YOURNAME@EMAIL.COM"
          aria-label="Email address"
          className="min-w-0 flex-1 border border-border bg-background px-3 py-3 font-mono text-xs tracking-wider uppercase text-foreground placeholder:text-muted-foreground focus:border-link focus:outline-none"
        />
        <button
          type="submit"
          aria-label="Subscribe to the newsletter"
          className="grid w-12 shrink-0 place-items-center border border-border text-muted-foreground transition-colors hover:border-link hover:text-link"
        >
          <ArrowRight className="size-4" aria-hidden />
        </button>
      </form>

      {state === "launching" && (
        <p className="font-mono text-xs text-muted-foreground">
          Newsletter launching soon — thanks for the interest.
        </p>
      )}
    </div>
  );
}

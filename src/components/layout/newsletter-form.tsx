"use client";

import { useState } from "react";
import { ArrowRight } from "lucide-react";

/**
 * Newsletter sign-up, wired to Beehiiv through `BEEHIIV_EMBED_URL` (read
 * server-side in the footer and passed down as a plain prop).
 *
 * - URL configured → submitting opens that URL with the address appended as
 *   `?email=`, so visitors land on your Beehiiv form/page already carrying
 *   their address.
 * - No URL → the form stays a showcase and says so rather than faking a
 *   successful subscription.
 */
type FormState = "idle" | "launching";

interface NewsletterFormProps {
  embedUrl?: string | null;
}

export default function NewsletterForm({ embedUrl = null }: NewsletterFormProps) {
  const [state, setState] = useState<FormState>("idle");

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const email = new FormData(event.currentTarget).get("email");

    if (embedUrl) {
      const separator = embedUrl.includes("?") ? "&" : "?";
      const target = `${embedUrl}${separator}email=${encodeURIComponent(
        String(email ?? ""),
      )}`;
      try {
        // External destination by contract (Beehiiv) — the Next.js router
        // cannot navigate off-origin, so this is not an internal redirect.
        // eslint-disable-next-line @next/next/no-location-assign-relative-destination
        window.location.assign(target);
        return;
      } catch {
        // Malformed URL — fall through to the showcase notice.
      }
    }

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

"use client";

import { ClientTweetCard } from "@/components/ui/client-tweet-card";
import { TweetSkeleton } from "@/components/ui/tweet-card";
import { BlurFade } from "@/components/magicui/blur-fade";
import { SocialLinks01 } from "@/components/contact/social-links-01";
import { DATA } from "@/data/resume";
import { cn } from "@/lib/utils";

const BLUR_FADE_DELAY = 0.04;

export default function SocialSection() {
  const tweets = DATA.tweets;

  return (
    <section id="testimonials">
      <div className="flex min-h-0 flex-col gap-y-6">
        <BlurFade delay={BLUR_FADE_DELAY * 21}>
          <div className="flex flex-col gap-y-4 items-center justify-center">
            <div className="flex items-center w-full">
              <div className="flex-1 h-px bg-linear-to-r from-transparent from-5% via-border via-95% to-transparent" />
              <div className="border bg-primary z-10 rounded-xl px-4 py-1">
                <span className="text-background text-sm font-medium">
                  Social Updates
                </span>
              </div>
              <div className="flex-1 h-px bg-linear-to-l from-transparent from-5% via-border via-95% to-transparent" />
            </div>
            <div className="flex flex-col gap-y-3 items-center justify-center">
              <h2 className="font-heading text-3xl font-bold tracking-tighter sm:text-4xl">
                Stay Connected
              </h2>
              <p className="text-muted-foreground md:text-lg/relaxed lg:text-base/relaxed xl:text-lg/relaxed text-balance text-center">
                I share my thoughts, experiences, and updates on social media. Follow me to stay connected and get a glimpse into my journey.
              </p>
            </div>
          </div>
        </BlurFade>
        <BlurFade delay={BLUR_FADE_DELAY * 22}>
          <div className="flex flex-col gap-4">
      {tweets.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-border p-10 text-center">
          <p className="text-muted-foreground text-sm">
            No tweets added yet — add your best tweet IDs in
            <code className="text-foreground mx-1 font-mono">
              src/data/resume.tsx
            </code>
            under <code className="mx-1 font-mono text-foreground">tweets</code>.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {tweets.map((tweet, index) => (
            <ClientTweetCard
              key={tweet.id}
              id={tweet.id}
              apiUrl={`/api/tweet/${tweet.id}`}
              fallback={<TweetSkeleton className="min-w-0" />}
              className={cn(
                "max-w-none",
                index % 3 === 0 && "md:col-span-2",
              )}
            />
          ))}
        </div>
      )}
          </div>
        </BlurFade>
        <SocialLinks01 />
      </div>
    </section>
  );
}

import { BlurFade } from "@/components/magicui/blur-fade";
import { DATA } from "@/data/resume";
import { ArrowUpRightIcon, FileText, Mail } from "lucide-react";
import Link from "next/link";
import Markdown from "react-markdown";

const BLUR_FADE_DELAY = 0.04;

type AboutLink = {
  key: string;
  name: string;
  href: string;
  icon: React.ElementType;
};

const LINKS: AboutLink[] = [
  { key: "resume", name: "Resume", href: "/resume", icon: FileText },
  ...Object.values(DATA.contact.social).map((social) => ({
    key: social.name.toLowerCase(),
    name: social.name,
    href: social.url,
    icon: social.icon,
  })),
  {
    key: "email",
    name: "Email me",
    href: `mailto:${DATA.contact.email}`,
    icon: Mail,
  },
];

export default function AboutSection() {
  return (
    <section id="about" className="space-y-5">
      <BlurFade delay={BLUR_FADE_DELAY * 3}>
        <h2 className="font-heading text-3xl font-bold tracking-tight md:text-4xl">
          Hey! I&apos;m <span className="text-link">{DATA.name}</span>
        </h2>
      </BlurFade>
      <BlurFade delay={BLUR_FADE_DELAY * 4}>
        <div className="prose max-w-prose font-sans text-lg leading-relaxed text-muted-foreground dark:prose-invert">
          <Markdown>{DATA.summary}</Markdown>
        </div>
      </BlurFade>
      <BlurFade delay={BLUR_FADE_DELAY * 5}>
        <div className="relative overflow-hidden rounded-xl border border-border">
          {/*
            Hairline column separators drawn as full-height strips, so the
            lines span every row: one line at sm (2 cols), two at md (3 cols),
            none at base — same treatment as SocialLinks01. Row separators
            come from border-b on the cells, dropped on each breakpoint's
            last row so no line doubles the box edge.
          */}
          <div className="pointer-events-none absolute inset-0 hidden sm:flex">
            <div className="h-full w-1/2 border-r border-border md:w-1/3" />
            <div className="hidden h-full w-1/3 border-r border-border md:block" />
          </div>

          <ul className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3">
            {LINKS.map(({ key, name, href, icon: Icon }) => {
              const external = href.startsWith("http");
              const className =
                "group flex h-full items-center gap-3 p-4 text-muted-foreground transition-colors " +
                "hover:bg-accent/50 hover:text-link dark:hover:bg-accent/20";
              const content = (
                <>
                  <Icon className="size-5 shrink-0" aria-hidden />
                  <span className="flex-1 text-sm font-medium text-foreground">
                    {name}
                  </span>
                  <ArrowUpRightIcon
                    aria-hidden
                    className="size-4 shrink-0 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                  />
                </>
              );

              return (
                <li
                  key={key}
                  className="border-border sm:border-b sm:[nth-(5)]:border-b-0 sm:[&:nth-child(6)]:border-b-0 md:[&:nth-child(4)]:border-b-0"
                >
                  {href.startsWith("/") ? (
                    <Link href={href} className={className}>
                      {content}
                    </Link>
                  ) : (
                    <a
                      href={href}
                      target={external ? "_blank" : undefined}
                      rel={external ? "noopener noreferrer" : undefined}
                      className={className}
                    >
                      {content}
                    </a>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      </BlurFade>
    </section>
  );
}

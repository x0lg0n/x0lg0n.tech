"use client";

import { Icon } from "@iconify/react";

import { BlurFade } from "@/components/magicui/blur-fade";
import {
  TechStack,
  TechStackBadge,
  TechStackGroup,
  TechStackIndex,
  TechStackItem,
  TechStackLabel,
  TechStackList,
} from "@/components/skills/tech-stack";
import { darkIconClass } from "@/lib/iconify";

const BLUR_FADE_DELAY = 0.04;

/**
 * Row separators: every cell carries border-b (see TechStackItem), and the
 * last row of each breakpoint drops it here so no line doubles the group or
 * box border. The last row's size is `((count - 1) % cols) + 1` for that
 * breakpoint's column count. Tailwind can't see interpolated class names,
 * so every variant exists as a literal below — add entries here if the
 * column counts (2 / sm:3 / md:4) ever change.
 */
const LAST_ROW: Record<string, string> = {
  "base:1": "max-sm:[&>li:nth-last-child(-n+1)]:border-b-0",
  "base:2": "max-sm:[&>li:nth-last-child(-n+2)]:border-b-0",
  "base:3": "max-sm:[&>li:nth-last-child(-n+3)]:border-b-0",
  "base:4": "max-sm:[&>li:nth-last-child(-n+4)]:border-b-0",
  "sm:1": "sm:max-md:[&>li:nth-last-child(-n+1)]:border-b-0",
  "sm:2": "sm:max-md:[&>li:nth-last-child(-n+2)]:border-b-0",
  "sm:3": "sm:max-md:[&>li:nth-last-child(-n+3)]:border-b-0",
  "sm:4": "sm:max-md:[&>li:nth-last-child(-n+4)]:border-b-0",
  "md:1": "md:[&>li:nth-last-child(-n+1)]:border-b-0",
  "md:2": "md:[&>li:nth-last-child(-n+2)]:border-b-0",
  "md:3": "md:[&>li:nth-last-child(-n+3)]:border-b-0",
  "md:4": "md:[&>li:nth-last-child(-n+4)]:border-b-0",
};

/** Class string dropping the final row's border at each 2/3/4-column bp. */
function rowBorders(count: number): string {
  const colsAt = { base: 2, sm: 3, md: 4 } as const;
  return Object.entries(colsAt)
    .map(([bp, cols]) => LAST_ROW[`${bp}:${((count - 1) % cols) + 1}`])
    .join(" ");
}

export function TechStack01() {
  return (
    <section id="tech-stack">
      <div className="flex min-h-0 flex-col gap-y-4">
        <BlurFade delay={BLUR_FADE_DELAY * 12}>
          <h2 className="font-heading text-xl font-bold">Tech Stack</h2>
        </BlurFade>
        <BlurFade delay={BLUR_FADE_DELAY * 13}>
          <TechStack>
            {TECH_STACK.map((group, index) => {
              const labelId = `tech-stack-${group.id}`;

              return (
                <TechStackGroup key={group.id}>
                  <TechStackLabel id={labelId}>
                    <TechStackIndex>
                      {(index + 1).toString().padStart(2, "0")}
                    </TechStackIndex>
                    {group.title}
                  </TechStackLabel>

                  <TechStackList
                    aria-labelledby={labelId}
                    className={rowBorders(group.items.length)}
                  >
                    {group.items.map((item) => (
                      <TechStackItem key={item.key}>
                        <TechStackBadge href={item.href}>
                          {item.icon ? (
                            <Icon
                              icon={item.icon}
                              aria-hidden
                              className={darkIconClass(item.icon)}
                            />
                          ) : null}
                          <span className="text-sm font-medium text-foreground">
                            {item.title}
                          </span>
                        </TechStackBadge>
                      </TechStackItem>
                    ))}
                  </TechStackList>
                </TechStackGroup>
              );
            })}
          </TechStack>
        </BlurFade>
      </div>
    </section>
  );
}

type TechStackItemData = {
  key: string;
  title: string;
  href?: string;
  /** Iconify icon name from the bundled devicon/logos collections. */
  icon?: string;
};

type TechStackGroupData = {
  id: string;
  title: string;
  items: TechStackItemData[];
};

const TECH_STACK: TechStackGroupData[] = [
  {
    id: "languages",
    title: "Languages",
    items: [
      {
        key: "typescript",
        title: "TypeScript",
        href: "https://www.typescriptlang.org",
        icon: "devicon:typescript",
      },
      {
        key: "javascript",
        title: "JavaScript",
        href: "https://developer.mozilla.org/en-US/docs/Web/JavaScript",
        icon: "devicon:javascript",
      },
      {
        key: "rust",
        title: "Rust",
        href: "https://www.rust-lang.org",
        icon: "devicon:rust",
      },
      {
        key: "java",
        title: "Java",
        href: "https://openjdk.org",
        icon: "devicon:java",
      },
      {
        key: "python",
        title: "Python",
        href: "https://www.python.org",
        icon: "devicon:python",
      },
      { key: "sql", title: "SQL" },
    ],
  },
  {
    id: "backend",
    title: "Backend",
    items: [
      {
        key: "nodejs",
        title: "Node.js",
        href: "https://nodejs.org",
        icon: "devicon:nodejs",
      },
      {
        key: "nestjs",
        title: "NestJS",
        href: "https://nestjs.com",
        icon: "devicon:nestjs",
      },
      {
        key: "express",
        title: "Express.js",
        href: "https://expressjs.com",
        icon: "devicon:express",
      },
      { key: "rest-apis", title: "REST APIs" },
      {
        key: "graphql",
        title: "GraphQL",
        href: "https://graphql.org",
        icon: "logos:graphql",
      },
      { key: "grpc", title: "gRPC", href: "https://grpc.io" },
      { key: "microservices", title: "Microservices" },
      { key: "clean-architecture", title: "Clean Architecture" },
    ],
  },
  {
    id: "database",
    title: "Database",
    items: [
      {
        key: "postgresql",
        title: "PostgreSQL",
        href: "https://www.postgresql.org",
        icon: "devicon:postgresql",
      },
      {
        key: "redis",
        title: "Redis",
        href: "https://redis.io",
        icon: "devicon:redis",
      },
      {
        key: "mongodb",
        title: "MongoDB",
        href: "https://www.mongodb.com",
        icon: "devicon:mongodb",
      },
      {
        key: "supabase",
        title: "Supabase",
        href: "https://supabase.com",
        icon: "devicon:supabase",
      },
      {
        key: "prisma",
        title: "Prisma",
        href: "https://www.prisma.io",
        icon: "devicon:prisma",
      },
      { key: "knex", title: "Knex.js", href: "https://knexjs.org" },
    ],
  },
  {
    id: "devops",
    title: "DevOps & Cloud",
    items: [
      {
        key: "aws",
        title: "AWS",
        href: "https://aws.amazon.com",
        icon: "devicon:amazonwebservices",
      },
      {
        key: "docker",
        title: "Docker",
        href: "https://www.docker.com",
        icon: "devicon:docker",
      },
      {
        key: "github-actions",
        title: "GitHub Actions",
        href: "https://github.com/features/actions",
        icon: "devicon:githubactions",
      },
      {
        key: "bitbucket",
        title: "Bitbucket CI/CD",
        href: "https://bitbucket.org",
        icon: "devicon:bitbucket",
      },
      {
        key: "terraform",
        title: "Terraform",
        href: "https://www.terraform.io",
        icon: "devicon:terraform",
      },
      {
        key: "linux",
        title: "Linux",
        href: "https://www.kernel.org",
        icon: "logos:linux-tux",
      },
    ],
  },
  {
    id: "frontend",
    title: "Frontend",
    items: [
      {
        key: "nextjs",
        title: "Next.js",
        href: "https://nextjs.org",
        icon: "devicon:nextjs",
      },
      {
        key: "react",
        title: "React",
        href: "https://react.dev",
        icon: "devicon:react",
      },
      {
        key: "tailwindcss",
        title: "Tailwind CSS",
        href: "https://tailwindcss.com",
        icon: "devicon:tailwindcss",
      },
    ],
  },
  {
    id: "engineering",
    title: "Engineering",
    items: [
      { key: "system-design", title: "System Design" },
      { key: "api-design", title: "API Design" },
      { key: "database-design", title: "Database Design" },
      { key: "authentication", title: "Authentication" },
      { key: "oauth2", title: "OAuth 2.0" },
      { key: "event-driven", title: "Event-Driven Architecture" },
      { key: "open-source", title: "Open Source Contribution" },
    ],
  },
  {
    id: "collaboration",
    title: "Remote Collaboration",
    items: [
      {
        key: "slack",
        title: "Slack",
        href: "https://slack.com",
        icon: "devicon:slack",
      },
      {
        key: "notion",
        title: "Notion",
        href: "https://www.notion.so",
        icon: "devicon:notion",
      },
      {
        key: "linear",
        title: "Linear",
        href: "https://linear.app",
        icon: "devicon:linear",
      },
      {
        key: "zoom",
        title: "Zoom",
        href: "https://zoom.us",
        icon: "logos:zoom-icon",
      },
    ],
  },
];

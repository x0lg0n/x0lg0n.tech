"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  BookOpen,
  Briefcase,
  ClipboardCopy,
  Code2,
  ExternalLink,
  FileText,
  Folder,
  HeartHandshake,
  House,
  Image as ImageIcon,
  Link2,
  Mail,
  Newspaper,
  Palette,
  Rss,
  SunMoon,
} from "lucide-react";

import { CommandPalette, type CommandPaletteItem } from "@/components/ui/command-palette";
import {
  ACCENTS,
  THEMES,
  THEME_LABELS,
  usePalette,
} from "@/components/theme/palette-provider";
import { NAV_LINKS } from "@/components/theme/palette-sidebar";
import { posts } from "@/data/posts";
import { DATA } from "@/data/resume";
import type { Theme } from "@/components/theme/palette-provider";

const NAV_ICONS: Record<string, React.ReactNode> = {
  Home: <House className="size-4" />,
  Work: <Briefcase className="size-4" />,
  Projects: <Folder className="size-4" />,
  Blog: <Newspaper className="size-4" />,
  Resume: <FileText className="size-4" />,
  Gallery: <ImageIcon className="size-4" />,
  Sponsor: <HeartHandshake className="size-4" />,
};

const NAV_SHORTCUTS: Record<string, string> = {
  Home: "H",
  Work: "W",
  Projects: "P",
  Blog: "B",
  Resume: "R",
  Gallery: "G",
  Sponsor: "S",
};

function copyText(text: string) {
  navigator.clipboard?.writeText(text).catch(() => {
    // Clipboard unavailable — fail silently
  });
}

/** All code blocks currently rendered on the page (blog posts, docs, etc.). */
function pageCodeBlocks(): string {
  const blocks = Array.from(
    document.querySelectorAll<HTMLElement>("pre"),
  )
    .map((pre) => pre.innerText.trim())
    .filter(Boolean);
  return blocks.join("\n\n");
}

export default function SiteCommandPalette() {
  const router = useRouter();
  const { theme, setTheme, setAccent } = usePalette();

  const groups = React.useMemo(() => {
    const go = (href: string) => () => router.push(href);

    const navItems: CommandPaletteItem[] = NAV_LINKS.map((link) => ({
      id: `nav:${link.href}`,
      label: link.label,
      icon: NAV_ICONS[link.label],
      shortcut: NAV_SHORTCUTS[link.label],
      keywords: ["go to", "open", link.href],
      onSelect: go(link.href),
    }));
    navItems.push({
      id: "nav:/#contact",
      label: "Contact",
      icon: <Mail className="size-4" />,
      keywords: ["email", "hire", "reach out"],
      onSelect: go("/#contact"),
    });

    const navGroup = {
      label: "Navigate",
      items: navItems,
    };

    const blogGroup = {
      label: "Blog",
      items: [
        {
          id: "blog:all",
          label: "All posts",
          icon: <BookOpen className="size-4" />,
          keywords: ["articles", "writing", "archive"],
          onSelect: go("/blog"),
        },
        ...posts.map((post) => ({
          id: `post:${post.slug}`,
          label: post.title,
          icon: <Newspaper className="size-4" />,
          badge: post.tags[0],
          keywords: [...post.tags, post.summary, "post", "article"],
          onSelect: go(`/blog/${post.slug}`),
        })),
        {
          id: "blog:rss",
          label: "RSS feed",
          icon: <Rss className="size-4" />,
          badge: "external",
          keywords: ["subscribe", "feed", "xml"],
          onSelect: () => window.open("/rss.xml", "_blank", "noopener"),
        },
      ],
    };

    const themeGroup = {
      label: "Theme",
      items: [
        {
          id: "theme:toggle",
          label: `Switch to ${theme === "dark" || theme === "mocha" || theme === "frappe" || theme === "macchiato" ? "light" : "dark"}`,
          icon: <SunMoon className="size-4" />,
          keywords: ["dark mode", "light mode", "toggle", "appearance"],
          onSelect: () => {
            const next: Theme =
              theme === "light" || theme === "latte" ? "dark" : "light";
            setTheme(next);
          },
        },
        {
          id: "theme:pick",
          label: "Change color theme…",
          icon: <Palette className="size-4" />,
          page: "themes",
          keywords: ["catppuccin", "latte", "frappe", "macchiato", "mocha"],
        },
        {
          id: "theme:accent",
          label: "Change accent color…",
          icon: <Palette className="size-4" />,
          page: "accents",
          keywords: ["color", "highlight", "link"],
        },
      ],
    };

    const linkGroup = {
      label: "Links",
      items: [
        ...Object.values(DATA.contact.social).map((social) => ({
          id: `link:${social.name.toLowerCase()}`,
          label: social.name,
          icon: <social.icon className="size-4" />,
          badge: "external",
          keywords: ["social", "profile", "follow"],
          onSelect: () => window.open(social.url, "_blank", "noopener"),
        })),
        {
          id: "link:email",
          label: `Copy email — ${DATA.contact.email}`,
          icon: <ClipboardCopy className="size-4" />,
          keywords: ["contact", "copy", "mail"],
          onSelect: () => copyText(DATA.contact.email),
        },
        {
          id: "link:site",
          label: `Copy site URL — ${DATA.url}`,
          icon: <Link2 className="size-4" />,
          keywords: ["url", "copy", "share", "link"],
          onSelect: () => copyText(DATA.url),
        },
      ],
    };

    const actionGroup = {
      label: "Page actions",
      items: [
        {
          id: "action:copy-url",
          label: "Copy link to this page",
          icon: <Link2 className="size-4" />,
          keywords: ["share", "url", "permalink"],
          onSelect: () => copyText(window.location.href),
        },
        {
          id: "action:copy-code",
          label: "Copy all code blocks on this page",
          icon: <Code2 className="size-4" />,
          badge: "code",
          keywords: ["snippet", "copy", "source", "blog"],
          onSelect: () => copyText(pageCodeBlocks()),
        },
        {
          id: "action:open-gh",
          label: "View source on GitHub",
          icon: <ExternalLink className="size-4" />,
          badge: "external",
          keywords: ["repository", "code", "repo"],
          onSelect: () =>
            window.open(
              "https://github.com/x0lg0n/portfolio",
              "_blank",
              "noopener",
            ),
        },
      ],
    };

    return [navGroup, blogGroup, themeGroup, linkGroup, actionGroup];
  }, [router, theme, setTheme]);

  const pages = React.useMemo(
    () => [
      {
        id: "themes",
        label: "Color themes",
        placeholder: "Search themes…",
        items: THEMES.map((t) => ({
          id: `theme:set:${t}`,
          label: THEME_LABELS[t],
          badge: t === theme ? "current" : undefined,
          keywords: [t, "theme", "appearance"],
          onSelect: () => setTheme(t),
        })),
      },
      {
        id: "accents",
        label: "Accent colors",
        placeholder: "Search colors…",
        items: ACCENTS.map((accent) => ({
          id: `accent:${accent.name}`,
          label: accent.name,
          icon: (
            <span
              className="size-3 rounded-full ring-1 ring-border"
              style={{ backgroundColor: accent.color }}
            />
          ),
          keywords: [accent.name.toLowerCase(), "accent", "color"],
          onSelect: () => setAccent(accent.color),
        })),
      },
    ],
    [theme, setTheme, setAccent],
  );

  return (
    <CommandPalette
      groups={groups}
      pages={pages}
      recents
      placeholder="Search commands, posts, pages…"
      emptyLabel="No matching commands"
    />
  );
}

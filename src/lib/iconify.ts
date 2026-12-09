import { addCollection } from "@iconify/react";

import deviconIcons from "@/data/devicon-icons.json";
import logosIcons from "@/data/logos-icons.json";
import simpleIcons from "@/data/simple-icons-icons.json";

/**
 * Registers the bundled icon subsets so icons render with no runtime fetch
 * from the Iconify API. Each file holds one Iconify collection JSON.
 *
 * Regenerate after adding icons:
 *   curl "https://api.iconify.design/devicon.json?icons=<names>" > src/data/devicon-icons.json
 *   curl "https://api.iconify.design/logos.json?icons=<names>" > src/data/logos-icons.json
 *   curl "https://api.iconify.design/simple-icons.json?icons=<names>" > src/data/simple-icons-icons.json
 *
 * Import only from "use client" components — addCollection is client-only.
 */
addCollection(deviconIcons);
addCollection(logosIcons);
addCollection(simpleIcons);

/**
 * Black-on-transparent brand logos vanish against the dark theme. Returns
 * dark-mode-only filter classes that flip them to white. AWS's orange smile
 * is flattened to white first so it doesn't invert to blue.
 */
const DARK_ICON_FIX: Record<string, string> = {
  "devicon:rust": "dark:invert",
  "devicon:express": "dark:invert",
  "devicon:nextjs": "dark:invert",
  "devicon:amazonwebservices": "dark:brightness-0 dark:invert",
};

export function darkIconClass(icon?: string): string | undefined {
  return icon ? DARK_ICON_FIX[icon] : undefined;
}

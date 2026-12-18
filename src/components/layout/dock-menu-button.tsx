"use client";

import { Menu } from "lucide-react";
import { DockIcon } from "@/components/magicui/dock";
import { usePalette } from "@/components/theme/palette-provider";

export default function DockMenuButton() {
  const { setMenuOpen } = usePalette();

  return (
    <DockIcon className="rounded-3xl cursor-pointer size-full bg-background p-0 text-muted-foreground hover:text-link hover:bg-muted backdrop-blur-3xl border border-border transition-colors">
      <button
        type="button"
        onClick={() => {
          navigator.vibrate?.(8);
          setMenuOpen(true);
        }}
        aria-label="Open menu"
        title="Menu"
        className="flex size-full cursor-pointer items-center justify-center"
      >
        <Menu className="size-full rounded-sm object-contain" strokeWidth={2.5} />
      </button>
    </DockIcon>
  );
}
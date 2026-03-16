"use client";

import { useEffect, useState } from "react";
import type { ThemeConfig, PageType, PreviewMessageType } from "@/lib/theme-editor/types";
import { DEFAULT_THEME } from "@/lib/theme-editor/defaultTheme";
import { PreviewRenderer } from "@/components/theme-editor/preview/PreviewRenderer";

export default function ThemePreviewPage() {
  const [theme, setTheme] = useState<ThemeConfig>(DEFAULT_THEME);
  const [page, setPage] = useState<PageType>("home");
  const [highlightedId, setHighlightedId] = useState<string | null>(null);

  useEffect(() => {
    // Tell the editor we're ready
    window.parent.postMessage({ type: "PREVIEW_READY" }, "*");

    const handler = (e: MessageEvent) => {
      const msg = e.data as PreviewMessageType;
      if (!msg?.type) return;

      if (msg.type === "THEME_INIT" || msg.type === "THEME_UPDATE") {
        setTheme(msg.theme);
        setPage(msg.page);
      }
      if (msg.type === "SECTION_HIGHLIGHT") {
        setHighlightedId(msg.sectionId);
      }
    };

    window.addEventListener("message", handler);
    return () => window.removeEventListener("message", handler);
  }, []);

  return (
    <PreviewRenderer
      theme={theme}
      page={page}
      highlightedSectionId={highlightedId}
    />
  );
}

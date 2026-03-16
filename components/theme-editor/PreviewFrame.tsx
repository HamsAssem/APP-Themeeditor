"use client";

import { useEffect, useRef } from "react";
import { useThemeEditor } from "@/lib/theme-editor/store";
import type { PreviewMessageType } from "@/lib/theme-editor/types";

const DEVICE_WIDTHS = {
  desktop: "100%",
  tablet: "768px",
  mobile: "375px",
};

export function PreviewFrame() {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const { theme, currentPage, previewDevice, selectedSectionId } = useThemeEditor();
  const readyRef = useRef(false);

  // Listen for PREVIEW_READY from iframe, then send THEME_INIT
  useEffect(() => {
    const handler = (e: MessageEvent) => {
      const msg = e.data as PreviewMessageType;
      if (msg?.type === "PREVIEW_READY") {
        readyRef.current = true;
        sendMessage({ type: "THEME_INIT", theme, page: currentPage });
      }
    };
    window.addEventListener("message", handler);
    return () => window.removeEventListener("message", handler);
  }, []); // only on mount

  // Send theme updates whenever theme or page changes
  useEffect(() => {
    if (readyRef.current) {
      sendMessage({ type: "THEME_UPDATE", theme, page: currentPage });
    }
  }, [theme, currentPage]);

  // Highlight selected section
  useEffect(() => {
    if (readyRef.current) {
      sendMessage({ type: "SECTION_HIGHLIGHT", sectionId: selectedSectionId });
    }
  }, [selectedSectionId]);

  function sendMessage(msg: PreviewMessageType) {
    iframeRef.current?.contentWindow?.postMessage(msg, "*");
  }

  const width = DEVICE_WIDTHS[previewDevice];

  return (
    <div
      style={{
        flex: 1,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        background: "#0d0d1a",
        overflow: "auto",
        padding: previewDevice !== "desktop" ? "1.5rem 0" : 0,
      }}
    >
      <div
        style={{
          width,
          maxWidth: "100%",
          height: previewDevice !== "desktop" ? "calc(100vh - 104px)" : "100%",
          flex: previewDevice === "desktop" ? 1 : undefined,
          position: "relative",
          boxShadow: previewDevice !== "desktop" ? "0 8px 40px rgba(0,0,0,0.6)" : "none",
          borderRadius: previewDevice !== "desktop" ? 12 : 0,
          overflow: "hidden",
          border: previewDevice !== "desktop" ? "8px solid #1e1e38" : "none",
        }}
      >
        <iframe
          ref={iframeRef}
          src="/theme-preview"
          style={{
            width: "100%",
            height: "100%",
            border: "none",
            background: "#fff",
          }}
          title="Theme Preview"
        />
      </div>
    </div>
  );
}

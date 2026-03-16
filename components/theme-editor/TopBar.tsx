"use client";

import { useThemeEditor } from "@/lib/theme-editor/store";
import type { PageType, PreviewDevice } from "@/lib/theme-editor/types";

const PAGES: { value: PageType; label: string }[] = [
  { value: "home", label: "Home" },
  { value: "product", label: "Product" },
  { value: "collection", label: "Collection" },
  { value: "cart", label: "Cart" },
  { value: "blog", label: "Blog" },
  { value: "custom", label: "Custom" },
];

const DEVICES: { value: PreviewDevice; label: string; icon: string }[] = [
  { value: "desktop", label: "Desktop", icon: "🖥️" },
  { value: "tablet", label: "Tablet", icon: "📱" },
  { value: "mobile", label: "Mobile", icon: "📲" },
];

export function TopBar() {
  const {
    currentPage, setCurrentPage,
    previewDevice, setPreviewDevice,
    isDirty, isSaving, isPublishing,
    saveTheme, publishTheme,
    theme,
  } = useThemeEditor();

  return (
    <div
      style={{
        height: 52,
        background: "#111128",
        borderBottom: "1px solid #1e1e38",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "0 1rem",
        gap: "1rem",
        zIndex: 50,
        flexShrink: 0,
      }}
    >
      {/* Left: Logo + page selector */}
      <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
        <span style={{ fontWeight: 700, fontSize: 14, color: "#c8a96e", whiteSpace: "nowrap" }}>
          🎨 Theme Editor
        </span>

        <select
          value={currentPage}
          onChange={(e) => setCurrentPage(e.target.value as PageType)}
          style={{
            background: "#1a1a2e",
            border: "1px solid #2e2e48",
            borderRadius: 6,
            color: "#e5e7eb",
            fontSize: 12,
            padding: "0.3rem 0.6rem",
            cursor: "pointer",
          }}
        >
          {PAGES.map((p) => (
            <option key={p.value} value={p.value}>{p.label}</option>
          ))}
        </select>

        <span style={{ fontSize: 11, color: "#4b5563", maxWidth: 160, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
          {theme.name}
        </span>
      </div>

      {/* Center: device picker */}
      <div style={{ display: "flex", gap: "0.25rem" }}>
        {DEVICES.map((d) => (
          <button
            key={d.value}
            title={d.label}
            onClick={() => setPreviewDevice(d.value)}
            style={{
              padding: "0.3rem 0.6rem",
              borderRadius: 6,
              border: "1px solid",
              borderColor: previewDevice === d.value ? "#6366f1" : "#2e2e48",
              background: previewDevice === d.value ? "#1e1e48" : "transparent",
              color: previewDevice === d.value ? "#818cf8" : "#6b7280",
              cursor: "pointer",
              fontSize: 14,
              transition: "all 0.15s",
            }}
          >
            {d.icon}
          </button>
        ))}
      </div>

      {/* Right: Save + Publish */}
      <div style={{ display: "flex", alignItems: "center", gap: "0.625rem" }}>
        {isDirty && (
          <a
            href="/admin/login"
            style={{ fontSize: 11, color: "#f59e0b", textDecoration: "none", whiteSpace: "nowrap" }}
            title="Log in to persist changes"
          >
            ● Login to save
          </a>
        )}
        <button
          onClick={saveTheme}
          disabled={isSaving || !isDirty}
          style={{
            padding: "0.4rem 1rem",
            borderRadius: 6,
            border: "1px solid #3a3a5c",
            background: isDirty ? "#1e1e38" : "transparent",
            color: isDirty ? "#e5e7eb" : "#4b5563",
            fontSize: 12,
            fontWeight: 600,
            cursor: isDirty ? "pointer" : "default",
            transition: "all 0.15s",
          }}
        >
          {isSaving ? "Saving…" : "Save draft"}
        </button>
        <button
          onClick={publishTheme}
          disabled={isPublishing}
          style={{
            padding: "0.4rem 1.25rem",
            borderRadius: 6,
            border: "none",
            background: isPublishing ? "#4338ca" : "#6366f1",
            color: "#fff",
            fontSize: 12,
            fontWeight: 700,
            cursor: "pointer",
            transition: "background 0.15s",
          }}
        >
          {isPublishing ? "Publishing…" : "Publish"}
        </button>
      </div>
    </div>
  );
}

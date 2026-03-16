"use client";

import { useEffect } from "react";
import { useThemeEditor } from "@/lib/theme-editor/store";
import { TopBar } from "./TopBar";
import { PreviewFrame } from "./PreviewFrame";
import { SectionsPanel } from "./SectionsPanel";
import { SettingsPanel } from "./SettingsPanel";

export function ThemeEditor() {
  const { loadTheme, editorView, theme } = useThemeEditor();

  // Load theme from API on mount (works even when not logged in — falls back to default theme)
  useEffect(() => {
    fetch("/api/admin/theme", { credentials: "include" })
      .then((r) => {
        if (!r.ok) return null; // 401 or other error → keep default theme
        return r.json();
      })
      .then((data) => {
        if (data?.theme) loadTheme(data.theme);
      })
      .catch(() => {}); // network error → keep default theme
  }, []);

  // Autosave draft on theme changes (debounced)
  const { isDirty, saveTheme } = useThemeEditor();
  useEffect(() => {
    if (!isDirty) return;
    const timer = setTimeout(() => saveTheme(), 3000);
    return () => clearTimeout(timer);
  }, [theme, isDirty]);

  const showSettings = editorView !== "sections";

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100vh", overflow: "hidden", background: "#0d0d1a" }}>
      {/* Top bar */}
      <TopBar />

      {/* Main 3-column body */}
      <div style={{ display: "flex", flex: 1, overflow: "hidden" }}>
        {/* LEFT SIDEBAR */}
        <aside
          style={{
            width: 260,
            flexShrink: 0,
            background: "#111128",
            borderRight: "1px solid #1e1e38",
            display: "flex",
            flexDirection: "column",
            overflow: "hidden",
          }}
        >
          {/* Sidebar header */}
          <SidebarHeader />

          {/* Slide between sections list and settings */}
          <div style={{ flex: 1, overflow: "hidden", display: "flex", flexDirection: "column" }}>
            {showSettings ? <SettingsPanel /> : <SectionsPanel />}
          </div>
        </aside>

        {/* CENTER — preview */}
        <PreviewFrame />
      </div>
    </div>
  );
}

// ── Sidebar header: tabs for sections / global ────────────────
function SidebarHeader() {
  const { editorView, selectedSectionId, theme } = useThemeEditor();
  const store = useThemeEditor();

  return (
    <div
      style={{
        padding: "0.75rem",
        borderBottom: "1px solid #1e1e38",
        display: "flex",
        flexDirection: "column",
        gap: "0.5rem",
      }}
    >
      <div style={{ display: "flex", gap: "0.375rem" }}>
        <TabBtn
          label="Sections"
          active={editorView === "sections"}
          onClick={() => store.goBack()}
        />
        <TabBtn
          label="🌐 Theme"
          active={editorView === "global-settings"}
          onClick={() => {
            store.selectSection(null);
            useThemeEditor.setState({ editorView: "global-settings", selectedSectionId: null });
          }}
        />
      </div>

      {/* Breadcrumb path */}
      {editorView !== "sections" && (
        <div style={{ fontSize: 10, color: "#4b5563", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
          {editorView === "global-settings"
            ? "Theme Settings"
            : editorView === "block-settings"
            ? `Sections › ${selectedSectionId?.slice(0, 6)} › Block`
            : `Sections › ${selectedSectionId?.slice(0, 6)}`
          }
        </div>
      )}
    </div>
  );
}

function TabBtn({ label, active, onClick }: { label: string; active: boolean; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      style={{
        flex: 1,
        padding: "0.375rem 0.5rem",
        borderRadius: 6,
        border: "1px solid",
        borderColor: active ? "#6366f1" : "#2e2e48",
        background: active ? "#1e1e48" : "transparent",
        color: active ? "#818cf8" : "#6b7280",
        fontSize: 12,
        fontWeight: 600,
        cursor: "pointer",
        transition: "all 0.15s",
      }}
    >
      {label}
    </button>
  );
}

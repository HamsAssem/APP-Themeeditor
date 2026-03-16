import type { Metadata } from "next";
import { ThemeEditor } from "@/components/theme-editor/ThemeEditor";

export const metadata: Metadata = { title: "Theme Editor — BeautyBar Admin" };

// Full-screen editor — bypass the admin layout's padding/header
// by using a style override. The ThemeEditor manages its own chrome.
export default function ThemeEditorPage() {
  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 1000,
      }}
    >
      <ThemeEditor />
    </div>
  );
}

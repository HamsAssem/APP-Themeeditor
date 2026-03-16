// ─── Page types ──────────────────────────────────────────────
export type PageType = "home" | "product" | "collection" | "cart" | "blog" | "custom";

// ─── Setting schema (defines what the UI renders) ────────────
export type SettingType =
  | "text"
  | "textarea"
  | "richtext"
  | "image"
  | "color"
  | "select"
  | "toggle"
  | "range"
  | "url"
  | "product"
  | "collection"
  | "page_link";

export interface SelectOption {
  label: string;
  value: string;
}

export interface SettingSchema {
  id: string;
  type: SettingType;
  label: string;
  default?: unknown;
  placeholder?: string;
  info?: string;
  options?: SelectOption[];   // for 'select'
  min?: number;               // for 'range'
  max?: number;
  step?: number;
  unit?: string;
}

// ─── Block schema ─────────────────────────────────────────────
export interface BlockSchema {
  type: string;
  name: string;
  settings: SettingSchema[];
}

// ─── Section schema (static definition, not instance data) ───
export interface SectionSchema {
  type: string;
  name: string;
  icon: string;               // emoji or icon name
  settings: SettingSchema[];
  blocks?: BlockSchema[];
  maxBlocks?: number;
  /** Which pages this section can be added to; empty = all pages */
  allowedPages?: PageType[];
  /** Sections that can only appear once per page */
  singleton?: boolean;
}

// ─── Runtime section/block instances ─────────────────────────
export interface BlockConfig {
  id: string;
  type: string;
  settings: Record<string, unknown>;
}

export interface SectionConfig {
  id: string;
  type: string;
  enabled: boolean;
  settings: Record<string, unknown>;
  blocks?: BlockConfig[];
}

// ─── Global theme settings ────────────────────────────────────
export interface GlobalSettings {
  primaryColor: string;
  secondaryColor: string;
  backgroundColor: string;
  textColor: string;
  fontFamily: string;
  borderRadius: number;
}

// ─── Per-page template ────────────────────────────────────────
export interface PageTemplate {
  sections: SectionConfig[];
}

// ─── Top-level theme config (stored as JSON in DB) ───────────
export interface ThemeConfig {
  name: string;
  global: GlobalSettings;
  templates: Record<PageType, PageTemplate>;
}

// ─── DB row ───────────────────────────────────────────────────
export interface ThemeRow {
  id: string;
  name: string;
  config: ThemeConfig;
  is_published: boolean;
  is_draft: boolean;
  published_at: string | null;
  created_at: string;
  updated_at: string;
}

// ─── PostMessage protocol (editor ↔ preview iframe) ──────────
export type PreviewMessageType =
  | { type: "THEME_INIT"; theme: ThemeConfig; page: PageType }
  | { type: "THEME_UPDATE"; theme: ThemeConfig; page: PageType }
  | { type: "SECTION_HIGHLIGHT"; sectionId: string | null }
  | { type: "PREVIEW_READY" };

// ─── Editor view state ────────────────────────────────────────
export type EditorView = "sections" | "section-settings" | "block-settings" | "global-settings";

export type PreviewDevice = "desktop" | "tablet" | "mobile";

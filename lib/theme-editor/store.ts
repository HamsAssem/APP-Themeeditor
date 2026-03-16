import { create } from "zustand";
import { subscribeWithSelector } from "zustand/middleware";
import { v4 as uuidv4 } from "uuid";
import type {
  ThemeConfig,
  SectionConfig,
  BlockConfig,
  PageType,
  PreviewDevice,
  EditorView,
} from "./types";
import { DEFAULT_THEME } from "./defaultTheme";
import { getSectionSchema } from "./sectionRegistry";

// ─── Build a fresh section from its schema defaults ──────────
function makeSection(type: string): SectionConfig {
  const schema = getSectionSchema(type);
  const settings: Record<string, unknown> = {};
  schema?.settings.forEach((s) => {
    settings[s.id] = s.default ?? "";
  });
  return { id: uuidv4(), type, enabled: true, settings, blocks: [] };
}

// ─── Build a fresh block from its schema defaults ────────────
function makeBlock(sectionType: string, blockType: string): BlockConfig {
  const schema = getSectionSchema(sectionType);
  const blockSchema = schema?.blocks?.find((b) => b.type === blockType);
  const settings: Record<string, unknown> = {};
  blockSchema?.settings.forEach((s) => {
    settings[s.id] = s.default ?? "";
  });
  return { id: uuidv4(), type: blockType, settings };
}

// ─── Store shape ──────────────────────────────────────────────
export interface ThemeEditorStore {
  // Persisted state
  themeId: string | null;
  theme: ThemeConfig;
  publishedTheme: ThemeConfig | null;

  // Editor UI state
  currentPage: PageType;
  selectedSectionId: string | null;
  selectedBlockId: string | null;
  editorView: EditorView;
  previewDevice: PreviewDevice;
  isDirty: boolean;
  isSaving: boolean;
  isPublishing: boolean;

  // ─── Page actions ────────────────────────────────────────────
  setCurrentPage: (page: PageType) => void;

  // ─── Preview device ──────────────────────────────────────────
  setPreviewDevice: (device: PreviewDevice) => void;

  // ─── Selection ───────────────────────────────────────────────
  selectSection: (id: string | null) => void;
  selectBlock: (sectionId: string, blockId: string | null) => void;
  goBack: () => void;

  // ─── Section CRUD ────────────────────────────────────────────
  addSection: (type: string) => void;
  removeSection: (id: string) => void;
  duplicateSection: (id: string) => void;
  toggleSectionEnabled: (id: string) => void;
  reorderSections: (orderedIds: string[]) => void;
  updateSectionSetting: (sectionId: string, key: string, value: unknown) => void;

  // ─── Block CRUD ──────────────────────────────────────────────
  addBlock: (sectionId: string, blockType: string) => void;
  removeBlock: (sectionId: string, blockId: string) => void;
  reorderBlocks: (sectionId: string, orderedIds: string[]) => void;
  updateBlockSetting: (sectionId: string, blockId: string, key: string, value: unknown) => void;

  // ─── Global settings ─────────────────────────────────────────
  updateGlobalSetting: (key: string, value: unknown) => void;

  // ─── Persistence ─────────────────────────────────────────────
  loadTheme: (row: { id: string; config: ThemeConfig; is_published: boolean }) => void;
  saveTheme: () => Promise<void>;
  publishTheme: () => Promise<void>;

  // ─── Helpers ─────────────────────────────────────────────────
  currentSections: () => SectionConfig[];
  getSection: (id: string) => SectionConfig | undefined;
}

export const useThemeEditor = create<ThemeEditorStore>()(
  subscribeWithSelector((set, get) => ({
    // ── Initial state ──────────────────────────────────────────
    themeId: null,
    theme: structuredClone(DEFAULT_THEME),
    publishedTheme: null,
    currentPage: "home",
    selectedSectionId: null,
    selectedBlockId: null,
    editorView: "sections",
    previewDevice: "desktop",
    isDirty: false,
    isSaving: false,
    isPublishing: false,

    // ── Helpers ────────────────────────────────────────────────
    currentSections: () => {
      const { theme, currentPage } = get();
      return theme.templates[currentPage]?.sections ?? [];
    },
    getSection: (id) =>
      get().currentSections().find((s) => s.id === id),

    // ── Page ───────────────────────────────────────────────────
    setCurrentPage: (page) =>
      set({ currentPage: page, selectedSectionId: null, selectedBlockId: null, editorView: "sections" }),

    // ── Device ────────────────────────────────────────────────
    setPreviewDevice: (device) => set({ previewDevice: device }),

    // ── Selection ─────────────────────────────────────────────
    selectSection: (id) =>
      set({
        selectedSectionId: id,
        selectedBlockId: null,
        editorView: id ? "section-settings" : "sections",
      }),
    selectBlock: (sectionId, blockId) =>
      set({
        selectedSectionId: sectionId,
        selectedBlockId: blockId,
        editorView: blockId ? "block-settings" : "section-settings",
      }),
    goBack: () => {
      const { editorView } = get();
      if (editorView === "block-settings") {
        set({ selectedBlockId: null, editorView: "section-settings" });
      } else {
        set({ selectedSectionId: null, selectedBlockId: null, editorView: "sections" });
      }
    },

    // ── Section CRUD ──────────────────────────────────────────
    addSection: (type) => {
      const section = makeSection(type);
      set((state) => {
        const page = state.currentPage;
        const sections = [...(state.theme.templates[page]?.sections ?? []), section];
        return {
          theme: {
            ...state.theme,
            templates: {
              ...state.theme.templates,
              [page]: { sections },
            },
          },
          selectedSectionId: section.id,
          editorView: "section-settings",
          isDirty: true,
        };
      });
    },

    removeSection: (id) =>
      set((state) => {
        const page = state.currentPage;
        const sections = state.theme.templates[page].sections.filter((s) => s.id !== id);
        return {
          theme: { ...state.theme, templates: { ...state.theme.templates, [page]: { sections } } },
          selectedSectionId: state.selectedSectionId === id ? null : state.selectedSectionId,
          editorView: state.selectedSectionId === id ? "sections" : state.editorView,
          isDirty: true,
        };
      }),

    duplicateSection: (id) =>
      set((state) => {
        const page = state.currentPage;
        const sections = state.theme.templates[page].sections;
        const idx = sections.findIndex((s) => s.id === id);
        if (idx === -1) return {};
        const clone: SectionConfig = {
          ...structuredClone(sections[idx]),
          id: uuidv4(),
          blocks: sections[idx].blocks?.map((b) => ({ ...structuredClone(b), id: uuidv4() })),
        };
        const next = [...sections.slice(0, idx + 1), clone, ...sections.slice(idx + 1)];
        return {
          theme: { ...state.theme, templates: { ...state.theme.templates, [page]: { sections: next } } },
          isDirty: true,
        };
      }),

    toggleSectionEnabled: (id) =>
      set((state) => {
        const page = state.currentPage;
        const sections = state.theme.templates[page].sections.map((s) =>
          s.id === id ? { ...s, enabled: !s.enabled } : s
        );
        return {
          theme: { ...state.theme, templates: { ...state.theme.templates, [page]: { sections } } },
          isDirty: true,
        };
      }),

    reorderSections: (orderedIds) =>
      set((state) => {
        const page = state.currentPage;
        const map = new Map(state.theme.templates[page].sections.map((s) => [s.id, s]));
        const sections = orderedIds.map((id) => map.get(id)!).filter(Boolean);
        return {
          theme: { ...state.theme, templates: { ...state.theme.templates, [page]: { sections } } },
          isDirty: true,
        };
      }),

    updateSectionSetting: (sectionId, key, value) =>
      set((state) => {
        const page = state.currentPage;
        const sections = state.theme.templates[page].sections.map((s) =>
          s.id === sectionId ? { ...s, settings: { ...s.settings, [key]: value } } : s
        );
        return {
          theme: { ...state.theme, templates: { ...state.theme.templates, [page]: { sections } } },
          isDirty: true,
        };
      }),

    // ── Block CRUD ────────────────────────────────────────────
    addBlock: (sectionId, blockType) => {
      const { currentPage, theme } = get();
      const sections = theme.templates[currentPage].sections;
      const section = sections.find((s) => s.id === sectionId);
      if (!section) return;
      const block = makeBlock(section.type, blockType);
      set((state) => {
        const page = state.currentPage;
        const updatedSections = state.theme.templates[page].sections.map((s) =>
          s.id === sectionId
            ? { ...s, blocks: [...(s.blocks ?? []), block] }
            : s
        );
        return {
          theme: { ...state.theme, templates: { ...state.theme.templates, [page]: { sections: updatedSections } } },
          selectedBlockId: block.id,
          editorView: "block-settings",
          isDirty: true,
        };
      });
    },

    removeBlock: (sectionId, blockId) =>
      set((state) => {
        const page = state.currentPage;
        const sections = state.theme.templates[page].sections.map((s) =>
          s.id === sectionId
            ? { ...s, blocks: (s.blocks ?? []).filter((b) => b.id !== blockId) }
            : s
        );
        return {
          theme: { ...state.theme, templates: { ...state.theme.templates, [page]: { sections } } },
          selectedBlockId: state.selectedBlockId === blockId ? null : state.selectedBlockId,
          editorView: state.selectedBlockId === blockId ? "section-settings" : state.editorView,
          isDirty: true,
        };
      }),

    reorderBlocks: (sectionId, orderedIds) =>
      set((state) => {
        const page = state.currentPage;
        const sections = state.theme.templates[page].sections.map((s) => {
          if (s.id !== sectionId) return s;
          const map = new Map((s.blocks ?? []).map((b) => [b.id, b]));
          const blocks = orderedIds.map((id) => map.get(id)!).filter(Boolean);
          return { ...s, blocks };
        });
        return {
          theme: { ...state.theme, templates: { ...state.theme.templates, [page]: { sections } } },
          isDirty: true,
        };
      }),

    updateBlockSetting: (sectionId, blockId, key, value) =>
      set((state) => {
        const page = state.currentPage;
        const sections = state.theme.templates[page].sections.map((s) =>
          s.id === sectionId
            ? {
                ...s,
                blocks: (s.blocks ?? []).map((b) =>
                  b.id === blockId ? { ...b, settings: { ...b.settings, [key]: value } } : b
                ),
              }
            : s
        );
        return {
          theme: { ...state.theme, templates: { ...state.theme.templates, [page]: { sections } } },
          isDirty: true,
        };
      }),

    // ── Global settings ───────────────────────────────────────
    updateGlobalSetting: (key, value) =>
      set((state) => ({
        theme: { ...state.theme, global: { ...state.theme.global, [key as never]: value } },
        isDirty: true,
      })),

    // ── Persistence ───────────────────────────────────────────
    loadTheme: ({ id, config, is_published }) =>
      set({
        themeId: id,
        theme: config,
        publishedTheme: is_published ? config : null,
        isDirty: false,
      }),

    saveTheme: async () => {
      const { themeId, theme } = get();
      set({ isSaving: true });
      try {
        const res = await fetch(
          themeId ? `/api/admin/theme/${themeId}` : "/api/admin/theme",
          {
            method: themeId ? "PATCH" : "POST",
            headers: { "Content-Type": "application/json" },
            credentials: "include",
            body: JSON.stringify({ config: theme, name: theme.name }),
          }
        );
        // 401 = not logged in — silently skip, keep isDirty so user knows
        if (res.status === 401) return;
        if (!res.ok) {
          console.error("Theme save failed:", res.status);
          return;
        }
        const data = await res.json();
        set({ themeId: data.theme.id, isDirty: false });
      } catch (e) {
        // Network error (no server, etc.) — swallow silently
        console.error("Theme save error:", e);
      } finally {
        set({ isSaving: false });
      }
    },

    publishTheme: async () => {
      const { themeId, theme } = get();
      if (!themeId) {
        await get().saveTheme();
      }
      set({ isPublishing: true });
      try {
        const id = get().themeId;
        if (!id) {
          alert("Please log in to publish the theme.");
          return;
        }
        const res = await fetch(`/api/admin/theme/${id}/publish`, {
          method: "POST",
          credentials: "include",
        });
        if (res.status === 401) {
          alert("Please log in at /admin/login to publish.");
          return;
        }
        if (!res.ok) {
          console.error("Publish failed:", res.status);
          return;
        }
        set({ publishedTheme: structuredClone(theme), isDirty: false });
      } catch (e) {
        console.error("Publish error:", e);
      } finally {
        set({ isPublishing: false });
      }
    },
  }))
);

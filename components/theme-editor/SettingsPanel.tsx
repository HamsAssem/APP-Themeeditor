"use client";

import { useThemeEditor } from "@/lib/theme-editor/store";
import { getSectionSchema } from "@/lib/theme-editor/sectionRegistry";
import { SettingField } from "./settings/SettingField";
import type { SectionConfig, BlockConfig } from "@/lib/theme-editor/types";
import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  verticalListSortingStrategy,
  useSortable,
  arrayMove,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

// ── Back button ───────────────────────────────────────────────
function BackBtn({ onClick }: { onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      style={{
        display: "flex", alignItems: "center", gap: "0.375rem",
        background: "none", border: "none",
        color: "#9ca3af", fontSize: 12, cursor: "pointer",
        padding: "0.25rem 0",
        marginBottom: "0.75rem",
      }}
    >
      ← Back
    </button>
  );
}

// ── Sortable block row ────────────────────────────────────────
function SortableBlockItem({
  block, sectionId, sectionType, onSelect, isSelected,
}: {
  block: BlockConfig;
  sectionId: string;
  sectionType: string;
  onSelect: () => void;
  isSelected: boolean;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: block.id });
  const { removeBlock } = useThemeEditor();
  const schema = getSectionSchema(sectionType);
  const blockSchema = schema?.blocks?.find((b) => b.type === block.type);

  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition, opacity: isDragging ? 0.4 : 1 }}
    >
      <div
        style={{
          display: "flex", alignItems: "center", gap: "0.5rem",
          padding: "0.5rem 0.625rem", borderRadius: 6, marginBottom: 2,
          background: isSelected ? "#1e1e48" : "#0f0f1e",
          border: `1px solid ${isSelected ? "#6366f1" : "#1e1e38"}`,
          cursor: "pointer",
        }}
      >
        <span {...attributes} {...listeners} className="te-drag-handle" style={{ color: "#4b5563", fontSize: 12 }}>⠿</span>
        <span onClick={onSelect} style={{ flex: 1, fontSize: 12, color: "#d1d5db" }}>
          {blockSchema?.name ?? block.type}
        </span>
        <button
          onClick={() => removeBlock(sectionId, block.id)}
          style={{ background: "none", border: "none", color: "#6b7280", cursor: "pointer", fontSize: 12 }}
        >
          🗑️
        </button>
      </div>
    </div>
  );
}

// ── Section settings panel ────────────────────────────────────
function SectionSettings({ section }: { section: SectionConfig }) {
  const {
    updateSectionSetting, goBack, addBlock, reorderBlocks,
    selectBlock, selectedBlockId, editorView,
  } = useThemeEditor();

  const schema = getSectionSchema(section.type);
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }));

  function handleBlockDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const ids = (section.blocks ?? []).map((b) => b.id);
    const from = ids.indexOf(String(active.id));
    const to = ids.indexOf(String(over.id));
    if (from !== -1 && to !== -1) reorderBlocks(section.id, arrayMove(ids, from, to));
  }

  // If viewing block settings, defer to BlockSettings component
  if (editorView === "block-settings" && selectedBlockId) {
    const block = (section.blocks ?? []).find((b) => b.id === selectedBlockId);
    if (block) return <BlockSettings section={section} block={block} />;
  }

  return (
    <div style={{ padding: "0.75rem", overflow: "auto", flex: 1 }} className="te-scrollbar">
      <BackBtn onClick={goBack} />

      <div style={{ marginBottom: "1rem" }}>
        <p style={{ fontSize: 14, fontWeight: 700, color: "#e5e7eb" }}>
          {schema?.icon} {schema?.name ?? section.type}
        </p>
      </div>

      {/* Section settings */}
      {schema?.settings.map((s) => (
        <SettingField
          key={s.id}
          schema={s}
          value={section.settings[s.id]}
          onChange={(val) => updateSectionSetting(section.id, s.id, val)}
        />
      ))}

      {/* Blocks */}
      {schema?.blocks && (
        <div style={{ marginTop: "1.25rem" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.5rem" }}>
            <span style={{ fontSize: 11, color: "#4b5563", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.06em" }}>
              Blocks ({(section.blocks ?? []).length})
            </span>
            {schema.blocks.map((bs) => (
              <button
                key={bs.type}
                onClick={() => addBlock(section.id, bs.type)}
                style={{
                  fontSize: 11, padding: "0.25rem 0.625rem",
                  background: "#6366f1", border: "none", borderRadius: 4,
                  color: "#fff", cursor: "pointer", fontWeight: 600,
                }}
              >
                + {bs.name}
              </button>
            ))}
          </div>

          <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleBlockDragEnd}>
            <SortableContext items={(section.blocks ?? []).map((b) => b.id)} strategy={verticalListSortingStrategy}>
              {(section.blocks ?? []).map((block) => (
                <SortableBlockItem
                  key={block.id}
                  block={block}
                  sectionId={section.id}
                  sectionType={section.type}
                  isSelected={selectedBlockId === block.id}
                  onSelect={() => selectBlock(section.id, block.id)}
                />
              ))}
            </SortableContext>
          </DndContext>
        </div>
      )}
    </div>
  );
}

// ── Block settings panel ──────────────────────────────────────
function BlockSettings({ section, block }: { section: SectionConfig; block: BlockConfig }) {
  const { goBack, updateBlockSetting } = useThemeEditor();
  const schema = getSectionSchema(section.type);
  const blockSchema = schema?.blocks?.find((b) => b.type === block.type);

  return (
    <div style={{ padding: "0.75rem", overflow: "auto", flex: 1 }} className="te-scrollbar">
      <BackBtn onClick={goBack} />
      <p style={{ fontSize: 14, fontWeight: 700, color: "#e5e7eb", marginBottom: "1rem" }}>
        {blockSchema?.name ?? block.type}
      </p>
      {blockSchema?.settings.map((s) => (
        <SettingField
          key={s.id}
          schema={s}
          value={block.settings[s.id]}
          onChange={(val) => updateBlockSetting(section.id, block.id, s.id, val)}
        />
      ))}
    </div>
  );
}

// ── Global settings panel ─────────────────────────────────────
function GlobalSettingsPanel() {
  const { theme, updateGlobalSetting, goBack } = useThemeEditor();
  const g = theme.global;

  const fields = [
    { id: "primaryColor", label: "Primary Color", type: "color" },
    { id: "secondaryColor", label: "Secondary Color", type: "color" },
    { id: "backgroundColor", label: "Background Color", type: "color" },
    { id: "textColor", label: "Text Color", type: "color" },
    {
      id: "fontFamily", label: "Font Family", type: "select",
      options: [
        { value: "system-ui, sans-serif", label: "System" },
        { value: "Georgia, serif", label: "Georgia" },
        { value: "'Helvetica Neue', Helvetica, sans-serif", label: "Helvetica" },
        { value: "Garamond, serif", label: "Garamond" },
      ],
    },
    { id: "borderRadius", label: "Border Radius", type: "range", min: 0, max: 24, step: 1, unit: "px" },
  ];

  return (
    <div style={{ padding: "0.75rem", overflow: "auto", flex: 1 }} className="te-scrollbar">
      <BackBtn onClick={goBack} />
      <p style={{ fontSize: 14, fontWeight: 700, color: "#e5e7eb", marginBottom: "1rem" }}>🌐 Global Settings</p>
      {fields.map((f) => (
        <SettingField
          key={f.id}
          schema={{ id: f.id, label: f.label, type: f.type as never, options: f.options, min: f.min, max: f.max, step: f.step, unit: f.unit }}
          value={(g as unknown as Record<string, unknown>)[f.id]}
          onChange={(val) => updateGlobalSetting(f.id, val)}
        />
      ))}
    </div>
  );
}

// ── Master SettingsPanel ──────────────────────────────────────
export function SettingsPanel() {
  const { editorView, selectedSectionId, getSection } = useThemeEditor();

  if (editorView === "global-settings") return <GlobalSettingsPanel />;

  if (editorView === "section-settings" || editorView === "block-settings") {
    const section = selectedSectionId ? getSection(selectedSectionId) : null;
    if (section) return <SectionSettings section={section} />;
  }

  return null;
}

"use client";

import { useState } from "react";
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
import { useThemeEditor } from "@/lib/theme-editor/store";
import { SECTION_REGISTRY } from "@/lib/theme-editor/sectionRegistry";
import type { SectionConfig } from "@/lib/theme-editor/types";

// ── Sortable section row ──────────────────────────────────────
function SortableSectionItem({ section }: { section: SectionConfig }) {
  const {
    attributes, listeners, setNodeRef,
    transform, transition, isDragging,
  } = useSortable({ id: section.id });

  const {
    selectSection, selectedSectionId,
    removeSection, duplicateSection, toggleSectionEnabled,
  } = useThemeEditor();

  const isSelected = selectedSectionId === section.id;
  const schema = SECTION_REGISTRY.find((s) => s.type === section.type);
  const [showMenu, setShowMenu] = useState(false);

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
    zIndex: isDragging ? 50 : "auto",
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      data-section-id={section.id}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "0.5rem",
          padding: "0.625rem 0.75rem",
          borderRadius: 8,
          marginBottom: 2,
          background: isSelected ? "#1e1e48" : "transparent",
          border: `1px solid ${isSelected ? "#6366f1" : "transparent"}`,
          cursor: "pointer",
          transition: "all 0.15s",
          position: "relative",
        }}
        onMouseLeave={() => setShowMenu(false)}
      >
        {/* Drag handle */}
        <span
          {...attributes}
          {...listeners}
          className="te-drag-handle"
          style={{ color: "#4b5563", fontSize: 14, padding: "0 2px", userSelect: "none" }}
        >
          ⠿
        </span>

        {/* Icon */}
        <span style={{ fontSize: 14 }}>{schema?.icon ?? "📦"}</span>

        {/* Name */}
        <span
          onClick={() => selectSection(section.id)}
          style={{
            flex: 1,
            fontSize: 13,
            fontWeight: isSelected ? 600 : 400,
            color: section.enabled ? "#e5e7eb" : "#6b7280",
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
          }}
        >
          {schema?.name ?? section.type}
        </span>

        {/* Actions */}
        <div style={{ display: "flex", gap: "0.25rem", alignItems: "center" }}>
          <button
            onClick={(e) => { e.stopPropagation(); toggleSectionEnabled(section.id); }}
            title={section.enabled ? "Hide section" : "Show section"}
            style={{
              background: "none", border: "none", cursor: "pointer",
              color: section.enabled ? "#6366f1" : "#4b5563", fontSize: 12, padding: "2px 4px",
            }}
          >
            {section.enabled ? "👁️" : "🙈"}
          </button>

          <button
            onClick={(e) => { e.stopPropagation(); setShowMenu((v) => !v); }}
            style={{
              background: "none", border: "none", cursor: "pointer",
              color: "#6b7280", fontSize: 16, lineHeight: 1, padding: "2px 4px",
            }}
          >
            ⋮
          </button>
        </div>

        {/* Dropdown menu */}
        {showMenu && (
          <div
            style={{
              position: "absolute",
              right: 0,
              top: "100%",
              background: "#1a1a2e",
              border: "1px solid #2e2e48",
              borderRadius: 8,
              padding: "0.375rem",
              zIndex: 100,
              minWidth: 140,
              boxShadow: "0 4px 16px rgba(0,0,0,0.5)",
            }}
          >
            {[
              { label: "✏️  Edit", action: () => { selectSection(section.id); setShowMenu(false); } },
              { label: "📋  Duplicate", action: () => { duplicateSection(section.id); setShowMenu(false); } },
              { label: "🗑️  Delete", action: () => { removeSection(section.id); setShowMenu(false); }, danger: true },
            ].map((item) => (
              <button
                key={item.label}
                onClick={item.action}
                style={{
                  display: "block",
                  width: "100%",
                  textAlign: "left",
                  padding: "0.4rem 0.6rem",
                  background: "none",
                  border: "none",
                  color: item.danger ? "#f87171" : "#d1d5db",
                  fontSize: 12,
                  cursor: "pointer",
                  borderRadius: 4,
                }}
              >
                {item.label}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ── Add section modal ─────────────────────────────────────────
function AddSectionModal({ onClose }: { onClose: () => void }) {
  const { addSection } = useThemeEditor();
  return (
    <div
      style={{
        position: "fixed", inset: 0, zIndex: 200,
        background: "rgba(0,0,0,0.7)",
        display: "flex", alignItems: "center", justifyContent: "center",
      }}
      onClick={onClose}
    >
      <div
        style={{
          background: "#111128",
          border: "1px solid #2e2e48",
          borderRadius: 12,
          padding: "1.5rem",
          width: 380,
          maxHeight: "70vh",
          overflow: "auto",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.25rem" }}>
          <h3 style={{ color: "#e5e7eb", fontSize: 15, fontWeight: 700 }}>Add Section</h3>
          <button onClick={onClose} style={{ background: "none", border: "none", color: "#6b7280", cursor: "pointer", fontSize: 18 }}>✕</button>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: "0.375rem" }}>
          {SECTION_REGISTRY.map((s) => (
            <button
              key={s.type}
              onClick={() => { addSection(s.type); onClose(); }}
              style={{
                display: "flex", alignItems: "center", gap: "0.75rem",
                padding: "0.75rem 1rem",
                background: "#1a1a2e",
                border: "1px solid #2e2e48",
                borderRadius: 8,
                color: "#d1d5db",
                fontSize: 13,
                fontWeight: 500,
                cursor: "pointer",
                textAlign: "left",
                transition: "border-color 0.15s",
              }}
              onMouseEnter={(e) => (e.currentTarget.style.borderColor = "#6366f1")}
              onMouseLeave={(e) => (e.currentTarget.style.borderColor = "#2e2e48")}
            >
              <span style={{ fontSize: 18 }}>{s.icon}</span>
              {s.name}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

// ── Main SectionsPanel ────────────────────────────────────────
export function SectionsPanel() {
  const { currentSections, reorderSections } = useThemeEditor();
  const [showAddModal, setShowAddModal] = useState(false);
  const sections = currentSections();

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } })
  );

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const ids = sections.map((s) => s.id);
    const from = ids.indexOf(String(active.id));
    const to = ids.indexOf(String(over.id));
    if (from !== -1 && to !== -1) {
      reorderSections(arrayMove(ids, from, to));
    }
  }

  return (
    <div style={{ flex: 1, overflow: "auto", padding: "0.75rem" }} className="te-scrollbar">
      {/* Section count + add button */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.75rem" }}>
        <span style={{ fontSize: 11, color: "#4b5563", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.06em" }}>
          Sections ({sections.length})
        </span>
        <button
          onClick={() => setShowAddModal(true)}
          style={{
            display: "flex", alignItems: "center", gap: "0.25rem",
            padding: "0.3rem 0.75rem",
            background: "#6366f1",
            border: "none",
            borderRadius: 6,
            color: "#fff",
            fontSize: 12,
            fontWeight: 600,
            cursor: "pointer",
          }}
        >
          + Add
        </button>
      </div>

      {sections.length === 0 && (
        <div style={{ textAlign: "center", padding: "2rem 1rem", color: "#4b5563", fontSize: 13 }}>
          No sections yet. Click <strong style={{ color: "#6366f1" }}>+ Add</strong> to get started.
        </div>
      )}

      {/* Sortable list */}
      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
        <SortableContext items={sections.map((s) => s.id)} strategy={verticalListSortingStrategy}>
          {sections.map((section) => (
            <SortableSectionItem key={section.id} section={section} />
          ))}
        </SortableContext>
      </DndContext>

      {showAddModal && <AddSectionModal onClose={() => setShowAddModal(false)} />}
    </div>
  );
}

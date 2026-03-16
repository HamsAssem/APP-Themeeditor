"use client";

import { useEffect, useState } from "react";
import type { SettingSchema } from "@/lib/theme-editor/types";

interface Props {
  schema: SettingSchema;
  value: unknown;
  onChange: (value: unknown) => void;
}

interface PickerOption {
  id: string;
  title: string;
  image_url?: string | null;
  price?: string;
  product_count?: number;
}

// ─── Async product picker ─────────────────────────────────────
function ProductPicker({
  value,
  onChange,
  inputBase,
  label,
  info,
}: {
  value: string;
  onChange: (v: unknown) => void;
  inputBase: React.CSSProperties;
  label: React.ReactNode;
  info?: string;
}) {
  const [products, setProducts] = useState<PickerOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    setLoading(true);
    fetch("/api/theme/products?limit=200")
      .then((r) => r.json())
      .then((d) => setProducts(d.products ?? []))
      .catch(() => setProducts([]))
      .finally(() => setLoading(false));
  }, []);

  const filtered = search
    ? products.filter((p) => p.title.toLowerCase().includes(search.toLowerCase()))
    : products;

  const selected = products.find((p) => p.id === value);

  return (
    <div style={{ marginBottom: "1rem" }}>
      {label}
      {/* Selected product preview */}
      {selected && (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "0.5rem",
            padding: "0.375rem 0.5rem",
            background: "#1a1a38",
            borderRadius: 6,
            marginBottom: 6,
            border: "1px solid #6366f1",
          }}
        >
          {selected.image_url && (
            <img
              src={selected.image_url}
              alt={selected.title}
              style={{ width: 32, height: 32, objectFit: "cover", borderRadius: 4 }}
            />
          )}
          <span style={{ fontSize: 12, color: "#e5e7eb", flex: 1 }}>{selected.title}</span>
          {selected.price && (
            <span style={{ fontSize: 11, color: "#9ca3af" }}>{selected.price}</span>
          )}
          <button
            onClick={() => onChange("")}
            style={{ background: "none", border: "none", color: "#6b7280", cursor: "pointer", fontSize: 14 }}
          >
            ×
          </button>
        </div>
      )}
      {/* Search box */}
      <input
        type="text"
        placeholder="🔍 Search products…"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        style={{ ...inputBase, marginBottom: 4 }}
      />
      {/* Dropdown list */}
      <div
        style={{
          maxHeight: 180,
          overflowY: "auto",
          border: "1px solid #2e2e48",
          borderRadius: 6,
          background: "#0a0a1a",
        }}
      >
        {loading && (
          <div style={{ padding: "0.5rem 0.75rem", fontSize: 12, color: "#6b7280" }}>
            Loading products…
          </div>
        )}
        {!loading && filtered.length === 0 && (
          <div style={{ padding: "0.5rem 0.75rem", fontSize: 12, color: "#6b7280" }}>
            No products found. Sync from Shopify first.
          </div>
        )}
        {filtered.map((p) => (
          <div
            key={p.id}
            onClick={() => onChange(p.id)}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "0.5rem",
              padding: "0.4rem 0.625rem",
              cursor: "pointer",
              background: value === p.id ? "#1e1e48" : "transparent",
              borderBottom: "1px solid #1a1a2e",
              transition: "background 0.1s",
            }}
          >
            {p.image_url ? (
              <img
                src={p.image_url}
                alt={p.title}
                style={{ width: 28, height: 28, objectFit: "cover", borderRadius: 3 }}
              />
            ) : (
              <div
                style={{
                  width: 28,
                  height: 28,
                  background: "#2e2e48",
                  borderRadius: 3,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 14,
                }}
              >
                🧴
              </div>
            )}
            <span style={{ fontSize: 12, color: "#d1d5db", flex: 1 }}>{p.title}</span>
            {p.price && (
              <span style={{ fontSize: 11, color: "#9ca3af" }}>EGP {p.price}</span>
            )}
          </div>
        ))}
      </div>
      {info && <p style={{ fontSize: 11, color: "#6b7280", marginTop: 3 }}>{info}</p>}
    </div>
  );
}

// ─── Async collection picker ──────────────────────────────────
function CollectionPicker({
  value,
  onChange,
  inputBase,
  label,
  info,
}: {
  value: string;
  onChange: (v: unknown) => void;
  inputBase: React.CSSProperties;
  label: React.ReactNode;
  info?: string;
}) {
  const [collections, setCollections] = useState<PickerOption[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    fetch("/api/theme/collections")
      .then((r) => r.json())
      .then((d) => setCollections(d.collections ?? []))
      .catch(() => setCollections([]))
      .finally(() => setLoading(false));
  }, []);

  const selected = collections.find((c) => c.id === value);

  return (
    <div style={{ marginBottom: "1rem" }}>
      {label}
      <select
        value={value ?? ""}
        onChange={(e) => onChange(e.target.value || "")}
        style={{ ...inputBase, cursor: "pointer" }}
      >
        <option value="">— None (show all products) —</option>
        {loading && <option disabled>Loading collections…</option>}
        {!loading && collections.length === 0 && (
          <option disabled>No collections yet — create one in Collections Manager</option>
        )}
        {collections.map((c) => (
          <option key={c.id} value={c.id}>
            {c.title}{c.product_count ? ` (${c.product_count} products)` : ""}
          </option>
        ))}
      </select>
      {selected && (
        <div style={{ marginTop: 4, fontSize: 11, color: "#6b7280" }}>
          ✓ Selected: <strong style={{ color: "#9ca3af" }}>{selected.title}</strong>
          {selected.product_count ? ` — ${selected.product_count} products` : ""}
        </div>
      )}
      {info && <p style={{ fontSize: 11, color: "#6b7280", marginTop: 3 }}>{info}</p>}
    </div>
  );
}

// ─── Multi-product picker ─────────────────────────────────────
function MultiProductPicker({
  value,
  onChange,
  inputBase,
  label,
  info,
}: {
  value: string[];
  onChange: (v: unknown) => void;
  inputBase: React.CSSProperties;
  label: React.ReactNode;
  info?: string;
}) {
  const [products, setProducts] = useState<PickerOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    setLoading(true);
    fetch("/api/theme/products?limit=200")
      .then((r) => r.json())
      .then((d) => setProducts(d.products ?? []))
      .catch(() => setProducts([]))
      .finally(() => setLoading(false));
  }, []);

  const filtered = search
    ? products.filter((p) => p.title.toLowerCase().includes(search.toLowerCase()))
    : products;

  const selected = new Set(value ?? []);

  function toggle(id: string) {
    const next = selected.has(id)
      ? value.filter((v) => v !== id)
      : [...value, id];
    onChange(next);
  }

  const selectedItems = products.filter((p) => selected.has(p.id));

  return (
    <div style={{ marginBottom: "1rem" }}>
      {label}
      {/* Selected products chips */}
      {selectedItems.length > 0 && (
        <div style={{ display: "flex", flexWrap: "wrap", gap: 4, marginBottom: 6 }}>
          {selectedItems.map((p) => (
            <div
              key={p.id}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 4,
                padding: "2px 8px 2px 4px",
                background: "#1e1e48",
                borderRadius: 20,
                border: "1px solid #6366f1",
                fontSize: 11,
                color: "#e5e7eb",
              }}
            >
              {p.image_url && (
                <img
                  src={p.image_url}
                  alt=""
                  style={{ width: 18, height: 18, borderRadius: "50%", objectFit: "cover" }}
                />
              )}
              {p.title}
              <button
                onClick={() => toggle(p.id)}
                style={{
                  background: "none", border: "none",
                  color: "#6b7280", cursor: "pointer",
                  fontSize: 12, padding: 0, lineHeight: 1,
                }}
              >
                ×
              </button>
            </div>
          ))}
        </div>
      )}
      <input
        type="text"
        placeholder="🔍 Search products…"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        style={{ ...inputBase, marginBottom: 4 }}
      />
      <div
        style={{
          maxHeight: 200,
          overflowY: "auto",
          border: "1px solid #2e2e48",
          borderRadius: 6,
          background: "#0a0a1a",
        }}
      >
        {loading && (
          <div style={{ padding: "0.5rem 0.75rem", fontSize: 12, color: "#6b7280" }}>
            Loading products…
          </div>
        )}
        {!loading && filtered.length === 0 && (
          <div style={{ padding: "0.5rem 0.75rem", fontSize: 12, color: "#6b7280" }}>
            No products found. Sync from Shopify first.
          </div>
        )}
        {filtered.map((p) => (
          <div
            key={p.id}
            onClick={() => toggle(p.id)}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "0.5rem",
              padding: "0.4rem 0.625rem",
              cursor: "pointer",
              background: selected.has(p.id) ? "#1e1e48" : "transparent",
              borderBottom: "1px solid #1a1a2e",
              transition: "background 0.1s",
            }}
          >
            <div
              style={{
                width: 16,
                height: 16,
                borderRadius: 3,
                border: `2px solid ${selected.has(p.id) ? "#6366f1" : "#3a3a5c"}`,
                background: selected.has(p.id) ? "#6366f1" : "transparent",
                flexShrink: 0,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              {selected.has(p.id) && (
                <span style={{ color: "#fff", fontSize: 10, lineHeight: 1 }}>✓</span>
              )}
            </div>
            {p.image_url ? (
              <img
                src={p.image_url}
                alt={p.title}
                style={{ width: 28, height: 28, objectFit: "cover", borderRadius: 3 }}
              />
            ) : (
              <div
                style={{
                  width: 28, height: 28, background: "#2e2e48",
                  borderRadius: 3, display: "flex",
                  alignItems: "center", justifyContent: "center", fontSize: 14,
                }}
              >
                🧴
              </div>
            )}
            <span style={{ fontSize: 12, color: "#d1d5db", flex: 1 }}>{p.title}</span>
            {p.price && (
              <span style={{ fontSize: 11, color: "#9ca3af" }}>EGP {p.price}</span>
            )}
          </div>
        ))}
      </div>
      {info && <p style={{ fontSize: 11, color: "#6b7280", marginTop: 3 }}>{info}</p>}
    </div>
  );
}

// ─── Main SettingField ────────────────────────────────────────
export function SettingField({ schema, value, onChange }: Props) {
  const { type, label, placeholder, info, options, min, max, step, unit } = schema;
  const strVal = value === undefined || value === null ? "" : String(value);

  const labelEl = (
    <label
      style={{
        display: "block",
        fontSize: 11,
        fontWeight: 600,
        color: "#9ca3af",
        textTransform: "uppercase",
        letterSpacing: "0.06em",
        marginBottom: 4,
      }}
    >
      {label}
    </label>
  );

  const inputBase: React.CSSProperties = {
    width: "100%",
    padding: "0.5rem 0.625rem",
    background: "#0f0f1e",
    border: "1px solid #2e2e48",
    borderRadius: 6,
    color: "#e5e7eb",
    fontSize: 13,
    outline: "none",
    transition: "border-color 0.15s",
  };

  switch (type) {
    // ── Text ──────────────────────────────────────────────────
    case "text":
    case "url":
      return (
        <div style={{ marginBottom: "1rem" }}>
          {labelEl}
          <input
            type={type === "url" ? "url" : "text"}
            value={strVal}
            placeholder={placeholder}
            onChange={(e) => onChange(e.target.value)}
            style={inputBase}
          />
          {info && <p style={{ fontSize: 11, color: "#6b7280", marginTop: 3 }}>{info}</p>}
        </div>
      );

    // ── Textarea / richtext ────────────────────────────────────
    case "textarea":
    case "richtext":
      return (
        <div style={{ marginBottom: "1rem" }}>
          {labelEl}
          <textarea
            value={strVal}
            placeholder={placeholder}
            rows={4}
            onChange={(e) => onChange(e.target.value)}
            style={{ ...inputBase, resize: "vertical", lineHeight: 1.5 }}
          />
          {info && <p style={{ fontSize: 11, color: "#6b7280", marginTop: 3 }}>{info}</p>}
        </div>
      );

    // ── Image ─────────────────────────────────────────────────
    case "image":
      return (
        <div style={{ marginBottom: "1rem" }}>
          {labelEl}
          <div style={{ display: "flex", gap: "0.5rem", flexDirection: "column" }}>
            {strVal && (
              <div style={{ width: "100%", aspectRatio: "16/7", borderRadius: 6, overflow: "hidden", background: "#1a1a2e" }}>
                <img src={strVal} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
              </div>
            )}
            <input
              type="url"
              value={strVal}
              placeholder="Paste image URL…"
              onChange={(e) => onChange(e.target.value)}
              style={inputBase}
            />
            <label
              style={{
                display: "block",
                textAlign: "center",
                padding: "0.4rem",
                border: "1px dashed #3a3a5c",
                borderRadius: 6,
                fontSize: 12,
                color: "#7c7caa",
                cursor: "pointer",
              }}
            >
              📁 Upload file
              <input
                type="file"
                accept="image/*"
                style={{ display: "none" }}
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    const objectUrl = URL.createObjectURL(file);
                    onChange(objectUrl);
                  }
                }}
              />
            </label>
          </div>
        </div>
      );

    // ── Color ─────────────────────────────────────────────────
    case "color":
      return (
        <div style={{ marginBottom: "1rem" }}>
          {labelEl}
          <div style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
            <input
              type="color"
              value={strVal || "#000000"}
              onChange={(e) => onChange(e.target.value)}
              style={{
                width: 36, height: 36, border: "1px solid #2e2e48",
                borderRadius: 6, cursor: "pointer", padding: 2, background: "none",
              }}
            />
            <input
              type="text"
              value={strVal}
              onChange={(e) => onChange(e.target.value)}
              placeholder="#000000"
              style={{ ...inputBase, flex: 1 }}
            />
          </div>
        </div>
      );

    // ── Select ────────────────────────────────────────────────
    case "select":
      return (
        <div style={{ marginBottom: "1rem" }}>
          {labelEl}
          <select
            value={strVal}
            onChange={(e) => onChange(e.target.value)}
            style={{ ...inputBase, cursor: "pointer" }}
          >
            {options?.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </div>
      );

    // ── Toggle ────────────────────────────────────────────────
    case "toggle": {
      const boolVal = value === true || value === "true";
      return (
        <div style={{ marginBottom: "1rem", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <span style={{ fontSize: 13, color: "#d1d5db" }}>{label}</span>
          <button
            onClick={() => onChange(!boolVal)}
            style={{
              width: 40, height: 22, borderRadius: 11, border: "none",
              background: boolVal ? "#6366f1" : "#3a3a5c",
              position: "relative", cursor: "pointer", transition: "background 0.2s",
            }}
          >
            <span
              style={{
                position: "absolute", top: 2, left: boolVal ? 20 : 2,
                width: 18, height: 18, borderRadius: "50%",
                background: "#fff", transition: "left 0.2s",
              }}
            />
          </button>
        </div>
      );
    }

    // ── Range ─────────────────────────────────────────────────
    case "range": {
      const numVal = Number(value ?? min ?? 0);
      return (
        <div style={{ marginBottom: "1rem" }}>
          {labelEl}
          <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
            <input
              type="range"
              min={min ?? 0} max={max ?? 100} step={step ?? 1}
              value={numVal}
              onChange={(e) => onChange(Number(e.target.value))}
              style={{ flex: 1, accentColor: "#6366f1" }}
            />
            <span style={{ fontSize: 12, color: "#9ca3af", minWidth: 40, textAlign: "right" }}>
              {numVal}{unit ?? ""}
            </span>
          </div>
        </div>
      );
    }

    // ── Product picker (single) ────────────────────────────────
    case "product":
      return (
        <ProductPicker
          value={strVal}
          onChange={onChange}
          inputBase={inputBase}
          label={labelEl}
          info={info}
        />
      );

    // ── Product multi-picker ───────────────────────────────────
    case "page_link":
      return (
        <div style={{ marginBottom: "1rem" }}>
          {labelEl}
          <input
            type="text"
            value={strVal}
            placeholder="e.g. /shop, /about"
            onChange={(e) => onChange(e.target.value)}
            style={inputBase}
          />
          {info && <p style={{ fontSize: 11, color: "#6b7280", marginTop: 3 }}>{info}</p>}
        </div>
      );

    // ── Collection picker ──────────────────────────────────────
    case "collection":
      return (
        <CollectionPicker
          value={strVal}
          onChange={onChange}
          inputBase={inputBase}
          label={labelEl}
          info={info}
        />
      );

    default:
      return null;
  }
}

// ─── Export the multi-product picker for use in section blocks ─
export { MultiProductPicker };

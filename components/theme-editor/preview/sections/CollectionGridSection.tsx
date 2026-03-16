"use client";

import { useEffect, useState } from "react";
import type { GlobalSettings, BlockConfig } from "@/lib/theme-editor/types";

interface Props {
  settings: Record<string, unknown>;
  blocks: BlockConfig[];
  global: GlobalSettings;
}

interface CollectionData {
  id: string;
  title: string;
  handle: string;
  description: string;
  image_url: string | null;  // null — collections table has no image column
  product_count: number;
}

// Placeholder items when no blocks are configured
const PLACEHOLDERS = [
  { title: "Skincare", emoji: "✨" },
  { title: "Makeup", emoji: "💄" },
  { title: "Haircare", emoji: "💇" },
];

export function CollectionGridSection({ settings: s, blocks, global }: Props) {
  const [collectionMap, setCollectionMap] = useState<Record<string, CollectionData>>({});

  const cols = Number(s.columns ?? 3);
  const bg = String(s.backgroundColor ?? "#f9f3ee");
  const color = String(s.textColor ?? "#1a1a1a");

  // Gather all unique collectionIds from blocks
  const collectionIds = [
    ...new Set(
      blocks
        .map((b) => b.settings.collectionId)
        .filter((id): id is string => Boolean(id))
    ),
  ];

  useEffect(() => {
    if (collectionIds.length === 0) return;
    fetch("/api/theme/collections")
      .then((r) => r.json())
      .then((data: { collections?: CollectionData[] }) => {
        const map: Record<string, CollectionData> = {};
        for (const c of data.collections ?? []) map[c.id] = c;
        setCollectionMap(map);
      })
      .catch(() => {/* silently ignore */});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [collectionIds.join(",")]);

  const items =
    blocks.length > 0
      ? blocks
      : PLACEHOLDERS.map((p, i) => ({
          id: String(i),
          type: "collection_item",
          settings: { title: p.title, imageUrl: "", url: "#" },
        }));

  return (
    <section style={{ background: bg, padding: "4rem 2rem" }}>
      <div style={{ maxWidth: 1200, margin: "0 auto" }}>
        {s.heading && (
          <h2 style={{ textAlign: "center", fontSize: "2rem", fontWeight: 700, color, marginBottom: "2.5rem" }}>
            {String(s.heading)}
          </h2>
        )}

        {items.length === 0 ? (
          <div style={{ textAlign: "center", padding: "3rem", color, opacity: 0.5, border: "2px dashed currentColor", borderRadius: 12 }}>
            <p style={{ fontSize: "2rem", marginBottom: 8 }}>🗂️</p>
            <p style={{ fontWeight: 600 }}>No collections added yet</p>
            <p style={{ fontSize: 13, marginTop: 4 }}>
              Click "+ Collection" in the Blocks panel to add a collection card.
            </p>
          </div>
        ) : (
          <div style={{ display: "grid", gridTemplateColumns: `repeat(${cols}, 1fr)`, gap: "1.5rem" }}>
            {items.map((item, i) => {
              const bs = item.settings;
              const collId = bs.collectionId ? String(bs.collectionId) : "";
              const dbCol = collId ? collectionMap[collId] : null;

              // Resolve display values — DB collection overrides manual if found
              const title = String(bs.title || dbCol?.title || "Collection");
              const imageUrl = String(bs.imageUrl || dbCol?.image_url || "");
              const href = String(
                bs.url ||
                (dbCol?.handle ? `/shop?collection=${dbCol.handle}` : "#")
              );
              const productCount = dbCol?.product_count ?? 0;

              return (
                <a
                  key={item.id}
                  href={href}
                  style={{ textDecoration: "none", display: "block", borderRadius: 12, overflow: "hidden", boxShadow: "0 4px 16px rgba(0,0,0,0.08)" }}
                >
                  {/* Image area */}
                  <div
                    style={{
                      aspectRatio: "4/3",
                      background: "linear-gradient(135deg, #e8d9cc 0%, #f5ede4 100%)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: 52,
                      overflow: "hidden",
                      position: "relative",
                    }}
                  >
                    {imageUrl ? (
                      <img src={imageUrl} alt={title} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                    ) : (
                      <span>{PLACEHOLDERS[i % PLACEHOLDERS.length]?.emoji ?? "🗂️"}</span>
                    )}
                  </div>

                  {/* Card footer */}
                  <div style={{ background: "#fff", padding: "1rem 1.25rem", textAlign: "center" }}>
                    <p style={{ fontWeight: 700, color, fontSize: 15, marginBottom: 2 }}>{title}</p>
                    {productCount > 0 && (
                      <p style={{ fontSize: 12, color: "#9ca3af" }}>
                        {productCount} {productCount === 1 ? "product" : "products"}
                      </p>
                    )}
                    <p style={{ fontSize: 12, color: global.primaryColor, fontWeight: 600, marginTop: 6 }}>
                      Shop Now →
                    </p>
                  </div>
                </a>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}

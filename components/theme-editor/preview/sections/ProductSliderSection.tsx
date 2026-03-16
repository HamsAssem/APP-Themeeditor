"use client";

import { useEffect, useState } from "react";
import type { GlobalSettings } from "@/lib/theme-editor/types";

interface Props { settings: Record<string, unknown>; global: GlobalSettings; }

interface Product {
  id: string;
  title: string;
  price: string;
  image_url: string | null;
  handle: string;
}

export function ProductSliderSection({ settings: s, global }: Props) {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  const bg = String(s.backgroundColor ?? "#fff");
  const color = String(s.textColor ?? "#1a1a1a");
  const limit = Number(s.limit ?? 6);
  const collectionId = s.collectionId ? String(s.collectionId) : "";

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams({ limit: String(limit) });
    if (collectionId) params.set("collectionId", collectionId);

    fetch(`/api/theme/products?${params}`)
      .then((r) => r.json())
      .then((data) => setProducts(data.products ?? []))
      .catch(() => setProducts([]))
      .finally(() => setLoading(false));
  }, [collectionId, limit]);

  return (
    <section style={{ background: bg, padding: "4rem 2rem", overflow: "hidden" }}>
      <div style={{ maxWidth: 1200, margin: "0 auto" }}>
        {s.heading && (
          <h2 style={{ fontSize: "2rem", fontWeight: 700, color, marginBottom: "2rem" }}>
            {String(s.heading)}
          </h2>
        )}

        {loading ? (
          <div style={{ display: "flex", gap: "1.25rem", overflowX: "auto", paddingBottom: "1rem" }}>
            {Array.from({ length: limit }).map((_, i) => (
              <div
                key={i}
                style={{ minWidth: 200, background: "#f9f3ee", borderRadius: 10, overflow: "hidden", flexShrink: 0 }}
              >
                <div style={{ height: 200, background: "#ede8e1" }} />
                <div style={{ padding: "0.875rem" }}>
                  <div style={{ height: 13, background: "#ede8e1", borderRadius: 4, marginBottom: 6 }} />
                  <div style={{ height: 12, width: "50%", background: "#ede8e1", borderRadius: 4 }} />
                </div>
              </div>
            ))}
          </div>
        ) : products.length === 0 ? (
          <div
            style={{
              textAlign: "center",
              padding: "3rem",
              color,
              opacity: 0.5,
              border: "2px dashed currentColor",
              borderRadius: 12,
            }}
          >
            <p style={{ fontSize: "2rem", marginBottom: 8 }}>🎠</p>
            <p style={{ fontWeight: 600 }}>No products found</p>
            <p style={{ fontSize: 13, marginTop: 4 }}>
              {collectionId
                ? "This collection has no products yet."
                : "Sync products from Shopify via Admin → Sync."}
            </p>
          </div>
        ) : (
          <div style={{ display: "flex", gap: "1.25rem", overflowX: "auto", paddingBottom: "1rem" }}>
            {products.map((p) => (
              <a
                key={p.id}
                href={p.handle ? `/shop?product=${p.handle}` : "#"}
                style={{ textDecoration: "none", flexShrink: 0 }}
              >
                <div
                  style={{ minWidth: 200, background: "#f9f3ee", borderRadius: 10, overflow: "hidden" }}
                >
                  <div
                    style={{
                      height: 200,
                      background: "#e8d9cc",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: 40,
                      overflow: "hidden",
                    }}
                  >
                    {p.image_url ? (
                      <img
                        src={p.image_url}
                        alt={p.title}
                        style={{ width: "100%", height: "100%", objectFit: "cover" }}
                      />
                    ) : (
                      "🧴"
                    )}
                  </div>
                  <div style={{ padding: "0.875rem" }}>
                    <p style={{ fontWeight: 600, color, fontSize: 13, marginBottom: 4 }}>{p.title}</p>
                    <p style={{ color: global.primaryColor, fontWeight: 700, fontSize: 14 }}>
                      EGP {p.price}
                    </p>
                  </div>
                </div>
              </a>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

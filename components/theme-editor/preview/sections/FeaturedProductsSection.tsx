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

export function FeaturedProductsSection({ settings: s, global }: Props) {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  const columns = Number(s.columns ?? 4);
  const limit = Number(s.limit ?? 8);
  const collectionId = s.collectionId ? String(s.collectionId) : "";
  const textColor = String(s.textColor ?? "#1a1a1a");
  const bg = String(s.backgroundColor ?? "#fff");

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
    <section style={{ background: bg, padding: "4rem 2rem" }}>
      <div style={{ maxWidth: 1200, margin: "0 auto" }}>
        {s.heading && (
          <h2 style={{ textAlign: "center", fontSize: "2rem", fontWeight: 700, marginBottom: 8, color: textColor }}>
            {String(s.heading)}
          </h2>
        )}
        {s.subheading && (
          <p style={{ textAlign: "center", color: textColor, opacity: 0.65, marginBottom: "2.5rem", fontSize: 15 }}>
            {String(s.subheading)}
          </p>
        )}

        {loading ? (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: `repeat(${columns}, 1fr)`,
              gap: "1.5rem",
            }}
          >
            {Array.from({ length: limit }).map((_, i) => (
              <div
                key={i}
                style={{
                  background: "#f5f0ea",
                  borderRadius: 8,
                  overflow: "hidden",
                  animation: "pulse 1.5s ease-in-out infinite",
                }}
              >
                <div style={{ aspectRatio: "1", background: "#ede8e1" }} />
                <div style={{ padding: "1rem" }}>
                  <div style={{ height: 14, background: "#ede8e1", borderRadius: 4, marginBottom: 8 }} />
                  <div style={{ height: 12, width: "60%", background: "#ede8e1", borderRadius: 4 }} />
                </div>
              </div>
            ))}
          </div>
        ) : products.length === 0 ? (
          <div
            style={{
              textAlign: "center",
              padding: "3rem",
              color: textColor,
              opacity: 0.5,
              border: "2px dashed currentColor",
              borderRadius: 12,
            }}
          >
            <p style={{ fontSize: "2rem", marginBottom: 8 }}>🛍️</p>
            <p style={{ fontWeight: 600 }}>No products found</p>
            <p style={{ fontSize: 13, marginTop: 4 }}>
              {collectionId
                ? "This collection has no products yet. Add products via Admin → Collections."
                : "Sync products from Shopify via Admin → Sync."}
            </p>
          </div>
        ) : (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: `repeat(${columns}, 1fr)`,
              gap: "1.5rem",
            }}
          >
            {products.map((p) => (
              <a
                key={p.id}
                href={p.handle ? `/shop?product=${p.handle}` : "#"}
                style={{ textDecoration: "none", display: "block" }}
              >
                <div
                  style={{
                    background: "#fff",
                    borderRadius: 8,
                    overflow: "hidden",
                    boxShadow: "0 2px 8px rgba(0,0,0,0.07)",
                    transition: "transform 0.2s, box-shadow 0.2s",
                  }}
                >
                  <div
                    style={{
                      aspectRatio: "1",
                      background: "#f5f0ea",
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
                  <div style={{ padding: "1rem" }}>
                    <p style={{ fontWeight: 600, fontSize: 14, color: textColor, marginBottom: 4 }}>
                      {p.title}
                    </p>
                    {s.showPrice !== false && (
                      <p style={{ color: global.primaryColor, fontWeight: 700, fontSize: 15, marginBottom: 10 }}>
                        EGP {p.price}
                      </p>
                    )}
                    {s.showAddToCart !== false && (
                      <button
                        style={{
                          width: "100%",
                          padding: "0.5rem",
                          background: global.primaryColor,
                          color: "#fff",
                          border: "none",
                          borderRadius: 4,
                          fontSize: 13,
                          fontWeight: 600,
                          cursor: "pointer",
                        }}
                      >
                        Add to Cart
                      </button>
                    )}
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

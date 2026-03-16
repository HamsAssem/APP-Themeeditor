import type { GlobalSettings } from "@/lib/theme-editor/types";
interface Props { settings: Record<string, any>; global: GlobalSettings; }

export function FooterSection({ settings: s }: Props) {
  const bg = String(s.backgroundColor ?? "#1a1a1a");
  const color = String(s.textColor ?? "#ccc");

  let col1: { label: string; url: string }[] = [];
  let col2: { label: string; url: string }[] = [];
  try { col1 = JSON.parse(String(s.col1Links ?? "[]")); } catch {}
  try { col2 = JSON.parse(String(s.col2Links ?? "[]")); } catch {}

  return (
    <footer style={{ background: bg, color, padding: "3rem 2rem 1.5rem" }}>
      <div style={{ maxWidth: 1200, margin: "0 auto" }}>
        <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr 1fr", gap: "2rem", marginBottom: "2rem" }}>
          {/* Brand col */}
          <div>
            <p style={{ fontWeight: 700, fontSize: 20, color: "#fff", marginBottom: "0.75rem" }}>
              {String(s.logoText ?? "BeautyBar")}
            </p>
            <p style={{ fontSize: 13, lineHeight: 1.65, opacity: 0.7, maxWidth: 280 }}>
              Premium beauty products curated for you. Discover your perfect routine.
            </p>
            {s.showSocialLinks && (
              <div style={{ display: "flex", gap: "1rem", marginTop: "1.25rem", fontSize: 20 }}>
                {s.instagramUrl && <a href={String(s.instagramUrl)} style={{ color }}>📸</a>}
                {s.tiktokUrl && <a href={String(s.tiktokUrl)} style={{ color }}>🎵</a>}
                {s.facebookUrl && <a href={String(s.facebookUrl)} style={{ color }}>👤</a>}
              </div>
            )}
          </div>

          {/* Col 1 links */}
          <div>
            <p style={{ fontWeight: 700, color: "#fff", marginBottom: "1rem", fontSize: 13, textTransform: "uppercase", letterSpacing: 1 }}>
              {String(s.col1Heading ?? "Shop")}
            </p>
            {col1.map((l, i) => (
              <a key={i} href={l.url} style={{ display: "block", color, fontSize: 13, marginBottom: "0.5rem", opacity: 0.75 }}>
                {l.label}
              </a>
            ))}
          </div>

          {/* Col 2 links */}
          <div>
            <p style={{ fontWeight: 700, color: "#fff", marginBottom: "1rem", fontSize: 13, textTransform: "uppercase", letterSpacing: 1 }}>
              {String(s.col2Heading ?? "Help")}
            </p>
            {col2.map((l, i) => (
              <a key={i} href={l.url} style={{ display: "block", color, fontSize: 13, marginBottom: "0.5rem", opacity: 0.75 }}>
                {l.label}
              </a>
            ))}
          </div>
        </div>

        <div style={{ borderTop: "1px solid rgba(255,255,255,0.1)", paddingTop: "1.25rem", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.75rem" }}>
          <p style={{ fontSize: 12, opacity: 0.6 }}>{String(s.copyrightText ?? "© 2025 BeautyBar")}</p>
          {s.showPaymentIcons && (
            <div style={{ display: "flex", gap: "0.5rem", fontSize: 20 }}>
              <span title="Visa">💳</span>
              <span title="Mastercard">💳</span>
              <span title="PayPal">🅿️</span>
            </div>
          )}
        </div>
      </div>
    </footer>
  );
}

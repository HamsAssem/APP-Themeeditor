import type { GlobalSettings } from "@/lib/theme-editor/types";
interface Props { settings: Record<string, any>; global: GlobalSettings; }

export function NewsletterSection({ settings: s, global }: Props) {
  const bg = String(s.backgroundColor ?? "#1a1a1a");
  const color = String(s.textColor ?? "#fff");
  return (
    <section style={{ background: bg, padding: "4rem 2rem", textAlign: "center" }}>
      {s.heading && <h2 style={{ color, fontSize: "1.875rem", fontWeight: 700, marginBottom: "0.75rem" }}>{String(s.heading)}</h2>}
      {s.subheading && <p style={{ color, opacity: 0.75, marginBottom: "2rem", fontSize: 15 }}>{String(s.subheading)}</p>}
      <div style={{ display: "flex", justifyContent: "center", gap: 0, maxWidth: 480, margin: "0 auto" }}>
        <input
          type="email"
          placeholder={String(s.inputPlaceholder ?? "Your email")}
          style={{ flex: 1, padding: "0.875rem 1.25rem", border: "none", borderRadius: "4px 0 0 4px", fontSize: 14, outline: "none" }}
        />
        <button
          style={{
            padding: "0.875rem 1.5rem",
            background: global.primaryColor,
            color: "#fff",
            border: "none",
            borderRadius: "0 4px 4px 0",
            fontWeight: 700,
            fontSize: 14,
            cursor: "pointer",
            whiteSpace: "nowrap",
          }}
        >
          {String(s.buttonText ?? "Subscribe")}
        </button>
      </div>
    </section>
  );
}

import type { GlobalSettings, BlockConfig } from "@/lib/theme-editor/types";
interface Props { settings: Record<string, any>; blocks: BlockConfig[]; global: GlobalSettings; }

export function TestimonialsSection({ settings: s, blocks, global }: Props) {
  const bg = String(s.backgroundColor ?? "#f9f3ee");
  const color = String(s.textColor ?? "#1a1a1a");

  return (
    <section style={{ background: bg, padding: "4rem 2rem" }}>
      <div style={{ maxWidth: 1200, margin: "0 auto" }}>
        {s.heading && (
          <h2 style={{ textAlign: "center", fontSize: "2rem", fontWeight: 700, color, marginBottom: "2.5rem" }}>
            {String(s.heading)}
          </h2>
        )}
        <div style={{ display: "grid", gridTemplateColumns: `repeat(${Math.min(blocks.length || 1, 3)}, 1fr)`, gap: "1.5rem" }}>
          {blocks.length === 0 && (
            <p style={{ color, opacity: 0.5, textAlign: "center", gridColumn: "1/-1" }}>
              Add testimonial blocks in the editor.
            </p>
          )}
          {blocks.map((b) => {
            const stars = Number(b.settings.rating ?? 5);
            return (
              <div key={b.id} style={{ background: "#fff", borderRadius: 12, padding: "1.75rem", boxShadow: "0 2px 12px rgba(0,0,0,0.07)" }}>
                <div style={{ color: "#f5a623", marginBottom: "0.75rem", fontSize: 18 }}>
                  {"★".repeat(stars)}{"☆".repeat(5 - stars)}
                </div>
                <p style={{ color, lineHeight: 1.65, fontSize: 15, marginBottom: "1rem", fontStyle: "italic" }}>
                  "{String(b.settings.quote ?? "")}"
                </p>
                <p style={{ fontWeight: 700, color, fontSize: 14 }}>— {String(b.settings.author ?? "Anonymous")}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

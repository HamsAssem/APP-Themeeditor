import type { GlobalSettings } from "@/lib/theme-editor/types";
interface Props { settings: Record<string, any>; global: GlobalSettings; }

export function RichTextSection({ settings: s }: Props) {
  const bg = String(s.backgroundColor ?? "#fff");
  const color = String(s.textColor ?? "#1a1a1a");
  const align = String(s.textAlign ?? "left") as "left" | "center" | "right";
  const pt = Number(s.paddingTop ?? 60);
  const pb = Number(s.paddingBottom ?? 60);

  return (
    <section style={{ background: bg, paddingTop: pt, paddingBottom: pb }}>
      <div style={{ maxWidth: 780, margin: "0 auto", padding: "0 2rem", textAlign: align }}>
        {s.heading && (
          <h2 style={{ fontSize: "2rem", fontWeight: 700, color, marginBottom: "1.25rem" }}>
            {String(s.heading)}
          </h2>
        )}
        {s.content && (
          <div
            style={{ color, lineHeight: 1.75, fontSize: 15 }}
            dangerouslySetInnerHTML={{ __html: String(s.content) }}
          />
        )}
      </div>
    </section>
  );
}

import type { GlobalSettings } from "@/lib/theme-editor/types";
interface Props { settings: Record<string, any>; global: GlobalSettings; }

export function ImageWithTextSection({ settings: s, global }: Props) {
  const imageLeft = String(s.imagePosition ?? "right") === "left";
  const bg = String(s.backgroundColor ?? "#fff");
  const color = String(s.textColor ?? "#1a1a1a");

  const imageBlock = (
    <div style={{ flex: 1, minHeight: 320, background: "#f5f0ea", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 48 }}>
      {s.imageUrl
        ? <img src={String(s.imageUrl)} alt="" style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
        : "🖼️"
      }
    </div>
  );

  const textBlock = (
    <div style={{ flex: 1, padding: "3rem 2.5rem", display: "flex", flexDirection: "column", justifyContent: "center" }}>
      {s.heading && (
        <h2 style={{ fontSize: "2rem", fontWeight: 700, color, marginBottom: "1rem", lineHeight: 1.2 }}>
          {String(s.heading)}
        </h2>
      )}
      {s.body && (
        <p style={{ color, opacity: 0.75, lineHeight: 1.7, fontSize: 15, marginBottom: "1.5rem" }}>
          {String(s.body)}
        </p>
      )}
      {s.buttonText && (
        <a
          href={String(s.buttonUrl ?? "#")}
          style={{
            display: "inline-block",
            padding: "0.75rem 2rem",
            background: global.primaryColor,
            color: "#fff",
            borderRadius: 4,
            fontWeight: 600,
            fontSize: 14,
            textDecoration: "none",
            alignSelf: "flex-start",
          }}
        >
          {String(s.buttonText)}
        </a>
      )}
    </div>
  );

  return (
    <section style={{ background: bg }}>
      <div style={{ maxWidth: 1200, margin: "0 auto", display: "flex", minHeight: 420, flexWrap: "wrap" }}>
        {imageLeft ? <>{imageBlock}{textBlock}</> : <>{textBlock}{imageBlock}</>}
      </div>
    </section>
  );
}

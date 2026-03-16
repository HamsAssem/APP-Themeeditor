import type { GlobalSettings } from "@/lib/theme-editor/types";

interface Props { settings: Record<string, any>; global: GlobalSettings; }

export function HeroSection({ settings: s, global }: Props) {
  const hasImage = Boolean(s.imageUrl);
  const overlayOpacity = Number(s.overlayOpacity ?? 30) / 100;
  const minHeight = Number(s.minHeight ?? 500);
  const textAlign = String(s.textAlign ?? "center") as "left" | "center" | "right";
  const buttonStyle = String(s.buttonStyle ?? "filled");

  return (
    <section
      style={{
        position: "relative",
        minHeight,
        display: "flex",
        alignItems: "center",
        justifyContent:
          textAlign === "center" ? "center" : textAlign === "right" ? "flex-end" : "flex-start",
        background: hasImage ? "transparent" : String(s.backgroundColor ?? "#f9f3ee"),
        overflow: "hidden",
      }}
    >
      {hasImage && (
        <>
          <img
            src={String(s.imageUrl)}
            alt="Hero"
            style={{
              position: "absolute", inset: 0, width: "100%", height: "100%",
              objectFit: "cover", zIndex: 0,
            }}
          />
          <div
            style={{
              position: "absolute", inset: 0, background: "#000",
              opacity: overlayOpacity, zIndex: 1,
            }}
          />
        </>
      )}

      <div
        style={{
          position: "relative", zIndex: 2,
          textAlign,
          padding: "3rem 2rem",
          maxWidth: 720,
          margin: textAlign === "center" ? "0 auto" : undefined,
        }}
      >
        <h1
          style={{
            fontSize: "clamp(2rem, 5vw, 3.5rem)",
            fontWeight: 700,
            lineHeight: 1.15,
            marginBottom: "1rem",
            color: hasImage ? "#fff" : String(s.textColor ?? "#1a1a1a"),
          }}
        >
          {String(s.heading ?? "Welcome")}
        </h1>

        {s.subheading && (
          <p
            style={{
              fontSize: "clamp(1rem, 2vw, 1.25rem)",
              marginBottom: "2rem",
              opacity: 0.85,
              color: hasImage ? "#fff" : String(s.textColor ?? "#1a1a1a"),
            }}
          >
            {String(s.subheading)}
          </p>
        )}

        {s.buttonText && buttonStyle !== "none" && (
          <a
            href={String(s.buttonUrl ?? "#")}
            style={{
              display: "inline-block",
              padding: "0.875rem 2.25rem",
              borderRadius: 4,
              fontWeight: 600,
              fontSize: 15,
              textDecoration: "none",
              cursor: "pointer",
              background: buttonStyle === "filled" ? global.primaryColor : "transparent",
              color: buttonStyle === "filled" ? "#fff" : global.primaryColor,
              border: `2px solid ${global.primaryColor}`,
              transition: "opacity 0.2s",
            }}
          >
            {String(s.buttonText)}
          </a>
        )}
      </div>
    </section>
  );
}

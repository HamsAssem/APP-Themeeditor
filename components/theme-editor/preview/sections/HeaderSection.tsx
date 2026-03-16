import type { GlobalSettings } from "@/lib/theme-editor/types";

interface Props {
  settings: Record<string, unknown>;
  global: GlobalSettings;
}

export function HeaderSection({ settings, global }: Props) {
  const s = settings;
  let navLinks: { label: string; url: string }[] = [];
  try {
    navLinks = JSON.parse(String(s.navLinks || "[]"));
  } catch {}

  return (
    <>
      {s.announcementEnabled && s.announcementText && (
        <div
          style={{
            background: String(s.announcementBg || "#1a1a1a"),
            color: String(s.announcementColor || "#fff"),
            textAlign: "center",
            padding: "10px 1rem",
            fontSize: 13,
            fontWeight: 500,
          }}
        >
          {String(s.announcementText)}
        </div>
      )}
      <header
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "1rem 2rem",
          background: "#fff",
          borderBottom: "1px solid #e5e5e5",
          position: s.sticky ? "sticky" : "relative",
          top: 0,
          zIndex: 100,
        }}
      >
        {/* Logo */}
        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
          {s.logoUrl ? (
            <img src={String(s.logoUrl)} alt="Logo" style={{ height: 36, objectFit: "contain" }} />
          ) : (
            <span
              style={{
                fontWeight: 700,
                fontSize: 22,
                color: global.primaryColor,
                letterSpacing: "-0.5px",
              }}
            >
              {String(s.logoText || "Store")}
            </span>
          )}
        </div>

        {/* Nav */}
        <nav style={{ display: "flex", gap: "2rem" }}>
          {navLinks.map((link, i) => (
            <a
              key={i}
              href={link.url}
              style={{ fontSize: 14, fontWeight: 500, color: "#333", textDecoration: "none" }}
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Cart icon */}
        <div style={{ display: "flex", gap: "1rem", alignItems: "center" }}>
          <span style={{ fontSize: 20, cursor: "pointer" }}>🛒</span>
        </div>
      </header>
    </>
  );
}

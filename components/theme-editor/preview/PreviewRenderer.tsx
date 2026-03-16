import type { ThemeConfig, PageType, SectionConfig } from "@/lib/theme-editor/types";
import { HeaderSection } from "./sections/HeaderSection";
import { FooterSection } from "./sections/FooterSection";
import { HeroSection } from "./sections/HeroSection";
import { FeaturedProductsSection } from "./sections/FeaturedProductsSection";
import { ImageWithTextSection } from "./sections/ImageWithTextSection";
import { RichTextSection } from "./sections/RichTextSection";
import { TestimonialsSection } from "./sections/TestimonialsSection";
import { NewsletterSection } from "./sections/NewsletterSection";
import { CollectionGridSection } from "./sections/CollectionGridSection";
import { CustomHTMLSection } from "./sections/CustomHTMLSection";
import { ProductSliderSection } from "./sections/ProductSliderSection";

interface Props {
  theme: ThemeConfig;
  page: PageType;
  highlightedSectionId?: string | null;
}

function SectionWrapper({
  section,
  highlighted,
  theme,
}: {
  section: SectionConfig;
  highlighted: boolean;
  theme: ThemeConfig;
}) {
  if (!section.enabled) return null;

  const style: React.CSSProperties = highlighted
    ? { outline: "3px solid #6366f1", outlineOffset: "-3px", position: "relative" }
    : {};

  return (
    <div style={style} data-section-id={section.id}>
      {highlighted && (
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            background: "#6366f1",
            color: "#fff",
            fontSize: 11,
            padding: "2px 8px",
            zIndex: 9999,
            borderBottomRightRadius: 4,
          }}
        >
          {section.type}
        </div>
      )}
      <SectionRenderer section={section} theme={theme} />
    </div>
  );
}

function SectionRenderer({ section, theme }: { section: SectionConfig; theme: ThemeConfig }) {
  const s = section.settings;
  const global = theme.global;

  switch (section.type) {
    case "header":
      return <HeaderSection settings={s} global={global} />;
    case "footer":
      return <FooterSection settings={s} global={global} />;
    case "hero":
      return <HeroSection settings={s} global={global} />;
    case "featured_products":
      return <FeaturedProductsSection settings={s} global={global} />;
    case "image_with_text":
      return <ImageWithTextSection settings={s} global={global} />;
    case "rich_text":
      return <RichTextSection settings={s} global={global} />;
    case "testimonials":
      return <TestimonialsSection settings={s} blocks={section.blocks ?? []} global={global} />;
    case "newsletter":
      return <NewsletterSection settings={s} global={global} />;
    case "collection_grid":
      return <CollectionGridSection settings={s} blocks={section.blocks ?? []} global={global} />;
    case "custom_html":
      return <CustomHTMLSection settings={s} />;
    case "product_slider":
      return <ProductSliderSection settings={s} global={global} />;
    default:
      return (
        <div style={{ padding: "2rem", textAlign: "center", background: "#f0f0f0", color: "#666" }}>
          Unknown section: <strong>{section.type}</strong>
        </div>
      );
  }
}

export function PreviewRenderer({ theme, page, highlightedSectionId }: Props) {
  const sections = theme.templates[page]?.sections ?? [];
  const { global } = theme;

  return (
    <div
      style={{
        fontFamily: global.fontFamily,
        backgroundColor: global.backgroundColor,
        color: global.textColor,
        minHeight: "100vh",
      }}
    >
      {sections.map((section) => (
        <SectionWrapper
          key={section.id}
          section={section}
          highlighted={highlightedSectionId === section.id}
          theme={theme}
        />
      ))}
    </div>
  );
}

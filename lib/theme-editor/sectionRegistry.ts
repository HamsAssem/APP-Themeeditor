import type { SectionSchema } from "./types";

export const SECTION_REGISTRY: SectionSchema[] = [
  // ─── Header ─────────────────────────────────────────────────
  {
    type: "header",
    name: "Header",
    icon: "🔝",
    singleton: true,
    settings: [
      { id: "logoText", type: "text", label: "Logo Text", default: "BeautyBar" },
      { id: "logoUrl", type: "image", label: "Logo Image", default: "" },
      { id: "sticky", type: "toggle", label: "Sticky Header", default: true },
      { id: "announcementEnabled", type: "toggle", label: "Show Announcement Bar", default: false },
      { id: "announcementText", type: "text", label: "Announcement Text", default: "" },
      { id: "announcementBg", type: "color", label: "Announcement Background", default: "#1a1a1a" },
      { id: "announcementColor", type: "color", label: "Announcement Text Color", default: "#ffffff" },
      { id: "navLinks", type: "textarea", label: "Nav Links (JSON)", default: "[]", info: 'JSON array: [{"label":"Shop","url":"/shop"}]' },
    ],
  },

  // ─── Hero ────────────────────────────────────────────────────
  {
    type: "hero",
    name: "Hero Banner",
    icon: "🖼️",
    settings: [
      { id: "heading", type: "text", label: "Heading", default: "Welcome" },
      { id: "subheading", type: "textarea", label: "Subheading", default: "" },
      { id: "buttonText", type: "text", label: "Button Text", default: "Shop Now" },
      { id: "buttonUrl", type: "url", label: "Button URL", default: "/shop" },
      { id: "buttonStyle", type: "select", label: "Button Style", default: "filled",
        options: [{ label: "Filled", value: "filled" }, { label: "Outlined", value: "outlined" }, { label: "None", value: "none" }] },
      { id: "imageUrl", type: "image", label: "Background Image", default: "" },
      { id: "overlayOpacity", type: "range", label: "Overlay Opacity", default: 30, min: 0, max: 90, step: 5, unit: "%" },
      { id: "textAlign", type: "select", label: "Text Alignment", default: "center",
        options: [{ label: "Left", value: "left" }, { label: "Center", value: "center" }, { label: "Right", value: "right" }] },
      { id: "minHeight", type: "range", label: "Min Height", default: 500, min: 300, max: 900, step: 50, unit: "px" },
      { id: "backgroundColor", type: "color", label: "Background Color", default: "#f9f3ee" },
      { id: "textColor", type: "color", label: "Text Color", default: "#1a1a1a" },
    ],
  },

  // ─── Featured Products ────────────────────────────────────────
  {
    type: "featured_products",
    name: "Featured Products",
    icon: "🛍️",
    settings: [
      { id: "heading", type: "text", label: "Heading", default: "Bestsellers" },
      { id: "subheading", type: "text", label: "Subheading", default: "" },
      {
        id: "collectionId", type: "collection", label: "Filter by Collection",
        info: "Leave empty to show all products",
        default: "",
      },
      { id: "columns", type: "select", label: "Columns", default: "4",
        options: [{ label: "2", value: "2" }, { label: "3", value: "3" }, { label: "4", value: "4" }] },
      { id: "limit", type: "range", label: "Number of Products", default: 8, min: 2, max: 20, step: 1 },
      { id: "showPrice", type: "toggle", label: "Show Price", default: true },
      { id: "showAddToCart", type: "toggle", label: "Show Add to Cart", default: true },
      { id: "backgroundColor", type: "color", label: "Background Color", default: "#ffffff" },
      { id: "textColor", type: "color", label: "Text Color", default: "#1a1a1a" },
    ],
  },

  // ─── Collection Grid ─────────────────────────────────────────
  {
    type: "collection_grid",
    name: "Collection Grid",
    icon: "🗂️",
    settings: [
      { id: "heading", type: "text", label: "Heading", default: "Shop by Category" },
      { id: "columns", type: "select", label: "Columns", default: "3",
        options: [{ label: "2", value: "2" }, { label: "3", value: "3" }, { label: "4", value: "4" }] },
      { id: "backgroundColor", type: "color", label: "Background Color", default: "#f9f3ee" },
      { id: "textColor", type: "color", label: "Text Color", default: "#1a1a1a" },
    ],
    blocks: [
      {
        type: "collection_item",
        name: "Collection",
        settings: [
          {
            id: "collectionId", type: "collection", label: "Link to Collection",
            info: "Pick a collection from the database — title & image fill automatically",
            default: "",
          },
          { id: "title", type: "text", label: "Override Title", default: "", info: "Leave empty to use the collection name" },
          { id: "imageUrl", type: "image", label: "Override Image", default: "", info: "Leave empty to use the collection image" },
          { id: "url", type: "url", label: "Override Link URL", default: "", info: "Leave empty to auto-generate from collection handle" },
        ],
      },
    ],
    maxBlocks: 8,
  },

  // ─── Image with Text ──────────────────────────────────────────
  {
    type: "image_with_text",
    name: "Image with Text",
    icon: "📰",
    settings: [
      { id: "heading", type: "text", label: "Heading", default: "" },
      { id: "body", type: "textarea", label: "Body Text", default: "" },
      { id: "buttonText", type: "text", label: "Button Text", default: "" },
      { id: "buttonUrl", type: "url", label: "Button URL", default: "#" },
      { id: "imageUrl", type: "image", label: "Image", default: "" },
      { id: "imagePosition", type: "select", label: "Image Position", default: "right",
        options: [{ label: "Left", value: "left" }, { label: "Right", value: "right" }] },
      { id: "backgroundColor", type: "color", label: "Background Color", default: "#ffffff" },
      { id: "textColor", type: "color", label: "Text Color", default: "#1a1a1a" },
    ],
  },

  // ─── Rich Text ────────────────────────────────────────────────
  {
    type: "rich_text",
    name: "Rich Text",
    icon: "📝",
    settings: [
      { id: "heading", type: "text", label: "Heading", default: "" },
      { id: "content", type: "richtext", label: "Content", default: "<p>Add your content here.</p>" },
      { id: "textAlign", type: "select", label: "Alignment", default: "left",
        options: [{ label: "Left", value: "left" }, { label: "Center", value: "center" }, { label: "Right", value: "right" }] },
      { id: "backgroundColor", type: "color", label: "Background Color", default: "#ffffff" },
      { id: "textColor", type: "color", label: "Text Color", default: "#1a1a1a" },
      { id: "paddingTop", type: "range", label: "Padding Top", default: 60, min: 0, max: 120, step: 4, unit: "px" },
      { id: "paddingBottom", type: "range", label: "Padding Bottom", default: 60, min: 0, max: 120, step: 4, unit: "px" },
    ],
  },

  // ─── Testimonials ─────────────────────────────────────────────
  {
    type: "testimonials",
    name: "Testimonials",
    icon: "⭐",
    settings: [
      { id: "heading", type: "text", label: "Heading", default: "What Our Customers Say" },
      { id: "backgroundColor", type: "color", label: "Background Color", default: "#f9f3ee" },
      { id: "textColor", type: "color", label: "Text Color", default: "#1a1a1a" },
    ],
    blocks: [
      {
        type: "testimonial",
        name: "Testimonial",
        settings: [
          { id: "quote", type: "textarea", label: "Quote", default: "" },
          { id: "author", type: "text", label: "Author Name", default: "" },
          { id: "rating", type: "range", label: "Rating", default: 5, min: 1, max: 5, step: 1 },
        ],
      },
    ],
    maxBlocks: 10,
  },

  // ─── Newsletter ───────────────────────────────────────────────
  {
    type: "newsletter",
    name: "Newsletter Signup",
    icon: "📧",
    settings: [
      { id: "heading", type: "text", label: "Heading", default: "Join Our Newsletter" },
      { id: "subheading", type: "text", label: "Subheading", default: "" },
      { id: "buttonText", type: "text", label: "Button Text", default: "Subscribe" },
      { id: "inputPlaceholder", type: "text", label: "Input Placeholder", default: "Your email address" },
      { id: "backgroundColor", type: "color", label: "Background Color", default: "#1a1a1a" },
      { id: "textColor", type: "color", label: "Text Color", default: "#ffffff" },
    ],
  },

  // ─── Product Slider ───────────────────────────────────────────
  {
    type: "product_slider",
    name: "Product Slider",
    icon: "🎠",
    settings: [
      { id: "heading", type: "text", label: "Heading", default: "New Arrivals" },
      {
        id: "collectionId", type: "collection", label: "Filter by Collection",
        info: "Leave empty to show all products",
        default: "",
      },
      { id: "limit", type: "range", label: "Number of Products", default: 6, min: 2, max: 12, step: 1 },
      { id: "backgroundColor", type: "color", label: "Background Color", default: "#ffffff" },
      { id: "textColor", type: "color", label: "Text Color", default: "#1a1a1a" },
    ],
  },

  // ─── Custom HTML ──────────────────────────────────────────────
  {
    type: "custom_html",
    name: "Custom HTML",
    icon: "🔧",
    settings: [
      { id: "html", type: "richtext", label: "HTML Content", default: "<!-- Custom HTML -->" },
    ],
  },

  // ─── Footer ───────────────────────────────────────────────────
  {
    type: "footer",
    name: "Footer",
    icon: "🔻",
    singleton: true,
    settings: [
      { id: "copyrightText", type: "text", label: "Copyright Text", default: "© 2025 BeautyBar" },
      { id: "backgroundColor", type: "color", label: "Background Color", default: "#1a1a1a" },
      { id: "textColor", type: "color", label: "Text Color", default: "#cccccc" },
      { id: "showSocialLinks", type: "toggle", label: "Show Social Links", default: true },
      { id: "instagramUrl", type: "url", label: "Instagram URL", default: "#" },
      { id: "tiktokUrl", type: "url", label: "TikTok URL", default: "#" },
      { id: "facebookUrl", type: "url", label: "Facebook URL", default: "#" },
      { id: "showPaymentIcons", type: "toggle", label: "Show Payment Icons", default: true },
      { id: "col1Heading", type: "text", label: "Column 1 Heading", default: "Shop" },
      { id: "col1Links", type: "textarea", label: "Column 1 Links (JSON)", default: "[]" },
      { id: "col2Heading", type: "text", label: "Column 2 Heading", default: "Help" },
      { id: "col2Links", type: "textarea", label: "Column 2 Links (JSON)", default: "[]" },
    ],
  },
];

export const getSectionSchema = (type: string): SectionSchema | undefined =>
  SECTION_REGISTRY.find((s) => s.type === type);

export const getBlockSchema = (sectionType: string, blockType: string) =>
  getSectionSchema(sectionType)?.blocks?.find((b) => b.type === blockType);

/** Sections that can be added to a specific page */
export const getAvailableSections = (page: string): SectionSchema[] =>
  SECTION_REGISTRY.filter(
    (s) => !s.allowedPages || s.allowedPages.includes(page as never)
  );

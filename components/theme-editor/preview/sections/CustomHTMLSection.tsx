interface Props { settings: Record<string, unknown>; }

export function CustomHTMLSection({ settings: s }: Props) {
  return (
    <div dangerouslySetInnerHTML={{ __html: String(s.html ?? "") }} />
  );
}

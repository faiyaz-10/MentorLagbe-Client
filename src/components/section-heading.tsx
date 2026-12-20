import type { ReactNode } from "react";

export function SectionHeading({ eyebrow, title, description, align = "left", children }: { eyebrow?: string; title: ReactNode; description?: string; align?: "left" | "center"; children?: ReactNode }) {
  return <div className={`section-heading section-heading-${align}`}>
    {eyebrow && <span className="eyebrow"><i />{eyebrow}</span>}
    <h2>{title}</h2>
    {description && <p>{description}</p>}
    {children}
  </div>;
}

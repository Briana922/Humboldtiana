import type { ReactNode } from "react";

export function PageHeader({ eyebrow, title, lead, children }: { eyebrow?: string; title: ReactNode; lead?: ReactNode; children?: ReactNode }) {
  return (
    <header className="border-b border-line bg-white">
      <div className="container pb-8 pt-9 md:pb-10 md:pt-12">
        {eyebrow && <p className="eyebrow mb-3">{eyebrow}</p>}
        <h1 className="max-w-4xl font-serif text-[2rem] font-semibold leading-[1.15] md:text-[2.6rem]">{title}</h1>
        {lead && <div className="mt-4 max-w-3xl text-[1.05rem] leading-relaxed text-ink-muted md:text-[1.1rem]">{lead}</div>}
        {children}
      </div>
    </header>
  );
}

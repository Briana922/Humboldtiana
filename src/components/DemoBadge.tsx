export function DemoBadge({ label = "DEMO", title = "Contenido ficticio de demostración" }: { label?: string; title?: string }) {
  return <span className="demo-badge" title={title}>{label}</span>;
}

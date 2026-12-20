import Link from "next/link";

export default function NotFound() {
  return (
    <div className="container py-24 text-center">
      <p className="font-mono text-sm uppercase tracking-[0.2em] text-forest-700">Error 404 · Terra incognita</p>
      <h1 className="mt-4 text-4xl font-semibold">Esta página no figura en nuestros mapas</h1>
      <p className="mx-auto mt-4 max-w-md text-ink-muted">Es posible que el enlace haya cambiado o que el contenido ya no esté disponible.</p>
      <div className="mt-8 flex justify-center gap-3"><Link href="/" className="btn-primary">Volver al inicio</Link><Link href="/buscar" className="btn-secondary">Buscar</Link></div>
    </div>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { LoginForm } from "@/components/forms/LoginForm";
import { LogoMark } from "@/components/Logo";

export const metadata: Metadata = { title: "Ingresar", robots: { index: false } };
export const dynamic = "force-dynamic";

/** Las cuentas DEMO se muestran en desarrollo; en producción solo con SHOW_DEMO_ACCOUNTS=true. */
function showDemoAccounts() {
  const flag = process.env.SHOW_DEMO_ACCOUNTS;
  return flag ? flag === "true" : process.env.NODE_ENV !== "production";
}

export default function LoginPage() {
  return (
    <div className="container flex justify-center py-16">
      <div className="w-full max-w-md">
        <LogoMark className="mx-auto h-14 w-14" />
        <h1 className="mt-4 text-center text-3xl font-semibold">Ingresar</h1>
        <p className="mb-8 mt-2 text-center text-sm text-ink-muted">Acceso para autores, revisores y equipo editorial.</p>
        <Suspense><LoginForm showDemo={showDemoAccounts()} /></Suspense>
        <p className="mt-6 text-center text-sm text-ink-muted">¿No tiene cuenta? <Link href="/registro" className="link">Regístrese como autor</Link></p>
      </div>
    </div>
  );
}

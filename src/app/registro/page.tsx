import type { Metadata } from "next";
import Link from "next/link";
import { RegisterForm } from "@/components/forms/RegisterForm";

export const metadata: Metadata = { title: "Crear cuenta", robots: { index: false } };

export default function RegisterPage() {
  return (
    <div className="container flex justify-center py-16">
      <div className="w-full max-w-xl">
        <h1 className="text-center text-3xl font-semibold">Crear cuenta de autor</h1>
        <p className="mb-8 mt-2 text-center text-sm text-ink-muted">Con su cuenta podrá enviar manuscritos y seguir su estado. Los roles de revisor y editor los asigna el editor en jefe.</p>
        <RegisterForm />
        <p className="mt-6 text-center text-sm text-ink-muted">¿Ya tiene cuenta? <Link href="/ingresar" className="link">Ingresar</Link></p>
      </div>
    </div>
  );
}

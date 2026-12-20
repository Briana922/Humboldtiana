"use client";

import { useState } from "react";
import Link from "next/link";
import { KeyRound, ArrowLeft, ExternalLink } from "lucide-react";
import { api } from "@/lib/client-api";
import { FormError, FormSuccess } from "@/components/forms/FormStatus";

export default function RecoverPasswordPage() {
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [ok, setOk] = useState<string | null>(null);
  const [devUrl, setDevUrl] = useState<string | null>(null);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setOk(null);
    setDevUrl(null);
    try {
      const res = await api<{ message: string; devResetUrl?: string }>("/api/auth/forgot", {
        method: "POST",
        json: { email },
      });
      setOk(res.message);
      if (res.devResetUrl) setDevUrl(res.devResetUrl);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al procesar la solicitud");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="container max-w-md py-16">
      <p className="mb-4 text-sm">
        <Link href="/ingresar" className="link inline-flex items-center gap-1.5">
          <ArrowLeft className="h-3.5 w-3.5" />Volver al ingreso
        </Link>
      </p>
      <div className="card p-6 sm:p-8">
        <p className="eyebrow inline-flex items-center gap-1.5"><KeyRound className="h-3.5 w-3.5" />Acceso</p>
        <h1 className="mt-2 font-serif text-2xl font-semibold">Recuperar contraseña</h1>
        <p className="mt-2 text-sm text-ink-muted">
          Ingrese el correo asociado a su cuenta y le enviaremos un enlace temporal para definir una nueva contraseña.
        </p>

        <form onSubmit={onSubmit} className="mt-6 space-y-4">
          <div>
            <label className="label" htmlFor="rec-email">Correo electrónico</label>
            <input id="rec-email" type="email" required className="input" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="nombre@institucion.edu" />
          </div>
          <FormError message={error} />
          <FormSuccess message={ok} />
          {devUrl && (
            <div className="rounded-lg border border-gold/40 bg-gold-faint/60 p-3.5 text-xs text-ink">
              <p className="font-semibold text-forest-800">Modo local (sin servidor SMTP configurado):</p>
              <p className="mt-1 text-ink-soft">El correo se archivó en <code>storage/outbox/</code>. Puede abrir el enlace de recuperación directamente aquí:</p>
              <Link href={devUrl} className="btn-primary btn-sm mt-2.5 w-full">
                Abrir enlace de restablecimiento <ExternalLink className="h-3.5 w-3.5" />
              </Link>
            </div>
          )}
          <button className="btn-primary w-full" disabled={busy}>
            {busy ? "Enviando…" : "Enviar enlace de recuperación"}
          </button>
        </form>
      </div>
    </div>
  );
}

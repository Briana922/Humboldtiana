"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ShieldCheck } from "lucide-react";
import { api } from "@/lib/client-api";
import { FormError, FormSuccess } from "@/components/forms/FormStatus";

function ResetForm() {
  const token = useSearchParams().get("token") ?? "";
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [ok, setOk] = useState<string | null>(null);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirm) {
      setError("Las contraseñas no coinciden.");
      return;
    }
    setBusy(true);
    setError(null);
    setOk(null);
    try {
      const res = await api<{ message: string }>("/api/auth/reset", {
        method: "POST",
        json: { token, password },
      });
      setOk(res.message);
      setPassword("");
      setConfirm("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al restablecer contraseña");
    } finally {
      setBusy(false);
    }
  };

  if (!token) {
    return (
      <div className="card p-6 text-sm">
        <p className="text-[#9b3326]">Falta el token de recuperación en la URL.</p>
        <Link href="/recuperar" className="btn-primary btn-sm mt-4">Solicitar nuevo enlace</Link>
      </div>
    );
  }

  return (
    <div className="card p-6 sm:p-8">
      <p className="eyebrow inline-flex items-center gap-1.5"><ShieldCheck className="h-3.5 w-3.5" />Seguridad</p>
      <h1 className="mt-2 font-serif text-2xl font-semibold">Definir nueva contraseña</h1>
      <p className="mt-2 text-sm text-ink-muted">Use al menos 10 caracteres combinando mayúsculas, minúsculas y números.</p>

      <form onSubmit={onSubmit} className="mt-6 space-y-4">
        <div>
          <label className="label" htmlFor="r-pass">Nueva contraseña</label>
          <input id="r-pass" type="password" required minLength={10} className="input" value={password} onChange={(e) => setPassword(e.target.value)} />
        </div>
        <div>
          <label className="label" htmlFor="r-conf">Confirmar contraseña</label>
          <input id="r-conf" type="password" required minLength={10} className="input" value={confirm} onChange={(e) => setConfirm(e.target.value)} />
        </div>
        <FormError message={error} />
        <FormSuccess message={ok} />
        {ok ? (
          <Link href="/ingresar" className="btn-primary w-full">Ir a ingresar</Link>
        ) : (
          <button className="btn-primary w-full" disabled={busy}>{busy ? "Guardando…" : "Guardar nueva contraseña"}</button>
        )}
      </form>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <div className="container max-w-md py-16">
      <Suspense fallback={<div className="card p-6 text-sm text-ink-muted">Cargando…</div>}>
        <ResetForm />
      </Suspense>
    </div>
  );
}

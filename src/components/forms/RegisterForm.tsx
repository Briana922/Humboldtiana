"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/client-api";
import { FormError } from "./FormStatus";

export function RegisterForm() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true); setError(null);
    const data = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    if (data.password !== data.password2) { setError("Las contraseñas no coinciden"); setBusy(false); return; }
    delete data.password2;
    try {
      await api("/api/auth/register", { method: "POST", json: data });
      router.push("/panel");
      router.refresh();
    } catch (err) { setError((err as Error).message); setBusy(false); }
  }
  return (
    <form onSubmit={onSubmit} className="card space-y-4 p-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <div><label className="label" htmlFor="r-given">Nombres</label><input id="r-given" name="givenName" required className="input" autoComplete="given-name" /></div>
        <div><label className="label" htmlFor="r-family">Apellidos</label><input id="r-family" name="familyName" required className="input" autoComplete="family-name" /></div>
      </div>
      <div><label className="label" htmlFor="r-email">Correo electrónico</label><input id="r-email" name="email" type="email" required className="input" autoComplete="email" /></div>
      <div><label className="label" htmlFor="r-aff">Afiliación</label><input id="r-aff" name="affiliation" className="input" placeholder="Institución, ciudad, país" /></div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div><label className="label" htmlFor="r-country">País</label><input id="r-country" name="country" className="input" autoComplete="country-name" /></div>
        <div><label className="label" htmlFor="r-orcid">ORCID (opcional)</label><input id="r-orcid" name="orcid" className="input font-mono" placeholder="0000-0000-0000-0000" /></div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div><label className="label" htmlFor="r-pass">Contraseña</label><input id="r-pass" name="password" type="password" required minLength={10} className="input" autoComplete="new-password" /><p className="hint">Mínimo 10 caracteres, con letras y números.</p></div>
        <div><label className="label" htmlFor="r-pass2">Repetir contraseña</label><input id="r-pass2" name="password2" type="password" required className="input" autoComplete="new-password" /></div>
      </div>
      <FormError message={error} />
      <button className="btn-primary w-full" disabled={busy}>{busy ? "Creando cuenta…" : "Crear cuenta de autor"}</button>
    </form>
  );
}

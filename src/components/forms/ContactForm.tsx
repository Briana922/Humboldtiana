"use client";

import { useState } from "react";
import { api } from "@/lib/client-api";
import { FormError, FormSuccess } from "./FormStatus";

export function ContactForm() {
  const [error, setError] = useState<string | null>(null);
  const [ok, setOk] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true); setError(null);
    const form = e.currentTarget;
    try {
      await api("/api/contact", { method: "POST", json: Object.fromEntries(new FormData(form)) });
      setOk("Gracias. Su mensaje fue recibido por el equipo editorial.");
      form.reset();
    } catch (err) { setError((err as Error).message); } finally { setBusy(false); }
  }
  return (
    <form onSubmit={onSubmit} className="card space-y-4 p-6 md:p-8">
      <div className="grid gap-4 sm:grid-cols-2">
        <div><label className="label" htmlFor="c-name">Nombre</label><input id="c-name" name="name" required className="input" autoComplete="name" /></div>
        <div><label className="label" htmlFor="c-email">Correo electrónico</label><input id="c-email" name="email" type="email" required className="input" autoComplete="email" /></div>
      </div>
      <div><label className="label" htmlFor="c-subject">Asunto</label><input id="c-subject" name="subject" required className="input" /></div>
      <div><label className="label" htmlFor="c-msg">Mensaje</label><textarea id="c-msg" name="message" required rows={7} className="input" /></div>
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
      <FormError message={error} /><FormSuccess message={ok} />
      <button className="btn-primary" disabled={busy}>{busy ? "Enviando…" : "Enviar mensaje"}</button>
    </form>
  );
}

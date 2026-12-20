"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { api } from "@/lib/client-api";
import { FormError } from "./FormStatus";

const DEMO = [
  ["Editor en jefe", "editor.jefe@demo.humboldtiana.example"],
  ["Editor", "editor@demo.humboldtiana.example"],
  ["Revisor", "revisor@demo.humboldtiana.example"],
  ["Autor", "autor@demo.humboldtiana.example"],
];

export function LoginForm({ showDemo }: { showDemo: boolean }) {
  const router = useRouter();
  const next = useSearchParams().get("next") ?? "/panel";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true); setError(null);
    try {
      await api("/api/auth/login", { method: "POST", json: { email, password } });
      router.push(next.startsWith("/") ? next : "/panel");
      router.refresh();
    } catch (err) { setError((err as Error).message); setBusy(false); }
  }
  return (
    <div className="space-y-6">
      <form onSubmit={onSubmit} className="card space-y-4 p-6">
        <div><label className="label" htmlFor="l-email">Correo electrónico</label><input id="l-email" type="email" required autoComplete="email" className="input" value={email} onChange={(e) => setEmail(e.target.value)} /></div>
        <div>
          <div className="flex items-center justify-between">
            <label className="label" htmlFor="l-pass">Contraseña</label>
            <Link href="/recuperar" className="text-xs font-medium text-forest-700 hover:underline">¿Olvidó su contraseña?</Link>
          </div>
          <input id="l-pass" type="password" required autoComplete="current-password" className="input" value={password} onChange={(e) => setPassword(e.target.value)} />
        </div>
        <FormError message={error} />
        <button className="btn-primary w-full" disabled={busy}>{busy ? "Ingresando…" : "Ingresar"}</button>
      </form>
      {showDemo && (
        <div className="rounded-[3px] border border-dashed border-[#e7b9ad] bg-[#fdf5f2] p-4 text-sm">
          <p className="font-medium text-[#7d2a1f]">Cuentas DEMO (contraseña: <code className="font-mono">Demo-Humboldt-2027</code>)</p>
          <ul className="mt-2 space-y-1">
            {DEMO.map(([role, mail]) => (
              <li key={mail}><button type="button" className="text-left text-forest-700 hover:underline" onClick={() => { setEmail(mail); setPassword("Demo-Humboldt-2027"); }}>{role}: <span className="font-mono text-xs">{mail}</span></button></li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

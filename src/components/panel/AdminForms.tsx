"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { Role } from "@prisma/client";
import { api } from "@/lib/client-api";
import { roleLabel } from "@/lib/labels";
import { FormError, FormSuccess } from "@/components/forms/FormStatus";

const ROLES: Role[] = ["AUTHOR", "REVIEWER", "EDITOR", "EDITOR_IN_CHIEF"];

export function UserRow({ user, self }: { user: { id: string; name: string; email: string; roles: Role[]; active: boolean; isDemo: boolean }; self: boolean }) {
  const router = useRouter();
  const [roles, setRoles] = useState<Role[]>(user.roles);
  const [active, setActive] = useState(user.active);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const dirty = active !== user.active || roles.slice().sort().join() !== user.roles.slice().sort().join();
  const save = async () => {
    setBusy(true); setError(null);
    try { await api(`/api/users/${user.id}`, { method: "PATCH", json: { roles, active } }); router.refresh(); }
    catch (e) { setError(e instanceof Error ? e.message : "Error"); } finally { setBusy(false); }
  };
  return (
    <tr className={active ? "" : "opacity-60"}>
      <td className="px-4 py-3"><p className="font-medium">{user.name}{user.isDemo && <span className="ml-1 text-[10px] text-earth-700">DEMO</span>}</p><p className="text-xs text-ink-muted">{user.email}</p>{error && <p className="text-xs text-[#9b3326]">{error}</p>}</td>
      <td className="px-4 py-3">
        <div className="flex flex-wrap gap-x-3 gap-y-1">
          {ROLES.map((r) => (
            <label key={r} className="flex items-center gap-1 text-xs">
              <input type="checkbox" className="accent-forest-700" checked={roles.includes(r)} onChange={(e) => setRoles((p) => (e.target.checked ? [...p, r] : p.filter((x) => x !== r)))} disabled={self && r === "EDITOR_IN_CHIEF"} />
              {roleLabel[r]}
            </label>
          ))}
        </div>
      </td>
      <td className="px-4 py-3"><label className="flex items-center gap-1 text-xs"><input type="checkbox" className="accent-forest-700" checked={active} disabled={self} onChange={(e) => setActive(e.target.checked)} />Activa</label></td>
      <td className="px-4 py-3 text-right"><button className="btn-secondary btn-sm" disabled={!dirty || busy || roles.length === 0} onClick={save}>Guardar</button></td>
    </tr>
  );
}

export function PolicyEditForm({ policy }: { policy: { slug: string; title: string; summary: string; body: string } }) {
  const router = useRouter();
  const [p, setP] = useState(policy);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [ok, setOk] = useState<string | null>(null);
  return (
    <form className="card space-y-4 p-5" onSubmit={async (e) => {
      e.preventDefault(); setBusy(true); setError(null); setOk(null);
      try { await api(`/api/policies/${policy.slug}`, { method: "PUT", json: { title: p.title, summary: p.summary, body: p.body } }); setOk("Política actualizada."); router.refresh(); }
      catch (err) { setError(err instanceof Error ? err.message : "Error"); } finally { setBusy(false); }
    }}>
      <div><label className="label" htmlFor="p-t">Título</label><input id="p-t" className="input" value={p.title} onChange={(e) => setP({ ...p, title: e.target.value })} /></div>
      <div><label className="label" htmlFor="p-s">Resumen</label><textarea id="p-s" rows={2} className="input" value={p.summary} onChange={(e) => setP({ ...p, summary: e.target.value })} /></div>
      <div><label className="label" htmlFor="p-b">Texto (Markdown simple: ## títulos, - listas, *cursiva*, **negrita**)</label><textarea id="p-b" rows={22} className="input font-mono text-xs leading-relaxed" value={p.body} onChange={(e) => setP({ ...p, body: e.target.value })} /></div>
      <FormError message={error} /><FormSuccess message={ok} />
      <button className="btn-primary" disabled={busy}>{busy ? "Guardando…" : "Guardar política"}</button>
    </form>
  );
}

export function MessageHandledToggle({ id, handled }: { id: string; handled: boolean }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  return (
    <button className="btn-secondary btn-sm" disabled={busy} onClick={async () => {
      setBusy(true);
      try { await api(`/api/contact/${id}`, { method: "PATCH", json: { handled: !handled } }); router.refresh(); } finally { setBusy(false); }
    }}>{handled ? "Marcar pendiente" : "Marcar atendido"}</button>
  );
}


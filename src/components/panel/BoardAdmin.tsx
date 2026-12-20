"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Trash2, Save } from "lucide-react";
import { api } from "@/lib/client-api";
import { FormError, FormSuccess } from "@/components/forms/FormStatus";

export type BoardMemberItem = {
  id: string;
  name: string;
  position: string;
  affiliation: string | null;
  country: string | null;
  orcid: string | null;
  order: number;
  isDemo: boolean;
};

export function BoardAdmin({ initial }: { initial: BoardMemberItem[] }) {
  const router = useRouter();
  const [members, setMembers] = useState(initial);
  const [newItem, setNewItem] = useState({ name: "", position: "", affiliation: "", country: "", orcid: "" });
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [ok, setOk] = useState<string | null>(null);

  const addMember = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusyId("new");
    setError(null);
    setOk(null);
    try {
      const created = await api<BoardMemberItem>("/api/board", {
        method: "POST",
        json: {
          name: newItem.name,
          position: newItem.position,
          affiliation: newItem.affiliation || null,
          country: newItem.country || null,
          orcid: newItem.orcid || null,
          isDemo: false,
        },
      });
      setMembers((prev) => [...prev, created]);
      setNewItem({ name: "", position: "", affiliation: "", country: "", orcid: "" });
      setOk("Integrante añadido al comité editorial.");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al crear");
    } finally {
      setBusyId(null);
    }
  };

  const updateMember = async (m: BoardMemberItem) => {
    setBusyId(m.id);
    setError(null);
    setOk(null);
    try {
      await api(`/api/board/${m.id}`, {
        method: "PATCH",
        json: { name: m.name, position: m.position, affiliation: m.affiliation || null, country: m.country || null, orcid: m.orcid || null, order: m.order, isDemo: m.isDemo },
      });
      setOk(`Cambios guardados para ${m.name}.`);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al guardar");
    } finally {
      setBusyId(null);
    }
  };

  const removeMember = async (id: string) => {
    if (!confirm("¿Eliminar este puesto del comité editorial?")) return;
    setBusyId(id);
    setError(null);
    try {
      await api(`/api/board/${id}`, { method: "DELETE" });
      setMembers((prev) => prev.filter((x) => x.id !== id));
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al eliminar");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      <form onSubmit={addMember} className="card space-y-3 p-5">
        <h2 className="font-serif text-lg font-semibold">Añadir integrante al comité editorial</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <div><label className="label text-xs">Nombre completo</label><input className="input" required value={newItem.name} onChange={(e) => setNewItem({ ...newItem, name: e.target.value })} placeholder="Dra. Elena Vargas" /></div>
          <div><label className="label text-xs">Cargo / Sección</label><input className="input" required value={newItem.position} onChange={(e) => setNewItem({ ...newItem, position: e.target.value })} placeholder="Editora de sección: Botánica" /></div>
          <div><label className="label text-xs">Afiliación</label><input className="input" value={newItem.affiliation} onChange={(e) => setNewItem({ ...newItem, affiliation: e.target.value })} placeholder="Universidad Nacional..." /></div>
          <div><label className="label text-xs">País</label><input className="input" value={newItem.country} onChange={(e) => setNewItem({ ...newItem, country: e.target.value })} placeholder="Perú" /></div>
          <div><label className="label text-xs">ORCID (opcional)</label><input className="input font-mono text-xs" value={newItem.orcid} onChange={(e) => setNewItem({ ...newItem, orcid: e.target.value })} placeholder="0000-0002-..." /></div>
        </div>
        <FormError message={error} />
        <FormSuccess message={ok} />
        <button className="btn-primary btn-sm" disabled={busyId === "new"}><Plus className="h-3.5 w-3.5" />Añadir al comité</button>
      </form>

      <div className="space-y-3">
        {members.map((m, idx) => (
          <div key={m.id} className="card space-y-3 p-4">
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <label className="label text-xs">Cargo</label>
                <input className="input text-sm" value={m.position} onChange={(e) => setMembers((p) => p.map((x, i) => (i === idx ? { ...x, position: e.target.value } : x)))} />
              </div>
              <div>
                <label className="label text-xs">Nombre</label>
                <input className="input text-sm font-medium" value={m.name} onChange={(e) => setMembers((p) => p.map((x, i) => (i === idx ? { ...x, name: e.target.value } : x)))} />
              </div>
              <div>
                <label className="label text-xs">Afiliación</label>
                <input className="input text-sm" value={m.affiliation ?? ""} onChange={(e) => setMembers((p) => p.map((x, i) => (i === idx ? { ...x, affiliation: e.target.value } : x)))} />
              </div>
              <div>
                <label className="label text-xs">País / Orden</label>
                <div className="flex gap-2">
                  <input className="input flex-1 text-sm" value={m.country ?? ""} placeholder="País" onChange={(e) => setMembers((p) => p.map((x, i) => (i === idx ? { ...x, country: e.target.value } : x)))} />
                  <input type="number" className="input w-16 font-mono text-xs" value={m.order} onChange={(e) => setMembers((p) => p.map((x, i) => (i === idx ? { ...x, order: Number(e.target.value) } : x)))} />
                </div>
              </div>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line pt-2.5">
              <label className="inline-flex items-center gap-2 text-xs text-ink-muted">
                <input type="checkbox" className="accent-forest-700" checked={m.isDemo} onChange={(e) => setMembers((p) => p.map((x, i) => (i === idx ? { ...x, isDemo: e.target.checked } : x)))} />
                Marcar como DEMO
              </label>
              <div className="flex gap-2">
                <button type="button" onClick={() => updateMember(m)} disabled={busyId === m.id} className="btn-primary btn-sm"><Save className="h-3.5 w-3.5" />Guardar</button>
                <button type="button" onClick={() => removeMember(m.id)} disabled={busyId === m.id} className="btn-ghost btn-sm text-[#9b3326]"><Trash2 className="h-3.5 w-3.5" />Eliminar</button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

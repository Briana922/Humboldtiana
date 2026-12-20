import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth/session";
import { PanelTitle } from "@/components/panel/PanelTitle";
import { UserRow } from "@/components/panel/AdminForms";
import { roleList } from "@/lib/json";

export default async function UsersPage() {
  const me = await requireUser(["EDITOR_IN_CHIEF"]);
  const users = await prisma.user.findMany({ orderBy: [{ active: "desc" }, { name: "asc" }], select: { id: true, name: true, email: true, roles: true, active: true, isDemo: true } });
  return (
    <div>
      <PanelTitle title="Usuarios y roles" subtitle="Asigne roles de autor, revisor, editor o editor en jefe. Los permisos se verifican en el servidor en cada solicitud." />
      <div className="overflow-x-auto rounded-[3px] border border-line bg-white">
        <table className="w-full min-w-[720px] text-sm">
          <thead className="border-b border-line bg-paper text-left text-xs uppercase tracking-wide text-ink-muted">
            <tr><th className="px-4 py-3 font-medium">Usuario</th><th className="px-4 py-3 font-medium">Roles</th><th className="px-4 py-3 font-medium">Cuenta</th><th className="px-4 py-3" /></tr>
          </thead>
          <tbody className="divide-y divide-line">{users.map((u) => <UserRow key={u.id} user={{ ...u, roles: roleList(u.roles) }} self={u.id === me.id} />)}</tbody>
        </table>
      </div>
    </div>
  );
}

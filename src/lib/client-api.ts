/** Cliente REST para componentes de navegador. Devuelve el JSON o lanza Error con el mensaje del servidor. */
export async function api<T = unknown>(url: string, init?: RequestInit & { json?: unknown }): Promise<T> {
  const { json, ...rest } = init ?? {};
  const res = await fetch(url, {
    ...rest,
    headers: json !== undefined ? { "Content-Type": "application/json", ...(rest.headers ?? {}) } : rest.headers,
    body: json !== undefined ? JSON.stringify(json) : rest.body,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const details = data?.details?.fieldErrors ? Object.values(data.details.fieldErrors as Record<string, string[]>).flat().join(" ") : "";
    throw new Error([data?.error ?? `Error ${res.status}`, details].filter(Boolean).join(": "));
  }
  return data as T;
}

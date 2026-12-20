const dateFmt = new Intl.DateTimeFormat("es", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
const shortFmt = new Intl.DateTimeFormat("es", { day: "2-digit", month: "short", year: "numeric", timeZone: "UTC" });

export function formatDate(d?: Date | string | null): string {
  if (!d) return "—";
  return dateFmt.format(typeof d === "string" ? new Date(d) : d);
}
export function formatShortDate(d?: Date | string | null): string {
  if (!d) return "—";
  return shortFmt.format(typeof d === "string" ? new Date(d) : d);
}
export function isoDate(d?: Date | null): string | undefined {
  return d ? d.toISOString().slice(0, 10) : undefined;
}
export function pages(first?: number | null, last?: number | null): string | null {
  if (!first) return null;
  return last && last !== first ? `${first}–${last}` : `${first}`;
}
export function fullName(a: { givenName: string; familyName: string }) {
  return `${a.givenName} ${a.familyName}`;
}
export function initials(givenName: string): string {
  return givenName
    .split(/[\s-]+/)
    .filter(Boolean)
    .map((p) => p[0].toUpperCase() + ".")
    .join(" ");
}
export function slugify(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 90);
}
export function normalizeForSearch(text: string): string {
  return text.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
}
export function formatCoord(lat: number, lon: number): string {
  const ns = lat >= 0 ? "N" : "S";
  const ew = lon >= 0 ? "E" : "W";
  return `${Math.abs(lat).toFixed(4)}° ${ns}, ${Math.abs(lon).toFixed(4)}° ${ew}`;
}
export function formatBytes(n: number): string {
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
  return `${(n / 1024 / 1024).toFixed(1)} MB`;
}

/**
 * Validación de ORCID iD (ISO 7064 Mod 11-2).
 * Formato: 0000-0002-1825-0097
 */
export function orcidCheckDigit(base15: string): string {
  let total = 0;
  for (const ch of base15) total = (total + Number(ch)) * 2;
  const remainder = total % 11;
  const result = (12 - remainder) % 11;
  return result === 10 ? "X" : String(result);
}

export function normalizeOrcid(input: string): string | null {
  const raw = input.trim().replace(/^https?:\/\/orcid\.org\//i, "").replace(/[^0-9Xx]/g, "").toUpperCase();
  if (raw.length !== 16) return null;
  return `${raw.slice(0, 4)}-${raw.slice(4, 8)}-${raw.slice(8, 12)}-${raw.slice(12)}`;
}

export function isValidOrcid(input: string): boolean {
  const n = normalizeOrcid(input);
  if (!n) return false;
  const digits = n.replace(/-/g, "");
  return orcidCheckDigit(digits.slice(0, 15)) === digits[15];
}

/** Los ORCID 0000-0000-* no se asignan a personas: se reservan para datos DEMO. */
export function isDemoOrcid(orcid: string): boolean {
  return orcid.startsWith("0000-0000-");
}

export function makeDemoOrcid(n: number): string {
  const base = `00000000${String(n).padStart(7, "0")}`;
  const full = base + orcidCheckDigit(base);
  return `${full.slice(0, 4)}-${full.slice(4, 8)}-${full.slice(8, 12)}-${full.slice(12)}`;
}

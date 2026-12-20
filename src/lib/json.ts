import type { Discipline, Role } from "@prisma/client";

/** Convierte un campo JSON de SQLite/Prisma en arreglo de cadenas seguro. */
export function strList(value: unknown): string[] {
  if (Array.isArray(value)) return value.filter((x): x is string => typeof x === "string");
  if (typeof value === "string") {
    try {
      const parsed = JSON.parse(value);
      if (Array.isArray(parsed)) return parsed.filter((x): x is string => typeof x === "string");
    } catch {
      return value ? [value] : [];
    }
  }
  return [];
}

export function roleList(value: unknown): Role[] {
  return strList(value) as Role[];
}

export function disciplineList(value: unknown): Discipline[] {
  return strList(value) as Discipline[];
}

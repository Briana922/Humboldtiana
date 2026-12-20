import bcrypt from "bcryptjs";

export async function hashPassword(plain: string) {
  return bcrypt.hash(plain, 12);
}
export async function verifyPassword(plain: string, hash: string) {
  return bcrypt.compare(plain, hash);
}
export const passwordPolicy = {
  minLength: 10,
  description: "Mínimo 10 caracteres, con al menos una letra y un número.",
  test(p: string) {
    return p.length >= 10 && /[A-Za-z]/.test(p) && /\d/.test(p);
  },
};

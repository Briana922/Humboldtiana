export function FormError({ message }: { message: string | null }) {
  if (!message) return null;
  return <p role="alert" className="rounded-md border border-[#e7b9ad] bg-[#fbeee9] px-4 py-3 text-sm text-[#7d2a1f]">{message}</p>;
}
export function FormSuccess({ message }: { message: string | null }) {
  if (!message) return null;
  return <p role="status" className="rounded-md border border-forest-200 bg-forest-50 px-4 py-3 text-sm text-forest-800">{message}</p>;
}

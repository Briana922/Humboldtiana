"use client";

import { useState } from "react";
import { Share2, Check } from "lucide-react";
import { cn } from "@/lib/cn";

export function ShareButton({ title, url, className }: { title: string; url: string; className?: string }) {
  const [done, setDone] = useState(false);
  const share = async () => {
    if (navigator.share) {
      try { await navigator.share({ title, url }); return; } catch { /* cancelado */ }
    }
    await navigator.clipboard.writeText(url);
    setDone(true);
    setTimeout(() => setDone(false), 1800);
  };
  return (
    <button type="button" onClick={share} className={cn("btn-secondary", className)}>
      {done ? <Check className="h-4 w-4" /> : <Share2 className="h-4 w-4" />}{done ? "Enlace copiado" : "Compartir"}
    </button>
  );
}

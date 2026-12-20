"use client";

import dynamic from "next/dynamic";
import type { MapLine, MapPoint } from "./types";

const LeafletMap = dynamic(() => import("./LeafletMap"), {
  ssr: false,
  loading: () => <div className="flex h-[420px] items-center justify-center rounded-[3px] border border-line bg-forest-50 text-sm text-ink-muted">Cargando mapa…</div>,
});

export function MapView(props: { points: MapPoint[]; lines?: MapLine[]; height?: number | string; showLegend?: boolean }) {
  return <LeafletMap {...props} />;
}

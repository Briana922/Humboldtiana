"use client";

import "leaflet/dist/leaflet.css";
import { useMemo, useState } from "react";
import { MapContainer, TileLayer, CircleMarker, Popup, Polyline, LayersControl, ScaleControl, useMap } from "react-leaflet";
import { useEffect } from "react";
import L from "leaflet";
import { KIND_COLORS, type MapLine, type MapPoint } from "./types";

function FitBounds({ points, lines }: { points: MapPoint[]; lines: MapLine[] }) {
  const map = useMap();
  useEffect(() => {
    const all: [number, number][] = [...points.map((p) => [p.lat, p.lon] as [number, number]), ...lines.flatMap((l) => l.coords)];
    if (all.length === 1) map.setView(all[0], 9);
    else if (all.length > 1) map.fitBounds(L.latLngBounds(all), { padding: [40, 40], maxZoom: 10 });
  }, [map, points, lines]);
  return null;
}

export default function LeafletMap({ points, lines = [], height = 520, showLegend = true }: { points: MapPoint[]; lines?: MapLine[]; height?: number | string; showLegend?: boolean }) {
  const kinds = useMemo(() => Array.from(new Map(points.map((p) => [p.kind, p.kindLabel])).entries()), [points]);
  const [hidden, setHidden] = useState<Set<string>>(new Set());
  const visible = points.filter((p) => !hidden.has(p.kind));
  const showLines = !hidden.has("EXPEDITION");
  const toggle = (k: string) => setHidden((h) => { const n = new Set(h); if (n.has(k)) n.delete(k); else n.add(k); return n; });

  return (
    <div className="relative">
      <MapContainer center={[-8, -70]} zoom={4} scrollWheelZoom={false} style={{ height, width: "100%" }} className="rounded-[3px] border border-line" worldCopyJump>
        <LayersControl position="topright">
          <LayersControl.BaseLayer checked name="Mapa (OpenStreetMap)">
            <TileLayer attribution='&copy; colaboradores de <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
          </LayersControl.BaseLayer>
          <LayersControl.BaseLayer name="Relieve (OpenTopoMap)">
            <TileLayer attribution='&copy; <a href="https://opentopomap.org">OpenTopoMap</a> (CC-BY-SA)' url="https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png" maxZoom={17} />
          </LayersControl.BaseLayer>
        </LayersControl>
        <ScaleControl position="bottomleft" imperial={false} />
        <FitBounds points={points} lines={lines} />
        {showLines && lines.map((l) => (
          <Polyline key={l.id} positions={l.coords} pathOptions={{ color: KIND_COLORS.EXPEDITION, weight: 3, dashArray: "6 6" }}>
            <Popup><strong>{l.name}</strong>{l.href && <><br /><a href={l.href}>Ver detalles →</a></>}</Popup>
          </Polyline>
        ))}
        {visible.map((p) => (
          <CircleMarker key={p.id} center={[p.lat, p.lon]} radius={p.kind === "TYPE_LOCALITY" ? 9 : 7}
            pathOptions={{ color: "#16191a", weight: 1.2, fillColor: KIND_COLORS[p.kind] ?? "#2c5a39", fillOpacity: 0.9 }}>
            <Popup>
              <div className="min-w-[200px] text-sm">
                <p className="font-sans text-[10.5px] font-semibold uppercase tracking-[0.06em] text-forest-600">{p.kindLabel}{p.isDemo ? " · DEMO" : ""}</p>
                <p className="mt-1 font-semibold leading-snug">{p.name}</p>
                <p className="mt-1 text-xs text-ink-muted">{p.lat.toFixed(4)}, {p.lon.toFixed(4)}{p.elevation ? ` · ${p.elevation} m` : ""}{p.country ? ` · ${p.country}` : ""}</p>
                {p.taxa && p.taxa.length > 0 && <p className="mt-1 text-xs"><em>{p.taxa.map((t) => t.name).join(", ")}</em></p>}
                {p.articleHref && <p className="mt-2 text-xs"><a href={p.articleHref}>{p.articleTitle?.replace(/\*/g, "")}</a></p>}
                {p.href && <p className="mt-2"><a href={p.href} className="font-medium">Localidad y artículos relacionados →</a></p>}
              </div>
            </Popup>
          </CircleMarker>
        ))}
      </MapContainer>
      {showLegend && (
        <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Capas del mapa">
          {kinds.map(([k, label]) => (
            <button key={k} type="button" onClick={() => toggle(k)} aria-pressed={!hidden.has(k)}
              className={`chip gap-2 ${hidden.has(k) ? "opacity-50 line-through" : ""}`}>
              <span className="inline-block h-2.5 w-2.5 rounded-full border border-ink/50" style={{ background: KIND_COLORS[k] }} />{label}
            </button>
          ))}
          {lines.length > 0 && !kinds.some(([k]) => k === "EXPEDITION") && (
            <button type="button" onClick={() => toggle("EXPEDITION")} aria-pressed={showLines} className={`chip gap-2 ${showLines ? "" : "opacity-50 line-through"}`}>
              <span className="inline-block h-0.5 w-4" style={{ background: KIND_COLORS.EXPEDITION }} />Rutas de expedición
            </button>
          )}
        </div>
      )}
    </div>
  );
}

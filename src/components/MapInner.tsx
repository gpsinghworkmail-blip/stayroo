"use client";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { useEffect, useRef } from "react";

export type Pin = { id: string; lat: number; lng: number; label: string; aria?: string; on?: boolean };
const TILES = process.env.NEXT_PUBLIC_MAP_TILES || "https://tile.openstreetmap.org/{z}/{x}/{y}.png";
const ATTR = process.env.NEXT_PUBLIC_MAP_ATTRIBUTION || '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';
const NSW: L.LatLngBoundsExpression = [[-37.7, 140.6], [-28, 154]];

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

export default function MapInner({ pins, onPick, onMapClick, fitKey, className, zoomTo }: {
  pins: Pin[]; onPick?: (id: string) => void; onMapClick?: (lat: number, lng: number) => void;
  fitKey?: string; className?: string; zoomTo?: { lat: number; lng: number } | null;
}) {
  const el = useRef<HTMLDivElement>(null);
  const map = useRef<L.Map | null>(null);
  const layer = useRef<L.LayerGroup | null>(null);
  const cb = useRef({ onPick, onMapClick });
  cb.current = { onPick, onMapClick };

  useEffect(() => {
    if (!el.current || map.current) return;
    const m = L.map(el.current, { scrollWheelZoom: false }).fitBounds(NSW);
    L.tileLayer(TILES, { attribution: ATTR, maxZoom: 18 }).addTo(m);
    layer.current = L.layerGroup().addTo(m);
    m.on("click", (e: L.LeafletMouseEvent) => cb.current.onMapClick?.(+e.latlng.lat.toFixed(5), +e.latlng.lng.toFixed(5)));
    map.current = m;
    return () => { m.remove(); map.current = null; };
  }, []);

  useEffect(() => {
    const g = layer.current; if (!g) return;
    g.clearLayers();
    [...pins].sort((a, b) => Number(!!a.on) - Number(!!b.on)).forEach((p) => {
      const icon = L.divIcon({ className: "", html: `<span class="pin${p.on ? " on" : ""}" role="button" aria-label="${esc(p.aria || p.label)}">${esc(p.label)}</span>`, iconSize: [0, 0] });
      L.marker([p.lat, p.lng], { icon, keyboard: true, title: p.aria || p.label, zIndexOffset: p.on ? 1000 : 0 })
        .on("click", () => cb.current.onPick?.(p.id)).addTo(g);
    });
  }, [pins]);

  // Refit when the result set changes.
  useEffect(() => {
    const m = map.current; if (!m) return;
    if (pins.length) m.fitBounds(L.latLngBounds(pins.map((p) => [p.lat, p.lng] as [number, number])).pad(0.2), { maxZoom: 12 });
    else m.fitBounds(NSW);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fitKey]);

  useEffect(() => { if (zoomTo && map.current) map.current.setView([zoomTo.lat, zoomTo.lng], Math.max(map.current.getZoom(), 11)); }, [zoomTo]);

  return <div ref={el} className={className || "map"} />;
}

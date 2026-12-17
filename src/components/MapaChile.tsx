"use client";

import React, { useEffect, useRef, useState } from "react";
import L from "leaflet";
import { MapPin, RefreshCw, Plus, Mountain } from "lucide-react";

export type CategoriaMapa = "plaza" | "trekking" | "playa" | "rio_lago" | "camping" | "restaurante" | "comida" | "juegos";

export interface LugarMapa {
  id: string;
  nombre: string;
  comuna: string;
  categoria: string;
  lat?: number;
  lng?: number;
  rampa?: boolean;
  bajoEstimulo?: boolean;
  sombraCierre?: boolean;
  banosBuenEstado?: boolean;
  desdeOSM?: boolean;
}

interface Props {
  comunaActiva: string;
  regionActiva: string;
  lugaresLocales: LugarMapa[];
  onLugaresOSMDetectados?: (
    lugares: Array<{
      id: string;
      nombre: string;
      comuna: string;
      categoria: CategoriaMapa;
      lat: number;
      lng: number;
    }>
  ) => void;
  onAgregarLugarDesdeMapa?: (lugar: {
    nombre: string;
    comuna: string;
    categoria: CategoriaMapa;
    lat: number;
    lng: number;
  }) => void;
}

const COORDS_BASE_COMUNAS: Record<string, [number, number]> = {
  Todas: [-35.6751, -71.543],
  // Norte Grande y Chico
  Arica: [-18.4783, -70.3126],
  Putre: [-18.1964, -69.5592],
  Iquique: [-20.2307, -70.1357],
  "Alto Hospicio": [-20.2683, -70.1058],
  Antofagasta: [-23.6509, -70.3975],
  Calama: [-22.4567, -68.9237],
  "San Pedro de Atacama": [-22.9087, -68.1997],
  Copiapó: [-27.3668, -70.3322],
  Caldera: [-27.0669, -70.8199],
  "La Serena": [-29.9027, -71.2519],
  Coquimbo: [-29.9533, -71.3395],
  Ovalle: [-30.6011, -71.1995],
  // Centro y RM
  Valparaíso: [-33.0472, -71.6127],
  "Viña del Mar": [-33.0153, -71.55],
  Quilpué: [-33.0475, -71.4425],
  Olmué: [-32.9964, -71.1864],
  Santiago: [-33.4489, -70.6693],
  Macul: [-33.4892, -70.6012],
  Providencia: [-33.4289, -70.611],
  "Las Condes": [-33.4103, -70.5669],
  Vitacura: [-33.394, -70.578],
  "Ñuñoa": [-33.4569, -70.5975],
  "La Florida": [-33.5227, -70.5982],
  "Puente Alto": [-33.6117, -70.5758],
  Maipú: [-33.5106, -70.7573],
  "Quinta Normal": [-33.438, -70.692],
  Huechuraba: [-33.3746, -70.6356],
  "Colina / Chicureo": [-33.285, -70.658],
  Colina: [-33.202, -70.675],
  Pirque: [-33.6333, -70.55],
  "San José de Maipo": [-33.6417, -70.3522],
  "La Reina": [-33.444, -70.543],
  "Lo Barnechea": [-33.352, -70.517],
  Peñalolén: [-33.486, -70.533],
  "La Pintana": [-33.583, -70.634],
  "Cerro Navia": [-33.422, -70.734],
  "Lo Espejo": [-33.522, -70.688],
  Rancagua: [-34.1708, -70.7444],
  Pichilemu: [-34.3854, -72.0053],
  Talca: [-35.4264, -71.6554],
  Curicó: [-34.9828, -71.2394],
  Molina: [-35.114, -71.282],
  Chillán: [-36.6063, -72.1034],
  // Sur y Extremo Austral (hasta Tierra del Fuego / Puerto Williams)
  Concepción: [-36.8201, -73.0444],
  Talcahuano: [-36.7249, -73.1168],
  "Los Ángeles": [-37.4689, -72.3527],
  Temuco: [-38.7359, -72.5904],
  Villarrica: [-39.2857, -72.2279],
  Pucón: [-39.2822, -71.9543],
  Valdivia: [-39.8142, -73.2459],
  Osorno: [-40.5739, -73.1335],
  "Puerto Montt": [-41.4693, -72.9424],
  "Puerto Varas": [-41.3167, -72.9833],
  Castro: [-42.4721, -73.7732],
  Ancud: [-41.8697, -73.8282],
  Coyhaique: [-45.5752, -72.0662],
  "Puerto Aysén": [-45.4039, -72.6914],
  "Punta Arenas": [-53.1638, -70.9171],
  "Puerto Natales": [-51.7236, -72.4875],
  Porvenir: [-53.2956, -70.3686],
  "Puerto Williams": [-54.9333, -67.6167],
};

const CAPITAL_POR_REGION: Record<string, string> = {
  "Arica y Parinacota": "Arica",
  "Tarapacá": "Iquique",
  "Antofagasta": "Antofagasta",
  "Atacama": "Copiapó",
  "Coquimbo": "La Serena",
  "Valparaíso": "Viña del Mar",
  "Metropolitana de Santiago": "Santiago",
  "O'Higgins": "Rancagua",
  "Maule": "Talca",
  "Ñuble": "Chillán",
  "Biobío": "Concepción",
  "La Araucanía": "Temuco",
  "Los Ríos": "Valdivia",
  "Los Lagos": "Puerto Montt",
  "Aysén": "Coyhaique",
  "Magallanes": "Punta Arenas",
};

export default function MapaChile({
  comunaActiva,
  regionActiva,
  lugaresLocales,
  onLugaresOSMDetectados,
  onAgregarLugarDesdeMapa,
}: Props) {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);

  const [plazasOSM, setPlazasOSM] = useState<LugarMapa[]>([]);
  const [cargandoOSM, setCargandoOSM] = useState<boolean>(false);
  const [infoEstado, setInfoEstado] = useState<string>("");

  useEffect(() => {
    const id = "leaflet-css-cdn";
    if (!document.getElementById(id)) {
      const link = document.createElement("link");
      link.id = id;
      link.rel = "stylesheet";
      link.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
      document.head.appendChild(link);
    }
  }, []);

  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return;

    const map = L.map(mapContainerRef.current, {
      center: COORDS_BASE_COMUNAS.Todas,
      zoom: 4,
      scrollWheelZoom: true,
    });

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "&copy; OpenStreetMap",
      maxZoom: 19,
    }).addTo(map);

    const layer = L.layerGroup().addTo(map);
    mapInstanceRef.current = map;
    markersLayerRef.current = layer;

    setTimeout(() => {
      map.invalidateSize();
    }, 200);

    return () => {
      map.remove();
      mapInstanceRef.current = null;
      markersLayerRef.current = null;
    };
  }, []);

  const cargarLugaresChileOSM = async (comuna: string, region: string) => {
    const esNacionalCompleto = comuna === "Todas" && region === "Todas";
    const targetComuna =
      comuna !== "Todas"
        ? comuna
        : region !== "Todas"
        ? CAPITAL_POR_REGION[region] || "Santiago"
        : "Santiago";

    setCargandoOSM(true);
    setInfoEstado(
      esNacionalCompleto
        ? "Mostrando Chile completo (Arica a Tierra del Fuego / Puerto Williams)..."
        : `Cargando plazas, trekking, restaurantes y locales en ${targetComuna}...`
    );

    try {
      let center = COORDS_BASE_COMUNAS[targetComuna];

      if (!center) {
        const nomRes = await fetch(
          `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(
            `${targetComuna}, ${region !== "Todas" ? region + "," : ""} Chile`
          )}`
        );
        const nomData = await nomRes.json();
        if (Array.isArray(nomData) && nomData.length > 0) {
          center = [parseFloat(nomData[0].lat), parseFloat(nomData[0].lon)];
        }
      }

      if (!center) center = [-33.4489, -70.6693];

      if (mapInstanceRef.current) {
        if (esNacionalCompleto) {
          mapInstanceRef.current.setView([-36.5, -71.5], 4);
        } else {
          mapInstanceRef.current.setView(center, 13);
        }
      }

      const [lat, lng] = center;
      const overpassQuery = `
        [out:json][timeout:16];
        (
          node["leisure"~"park|playground|nature_reserve|amusement_arcade|sports_centre"](around:5500,${lat},${lng});
          way["leisure"~"park|playground|nature_reserve|amusement_arcade|sports_centre"](around:5500,${lat},${lng});
          node["natural"="peak"](around:9000,${lat},${lng});
          node["tourism"~"viewpoint|theme_park"](around:7000,${lat},${lng});
          node["amenity"~"restaurant|cafe|fast_food|ice_cream"](around:3500,${lat},${lng});
          node["shop"~"bakery|confectionery"](around:3500,${lat},${lng});
        );
        out center 120;
      `;

      const ovRes = await fetch("https://overpass-api.de/api/interpreter", {
        method: "POST",
        body: `data=${encodeURIComponent(overpassQuery)}`,
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
      });

      if (!ovRes.ok) throw new Error("Overpass no disponible");
      const ovData = await ovRes.json();

      const nuevos: LugarMapa[] = [];
      const paraLista: Array<{
        id: string;
        nombre: string;
        comuna: string;
        categoria: CategoriaMapa;
        lat: number;
        lng: number;
      }> = [];
      const vistos = new Set<string>();

      for (const el of ovData?.elements || []) {
        const elLat = el.lat ?? el.center?.lat;
        const elLng = el.lon ?? el.center?.lon;
        if (!elLat || !elLng) continue;

        const tags = el.tags || {};
        let cat: CategoriaMapa = "plaza";

        if (
          tags.natural === "peak" ||
          tags.leisure === "nature_reserve" ||
          tags.tourism === "viewpoint"
        ) {
          cat = "trekking";
        } else if (tags.amenity === "restaurant") {
          cat = "restaurante";
        } else if (
          tags.amenity === "cafe" ||
          tags.amenity === "fast_food" ||
          tags.amenity === "ice_cream" ||
          tags.shop === "bakery" ||
          tags.shop === "confectionery"
        ) {
          cat = "comida";
        } else if (
          tags.leisure === "playground" ||
          tags.leisure === "amusement_arcade" ||
          tags.tourism === "theme_park"
        ) {
          cat = "juegos";
        } else {
          cat = "plaza";
        }

        const nombre =
          tags.name ||
          (cat === "trekking"
            ? `Cerro / Mirador (${targetComuna})`
            : cat === "restaurante"
            ? `Restaurante (${targetComuna})`
            : cat === "comida"
            ? `Café / Local Comida (${targetComuna})`
            : cat === "juegos"
            ? `Zona de Juegos (${targetComuna})`
            : `Plaza / Parque (${targetComuna})`);

        const key = `${nombre.toLowerCase()}-${elLat.toFixed(3)}`;
        if (vistos.has(key)) continue;
        vistos.add(key);

        const id = `osm-${el.type}-${el.id}`;
        nuevos.push({
          id,
          nombre,
          comuna: targetComuna,
          categoria: cat,
          lat: elLat,
          lng: elLng,
          desdeOSM: true,
        });

        if (tags.name) {
          paraLista.push({
            id,
            nombre,
            comuna: targetComuna,
            categoria: cat,
            lat: elLat,
            lng: elLng,
          });
        }
      }

      setPlazasOSM(nuevos);
      if (paraLista.length > 0 && onLugaresOSMDetectados) {
        onLugaresOSMDetectados(paraLista);
      }

      setInfoEstado(
        esNacionalCompleto
          ? `Todo Chile visible (Arica a Tierra del Fuego) + ${nuevos.length} sitios en ${targetComuna}`
          : `${nuevos.length} sitios cargados en ${targetComuna}`
      );
    } catch {
      setInfoEstado(`Mostrando sitios guardados de ${targetComuna}`);
    } finally {
      setCargandoOSM(false);
    }
  };

  useEffect(() => {
    cargarLugaresChileOSM(comunaActiva, regionActiva);
  }, [comunaActiva, regionActiva]);

  useEffect(() => {
    const layer = markersLayerRef.current;
    if (!layer) return;
    layer.clearLayers();

    const todos = [
      ...lugaresLocales.map((l) => {
        const fallback = COORDS_BASE_COMUNAS[l.comuna] || [-33.4489, -70.6693];
        return {
          ...l,
          lat: l.lat ?? fallback[0],
          lng: l.lng ?? fallback[1],
        };
      }),
      ...plazasOSM,
    ];

    todos.forEach((lugar) => {
      if (!lugar.lat || !lugar.lng) return;
      const cat = lugar.categoria;
      const color =
        cat === "trekking"
          ? "#059669"
          : cat === "playa"
          ? "#0284C7"
          : cat === "rio_lago"
          ? "#2563EB"
          : cat === "camping"
          ? "#65A30D"
          : cat === "restaurante"
          ? "#E11D48"
          : cat === "comida"
          ? "#D97706"
          : cat === "juegos"
          ? "#7C3AED"
          : lugar.desdeOSM
          ? "#0EA5E9"
          : "#6D28D9";

      const marker = L.circleMarker([lugar.lat, lugar.lng], {
        radius: lugar.desdeOSM ? 6.5 : 8.5,
        fillColor: color,
        color: "#FFFFFF",
        weight: 2,
        opacity: 1,
        fillOpacity: 0.92,
      });

      const badge =
        cat === "trekking"
          ? `<span style="font-size:10px;background:#D1FAE5;color:#065F46;padding:2px 6px;border-radius:999px;font-weight:700;">⛰️ Trekking / Naturaleza</span>`
          : cat === "playa"
          ? `<span style="font-size:10px;background:#E0F2FE;color:#075985;padding:2px 6px;border-radius:999px;font-weight:700;">🏖️ Playa Familiar</span>`
          : cat === "rio_lago"
          ? `<span style="font-size:10px;background:#DBEAFE;color:#1E40AF;padding:2px 6px;border-radius:999px;font-weight:700;">🌊 Río / Lago</span>`
          : cat === "camping"
          ? `<span style="font-size:10px;background:#ECFCCB;color:#3F6212;padding:2px 6px;border-radius:999px;font-weight:700;">⛺ Camping</span>`
          : cat === "restaurante"
          ? `<span style="font-size:10px;background:#FFE4E6;color:#9F1239;padding:2px 6px;border-radius:999px;font-weight:700;">🍽️ Restaurante</span>`
          : cat === "comida"
          ? `<span style="font-size:10px;background:#FEF3C7;color:#92400E;padding:2px 6px;border-radius:999px;font-weight:700;">🥐 Tienda Comida / Café</span>`
          : cat === "juegos"
          ? `<span style="font-size:10px;background:#F3E8FF;color:#6B21A8;padding:2px 6px;border-radius:999px;font-weight:700;">🎠 Juegos</span>`
          : `<span style="font-size:10px;background:#E0F2FE;color:#0369A1;padding:2px 6px;border-radius:999px;font-weight:700;">🌳 Plaza / Parque</span>`;

      marker.bindPopup(`
        <div style="min-width:190px;font-family:sans-serif;">
          ${badge}
          <div style="font-weight:800;font-size:13px;margin-top:4px;color:#0F172A;">${lugar.nombre}</div>
          <div style="font-size:11px;color:#475569;margin-top:2px;">📍 ${lugar.comuna}, Chile</div>
          <a href="https://www.google.com/maps/search/${encodeURIComponent(
            `${lugar.nombre} ${lugar.comuna} Chile`
          )}" target="_blank" rel="noreferrer" style="display:inline-block;margin-top:6px;font-size:11px;font-weight:700;color:#2563EB;text-decoration:underline;">
            Ver en Google Maps ↗
          </a>
        </div>
      `);

      marker.addTo(layer);
    });
  }, [lugaresLocales, plazasOSM]);

  return (
    <div className="bg-white rounded-2xl border border-cyan-200 overflow-hidden shadow-xs">
      <div className="px-4 py-2.5 bg-gradient-to-r from-cyan-50 via-emerald-50 to-purple-50 border-b border-cyan-100 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-extrabold text-slate-800">
          <MapPin className="w-4 h-4 text-[#06B6D4]" />
          <span>Mapa Nacional de Chile (Arica a Tierra del Fuego)</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[11px] font-semibold text-slate-600">{infoEstado}</span>
          <button
            type="button"
            onClick={() => cargarLugaresChileOSM(comunaActiva, regionActiva)}
            disabled={cargandoOSM}
            className="inline-flex items-center gap-1 rounded-lg bg-white border border-cyan-200 px-2.5 py-1 text-[11px] font-bold text-cyan-800 hover:bg-cyan-50 cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`w-3 h-3 ${cargandoOSM ? "animate-spin" : ""}`} />
            {cargandoOSM ? "Buscando..." : "Actualizar"}
          </button>
        </div>
      </div>

      <div ref={mapContainerRef} className="w-full h-[300px] sm:h-[360px] bg-slate-100 z-0" />

      <div className="px-3 py-2 bg-white border-t border-slate-100 flex flex-wrap items-center gap-3 text-[11px] font-semibold text-slate-600">
        <span className="inline-flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-[#0EA5E9]" /> Plazas</span>
        <span className="inline-flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-[#059669]" /> Trekking</span>
        <span className="inline-flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-[#0284C7]" /> Playas</span>
        <span className="inline-flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-[#2563EB]" /> Ríos y Lagos</span>
        <span className="inline-flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-[#65A30D]" /> Camping</span>
        <span className="inline-flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-[#E11D48]" /> Restaurantes</span>
        <span className="inline-flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-[#D97706]" /> Comida/Cafés</span>
        <span className="inline-flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-[#7C3AED]" /> Juegos</span>
      </div>

      {plazasOSM.length > 0 && (
        <div className="p-3 bg-slate-50 border-t border-slate-200 space-y-2">
          <p className="text-[11px] font-extrabold text-slate-700">
            Sitios detectados en {comunaActiva !== "Todas" ? comunaActiva : regionActiva !== "Todas" ? regionActiva : "Chile"} (toca uno para fijarlo o puntuarlo):
          </p>
          <div className="flex gap-2 overflow-x-auto pb-1">
            {plazasOSM.slice(0, 18).map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() =>
                  onAgregarLugarDesdeMapa?.({
                    nombre: p.nombre,
                    comuna: p.comuna,
                    categoria: (p.categoria as CategoriaMapa) || "plaza",
                    lat: p.lat || -33.45,
                    lng: p.lng || -70.66,
                  })
                }
                className={`shrink-0 inline-flex items-center gap-1 rounded-xl bg-white border px-2.5 py-1.5 text-[11px] font-bold text-slate-800 cursor-pointer ${
                  p.categoria === "trekking"
                    ? "border-emerald-300 hover:bg-emerald-50"
                    : "border-cyan-200 hover:bg-cyan-50"
                }`}
              >
                {p.categoria === "trekking" ? (
                  <Mountain className="w-3 h-3 text-emerald-600" />
                ) : (
                  <Plus className="w-3 h-3 text-cyan-600" />
                )}
                {p.nombre}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

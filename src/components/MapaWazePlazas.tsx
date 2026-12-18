"use client";

import React, { useEffect, useRef, useState } from "react";
import L from "leaflet";
import { MapPin, Navigation, RefreshCw, Plus, X, Clock, LocateFixed } from "lucide-react";

export type TipoReporteWaze =
  | "tranquila_familiar"
  | "carabineros"
  | "seguridad_municipal"
  | "plaza_limpia"
  | "plaza_sucia"
  | "gente_tomando"
  | "ambulantes"
  | "situacion_calle";

export interface ReporteWaze {
  id: string;
  tipo: TipoReporteWaze;
  lat: number;
  lng: number;
  comuna: string;
  detalle?: string;
  autor: string;
  timestamp: number;
}

export const CATALOGO_WAZE: Array<{
  tipo: TipoReporteWaze;
  label: string;
  short: string;
  emoji: string;
  color: string;
  bg: string;
  grupo: "seguridad" | "limpieza" | "entorno";
}> = [
  { tipo: "tranquila_familiar", label: "Ambiente familiar", short: "Tranquila", emoji: "👨‍👩‍👧", color: "#0F766E", bg: "#ECFDF5", grupo: "seguridad" },
  { tipo: "carabineros", label: "Carabineros", short: "Carabineros", emoji: "👮", color: "#1D4ED8", bg: "#EFF6FF", grupo: "seguridad" },
  { tipo: "seguridad_municipal", label: "Seguridad ciudadana", short: "Seg. Muni", emoji: "🛡️", color: "#4F46E5", bg: "#EEF2FF", grupo: "seguridad" },
  { tipo: "plaza_limpia", label: "Plaza limpia", short: "Limpia", emoji: "✨", color: "#059669", bg: "#ECFDF5", grupo: "limpieza" },
  { tipo: "plaza_sucia", label: "Plaza sucia", short: "Sucia", emoji: "🗑️", color: "#B45309", bg: "#FEF3C7", grupo: "limpieza" },
  { tipo: "gente_tomando", label: "Gente tomando", short: "Tomando", emoji: "🍺", color: "#DC2626", bg: "#FEF2F2", grupo: "entorno" },
  { tipo: "ambulantes", label: "Vendedores ambulantes", short: "Ambulantes", emoji: "🛒", color: "#EA580C", bg: "#FFF7ED", grupo: "entorno" },
  { tipo: "situacion_calle", label: "Personas en situación de calle", short: "Sit. calle", emoji: "⛺", color: "#7C3AED", bg: "#F5F3FF", grupo: "entorno" },
];

interface Props {
  reportes: ReporteWaze[];
  comunaActiva: string;
  onNuevoReporte: (data: {
    tipo: TipoReporteWaze;
    lat: number;
    lng: number;
    comuna: string;
    detalle?: string;
  }) => Promise<void> | void;
  onRefrescar?: () => void;
}

const COORDS_CHILE_WAZE: Record<string, [number, number]> = {
  Todas: [-33.4489, -70.6693],
  Arica: [-18.4783, -70.3126],
  Iquique: [-20.2307, -70.1357],
  Antofagasta: [-23.6509, -70.3975],
  Calama: [-22.4567, -68.9237],
  Copiapó: [-27.3668, -70.3322],
  "La Serena": [-29.9027, -71.2519],
  Coquimbo: [-29.9533, -71.3395],
  Ovalle: [-30.6011, -71.1995],
  "Viña del Mar": [-33.0153, -71.55],
  Valparaíso: [-33.0472, -71.6127],
  Concón: [-32.9277, -71.5194],
  Santiago: [-33.4489, -70.6693],
  "Las Condes": [-33.4106, -70.567],
  Providencia: [-33.4314, -70.6093],
  Ñuñoa: [-33.4569, -70.5978],
  Macul: [-33.489, -70.597],
  Maipú: [-33.5105, -70.7573],
  "La Florida": [-33.5227, -70.5983],
  "Puente Alto": [-33.6117, -70.5758],
  Rancagua: [-34.1708, -70.7444],
  Talca: [-35.4264, -71.6554],
  Concepción: [-36.8201, -73.0444],
  Temuco: [-38.7359, -72.5904],
  Valdivia: [-39.8142, -73.2459],
  "Puerto Varas": [-41.3195, -72.9854],
  "Puerto Montt": [-41.4693, -72.9424],
  "Punta Arenas": [-53.1638, -70.9171],
};

function tiempoHace(ts: number): string {
  const mins = Math.max(0, Math.floor((Date.now() - ts) / 60000));
  if (mins < 1) return "Ahora mismo";
  if (mins < 60) return `Hace ${mins} min`;
  const hrs = Math.floor(mins / 60);
  const rest = mins % 60;
  return rest > 0 ? `Hace ${hrs} h ${rest} m` : `Hace ${hrs} h`;
}

function crearIconoPersonita(emoji: string, color: string, label: string, esUsuario = false) {
  const ring = esUsuario
    ? `<span style="position:absolute;inset:-7px;border-radius:9999px;border:3px solid ${color};opacity:0.55;animation:sp-pulse 1.5s infinite;"></span>`
    : `<span style="position:absolute;inset:-4px;border-radius:9999px;border:2px solid ${color};opacity:0.35;animation:sp-pulse 2.6s infinite;"></span>`;
  return L.divIcon({
    className: "safeplay-waze-personita",
    html: `
      <div style="position:relative;display:flex;flex-direction:column;align-items:center;transform:translate(-50%,-88%);">
        <div style="position:relative;width:${esUsuario ? 42 : 36}px;height:${esUsuario ? 42 : 36}px;border-radius:9999px;background:#ffffff;border:3px solid ${color};box-shadow:0 6px 14px rgba(15,23,42,0.25);display:flex;align-items:center;justify-content:center;font-size:${esUsuario ? 21 : 18}px;line-height:1;">
          ${ring}
          <span>${emoji}</span>
        </div>
        <div style="margin-top:2px;background:${color};color:#fff;font-size:9px;font-weight:800;padding:1px 6px;border-radius:9999px;white-space:nowrap;box-shadow:0 2px 6px rgba(0,0,0,0.22);">
          ${label}
        </div>
        <div style="width:0;height:0;border-left:5px solid transparent;border-right:5px solid transparent;border-top:6px solid ${color};margin-top:-1px;"></div>
      </div>
    `,
    iconSize: [0, 0],
    iconAnchor: [0, 0],
  });
}

export default function MapaWazePlazas({ reportes, comunaActiva, onNuevoReporte, onRefrescar }: Props) {
  const mapDivRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layerRef = useRef<L.LayerGroup | null>(null);
  const userMarkerRef = useRef<L.Marker | null>(null);
  const accuracyCircleRef = useRef<L.Circle | null>(null);
  const pendingMarkerRef = useRef<L.Marker | null>(null);
  const watchIdRef = useRef<number | null>(null);
  const primerFixRef = useRef<boolean>(false);
  const seguirGPSRef = useRef<boolean>(true);

  const [filtroTipo, setFiltroTipo] = useState<string>("todos");
  const [miUbicacion, setMiUbicacion] = useState<[number, number] | null>(null);
  const [precisionGps, setPrecisionGps] = useState<number | null>(null);
  const [seguirGPS, setSeguirGPS] = useState<boolean>(true);
  const [estadoGps, setEstadoGps] = useState<"conectando" | "activo" | "denegado" | "no_soportado">("conectando");
  const [puntoElegido, setPuntoElegido] = useState<[number, number] | null>(null);
  const [mostrarPanelReporte, setMostrarPanelReporte] = useState(false);
  const [tipoSel, setTipoSel] = useState<TipoReporteWaze>("tranquila_familiar");
  const [detalleSel, setDetalleSel] = useState("");
  const [enviando, setEnviando] = useState(false);

  // Sync ref for watchPosition callback
  useEffect(() => {
    seguirGPSRef.current = seguirGPS;
  }, [seguirGPS]);

  // Inject pulsing keyframe once
  useEffect(() => {
    if (typeof document === "undefined") return;
    if (document.getElementById("sp-waze-style")) return;
    const style = document.createElement("style");
    style.id = "sp-waze-style";
    style.innerHTML = `
      @keyframes sp-pulse {
        0% { transform: scale(0.95); opacity: 0.7; }
        70% { transform: scale(1.45); opacity: 0; }
        100% { transform: scale(1.45); opacity: 0; }
      }
      .safeplay-waze-personita { background: transparent !important; border: none !important; }
    `;
    document.head.appendChild(style);
  }, []);

  // Init Leaflet map once (starts closer instead of tiny far Chile)
  useEffect(() => {
    if (!mapDivRef.current || mapRef.current) return;
    const inicio = COORDS_CHILE_WAZE[comunaActiva] || COORDS_CHILE_WAZE.Santiago;
    const zoomInicial = 15;

    const map = L.map(mapDivRef.current, {
      center: inicio,
      zoom: zoomInicial,
      zoomControl: true,
    });

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "&copy; OpenStreetMap",
      maxZoom: 19,
    }).addTo(map);

    layerRef.current = L.layerGroup().addTo(map);

    // If user drags map manually, pause follow mode so they can explore freely
    map.on("dragstart", () => {
      setSeguirGPS(false);
    });

    map.on("click", (e: L.LeafletMouseEvent) => {
      const coords: [number, number] = [e.latlng.lat, e.latlng.lng];
      setPuntoElegido(coords);
      setMostrarPanelReporte(true);
    });

    mapRef.current = map;
    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, []);

  // Auto-start CONTINUOUS GPS tracking (watchPosition) like Waze!
  const iniciarSeguimientoGPS = () => {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      setEstadoGps("no_soportado");
      return;
    }
    if (watchIdRef.current !== null) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
    setEstadoGps("conectando");
    setSeguirGPS(true);
    watchIdRef.current = navigator.geolocation.watchPosition(
      (pos) => {
        const coords: [number, number] = [pos.coords.latitude, pos.coords.longitude];
        setMiUbicacion(coords);
        setPrecisionGps(Math.round(pos.coords.accuracy || 0));
        setEstadoGps("activo");

        if (mapRef.current && seguirGPSRef.current) {
          if (!primerFixRef.current) {
            primerFixRef.current = true;
            // First GPS lock: zoom right into street/plaza level like Waze!
            mapRef.current.setView(coords, 17, { animate: true });
          } else {
            // Subsequent movements while walking: glide smoothly with the user
            mapRef.current.panTo(coords, { animate: true, duration: 0.6 });
          }
        }
      },
      () => {
        setEstadoGps("denegado");
      },
      {
        enableHighAccuracy: true,
        maximumAge: 3000,
        timeout: 12000,
      }
    );
  };

  useEffect(() => {
    iniciarSeguimientoGPS();
    return () => {
      if (watchIdRef.current !== null && typeof navigator !== "undefined" && navigator.geolocation) {
        navigator.geolocation.clearWatch(watchIdRef.current);
        watchIdRef.current = null;
      }
    };
  }, []);

  // Render live report personita markers
  useEffect(() => {
    if (!layerRef.current) return;
    layerRef.current.clearLayers();
    const filtrados = filtroTipo === "todos" ? reportes : reportes.filter((r) => r.tipo === filtroTipo);

    filtrados.forEach((rep) => {
      const meta = CATALOGO_WAZE.find((c) => c.tipo === rep.tipo) || CATALOGO_WAZE[0];
      const marker = L.marker([rep.lat, rep.lng], {
        icon: crearIconoPersonita(meta.emoji, meta.color, meta.short),
      });
      marker.bindPopup(`
        <div style="font-family:system-ui,sans-serif;min-width:170px;line-height:1.35;">
          <div style="font-weight:800;font-size:13px;color:#1E1B4B;">${meta.emoji} ${meta.label}</div>
          <div style="font-size:11px;color:#475569;margin-top:2px;">📍 ${rep.comuna || "Chile"} · ${tiempoHace(rep.timestamp)}</div>
          ${rep.detalle ? `<div style="font-size:11px;color:#0f172a;margin-top:4px;padding:4px 6px;background:#f1f5f9;border-radius:6px;">${rep.detalle.replace(/</g, "&lt;")}</div>` : ""}
          <div style="font-size:10px;color:#64748b;margin-top:4px;">Reportado por ${rep.autor} · expira en 2 h</div>
        </div>
      `);
      marker.addTo(layerRef.current!);
    });
  }, [reportes, filtroTipo]);

  // Render user avatar ("mini personita") + accuracy circle moving in real time
  useEffect(() => {
    if (!mapRef.current) return;
    if (!miUbicacion) return;

    if (!userMarkerRef.current) {
      userMarkerRef.current = L.marker(miUbicacion, {
        icon: crearIconoPersonita("🧒", "#0F766E", "Tú (GPS)", true),
        zIndexOffset: 1000,
      }).addTo(mapRef.current);
    } else {
      userMarkerRef.current.setLatLng(miUbicacion);
    }

    const radio = precisionGps && precisionGps > 5 && precisionGps < 200 ? precisionGps : 25;
    if (!accuracyCircleRef.current) {
      accuracyCircleRef.current = L.circle(miUbicacion, {
        radius: radio,
        color: "#0F766E",
        fillColor: "#10B981",
        fillOpacity: 0.14,
        weight: 1.5,
      }).addTo(mapRef.current);
    } else {
      accuracyCircleRef.current.setLatLng(miUbicacion);
      accuracyCircleRef.current.setRadius(radio);
    }
  }, [miUbicacion, precisionGps]);

  // Render selected pin preview
  useEffect(() => {
    if (!mapRef.current) return;
    if (pendingMarkerRef.current) {
      pendingMarkerRef.current.remove();
      pendingMarkerRef.current = null;
    }
    if (!puntoElegido || !mostrarPanelReporte) return;
    const meta = CATALOGO_WAZE.find((c) => c.tipo === tipoSel) || CATALOGO_WAZE[0];
    pendingMarkerRef.current = L.marker(puntoElegido, {
      icon: crearIconoPersonita(meta.emoji, "#F97316", "Aquí", true),
    }).addTo(mapRef.current);
  }, [puntoElegido, mostrarPanelReporte, tipoSel]);

  const recentrarEnMi = () => {
    setSeguirGPS(true);
    if (miUbicacion && mapRef.current) {
      mapRef.current.setView(miUbicacion, 17, { animate: true });
    } else {
      iniciarSeguimientoGPS();
    }
  };

  const confirmarReporte = async () => {
    const target =
      puntoElegido ||
      miUbicacion ||
      (mapRef.current
        ? ([mapRef.current.getCenter().lat, mapRef.current.getCenter().lng] as [number, number])
        : [-33.4489, -70.6693]);
    setEnviando(true);
    try {
      await onNuevoReporte({
        tipo: tipoSel,
        lat: Number(target[0].toFixed(5)),
        lng: Number(target[1].toFixed(5)),
        comuna: comunaActiva && comunaActiva !== "Todas" ? comunaActiva : "Chile",
        detalle: detalleSel.trim() || undefined,
      });
      setDetalleSel("");
      setMostrarPanelReporte(false);
      setPuntoElegido(null);
      if (mapRef.current) mapRef.current.setView(target, Math.max(mapRef.current.getZoom(), 16), { animate: true });
    } finally {
      setEnviando(false);
    }
  };

  const filtrados = filtroTipo === "todos" ? reportes : reportes.filter((r) => r.tipo === filtroTipo);

  return (
    <div className="space-y-3">
      {/* Header tipo Waze */}
      <div className="rounded-3xl bg-[#1E1B4B] text-white p-4 shadow-sm space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-300">
              GPS en vivo · todo Chile
            </p>
            <h2 className="text-base font-extrabold leading-tight">
              🧍 Tu plaza en tiempo real
            </h2>
          </div>
          <span
            className={`text-[11px] font-extrabold px-2.5 py-1 rounded-full inline-flex items-center gap-1 ${
              estadoGps === "activo"
                ? "bg-[#10B981] text-white"
                : estadoGps === "conectando"
                ? "bg-amber-500 text-white"
                : "bg-rose-600 text-white"
            }`}
          >
            {estadoGps === "activo"
              ? seguirGPS
                ? "● GPS siguiéndote"
                : "● GPS activo"
              : estadoGps === "conectando"
              ? "◌ Conectando GPS..."
              : "⚠ Activa el GPS"}
          </span>
        </div>
        <p className="text-xs text-indigo-100 leading-snug">
          Igual que Waze: tu <strong>mini personita se mueve contigo mientras caminas</strong> y se acerca a nivel de calle para identificar cada plaza. Toca el mapa o usa <strong>Alertar aquí</strong> para avisar al instante (expira en 2 h).
        </p>
        <div className="flex flex-wrap gap-2 pt-1">
          <button
            type="button"
            onClick={recentrarEnMi}
            className="text-xs font-extrabold bg-white text-[#1E1B4B] hover:bg-emerald-50 px-3 py-1.5 rounded-xl inline-flex items-center gap-1.5 cursor-pointer"
          >
            <LocateFixed className="w-3.5 h-3.5 text-[#0F766E]" />
            Centrar en mí
          </button>
          <button
            type="button"
            onClick={() => {
              if (miUbicacion) {
                setPuntoElegido(miUbicacion);
              } else if (mapRef.current) {
                const c = mapRef.current.getCenter();
                setPuntoElegido([c.lat, c.lng]);
              }
              setMostrarPanelReporte(true);
            }}
            className="text-xs font-extrabold bg-[#F97316] hover:bg-orange-600 text-white px-3.5 py-1.5 rounded-xl inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            Alertar aquí
          </button>
          <button
            type="button"
            onClick={() => {
              setSeguirGPS(false);
              if (mapRef.current) mapRef.current.setView([-35.6751, -71.543], 5, { animate: true });
            }}
            className="text-xs font-bold bg-white/15 hover:bg-white/25 text-white px-3 py-1.5 rounded-xl inline-flex items-center gap-1 cursor-pointer"
          >
            <MapPin className="w-3.5 h-3.5" />
            Ver todo Chile
          </button>
          {onRefrescar && (
            <button
              type="button"
              onClick={onRefrescar}
              className="text-xs font-bold bg-white/15 hover:bg-white/25 text-white px-2.5 py-1.5 rounded-xl inline-flex items-center gap-1 cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
        {estadoGps === "denegado" && (
          <p className="text-[11px] text-amber-200 font-semibold">
            Para que la app camine contigo, permite la ubicación en tu navegador (ícono de candado junto a `safeplay.cl` → Ubicación → Permitir) y toca <strong>Centrar en mí</strong>.
          </p>
        )}
        {estadoGps === "no_soportado" && (
          <p className="text-[11px] text-amber-200 font-semibold">
            Tu navegador no soporta GPS en vivo. Puedes mover el mapa y tocar cualquier plaza para reportar.
          </p>
        )}
      </div>

      {/* Filtros rápidos de mini personitas */}
      <div className="flex gap-1.5 overflow-x-auto pb-1 no-scrollbar">
        <button
          type="button"
          onClick={() => setFiltroTipo("todos")}
          className={`shrink-0 text-[11px] font-extrabold px-3 py-1.5 rounded-full border cursor-pointer ${
            filtroTipo === "todos"
              ? "bg-[#1E1B4B] text-white border-[#1E1B4B]"
              : "bg-white text-slate-700 border-emerald-200"
          }`}
        >
          Todos ({reportes.length})
        </button>
        {CATALOGO_WAZE.map((item) => {
          const cnt = reportes.filter((r) => r.tipo === item.tipo).length;
          return (
            <button
              key={item.tipo}
              type="button"
              onClick={() => setFiltroTipo(item.tipo)}
              className={`shrink-0 text-[11px] font-bold px-2.5 py-1.5 rounded-full border cursor-pointer inline-flex items-center gap-1 ${
                filtroTipo === item.tipo
                  ? "text-white border-transparent"
                  : "bg-white text-slate-700 border-slate-200"
              }`}
              style={filtroTipo === item.tipo ? { backgroundColor: item.color } : undefined}
            >
              <span>{item.emoji}</span>
              <span>{item.short}</span>
              {cnt > 0 && <span className="opacity-85">({cnt})</span>}
            </button>
          );
        })}
      </div>

      {/* Mapa interactivo Leaflet tipo Waze */}
      <div className="relative rounded-3xl overflow-hidden border border-emerald-200 shadow-sm bg-slate-100">
        <div ref={mapDivRef} className="w-full h-[430px] sm:h-[480px] z-0" />
        <div className="absolute top-2.5 left-2.5 z-[400] bg-white/95 backdrop-blur-xs border border-emerald-200 rounded-xl px-2.5 py-1 text-[10px] font-extrabold text-[#1E1B4B] shadow-xs">
          {estadoGps === "activo"
            ? precisionGps
              ? `GPS en vivo (±${precisionGps} m)`
              : "GPS en vivo"
            : "Toca el mapa para poner una alerta"}
        </div>
        {!seguirGPS && estadoGps === "activo" && (
          <button
            type="button"
            onClick={recentrarEnMi}
            className="absolute bottom-3 left-3 z-[400] bg-[#1E1B4B] hover:bg-[#0F766E] text-white text-[11px] font-extrabold px-3 py-2 rounded-full shadow-lg inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Navigation className="w-3.5 h-3.5" />
            Volver a seguirme
          </button>
        )}
        <button
          type="button"
          onClick={() => {
            if (miUbicacion) {
              setPuntoElegido(miUbicacion);
            } else if (mapRef.current) {
              const c = mapRef.current.getCenter();
              setPuntoElegido([c.lat, c.lng]);
            }
            setMostrarPanelReporte(true);
          }}
          className="absolute bottom-3 right-3 z-[400] bg-[#F97316] hover:bg-orange-600 text-white text-xs font-extrabold px-4 py-2.5 rounded-full shadow-lg inline-flex items-center gap-1.5 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Alertar
        </button>
      </div>

      {/* Panel flotante para reportar */}
      {mostrarPanelReporte && (
        <div className="rounded-3xl bg-white border-2 border-[#0F766E] p-4 shadow-md space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-extrabold text-[#1E1B4B]">
              ¿Qué ves en la plaza ahora mismo?
            </h3>
            <button
              type="button"
              onClick={() => {
                setMostrarPanelReporte(false);
                setPuntoElegido(null);
              }}
              className="p-1 rounded-full hover:bg-slate-100 text-slate-600 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {CATALOGO_WAZE.map((item) => (
              <button
                key={item.tipo}
                type="button"
                onClick={() => setTipoSel(item.tipo)}
                className={`rounded-2xl border p-2.5 text-center transition cursor-pointer flex flex-col items-center gap-1 ${
                  tipoSel === item.tipo
                    ? "ring-2 ring-offset-1 font-extrabold"
                    : "bg-slate-50 border-slate-200 hover:bg-white"
                }`}
                style={
                  tipoSel === item.tipo
                    ? { backgroundColor: item.bg, borderColor: item.color, color: item.color }
                    : undefined
                }
              >
                <span className="text-2xl leading-none">{item.emoji}</span>
                <span className="text-[11px] leading-tight text-slate-800">{item.label}</span>
              </button>
            ))}
          </div>
          <input
            type="text"
            value={detalleSel}
            onChange={(e) => setDetalleSel(e.target.value)}
            placeholder="Nota corta opcional (ej: esquina norte, buena iluminación, juegos limpios)..."
            className="w-full rounded-xl border border-emerald-200 px-3 py-2 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0F766E]"
          />
          <div className="flex items-center justify-between gap-2">
            <span className="text-[10px] text-slate-500">
              Visible para todo Chile · se borra solo en 2 h
            </span>
            <button
              type="button"
              disabled={enviando}
              onClick={confirmarReporte}
              className="text-xs font-extrabold bg-[#0F766E] hover:bg-[#115E59] text-white px-4 py-2 rounded-xl cursor-pointer disabled:opacity-50"
            >
              {enviando ? "Publicando..." : "Publicar aviso en vivo"}
            </button>
          </div>
        </div>
      )}

      {/* Lista de avisos activos en las últimas 2 horas */}
      <div className="rounded-3xl bg-white border border-emerald-100 p-4 space-y-2.5">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#1E1B4B] flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-[#0F766E]" />
            Avisos activos (últimas 2 horas)
          </h3>
          <span className="text-[10px] font-bold text-slate-500">{filtrados.length} en pantalla</span>
        </div>
        {filtrados.length === 0 ? (
          <div className="rounded-2xl bg-[#F4F8F6] border border-dashed border-emerald-200 p-4 text-center text-xs text-slate-600">
            Aún no hay avisos en vivo en las últimas 2 horas. <strong>Toca el botón "Alertar"</strong> para poner la primera mini personita en tu ubicación.
          </div>
        ) : (
          <div className="space-y-2">
            {filtrados.slice(0, 20).map((rep) => {
              const meta = CATALOGO_WAZE.find((c) => c.tipo === rep.tipo) || CATALOGO_WAZE[0];
              return (
                <button
                  key={rep.id}
                  type="button"
                  onClick={() => {
                    setSeguirGPS(false);
                    if (mapRef.current) mapRef.current.setView([rep.lat, rep.lng], 17, { animate: true });
                  }}
                  className="w-full text-left rounded-2xl border p-2.5 flex items-center justify-between gap-2.5 hover:shadow-xs transition cursor-pointer"
                  style={{ backgroundColor: meta.bg, borderColor: `${meta.color}40` }}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="w-9 h-9 rounded-full bg-white flex items-center justify-center text-lg border-2 shrink-0" style={{ borderColor: meta.color }}>
                      {meta.emoji}
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs font-extrabold text-slate-900 truncate">{meta.label}</p>
                      <p className="text-[11px] text-slate-600 truncate">
                        📍 {rep.comuna} {rep.detalle ? `· ${rep.detalle}` : ""}
                      </p>
                    </div>
                  </div>
                  <span className="text-[10px] font-extrabold text-slate-600 bg-white px-2 py-1 rounded-full shrink-0 border border-slate-200">
                    {tiempoHace(rep.timestamp)}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

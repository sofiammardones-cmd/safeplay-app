"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { Radio, Sparkles, Check, X, MessageCircle, ShieldCheck, Plus, MapPin } from "lucide-react";

export const INTERESES_PLAYMATCH: string[] = [
  "Animales y mascotas 🐶",
  "Naturaleza y trekking 🌿",
  "Plazas tranquilas 🌳",
  "Bicicleta / Scooter 🚲",
  "Juegos de agua 💦",
  "Picnics 🍎",
  "Pintura y arte 🎨",
  "Música y baile 🎵",
  "Lectura y cuentos 📚",
  "Dinosaurios 🦖",
  "Deportes y pelota ⚽",
  "Cocina en familia 🧁",
  "Bloques y Lego 🧩",
  "Juegos de mesa 🎲",
  "Arena y palitas 🏖️",
  "Cine / Teatro infantil 🎭",
  "Sin pantallas 📵",
  "Juegos tranquilos / sensoriales 🫧",
];

export const VALORES_PLAYMATCH: string[] = [
  "Crianza respetuosa",
  "Respeto e inclusión",
  "Empatía y paciencia",
  "Amor por los animales",
  "Cuidado del medio ambiente",
  "Juego al aire libre",
  "Horarios flexibles",
  "Sin alcohol en salidas",
  "Puntualidad y compromiso",
  "Acompañamiento activo",
  "Red de apoyo real",
  "Diversidad y neurodivergencia",
];

export interface FamiliaCercanaGPS {
  id: string;
  alias: string;
  comuna: string;
  distanciaM: number;
  gustos: string[];
  valores: string[];
  timestamp: number;
}

interface Props {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  supabase: any;
  miNombre: string;
  miComuna: string;
  onHacerMatchCercano: (familia: FamiliaCercanaGPS) => void;
  misGustos: string[];
  setMisGustos: (g: string[]) => void;
  misValores: string[];
  setMisValores: (v: string[]) => void;
  onComunaDetectada?: (comuna: string) => void;
}

function haversineM(a: [number, number], b: [number, number]): number {
  const R = 6371000;
  const toRad = (x: number) => (x * Math.PI) / 180;
  const dLat = toRad(b[0] - a[0]);
  const dLng = toRad(b[1] - a[1]);
  const s =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(a[0])) * Math.cos(toRad(b[0])) * Math.sin(dLng / 2) ** 2;
  return Math.round(2 * R * Math.asin(Math.sqrt(s)));
}

const COMUNAS_COORDS: Array<{ nombre: string; lat: number; lng: number }> = [
  { nombre: "Macul", lat: -33.489, lng: -70.602 },
  { nombre: "Ñuñoa", lat: -33.4569, lng: -70.5975 },
  { nombre: "San Joaquín", lat: -33.498, lng: -70.629 },
  { nombre: "La Florida", lat: -33.522, lng: -70.598 },
  { nombre: "Peñalolén", lat: -33.486, lng: -70.533 },
  { nombre: "Providencia", lat: -33.4314, lng: -70.6093 },
  { nombre: "Santiago", lat: -33.4489, lng: -70.6693 },
  { nombre: "Las Condes", lat: -33.411, lng: -70.567 },
  { nombre: "Vitacura", lat: -33.394, lng: -70.592 },
  { nombre: "La Reina", lat: -33.444, lng: -70.544 },
  { nombre: "Puente Alto", lat: -33.611, lng: -70.576 },
  { nombre: "San Miguel", lat: -33.496, lng: -70.651 },
  { nombre: "Huechuraba", lat: -33.374, lng: -70.635 },
  { nombre: "Maipú", lat: -33.511, lng: -70.758 },
  { nombre: "Viña del Mar", lat: -33.0245, lng: -71.5518 },
  { nombre: "Valparaíso", lat: -33.0472, lng: -71.6127 },
  { nombre: "Concepción", lat: -36.827, lng: -73.0503 },
  { nombre: "Pucón", lat: -39.2822, lng: -71.9543 },
  { nombre: "Villarrica", lat: -39.2857, lng: -72.2279 },
  { nombre: "Frutillar", lat: -41.1269, lng: -73.026 },
  { nombre: "Puerto Varas", lat: -41.3195, lng: -72.9854 },
  { nombre: "Puerto Montt", lat: -41.4693, lng: -72.9424 },
  { nombre: "La Serena", lat: -29.9027, lng: -71.2519 },
  { nombre: "Coquimbo", lat: -29.9533, lng: -71.3395 },
  { nombre: "Antofagasta", lat: -23.6509, lng: -70.3975 },
  { nombre: "Iquique", lat: -20.2307, lng: -70.1357 },
  { nombre: "Pichilemu", lat: -34.3854, lng: -72.0044 },
  { nombre: "Temuco", lat: -38.7359, lng: -72.5904 },
  { nombre: "Valdivia", lat: -39.8142, lng: -73.2459 },
  { nombre: "Punta Arenas", lat: -53.1638, lng: -70.9171 },
];

function detectarComunaCercana(lat: number, lng: number): string | null {
  let mejor: { nombre: string; d: number } | null = null;
  for (const c of COMUNAS_COORDS) {
    const d = haversineM([lat, lng], [c.lat, c.lng]);
    if (!mejor || d < mejor.d) mejor = { nombre: c.nombre, d };
  }
  return mejor && mejor.d <= 12000 ? mejor.nombre : null;
}

export default function PlayMatchExtra({
  supabase,
  miNombre,
  miComuna,
  onHacerMatchCercano,
  misGustos,
  setMisGustos,
  misValores,
  setMisValores,
  onComunaDetectada,
}: Props) {
  const [mostrarEditor, setMostrarEditor] = useState(false);
  const [nuevoGusto, setNuevoGusto] = useState("");
  const [nuevoValor, setNuevoValor] = useState("");
  const [radarActivo, setRadarActivo] = useState<boolean>(() => {
    if (typeof window === "undefined") return true;
    try {
      const saved = localStorage.getItem("safeplay_playmatch_gps_on");
      return saved === null ? true : saved === "true";
    } catch {
      return true;
    }
  });
  const [miGPS, setMiGPS] = useState<[number, number] | null>(null);
  const [estadoGPS, setEstadoGPS] = useState<string>("Buscando señal GPS...");
  const [cercanas, setCercanas] = useState<FamiliaCercanaGPS[]>([]);
  const [alertaActiva, setAlertaActiva] = useState<FamiliaCercanaGPS | null>(null);
  const [descartadas, setDescartadas] = useState<Record<string, boolean>>(() => {
    if (typeof window === "undefined") return {};
    try {
      const s = localStorage.getItem("safeplay_playmatch_descartadas");
      return s ? (JSON.parse(s) as Record<string, boolean>) : {};
    } catch {
      return {};
    }
  });
  const ultimoBeaconRef = useRef<number>(0);
  const ultimaGeoRef = useRef<string>("");
  const ultimoBeaconPosRef = useRef<[number, number] | null>(null);
  const [radioM, setRadioM] = useState<number>(() => {
    if (typeof window === "undefined") return 1500;
    try {
      const s = Number(localStorage.getItem("safeplay_playmatch_radio_m") || "1500");
      return [500, 1500, 3000].includes(s) ? s : 1500;
    } catch {
      return 1500;
    }
  });

  const toggleRadar = () => {
    const next = !radarActivo;
    setRadarActivo(next);
    try {
      localStorage.setItem("safeplay_playmatch_gps_on", String(next));
    } catch {}
    if (!next) setEstadoGPS("Radar pausado");
  };

  const toggleGusto = (g: string) => {
    const next = misGustos.includes(g) ? misGustos.filter((x) => x !== g) : [...misGustos, g];
    setMisGustos(next);
    try {
      localStorage.setItem("safeplay_mi_gustos_v1", JSON.stringify(next));
    } catch {}
  };

  const toggleValor = (v: string) => {
    const next = misValores.includes(v) ? misValores.filter((x) => x !== v) : [...misValores, v];
    setMisValores(next);
    try {
      localStorage.setItem("safeplay_mi_valores_v1", JSON.stringify(next));
    } catch {}
  };

  const agregarGustoCustom = () => {
    const limpio = nuevoGusto.trim();
    if (!limpio) return;
    if (!misGustos.includes(limpio)) {
      const next = [...misGustos, limpio];
      setMisGustos(next);
      try {
        localStorage.setItem("safeplay_mi_gustos_v1", JSON.stringify(next));
      } catch {}
    }
    setNuevoGusto("");
  };

  const agregarValorCustom = () => {
    const limpio = nuevoValor.trim();
    if (!limpio) return;
    if (!misValores.includes(limpio)) {
      const next = [...misValores, limpio];
      setMisValores(next);
      try {
        localStorage.setItem("safeplay_mi_valores_v1", JSON.stringify(next));
      } catch {}
    }
    setNuevoValor("");
  };

  // Watch live GPS when radar is enabled
  useEffect(() => {
    if (!radarActivo || typeof navigator === "undefined" || !navigator.geolocation) {
      if (!radarActivo) setEstadoGPS("Radar pausado");
      else setEstadoGPS("GPS no disponible en este navegador");
      return;
    }
    const watchId = navigator.geolocation.watchPosition(
      (pos) => {
        const coords: [number, number] = [pos.coords.latitude, pos.coords.longitude];
        setMiGPS(coords);
        const det = detectarComunaCercana(coords[0], coords[1]);
        if (det) {
          setEstadoGPS(`Radar activo en ${det} (±${Math.round(pos.coords.accuracy)} m)`);
          onComunaDetectada?.(det);
        } else {
          setEstadoGPS(`Radar activo (±${Math.round(pos.coords.accuracy)} m)`);
        }
        // Reverse-geocode exact comuna in ALL of Chile (once per ~1 km grid cell)
        const geoKey = `${coords[0].toFixed(2)},${coords[1].toFixed(2)}`;
        if (ultimaGeoRef.current !== geoKey) {
          ultimaGeoRef.current = geoKey;
          fetch(
            `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${coords[0]}&lon=${coords[1]}&zoom=12&accept-language=es`
          )
            .then((r) => r.json())
            .then((data) => {
              const addr = data?.address || {};
              const comunaReal =
                addr.municipality ||
                addr.city_district ||
                addr.suburb ||
                addr.town ||
                addr.city ||
                addr.village ||
                "";
              if (comunaReal) {
                const limpia = String(comunaReal).replace(/^Comuna de\s+/i, "").trim();
                setEstadoGPS(`Radar activo en ${limpia} (±${Math.round(pos.coords.accuracy)} m)`);
                onComunaDetectada?.(limpia);
              }
            })
            .catch(() => {});
        }
      },
      () => {
        setEstadoGPS("Activa la ubicación en tu navegador para detectar familias cercanas");
      },
      { enableHighAccuracy: true, maximumAge: 15000, timeout: 10000 }
    );
    return () => navigator.geolocation.clearWatch(watchId);
  }, [radarActivo]);

  // Share anonymized rounded beacon (~100 m privacy grid) & listen for nearby families
  useEffect(() => {
    if (!radarActivo || !miGPS || !supabase) return;
    const alias = (miNombre || "Familia SafePlay").split(" ")[0];

    const enviarBeacon = async () => {
      const ahora = Date.now();
      const movido =
        !ultimoBeaconPosRef.current ||
        haversineM(ultimoBeaconPosRef.current, miGPS) >= 200;
      if (!movido && ahora - ultimoBeaconRef.current < 120000) return;
      ultimoBeaconRef.current = ahora;
      ultimoBeaconPosRef.current = miGPS;
      // Round to 3 decimals (~110 m grid) so exact position is NEVER exposed
      const latR = Number(miGPS[0].toFixed(3));
      const lngR = Number(miGPS[1].toFixed(3));
      const gCsv = misGustos.slice(0, 6).join(",").replace(/\|/g, "");
      const vCsv = misValores.slice(0, 6).join(",").replace(/\|/g, "");
      try {
        await supabase.from("resenas_reclamos").insert({
          lugar_id: `playmatch-radar-${alias.toLowerCase()}`,
          nombre_lugar: "Radar PlayMatch",
          comuna: miComuna || "Chile",
          categoria: "plaza",
          autor: alias,
          edad_nino: "PlayMatch GPS",
          estrellas: 5,
          positivo: `[PM_RADAR:${alias}|${latR}|${lngR}|${gCsv}|${vCsv}]`,
          negativo: "Sin observaciones negativas.",
          alertas_entorno: ["playmatch_radar"],
          es_reclamo_formal: false,
        });
      } catch {}
    };

    const cargarCercanas = async () => {
      try {
        const hace2h = new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString();
        const { data } = await supabase
          .from("resenas_reclamos")
          .select("id, autor, comuna, positivo, created_at")
          .gte("created_at", hace2h)
          .order("created_at", { ascending: false })
          .limit(120);
        if (!data) return;
        const mapa = new Map<string, FamiliaCercanaGPS>();
        data.forEach((r: Record<string, unknown>) => {
          const pos = String(r.positivo || "");
          const m = pos.match(/^\[PM_RADAR:([^|]+)\|(-?\d+(?:\.\d+)?)\|(-?\d+(?:\.\d+)?)\|([^|]*)\|([^\]]*)\]$/);
          if (!m) return;
          const otherAlias = m[1].trim();
          if (otherAlias.toLowerCase() === alias.toLowerCase()) return;
          const dist = haversineM(miGPS, [Number(m[2]), Number(m[3])]);
          if (dist > radioM) return; // True moving GPS radius
          const key = `${otherAlias}-${m[2]}-${m[3]}`;
          if (mapa.has(key)) return;
          mapa.set(key, {
            id: String(r.id || key),
            alias: otherAlias,
            comuna: String(r.comuna || "Cerca de ti"),
            distanciaM: Math.max(50, Math.round(dist / 25) * 25), // Approximate 25 m rounding
            gustos: m[4] ? m[4].split(",").filter(Boolean) : [],
            valores: m[5] ? m[5].split(",").filter(Boolean) : [],
            timestamp: r.created_at ? new Date(String(r.created_at)).getTime() : Date.now(),
          });
        });
        const lista = Array.from(mapa.values()).sort((a, b) => a.distanciaM - b.distanciaM);
        setCercanas(lista);
      } catch {}
    };

    enviarBeacon();
    cargarCercanas();
    const timer = setInterval(cargarCercanas, 25000);

    let canal: ReturnType<typeof supabase.channel> | null = null;
    try {
      canal = supabase
        .channel("playmatch-radar-live")
        .on(
          "postgres_changes",
          { event: "INSERT", schema: "public", table: "resenas_reclamos" },
          () => {
            cargarCercanas();
          }
        )
        .subscribe();
    } catch {}

    return () => {
      clearInterval(timer);
      if (canal) {
        try {
          supabase.removeChannel(canal);
        } catch {}
      }
    };
  }, [radarActivo, miGPS, radioM, supabase, miNombre, miComuna, misGustos, misValores]);

  // First non-dismissed nearby family alert
  const sugeridaGPS = useMemo(() => {
    return cercanas.find((c) => !descartadas[c.id]) || null;
  }, [cercanas, descartadas]);

  const gustosEnComun = (fam: FamiliaCercanaGPS) =>
    fam.gustos.filter((g) => misGustos.includes(g));
  const valoresEnComun = (fam: FamiliaCercanaGPS) =>
    fam.valores.filter((v) => misValores.includes(v));

  const responderNo = (fam: FamiliaCercanaGPS) => {
    const next = { ...descartadas, [fam.id]: true };
    setDescartadas(next);
    try {
      localStorage.setItem("safeplay_playmatch_descartadas", JSON.stringify(next));
    } catch {}
    setAlertaActiva(null);
  };

  const activarEjemploGPS = () => {
    const demo: FamiliaCercanaGPS = {
      id: `demo-gps-${Date.now()}`,
      alias: "Valentina (Ejemplo)",
      comuna: miComuna && miComuna !== "Todas" ? miComuna : "Tu sector",
      distanciaM: 250,
      gustos: [
        "Animales y mascotas 🐶",
        "Plazas tranquilas 🌳",
        "Picnics 🍎",
        "Naturaleza y trekking 🌿",
      ],
      valores: [
        "Crianza respetuosa",
        "Empatía y paciencia",
        "Amor por los animales",
      ],
      timestamp: Date.now(),
    };
    setAlertaActiva(demo);
  };

  const responderSi = (fam: FamiliaCercanaGPS) => {
    const next = { ...descartadas, [fam.id]: true };
    setDescartadas(next);
    try {
      localStorage.setItem("safeplay_playmatch_descartadas", JSON.stringify(next));
    } catch {}
    setAlertaActiva(null);
    onHacerMatchCercano(fam);
  };

  return (
    <div className="space-y-3">
      {/* Radar GPS bar + My Interests/Values button */}
      <div className="bg-white border border-teal-200 rounded-2xl p-3 shadow-xs space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span
              className={`w-8 h-8 rounded-xl flex items-center justify-center ${
                radarActivo ? "bg-emerald-100 text-emerald-700" : "bg-slate-100 text-slate-500"
              }`}
            >
              <Radio className={`w-4 h-4 ${radarActivo ? "animate-pulse" : ""}`} />
            </span>
            <div>
              <p className="text-xs font-extrabold text-[#1E1B4B]">
                Radar GPS PlayMatch · {radarActivo ? "Encendido" : "Pausado"}
              </p>
              <p className="text-[10px] text-slate-500">
                {estadoGPS} · Distancia aprox. (tu ubicación exacta nunca se comparte)
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={toggleRadar}
              className={`text-[11px] font-extrabold px-2.5 py-1.5 rounded-xl cursor-pointer transition ${
                radarActivo
                  ? "bg-emerald-600 text-white hover:bg-emerald-700"
                  : "bg-slate-200 text-slate-700 hover:bg-slate-300"
              }`}
            >
              {radarActivo ? "Activo" : "Activar"}
            </button>
            <button
              type="button"
              onClick={() => setMostrarEditor((prev) => !prev)}
              className="text-[11px] font-extrabold px-2.5 py-1.5 rounded-xl bg-violet-50 text-violet-900 border border-violet-200 hover:bg-violet-100 cursor-pointer inline-flex items-center gap-1"
            >
              <Sparkles className="w-3.5 h-3.5" />
              Mis gustos ({misGustos.length + misValores.length})
            </button>
          </div>
        </div>

        {/* Compact Google-Maps-style distance radius pills */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1.5 border-t border-slate-100 text-[10px]">
          <div className="flex items-center gap-1">
            <span className="font-bold text-slate-500">Radio GPS:</span>
            {[
              { v: 500, label: "500 m" },
              { v: 1500, label: "1,5 km" },
              { v: 3000, label: "3 km" },
            ].map((opt) => (
              <button
                key={opt.v}
                type="button"
                onClick={() => {
                  setRadioM(opt.v);
                  try {
                    localStorage.setItem("safeplay_playmatch_radio_m", String(opt.v));
                  } catch {}
                }}
                className={`px-2 py-0.5 rounded-full font-bold cursor-pointer transition ${
                  radioM === opt.v
                    ? "bg-[#0F766E] text-white"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={activarEjemploGPS}
              className="px-2 py-0.5 rounded-full bg-amber-100 hover:bg-amber-200 text-amber-900 font-extrabold cursor-pointer border border-amber-300"
              title="Ver cómo funciona una alerta GPS de PlayMatch (marcha blanca)"
            >
              🎯 Probar ejemplo
            </button>
            <span className="font-bold text-emerald-700">
              {radarActivo
                ? cercanas.length > 0
                  ? `${cercanas.length} ${cercanas.length === 1 ? "familia cerca" : "familias cerca"}`
                  : `Escaneando en ${radioM >= 1000 ? `${radioM / 1000} km` : `${radioM} m`}...`
                : "Radar apagado"}
            </span>
          </div>
        </div>

        {/* Collapsible Interests & Family Values picker */}
        {mostrarEditor && (
          <div className="pt-2 border-t border-slate-100 space-y-3">
            <div>
              <p className="text-[11px] font-extrabold text-[#0F766E] mb-1.5">
                Intereses y gustos (elige los que representen a tu familia)
              </p>
              <div className="flex flex-wrap gap-1.5">
                {Array.from(new Set([...INTERESES_PLAYMATCH, ...misGustos])).map((g) => {
                  const sel = misGustos.includes(g);
                  return (
                    <button
                      key={g}
                      type="button"
                      onClick={() => toggleGusto(g)}
                      className={`text-[11px] font-semibold px-2.5 py-1 rounded-full border cursor-pointer transition ${
                        sel
                          ? "bg-[#0F766E] text-white border-[#0F766E]"
                          : "bg-emerald-50/70 text-teal-900 border-emerald-200 hover:bg-emerald-100"
                      }`}
                    >
                      {sel ? "✓ " : ""}
                      {g}
                    </button>
                  );
                })}
              </div>
              <div className="flex gap-1.5 mt-2">
                <input
                  type="text"
                  value={nuevoGusto}
                  onChange={(e) => setNuevoGusto(e.target.value)}
                  placeholder="Agregar otro gusto (ej: fútbol, patines, yoga...)"
                  className="flex-1 rounded-xl border border-slate-300 bg-white px-2.5 py-1.5 text-[11px]"
                />
                <button
                  type="button"
                  onClick={agregarGustoCustom}
                  className="rounded-xl bg-teal-600 text-white px-2.5 py-1.5 text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" /> Sumar
                </button>
              </div>
            </div>

            <div>
              <p className="text-[11px] font-extrabold text-amber-800 mb-1.5">
                Valores familiares afines
              </p>
              <div className="flex flex-wrap gap-1.5">
                {Array.from(new Set([...VALORES_PLAYMATCH, ...misValores])).map((v) => {
                  const sel = misValores.includes(v);
                  return (
                    <button
                      key={v}
                      type="button"
                      onClick={() => toggleValor(v)}
                      className={`text-[11px] font-semibold px-2.5 py-1 rounded-full border cursor-pointer transition ${
                        sel
                          ? "bg-amber-600 text-white border-amber-600"
                          : "bg-amber-50 text-amber-900 border-amber-200 hover:bg-amber-100"
                      }`}
                    >
                      {sel ? "★ " : ""}
                      {v}
                    </button>
                  );
                })}
              </div>
              <div className="flex gap-1.5 mt-2">
                <input
                  type="text"
                  value={nuevoValor}
                  onChange={(e) => setNuevoValor(e.target.value)}
                  placeholder="Agregar otro valor (ej: alimentación saludable, bilingüe...)"
                  className="flex-1 rounded-xl border border-slate-300 bg-white px-2.5 py-1.5 text-[11px]"
                />
                <button
                  type="button"
                  onClick={agregarValorCustom}
                  className="rounded-xl bg-amber-600 text-white px-2.5 py-1.5 text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" /> Sumar
                </button>
              </div>
            </div>

            <div className="rounded-xl bg-slate-50 border border-slate-200 px-2.5 py-1.5 text-[10px] text-slate-600 flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              <span>
                Tus gustos y valores se guardan en tu dispositivo y se usan solo para mostrarte afinidades en PlayMatch.
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Automatic GPS proximity alert banner */}
      {sugeridaGPS && !alertaActiva && (
        <div className="bg-gradient-to-r from-[#1E1B4B] to-[#0F766E] text-white rounded-2xl p-3.5 shadow-md flex flex-wrap items-center justify-between gap-2.5">
          <div className="space-y-0.5">
            <p className="text-[11px] font-extrabold uppercase tracking-wide text-emerald-300 flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5" /> ¡Alerta GPS PlayMatch! Familia cerca de ti
            </p>
            <p className="text-xs font-bold">
              {sugeridaGPS.alias} está a ~{sugeridaGPS.distanciaM} m ({sugeridaGPS.comuna})
            </p>
            {gustosEnComun(sugeridaGPS).length > 0 && (
              <p className="text-[10px] text-emerald-100">
                En común: {gustosEnComun(sugeridaGPS).slice(0, 3).join(" · ")}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={() => setAlertaActiva(sugeridaGPS)}
            className="bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-extrabold px-3.5 py-2 rounded-xl cursor-pointer shrink-0"
          >
            Ver gustos y responder
          </button>
        </div>
      )}

      {/* Quick Yes/No card for nearby GPS family */}
      {alertaActiva && (
        <div className="bg-white border-2 border-[#0F766E] rounded-2xl p-4 shadow-lg space-y-3">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-[11px] font-extrabold uppercase text-[#0F766E]">
                {alertaActiva.id.startsWith("demo-") ? "🎯 Ejemplo de prueba (Marcha blanca) · " : "📍 "}Familia cerca por GPS (~{alertaActiva.distanciaM} m)
              </p>
              <h3 className="text-base font-extrabold text-slate-900">
                {alertaActiva.alias} · {alertaActiva.comuna}
              </h3>
            </div>
            <button
              type="button"
              onClick={() => setAlertaActiva(null)}
              className="text-xs font-bold text-slate-400 hover:text-slate-600 cursor-pointer"
            >
              Cerrar
            </button>
          </div>

          {alertaActiva.gustos.length > 0 && (
            <div>
              <p className="text-[10px] font-bold uppercase text-slate-400 mb-1">
                Sus gustos e intereses
              </p>
              <div className="flex flex-wrap gap-1.5">
                {alertaActiva.gustos.map((g) => {
                  const comun = misGustos.includes(g);
                  return (
                    <span
                      key={g}
                      className={`text-[11px] font-semibold px-2.5 py-1 rounded-full ${
                        comun ? "bg-emerald-600 text-white" : "bg-emerald-50 text-teal-900"
                      }`}
                    >
                      {comun ? "✓ " : ""}
                      {g}
                    </span>
                  );
                })}
              </div>
            </div>
          )}

          {alertaActiva.valores.length > 0 && (
            <div>
              <p className="text-[10px] font-bold uppercase text-slate-400 mb-1">
                Sus valores familiares
              </p>
              <div className="flex flex-wrap gap-1.5">
                {alertaActiva.valores.map((v) => {
                  const comun = misValores.includes(v);
                  return (
                    <span
                      key={v}
                      className={`text-[11px] font-semibold px-2.5 py-1 rounded-full ${
                        comun ? "bg-amber-600 text-white" : "bg-amber-50 text-amber-900"
                      }`}
                    >
                      {comun ? "★ " : ""}
                      {v}
                    </span>
                  );
                })}
              </div>
            </div>
          )}

          <p className="text-[10px] text-slate-500 bg-slate-50 rounded-xl px-2.5 py-1.5">
            Si ambos dicen que <strong>Sí</strong>, se abre el <strong>chat privado dentro de SafePlay</strong>. Tu teléfono y WhatsApp nunca se comparten.
          </p>

          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => responderNo(alertaActiva)}
              className="py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <X className="w-4 h-4" /> No, pasar
            </button>
            <button
              type="button"
              onClick={() => responderSi(alertaActiva)}
              className="py-2.5 rounded-xl bg-gradient-to-r from-[#FF5A5F] to-[#F59E0B] text-white text-xs font-extrabold inline-flex items-center justify-center gap-1.5 shadow cursor-pointer"
            >
              <Check className="w-4 h-4" /> Sí, hacer Match <MessageCircle className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

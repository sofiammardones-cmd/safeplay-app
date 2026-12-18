"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import {
  ShieldAlert,
  Radio,
  Volume2,
  VolumeX,
  CheckCircle2,
  Clock,
  MapPin,
  ArrowLeft,
  Lock,
  RefreshCw,
} from "lucide-react";

type EstadoAtencion = "activa" | "en_camino" | "atendida";

interface AlertaMunicipal {
  id: string;
  origen: "waze" | "estado_vivo" | "alerta_seguridad";
  comuna: string;
  lugar: string;
  tipo: string;
  autor: string;
  fechaIso: string;
  lat?: number;
  lng?: number;
}

const ETIQUETAS_TIPO: Record<string, string> = {
  motochorros: "Motochorros",
  portonazo: "Portonazo",
  lanzaso: "Lanzaso",
  robos: "Robos / asalto",
  robo_telefono: "Robo de teléfono",
  suciedad: "Suciedad / vidrios",
  gente_tomando: "Personas tomando / consumo",
  plaza_sucia: "Suciedad / basura",
  sit_calle: "Personas en situación de calle",
  ambulantes: "Vendedores ambulantes",
  carabineros: "Carabineros en el sector",
  seg_muni: "Seguridad Municipal en el sector",
  ciclovia_danada: "Ciclovía dañada",
};

function sonarAlertaCentral() {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const t0 = ctx.currentTime;
    [880, 1174.66, 880].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, t0 + i * 0.16);
      gain.gain.setValueAtTime(0.001, t0 + i * 0.16);
      gain.gain.exponentialRampToValueAtTime(0.14, t0 + i * 0.16 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, t0 + i * 0.16 + 0.15);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t0 + i * 0.16);
      osc.stop(t0 + i * 0.16 + 0.16);
    });
  } catch {}
}

export default function PanelMunicipalPage() {
  const PIN_ADMIN = process.env.NEXT_PUBLIC_ADMIN_PIN || "2026";
  const [accesoOk, setAccesoOk] = useState(false);
  const [pinInput, setPinInput] = useState("");
  const [pinError, setPinError] = useState("");
  const [comunaSel, setComunaSel] = useState("Todas");
  const [sonidoActivo, setSonidoActivo] = useState(true);
  const [alertas, setAlertas] = useState<AlertaMunicipal[]>([]);
  const [cargando, setCargando] = useState(false);
  const [estados, setEstados] = useState<Record<string, EstadoAtencion>>(() => {
    if (typeof window === "undefined") return {};
    try {
      const s = localStorage.getItem("safeplay_panel_muni_estados_v1");
      return s ? (JSON.parse(s) as Record<string, EstadoAtencion>) : {};
    } catch {
      return {};
    }
  });
  const idsPreviosRef = useRef<Set<string>>(new Set());
  const primeraCargaRef = useRef<boolean>(true);

  const marcarEstado = (id: string, estado: EstadoAtencion) => {
    setEstados((prev) => {
      const next = { ...prev, [id]: estado };
      try {
        localStorage.setItem("safeplay_panel_muni_estados_v1", JSON.stringify(next));
      } catch {}
      return next;
    });
  };

  const cargarAlertas = async () => {
    setCargando(true);
    try {
      const lista: AlertaMunicipal[] = [];

      // 1. Live alerts from resenas_reclamos ([WAZE_PLAZA:...] & [ESTADO_VIVO:incidencia])
      const { data: resData } = await supabase
        .from("resenas_reclamos")
        .select("id, comuna, nombre_lugar, autor, positivo, created_at, es_reclamo_formal")
        .order("created_at", { ascending: false })
        .limit(200);

      if (resData) {
        resData.forEach((r: Record<string, unknown>) => {
          const pos = String(r.positivo || "");
          const wm = pos.match(/^\[WAZE_PLAZA:([a-z_]+)\|(-?\d+(?:\.\d+)?)\|(-?\d+(?:\.\d+)?)\]\s*(.*)$/);
          if (wm) {
            const tipoRaw = wm[1];
            if (["tranquila", "plaza_limpia", "ciclovia_buena", "plaza_perros", "sin_plaza_perros"].includes(tipoRaw)) {
              return;
            }
            lista.push({
              id: `res-${String(r.id)}`,
              origen: "waze",
              comuna: String(r.comuna || "Chile"),
              lugar: wm[4]?.trim() || String(r.nombre_lugar || "Punto GPS en mapa"),
              tipo: ETIQUETAS_TIPO[tipoRaw] || tipoRaw,
              autor: String(r.autor || "Comunidad SafePlay"),
              fechaIso: String(r.created_at || new Date().toISOString()),
              lat: Number(wm[2]),
              lng: Number(wm[3]),
            });
            return;
          }
          if (pos.startsWith("[ESTADO_VIVO:incidencia]")) {
            lista.push({
              id: `ev-${String(r.id)}`,
              origen: "estado_vivo",
              comuna: String(r.comuna || "Chile"),
              lugar: String(r.nombre_lugar || "Plaza / Espacio público"),
              tipo: pos.replace("[ESTADO_VIVO:incidencia]", "").trim() || "Incidencia reportada",
              autor: String(r.autor || "Comunidad SafePlay"),
              fechaIso: String(r.created_at || new Date().toISOString()),
            });
          }
        });
      }

      // 2. Also read alertas_seguridad if present
      const { data: segData } = await supabase
        .from("alertas_seguridad")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(100);
      if (segData) {
        segData.forEach((s: Record<string, unknown>) => {
          lista.push({
            id: `seg-${String(s.id || s.created_at)}`,
            origen: "alerta_seguridad",
            comuna: String(s.comuna || "Chile"),
            lugar: String(s.lugar || "Plaza reportada"),
            tipo: String(s.incidente || "Alerta de seguridad"),
            autor: String(s.usuario || "Comunidad SafePlay"),
            fechaIso: String(s.created_at || new Date().toISOString()),
          });
        });
      }

      lista.sort((a, b) => new Date(b.fechaIso).getTime() - new Date(a.fechaIso).getTime());

      // Detect genuinely new alerts to trigger audible chime!
      if (!primeraCargaRef.current && sonidoActivo) {
        const hayNueva = lista.some((a) => !idsPreviosRef.current.has(a.id));
        if (hayNueva) sonarAlertaCentral();
      }
      primeraCargaRef.current = false;
      idsPreviosRef.current = new Set(lista.map((a) => a.id));
      setAlertas(lista);
    } catch {}
    setCargando(false);
  };

  useEffect(() => {
    if (!accesoOk) return;
    cargarAlertas();
    const timer = setInterval(cargarAlertas, 10000);
    let canal: ReturnType<typeof supabase.channel> | null = null;
    try {
      canal = supabase
        .channel("panel-municipal-live")
        .on(
          "postgres_changes",
          { event: "INSERT", schema: "public", table: "resenas_reclamos" },
          () => {
            cargarAlertas();
          }
        )
        .on(
          "postgres_changes",
          { event: "INSERT", schema: "public", table: "alertas_seguridad" },
          () => {
            cargarAlertas();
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [accesoOk, sonidoActivo]);

  const comunasDisponibles = useMemo(() => {
    const set = new Set<string>();
    alertas.forEach((a) => {
      if (a.comuna) set.add(a.comuna);
    });
    return ["Todas", ...Array.from(set).sort((a, b) => a.localeCompare(b, "es"))];
  }, [alertas]);

  const alertasFiltradas = useMemo(() => {
    return comunaSel === "Todas"
      ? alertas
      : alertas.filter((a) => a.comuna.toLowerCase() === comunaSel.toLowerCase());
  }, [alertas, comunaSel]);

  const totalActivas = alertasFiltradas.filter(
    (a) => (estados[a.id] || "activa") === "activa"
  ).length;
  const totalEnCamino = alertasFiltradas.filter(
    (a) => estados[a.id] === "en_camino"
  ).length;

  if (!accesoOk) {
    return (
      <main className="min-h-screen bg-slate-950 text-white flex items-center justify-center p-4">
        <div className="w-full max-w-sm rounded-3xl bg-slate-900 border border-slate-800 p-6 space-y-4 shadow-2xl">
          <div className="flex items-center gap-3">
            <span className="w-11 h-11 rounded-2xl bg-rose-500/20 text-rose-400 flex items-center justify-center">
              <Lock className="w-5 h-5" />
            </span>
            <div>
              <h1 className="text-lg font-extrabold">Panel Central Municipal</h1>
              <p className="text-xs text-slate-400">SafePlay Municipio · Acceso con PIN</p>
            </div>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">
            Vista en tiempo real para demostraciones y centrales de Seguridad Pública en convenio (piloto gratuito 60 días vía Compra Ágil).
          </p>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (pinInput.trim() === PIN_ADMIN) {
                setAccesoOk(true);
                setPinError("");
              } else {
                setPinError("PIN incorrecto. Verifica tu clave de acceso.");
              }
            }}
            className="space-y-3"
          >
            <input
              type="password"
              value={pinInput}
              onChange={(e) => setPinInput(e.target.value)}
              placeholder="Ingresa el PIN municipal"
              className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3 py-2.5 text-sm text-white"
            />
            {pinError && <p className="text-xs text-rose-400 font-semibold">{pinError}</p>}
            <button
              type="submit"
              className="w-full rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-sm py-2.5 cursor-pointer"
            >
              Ingresar al panel en vivo
            </button>
          </form>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-white pt-1"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Volver a SafePlay
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 p-4 sm:p-6">
      <div className="max-w-5xl mx-auto space-y-5">
        <header className="flex flex-wrap items-center justify-between gap-3 bg-slate-900 border border-slate-800 rounded-3xl p-4">
          <div className="flex items-center gap-3">
            <span className="w-11 h-11 rounded-2xl bg-rose-500/20 text-rose-400 flex items-center justify-center shrink-0">
              <Radio className="w-5 h-5 animate-pulse" />
            </span>
            <div>
              <h1 className="text-lg font-extrabold flex items-center gap-2">
                Central SafePlay Municipio
                <span className="text-[10px] font-extrabold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 px-2 py-0.5 rounded-full">
                  EN VIVO
                </span>
              </h1>
              <p className="text-xs text-slate-400">
                Recepción de alertas comunitarias en tiempo real · Sin datos personales sensibles
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={comunaSel}
              onChange={(e) => setComunaSel(e.target.value)}
              className="rounded-xl bg-slate-950 border border-slate-700 px-3 py-2 text-xs font-bold text-white"
            >
              {comunasDisponibles.map((c) => (
                <option key={c} value={c}>
                  {c === "Todas" ? "Todas las comunas" : c}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => setSonidoActivo((v) => !v)}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-extrabold cursor-pointer ${
                sonidoActivo
                  ? "bg-emerald-600 text-white"
                  : "bg-slate-800 text-slate-300 border border-slate-700"
              }`}
            >
              {sonidoActivo ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
              {sonidoActivo ? "Sonido activo" : "Silencio"}
            </button>
            <button
              type="button"
              onClick={cargarAlertas}
              className="inline-flex items-center gap-1 rounded-xl bg-slate-800 hover:bg-slate-700 px-3 py-2 text-xs font-bold cursor-pointer"
              title="Actualizar ahora"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${cargando ? "animate-spin" : ""}`} />
            </button>
            <Link
              href="/"
              className="inline-flex items-center gap-1 rounded-xl bg-slate-800 hover:bg-slate-700 px-3 py-2 text-xs font-bold"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> App
            </Link>
          </div>
        </header>

        <section className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4">
            <p className="text-[11px] font-bold text-slate-400">Total registradas</p>
            <p className="text-2xl font-extrabold text-white mt-1">{alertasFiltradas.length}</p>
          </div>
          <div className="bg-rose-950/50 border border-rose-500/30 rounded-2xl p-4">
            <p className="text-[11px] font-bold text-rose-300">Activas por revisar</p>
            <p className="text-2xl font-extrabold text-rose-400 mt-1">{totalActivas}</p>
          </div>
          <div className="bg-amber-950/40 border border-amber-500/30 rounded-2xl p-4">
            <p className="text-[11px] font-bold text-amber-300">En camino</p>
            <p className="text-2xl font-extrabold text-amber-400 mt-1">{totalEnCamino}</p>
          </div>
          <div className="bg-emerald-950/40 border border-emerald-500/30 rounded-2xl p-4">
            <p className="text-[11px] font-bold text-emerald-300">Comuna vista</p>
            <p className="text-lg font-extrabold text-emerald-300 mt-1 truncate">{comunaSel}</p>
          </div>
        </section>

        <section className="space-y-2.5">
          {alertasFiltradas.length === 0 ? (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 text-center space-y-1">
              <ShieldAlert className="w-8 h-8 text-slate-600 mx-auto" />
              <p className="text-sm font-bold text-slate-300">
                Sin alertas registradas para {comunaSel === "Todas" ? "mostrar" : comunaSel}.
              </p>
              <p className="text-xs text-slate-500">
                Apenas un usuario envíe una alerta desde SafePlay, aparecerá aquí automáticamente.
              </p>
            </div>
          ) : (
            alertasFiltradas.map((a) => {
              const est = estados[a.id] || "activa";
              const fechaTxt = new Date(a.fechaIso).toLocaleString("es-CL", {
                day: "2-digit",
                month: "2-digit",
                hour: "2-digit",
                minute: "2-digit",
              });
              return (
                <article
                  key={a.id}
                  className={`rounded-2xl border p-4 flex flex-wrap items-start justify-between gap-3 ${
                    est === "atendida"
                      ? "bg-slate-900/60 border-slate-800 opacity-70"
                      : est === "en_camino"
                      ? "bg-amber-950/25 border-amber-500/40"
                      : "bg-slate-900 border-rose-500/40"
                  }`}
                >
                  <div className="space-y-1 min-w-[220px] flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full ${
                          est === "atendida"
                            ? "bg-emerald-500/20 text-emerald-300"
                            : est === "en_camino"
                            ? "bg-amber-500/20 text-amber-300"
                            : "bg-rose-500/20 text-rose-300"
                        }`}
                      >
                        {est === "atendida"
                          ? "Atendida"
                          : est === "en_camino"
                          ? "Patrulla en camino"
                          : "Nueva alerta"}
                      </span>
                      <span className="text-xs font-bold text-slate-300">{a.comuna}</span>
                      <span className="text-[11px] text-slate-400 inline-flex items-center gap-1">
                        <Clock className="w-3 h-3" /> {fechaTxt}
                      </span>
                    </div>
                    <h2 className="text-sm font-extrabold text-white">{a.tipo}</h2>
                    <p className="text-xs text-slate-300 inline-flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                      {a.lugar}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    {a.lat !== undefined && a.lng !== undefined && (
                      <a
                        href={`https://www.openstreetmap.org/?mlat=${a.lat}&mlon=${a.lng}#map=17/${a.lat}/${a.lng}`}
                        target="_blank"
                        rel="noreferrer"
                        className="rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold px-3 py-1.5"
                      >
                        Ver punto GPS
                      </a>
                    )}
                    <button
                      type="button"
                      onClick={() => marcarEstado(a.id, "en_camino")}
                      className="rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-xs font-extrabold px-3 py-1.5 cursor-pointer"
                    >
                      En camino
                    </button>
                    <button
                      type="button"
                      onClick={() => marcarEstado(a.id, "atendida")}
                      className="rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-extrabold px-3 py-1.5 inline-flex items-center gap-1 cursor-pointer"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" /> Atendida
                    </button>
                  </div>
                </article>
              );
            })
          )}
        </section>
      </div>
    </main>
  );
}

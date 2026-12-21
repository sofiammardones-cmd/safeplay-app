"use client";

import React, { useEffect, useRef, useState } from "react";
import L from "leaflet";
import {
  MapPin,
  Navigation,
  RefreshCw,
  Plus,
  X,
  Clock,
  LocateFixed,
  Search,
  Bike,
  Footprints,
  TrainFront,
  Utensils,
  Trees,
  ArrowRight,
  CornerUpRight,
  Car,
  Volume2,
  VolumeX,
} from "lucide-react";

export type TipoReporteWaze =
  | "tranquila_familiar"
  | "carabineros"
  | "seguridad_municipal"
  | "plaza_limpia"
  | "plaza_sucia"
  | "gente_tomando"
  | "ambulantes"
  | "situacion_calle"
  | "ciclovia_ok"
  | "ciclovia_mala"
  | "sin_ciclovia"
  | "motochorros"
  | "portonazo"
  | "lanzaso"
  | "robos"
  | "plaza_perros"
  | "sin_plaza_perros"
  | "robo_telefono"
  | "suciedad"
  | "consumo_via_publica";

export type ModoRuta = "pie" | "bici" | "metro" | "auto";

export interface ReporteWaze {
  id: string;
  tipo: TipoReporteWaze;
  lat: number;
  lng: number;
  comuna: string;
  detalle?: string;
  autor: string;
  timestamp: number;
  siCount?: number;
  noCount?: number;
}

interface ResultadoBusqueda {
  display_name: string;
  lat: string;
  lon: string;
  type?: string;
}

interface EstacionMetro {
  nombre: string;
  lat: number;
  lng: number;
  distKm: number;
}

interface PasoNavegacion {
  texto: string;
  lat?: number;
  lng?: number;
  distanciaM?: number;
}

interface RutaInfo {
  modo: ModoRuta;
  minutos: number;
  km: number;
  coords: [number, number][];
  pasos: string[];
  pasosDetalle?: PasoNavegacion[];
  metroOrigen?: EstacionMetro;
  metroDestino?: EstacionMetro;
}

// Estaciones clave de Metro de Santiago (búsqueda instantánea sin depender de internet)
const ESTACIONES_METRO_CL: Array<{ nombre: string; linea: string; lat: number; lng: number }> = [
  // LÍNEA 1 (San Pablo - Los Dominicos) · 27 estaciones
  { nombre: "Metro San Pablo", linea: "L1/L5", lat: -33.4451, lng: -70.7231 },
  { nombre: "Metro Neptuno", linea: "L1", lat: -33.4514, lng: -70.7228 },
  { nombre: "Metro Pajaritos", linea: "L1", lat: -33.4573, lng: -70.7163 },
  { nombre: "Metro Las Rejas", linea: "L1", lat: -33.4573, lng: -70.7061 },
  { nombre: "Metro Ecuador", linea: "L1", lat: -33.4564, lng: -70.6976 },
  { nombre: "Metro San Alberto Hurtado", linea: "L1", lat: -33.4543, lng: -70.6889 },
  { nombre: "Metro Universidad de Santiago", linea: "L1", lat: -33.4525, lng: -70.6819 },
  { nombre: "Metro Estación Central", linea: "L1", lat: -33.4508, lng: -70.6789 },
  { nombre: "Metro Unión Latinoamericana", linea: "L1", lat: -33.4494, lng: -70.6736 },
  { nombre: "Metro República", linea: "L1", lat: -33.4479, lng: -70.668 },
  { nombre: "Metro Los Héroes", linea: "L1/L2", lat: -33.4465, lng: -70.6606 },
  { nombre: "Metro La Moneda", linea: "L1", lat: -33.4461, lng: -70.6562 },
  { nombre: "Metro Universidad de Chile", linea: "L1/L3", lat: -33.4437, lng: -70.6508 },
  { nombre: "Metro Santa Lucía", linea: "L1", lat: -33.4426, lng: -70.6458 },
  { nombre: "Metro Universidad Católica", linea: "L1", lat: -33.4398, lng: -70.6406 },
  { nombre: "Metro Baquedano", linea: "L1/L5", lat: -33.4372, lng: -70.6344 },
  { nombre: "Metro Salvador", linea: "L1", lat: -33.4335, lng: -70.6263 },
  { nombre: "Metro Manuel Montt", linea: "L1", lat: -33.4288, lng: -70.6194 },
  { nombre: "Metro Pedro de Valdivia", linea: "L1", lat: -33.4253, lng: -70.6143 },
  { nombre: "Metro Los Leones", linea: "L1/L6", lat: -33.4216, lng: -70.6097 },
  { nombre: "Metro Tobalaba", linea: "L1/L4", lat: -33.4184, lng: -70.6016 },
  { nombre: "Metro El Golf", linea: "L1", lat: -33.4163, lng: -70.596 },
  { nombre: "Metro Alcántara", linea: "L1", lat: -33.4152, lng: -70.5897 },
  { nombre: "Metro Escuela Militar", linea: "L1", lat: -33.4143, lng: -70.5831 },
  { nombre: "Metro Manquehue", linea: "L1", lat: -33.4092, lng: -70.5688 },
  { nombre: "Metro Hernando de Magallanes", linea: "L1", lat: -33.4074, lng: -70.5582 },
  { nombre: "Metro Los Dominicos", linea: "L1", lat: -33.4081, lng: -70.5453 },

  // LÍNEA 2 (Vespucio Norte - Hospital El Pino) · 26 estaciones
  { nombre: "Metro Vespucio Norte", linea: "L2", lat: -33.3797, lng: -70.6442 },
  { nombre: "Metro Zapadores", linea: "L2", lat: -33.3887, lng: -70.644 },
  { nombre: "Metro Dorsal", linea: "L2", lat: -33.3976, lng: -70.6441 },
  { nombre: "Metro Einstein", linea: "L2", lat: -33.4063, lng: -70.6444 },
  { nombre: "Metro Cementerios", linea: "L2", lat: -33.4139, lng: -70.6468 },
  { nombre: "Metro Cerro Blanco", linea: "L2", lat: -33.4216, lng: -70.6489 },
  { nombre: "Metro Patronato", linea: "L2", lat: -33.4289, lng: -70.6481 },
  { nombre: "Metro Puente Cal y Canto", linea: "L2/L3", lat: -33.433, lng: -70.6515 },
  { nombre: "Metro Santa Ana", linea: "L2/L5", lat: -33.4379, lng: -70.6598 },
  { nombre: "Metro Toesca", linea: "L2", lat: -33.4533, lng: -70.6606 },
  { nombre: "Metro Parque O'Higgins", linea: "L2", lat: -33.4616, lng: -70.6562 },
  { nombre: "Metro Rondizzoni", linea: "L2", lat: -33.4694, lng: -70.6525 },
  { nombre: "Metro Franklin", linea: "L2/L6", lat: -33.4757, lng: -70.6489 },
  { nombre: "Metro El Llano", linea: "L2", lat: -33.4847, lng: -70.6499 },
  { nombre: "Metro San Miguel", linea: "L2", lat: -33.4926, lng: -70.6511 },
  { nombre: "Metro Lo Vial", linea: "L2", lat: -33.5015, lng: -70.6524 },
  { nombre: "Metro Departamental", linea: "L2", lat: -33.5096, lng: -70.6542 },
  { nombre: "Metro Ciudad del Niño", linea: "L2", lat: -33.5177, lng: -70.6562 },
  { nombre: "Metro Lo Ovalle", linea: "L2", lat: -33.5245, lng: -70.658 },
  { nombre: "Metro El Parrón", linea: "L2", lat: -33.5322, lng: -70.6609 },
  { nombre: "Metro La Cisterna", linea: "L2/L4A", lat: -33.5378, lng: -70.6631 },
  { nombre: "Metro El Bosque", linea: "L2", lat: -33.5504, lng: -70.6736 },
  { nombre: "Metro Observatorio", linea: "L2", lat: -33.5587, lng: -70.676 },
  { nombre: "Metro Copa Lo Martínez", linea: "L2", lat: -33.5699, lng: -70.679 },
  { nombre: "Metro Hospital El Pino", linea: "L2", lat: -33.583, lng: -70.6844 },

  // LÍNEA 3 (Plaza Quilicura - Fernando Castillo Velasco) · 21 estaciones
  { nombre: "Metro Plaza Quilicura", linea: "L3", lat: -33.3638, lng: -70.7279 },
  { nombre: "Metro Lo Cruzat", linea: "L3", lat: -33.3688, lng: -70.718 },
  { nombre: "Metro Ferrocarril", linea: "L3", lat: -33.3728, lng: -70.7069 },
  { nombre: "Metro Los Libertadores", linea: "L3", lat: -33.3688, lng: -70.6951 },
  { nombre: "Metro Cardenal Caro", linea: "L3", lat: -33.3806, lng: -70.6826 },
  { nombre: "Metro Vivaceta", linea: "L3", lat: -33.3895, lng: -70.6754 },
  { nombre: "Metro Conchalí", linea: "L3", lat: -33.3988, lng: -70.6695 },
  { nombre: "Metro Plaza Chacabuco", linea: "L3", lat: -33.4106, lng: -70.6612 },
  { nombre: "Metro Hospitales", linea: "L3", lat: -33.4191, lng: -70.6557 },
  { nombre: "Metro Plaza de Armas", linea: "L3/L5", lat: -33.4378, lng: -70.6504 },
  { nombre: "Metro Parque Almagro", linea: "L3", lat: -33.4508, lng: -70.6508 },
  { nombre: "Metro Matta", linea: "L3", lat: -33.4567, lng: -70.6384 },
  { nombre: "Metro Irarrázaval", linea: "L3/L5", lat: -33.4533, lng: -70.6285 },
  { nombre: "Metro Monseñor Eyzaguirre", linea: "L3", lat: -33.4548, lng: -70.6189 },
  { nombre: "Metro Ñuñoa", linea: "L3/L6", lat: -33.4547, lng: -70.6056 },
  { nombre: "Metro Chile España", linea: "L3", lat: -33.4542, lng: -70.5944 },
  { nombre: "Metro Villa Frei", linea: "L3", lat: -33.4535, lng: -70.5832 },
  { nombre: "Metro Plaza Egaña", linea: "L3/L4", lat: -33.4526, lng: -70.5711 },
  { nombre: "Metro Fernando Castillo Velasco", linea: "L3", lat: -33.4519, lng: -70.5567 },

  // LÍNEA 4 (Tobalaba - Plaza de Puente Alto) · 23 estaciones
  { nombre: "Metro Cristóbal Colón", linea: "L4", lat: -33.427, lng: -70.5906 },
  { nombre: "Metro Francisco Bilbao", linea: "L4", lat: -33.4316, lng: -70.5829 },
  { nombre: "Metro Príncipe de Gales", linea: "L4", lat: -33.4384, lng: -70.5742 },
  { nombre: "Metro Simón Bolívar", linea: "L4", lat: -33.4452, lng: -70.5724 },
  { nombre: "Metro Los Orientales", linea: "L4", lat: -33.4614, lng: -70.5772 },
  { nombre: "Metro Grecia", linea: "L4", lat: -33.4666, lng: -70.5797 },
  { nombre: "Metro Los Presidentes", linea: "L4", lat: -33.4757, lng: -70.5823 },
  { nombre: "Metro Quilín", linea: "L4", lat: -33.4864, lng: -70.5844 },
  { nombre: "Metro Las Torres", linea: "L4", lat: -33.4979, lng: -70.5877 },
  { nombre: "Metro Macul", linea: "L4", lat: -33.5088, lng: -70.5906 },
  { nombre: "Metro Vicuña Mackenna", linea: "L4/L4A", lat: -33.5204, lng: -70.5965 },
  { nombre: "Metro Vicente Valdés", linea: "L4/L5", lat: -33.5262, lng: -70.5966 },
  { nombre: "Metro Rojas Magallanes", linea: "L4", lat: -33.5356, lng: -70.5919 },
  { nombre: "Metro Trinidad", linea: "L4", lat: -33.5471, lng: -70.5874 },
  { nombre: "Metro San José de la Estrella", linea: "L4", lat: -33.5539, lng: -70.5861 },
  { nombre: "Metro Los Quillayes", linea: "L4", lat: -33.5625, lng: -70.5844 },
  { nombre: "Metro Elisa Correa", linea: "L4", lat: -33.5707, lng: -70.5831 },
  { nombre: "Metro Hospital Sótero del Río", linea: "L4", lat: -33.5766, lng: -70.5825 },
  { nombre: "Metro Protectora de la Infancia", linea: "L4", lat: -33.5886, lng: -70.5806 },
  { nombre: "Metro Las Mercedes", linea: "L4", lat: -33.6009, lng: -70.5778 },
  { nombre: "Metro Plaza de Puente Alto", linea: "L4", lat: -33.6096, lng: -70.5754 },

  // LÍNEA 4A (Vicuña Mackenna - La Cisterna) · 4 estaciones intermedias
  { nombre: "Metro Santa Julia", linea: "L4A", lat: -33.5245, lng: -70.6105 },
  { nombre: "Metro La Granja", linea: "L4A", lat: -33.5284, lng: -70.6258 },
  { nombre: "Metro Santa Rosa", linea: "L4A", lat: -33.5318, lng: -70.6383 },
  { nombre: "Metro San Ramón", linea: "L4A", lat: -33.5349, lng: -70.6503 },

  // LÍNEA 5 (Plaza de Maipú - Vicente Valdés) · 30 estaciones (combinaciones ya incluidas arriba)
  { nombre: "Metro Plaza de Maipú", linea: "L5", lat: -33.5105, lng: -70.7573 },
  { nombre: "Metro Santiago Bueras", linea: "L5", lat: -33.5015, lng: -70.7571 },
  { nombre: "Metro Del Sol", linea: "L5", lat: -33.4926, lng: -70.7556 },
  { nombre: "Metro Monte Tabor", linea: "L5", lat: -33.4823, lng: -70.7478 },
  { nombre: "Metro Las Parcelas", linea: "L5", lat: -33.4754, lng: -70.7418 },
  { nombre: "Metro Laguna Sur", linea: "L5", lat: -33.4648, lng: -70.7375 },
  { nombre: "Metro Barrancas", linea: "L5", lat: -33.4557, lng: -70.7393 },
  { nombre: "Metro Pudahuel", linea: "L5", lat: -33.4494, lng: -70.7318 },
  { nombre: "Metro Lo Prado", linea: "L5", lat: -33.445, lng: -70.7166 },
  { nombre: "Metro Blanqueado", linea: "L5", lat: -33.4408, lng: -70.7061 },
  { nombre: "Metro Gruta de Lourdes", linea: "L5", lat: -33.4384, lng: -70.6929 },
  { nombre: "Metro Quinta Normal", linea: "L5", lat: -33.4408, lng: -70.6805 },
  { nombre: "Metro Cumming", linea: "L5", lat: -33.4404, lng: -70.6691 },
  { nombre: "Metro Bellas Artes", linea: "L5", lat: -33.4331, lng: -70.6443 },
  { nombre: "Metro Parque Bustamante", linea: "L5", lat: -33.4426, lng: -70.6317 },
  { nombre: "Metro Santa Isabel", linea: "L5", lat: -33.4468, lng: -70.6309 },
  { nombre: "Metro Ñuble", linea: "L5/L6", lat: -33.4673, lng: -70.6251 },
  { nombre: "Metro Rodrigo de Araya", linea: "L5", lat: -33.4774, lng: -70.6143 },
  { nombre: "Metro Carlos Valdovinos", linea: "L5", lat: -33.4867, lng: -70.6164 },
  { nombre: "Metro Camino Agrícola", linea: "L5", lat: -33.4922, lng: -70.6177 },
  { nombre: "Metro San Joaquín", linea: "L5", lat: -33.4981, lng: -70.6162 },
  { nombre: "Metro Pedrero", linea: "L5", lat: -33.5082, lng: -70.6122 },
  { nombre: "Metro Mirador", linea: "L5", lat: -33.5137, lng: -70.6061 },
  { nombre: "Metro Bellavista de La Florida", linea: "L5", lat: -33.5205, lng: -70.5987 },

  // LÍNEA 6 (Cerrillos - Los Leones) · 7 estaciones adicionales
  { nombre: "Metro Cerrillos", linea: "L6", lat: -33.4827, lng: -70.6956 },
  { nombre: "Metro Lo Valledor", linea: "L6", lat: -33.4779, lng: -70.6808 },
  { nombre: "Metro Presidente Pedro Aguirre Cerda", linea: "L6", lat: -33.4777, lng: -70.6659 },
  { nombre: "Metro Bío Bío", linea: "L6", lat: -33.4754, lng: -70.6401 },
  { nombre: "Metro Estadio Nacional", linea: "L6", lat: -33.4648, lng: -70.6122 },
  { nombre: "Metro Inés de Suárez", linea: "L6", lat: -33.4375, lng: -70.6085 },
];

function traducirPasoOSRM(st: { name?: string; distance?: number; maneuver?: { type?: string; modifier?: string; location?: [number, number] } }): PasoNavegacion {
  const dist = Math.round(st.distance || 0);
  const calle = st.name ? ` por ${st.name}` : "";
  const tipo = st.maneuver?.type || "";
  const mod = st.maneuver?.modifier || "";
  const giro =
    mod === "left" || mod === "sharp left" ? "gira a la izquierda" :
    mod === "slight left" ? "mantente ligeramente a la izquierda" :
    mod === "right" || mod === "sharp right" ? "gira a la derecha" :
    mod === "slight right" ? "mantente ligeramente a la derecha" :
    mod === "uturn" ? "haz un giro en U" :
    "sigue derecho";

  let texto = "";
  if (tipo === "arrive") texto = "Llegaste a tu destino";
  else if (tipo === "depart") texto = `Sal${calle} y avanza ${dist} m`;
  else if (tipo === "turn" || tipo === "end of road" || tipo === "fork") texto = `En ${dist} m, ${giro}${calle}`;
  else texto = `Avanza ${dist} m${calle}`;

  const loc = st.maneuver?.location;
  return { texto, lat: loc?.[1], lng: loc?.[0], distanciaM: dist };
}

function hablarEspanol(texto: string) {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
  try {
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(texto);
    u.lang = "es-CL";
    u.rate = 1.02;
    u.pitch = 1;
    window.speechSynthesis.speak(u);
  } catch {}
}

export const CATALOGO_WAZE: Array<{
  tipo: TipoReporteWaze;
  label: string;
  short: string;
  emoji: string;
  color: string;
  bg: string;
  grupo: "seguridad" | "limpieza" | "entorno" | "ciclovia";
}> = [
  { tipo: "tranquila_familiar", label: "Ambiente familiar", short: "Tranquila", emoji: "👨‍👩‍👧", color: "#0F766E", bg: "#ECFDF5", grupo: "seguridad" },
  { tipo: "carabineros", label: "Carabineros", short: "Carabineros", emoji: "👮", color: "#1D4ED8", bg: "#EFF6FF", grupo: "seguridad" },
  { tipo: "seguridad_municipal", label: "Seguridad ciudadana", short: "Seg. Muni", emoji: "🛡️", color: "#4F46E5", bg: "#EEF2FF", grupo: "seguridad" },
  { tipo: "plaza_limpia", label: "Plaza limpia", short: "Limpia", emoji: "✨", color: "#059669", bg: "#ECFDF5", grupo: "limpieza" },
  { tipo: "plaza_sucia", label: "Plaza sucia", short: "Sucia", emoji: "🗑️", color: "#B45309", bg: "#FEF3C7", grupo: "limpieza" },
  { tipo: "gente_tomando", label: "Gente tomando", short: "Tomando", emoji: "🍺", color: "#DC2626", bg: "#FEF2F2", grupo: "entorno" },
  { tipo: "consumo_via_publica", label: "Consumo en vía pública", short: "Consumo", emoji: "🚫", color: "#9333EA", bg: "#FAF5FF", grupo: "entorno" },
  { tipo: "ambulantes", label: "Vendedores ambulantes", short: "Ambulantes", emoji: "🛒", color: "#EA580C", bg: "#FFF7ED", grupo: "entorno" },
  { tipo: "situacion_calle", label: "Personas en situación de calle", short: "Sit. calle", emoji: "⛺", color: "#7C3AED", bg: "#F5F3FF", grupo: "entorno" },
  { tipo: "ciclovia_ok", label: "Ciclovía buena", short: "Ciclo OK", emoji: "🚲", color: "#059669", bg: "#ECFDF5", grupo: "ciclovia" },
  { tipo: "ciclovia_mala", label: "Ciclovía dañada", short: "Ciclo mala", emoji: "⚠️", color: "#D97706", bg: "#FEF3C7", grupo: "ciclovia" },
  { tipo: "sin_ciclovia", label: "Sin ciclovía", short: "Sin ciclo", emoji: "🚫", color: "#DC2626", bg: "#FEF2F2", grupo: "ciclovia" },
  { tipo: "motochorros", label: "Motochorros", short: "Motochorros", emoji: "🏍️", color: "#991B1B", bg: "#FEE2E2", grupo: "seguridad" },
  { tipo: "portonazo", label: "Portonazo", short: "Portonazo", emoji: "🚗", color: "#B91C1C", bg: "#FEE2E2", grupo: "seguridad" },
  { tipo: "lanzaso", label: "Lanzaso", short: "Lanzaso", emoji: "🏃", color: "#DC2626", bg: "#FEF2F2", grupo: "seguridad" },
  { tipo: "robos", label: "Robos", short: "Robos", emoji: "🚨", color: "#E11D48", bg: "#FFE4E6", grupo: "seguridad" },
  { tipo: "plaza_perros", label: "Plaza de perros", short: "Con perros", emoji: "🐕", color: "#0F766E", bg: "#ECFDF5", grupo: "entorno" },
  { tipo: "sin_plaza_perros", label: "Sin plaza de perros", short: "Sin perros", emoji: "🚫", color: "#475569", bg: "#F1F5F9", grupo: "entorno" },
  { tipo: "robo_telefono", label: "Robo de teléfono", short: "Robo cel.", emoji: "📱", color: "#BE123C", bg: "#FFE4E6", grupo: "seguridad" },
  { tipo: "suciedad", label: "Suciedad / vidrios", short: "Suciedad", emoji: "🧹", color: "#92400E", bg: "#FEF3C7", grupo: "limpieza" },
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
  onVotarReporte?: (reporteId: string, voto: "si" | "no") => Promise<void> | void;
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

function haversineKm(a: [number, number], b: [number, number]): number {
  const R = 6371;
  const dLat = ((b[0] - a[0]) * Math.PI) / 180;
  const dLng = ((b[1] - a[1]) * Math.PI) / 180;
  const lat1 = (a[0] * Math.PI) / 180;
  const lat2 = (b[0] * Math.PI) / 180;
  const x = Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(x), Math.sqrt(1 - x));
}

function tiempoHace(ts: number): string {
  const mins = Math.max(0, Math.floor((Date.now() - ts) / 60000));
  if (mins < 1) return "Ahora mismo";
  if (mins < 60) return `Hace ${mins} min`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) {
    const rest = mins % 60;
    return rest > 0 ? `Hace ${hrs} h ${rest} m` : `Hace ${hrs} h`;
  }
  const dias = Math.floor(hrs / 24);
  if (dias === 1) return "Ayer";
  return new Date(ts).toLocaleDateString("es-CL", { day: "2-digit", month: "short" });
}

function crearIconoPersonita(emoji: string, color: string, label: string, esUsuario = false) {
  const ring = esUsuario
    ? `<span style="position:absolute;inset:-7px;border-radius:9999px;border:3px solid ${color};opacity:0.55;animation:sp-pulse 1.5s infinite;"></span>`
    : `<span style="position:absolute;inset:-4px;border-radius:9999px;border:2px solid ${color};opacity:0.35;animation:sp-pulse 2.6s infinite;"></span>`;
  return L.divIcon({
    className: "safeplay-waze-personita",
    html: `
      <div style="position:relative;display:flex;flex-direction:column;align-items:center;transform:translate(-50%,-88%);">
        <div style="position:relative;width:${esUsuario ? 42 : 34}px;height:${esUsuario ? 42 : 34}px;border-radius:9999px;background:#ffffff;border:3px solid ${color};box-shadow:0 5px 12px rgba(15,23,42,0.25);display:flex;align-items:center;justify-content:center;font-size:${esUsuario ? 21 : 17}px;line-height:1;">
          ${ring}
          <span>${emoji}</span>
        </div>
        <div style="margin-top:2px;background:${color};color:#fff;font-size:9px;font-weight:800;padding:1px 6px;border-radius:9999px;white-space:nowrap;box-shadow:0 2px 5px rgba(0,0,0,0.22);">
          ${label}
        </div>
        <div style="width:0;height:0;border-left:5px solid transparent;border-right:5px solid transparent;border-top:6px solid ${color};margin-top:-1px;"></div>
      </div>
    `,
    iconSize: [0, 0],
    iconAnchor: [0, 0],
  });
}

function crearMiniPinPOI(emoji: string) {
  return L.divIcon({
    className: "safeplay-waze-personita",
    html: `<div style="font-size:21px;line-height:1;filter:drop-shadow(0 2px 3px rgba(15,23,42,0.35));transform:translate(-50%,-50%);">${emoji}</div>`,
    iconSize: [0, 0],
    iconAnchor: [0, 0],
  });
}

export default function MapaWazePlazas({ reportes, comunaActiva, onNuevoReporte, onVotarReporte, onRefrescar }: Props) {
  const mapDivRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layerReportesRef = useRef<L.LayerGroup | null>(null);
  const layerPOIsRef = useRef<L.LayerGroup | null>(null);
  const layerRutaRef = useRef<L.LayerGroup | null>(null);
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

  // Search "¿Adónde vas?"
  const [busqueda, setBusqueda] = useState("");
  const [sugerencias, setSugerencias] = useState<ResultadoBusqueda[]>([]);
  const [buscandoLugar, setBuscandoLugar] = useState(false);
  const [destino, setDestino] = useState<{ nombre: string; coords: [number, number] } | null>(null);

  // Route calculation (A pie / Bici / Metro)
  const [modoRuta, setModoRuta] = useState<ModoRuta>("pie");
  const [rutas, setRutas] = useState<Partial<Record<ModoRuta, RutaInfo>>>({});
  const [calculandoRuta, setCalculandoRuta] = useState(false);
  const [mostrarPasos, setMostrarPasos] = useState(false);
  const [navegandoEnVivo, setNavegandoEnVivo] = useState(false);
  const [pasoActualIdx, setPasoActualIdx] = useState(0);
  const [vozActiva, setVozActiva] = useState<boolean>(() => {
    if (typeof window === "undefined") return true;
    try {
      const saved = localStorage.getItem("safeplay_waze_voz");
      return saved === null ? true : saved === "true";
    } catch {
      return true;
    }
  });

  const alternarVoz = () => {
    const nextV = !vozActiva;
    setVozActiva(nextV);
    try {
      localStorage.setItem("safeplay_waze_voz", String(nextV));
    } catch {}
    if (!nextV && typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    } else if (nextV && navegandoEnVivo && rutaActiva?.pasos?.[pasoActualIdx]) {
      hablarEspanol(rutaActiva.pasos[pasoActualIdx]);
    }
  };
  const alertasVozDichasRef = useRef<Record<string, boolean>>({});

  // Nearby POIs layers
  const [capasPOI, setCapasPOI] = useState({ comida: true, plazas: true, metro: true, ciclovia: false });
  const [cargandoPOI, setCargandoPOI] = useState(false);
  const [metrosCercanos, setMetrosCercanos] = useState<EstacionMetro[]>([]);
  const [poisDetectados, setPoisDetectados] = useState<Array<{ nombre: string; tipo: "metro" | "plaza" | "juego"; lat: number; lng: number }>>([]);
  const [lugarActualCercano, setLugarActualCercano] = useState<{ nombre: string; tipo: "metro" | "plaza" | "juego"; distM: number } | null>(null);
  const [infoCiclovia, setInfoCiclovia] = useState<string>("");

  // Quick report modal
  const [puntoElegido, setPuntoElegido] = useState<[number, number] | null>(null);
  const [mostrarPanelReporte, setMostrarPanelReporte] = useState(false);
  const [tiposSel, setTiposSel] = useState<TipoReporteWaze[]>(["tranquila_familiar"]);
  const [detalleSel, setDetalleSel] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [alertaCercana, setAlertaCercana] = useState<{ rep: ReporteWaze; distM: number } | null>(null);
  const [votosLocales, setVotosLocales] = useState<Record<string, "si" | "no">>(() => {
    if (typeof window === "undefined") return {};
    try {
      return JSON.parse(localStorage.getItem("safeplay_waze_votos") || "{}");
    } catch {
      return {};
    }
  });

  const registrarVoto = async (repId: string, voto: "si" | "no") => {
    const next = { ...votosLocales, [repId]: voto };
    setVotosLocales(next);
    try {
      localStorage.setItem("safeplay_waze_votos", JSON.stringify(next));
    } catch {}
    if (alertaCercana?.rep.id === repId) setAlertaCercana(null);
    if (onVotarReporte) await onVotarReporte(repId, voto);
  };

  useEffect(() => {
    seguirGPSRef.current = seguirGPS;
  }, [seguirGPS]);

  // Inject CSS animations once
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

  // Init Leaflet map once
  useEffect(() => {
    if (!mapDivRef.current || mapRef.current) return;
    const inicio = COORDS_CHILE_WAZE[comunaActiva] || COORDS_CHILE_WAZE.Santiago;

    const map = L.map(mapDivRef.current, {
      center: inicio,
      zoom: 15,
      zoomControl: true,
    });

    // Clear, crisp street map showing every street, park, metro, and plaza
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "&copy; OpenStreetMap",
      maxZoom: 19,
    }).addTo(map);

    layerPOIsRef.current = L.layerGroup().addTo(map);
    layerRutaRef.current = L.layerGroup().addTo(map);
    layerReportesRef.current = L.layerGroup().addTo(map);

    map.on("dragstart", () => setSeguirGPS(false));

    map.on("click", (e: L.LeafletMouseEvent) => {
      const coords: [number, number] = [e.latlng.lat, e.latlng.lng];
      setPuntoElegido(coords);
      setMostrarPanelReporte(true);
    });

    mapRef.current = map;
    const tInv = setTimeout(() => {
      try { map.invalidateSize(); } catch {}
    }, 250);
    const onResize = () => {
      try { map.invalidateSize(); } catch {}
    };
    window.addEventListener("resize", onResize);
    return () => {
      clearTimeout(tInv);
      window.removeEventListener("resize", onResize);
      map.remove();
      mapRef.current = null;
    };
  }, []);

  // Auto-start continuous GPS tracking (watchPosition)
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
            mapRef.current.setView(coords, 16, { animate: true });
          } else {
            mapRef.current.panTo(coords, { animate: true, duration: 0.6 });
          }
        }
      },
      () => {
        setEstadoGps("denegado");
      },
      { enableHighAccuracy: true, maximumAge: 3000, timeout: 12000 }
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

  // Fetch nearby POIs (plazas/juegos, comida, metro, ciclovías) from Overpass OSM
  const cargarPOIsCercanos = async (centro: [number, number]) => {
    if (!layerPOIsRef.current) return;
    setCargandoPOI(true);
    layerPOIsRef.current.clearLayers();
    try {
      const radio = 1300;
      const parts: string[] = [];
      if (capasPOI.plazas) {
        parts.push(`node["leisure"~"park|playground"](around:${radio},${centro[0]},${centro[1]});`);
        parts.push(`way["leisure"~"park|playground"](around:${radio},${centro[0]},${centro[1]});`);
      }
      if (capasPOI.comida) {
        parts.push(`node["amenity"~"restaurant|cafe|fast_food|ice_cream"](around:${radio},${centro[0]},${centro[1]});`);
      }
      if (capasPOI.metro) {
        parts.push(`node["railway"="station"]["station"="subway"](around:2000,${centro[0]},${centro[1]});`);
        parts.push(`node["public_transport"="station"]["subway"="yes"](around:2000,${centro[0]},${centro[1]});`);
      }
      if (capasPOI.ciclovia) {
        parts.push(`way["highway"="cycleway"](around:${radio},${centro[0]},${centro[1]});`);
      }
      if (parts.length === 0) {
        setCargandoPOI(false);
        return;
      }
      const query = `[out:json][timeout:12];(${parts.join("")});out center 60;`;
      const res = await fetch(`https://overpass-api.de/api/interpreter?data=${encodeURIComponent(query)}`);
      const data = await res.json();
      const elems = Array.isArray(data.elements) ? data.elements : [];

      const metrosEncontrados: EstacionMetro[] = [];
      const listaPoisProx: Array<{ nombre: string; tipo: "metro" | "plaza" | "juego"; lat: number; lng: number }> = [];
      let countCiclovias = 0;

      elems.forEach((el: Record<string, unknown>) => {
        const tags = (el.tags || {}) as Record<string, string>;
        const centerObj = el.center as { lat?: number; lon?: number } | undefined;
        const lat = (el.lat as number) ?? centerObj?.lat;
        const lng = (el.lon as number) ?? centerObj?.lon;

        // Draw bikeway polylines if requested
        if (tags.highway === "cycleway" && Array.isArray(el.geometry)) {
          countCiclovias++;
          return;
        }
        if (tags.highway === "cycleway") {
          countCiclovias++;
          return;
        }

        if (!lat || !lng || !layerPOIsRef.current) return;
        const nombre = tags.name || (tags.leisure === "playground" ? "Juegos infantiles" : tags.leisure === "park" ? "Plaza / Parque" : tags.amenity || "Lugar");

        if (tags.station === "subway" || tags.subway === "yes") {
          const distKm = haversineKm(centro, [lat, lng]);
          metrosEncontrados.push({ nombre, lat, lng, distKm });
          listaPoisProx.push({ nombre: nombre.startsWith("Metro") ? nombre : `Metro ${nombre}`, tipo: "metro", lat, lng });
          const m = L.marker([lat, lng], { icon: crearMiniPinPOI("🚇") });
          m.bindPopup(`<b>🚇 Metro ${nombre}</b><br/><span style="font-size:11px;">A ${(distKm * 1000).toFixed(0)} m (${Math.max(1, Math.round(distKm * 13))} min a pie)</span>`);
          m.addTo(layerPOIsRef.current);
        } else if (tags.leisure === "playground") {
          listaPoisProx.push({ nombre, tipo: "juego", lat, lng });
          const m = L.marker([lat, lng], { icon: crearMiniPinPOI("🛝") });
          m.bindPopup(`<b>🛝 ${nombre}</b><br/><span style="font-size:11px;">Zona de juegos infantiles</span>`);
          m.addTo(layerPOIsRef.current);
        } else if (tags.leisure === "park") {
          listaPoisProx.push({ nombre, tipo: "plaza", lat, lng });
          const m = L.marker([lat, lng], { icon: crearMiniPinPOI("🌳") });
          m.bindPopup(`<b>🌳 ${nombre}</b><br/><span style="font-size:11px;">Plaza / Parque</span>`);
          m.addTo(layerPOIsRef.current);
        } else if (tags.amenity) {
          const emComida = tags.amenity === "cafe" ? "☕" : tags.amenity === "fast_food" ? "🍔" : tags.amenity === "ice_cream" ? "🍦" : "🍽️";
          const m = L.marker([lat, lng], { icon: crearMiniPinPOI(emComida) });
          m.bindPopup(`<b>${emComida} ${nombre}</b><br/><span style="font-size:11px;">Local de comida / café</span>`);
          m.addTo(layerPOIsRef.current);
        }
      });

      metrosEncontrados.sort((a, b) => a.distKm - b.distKm);
      setMetrosCercanos(metrosEncontrados.slice(0, 4));
      setPoisDetectados(listaPoisProx);
      if (capasPOI.ciclovia) {
        setInfoCiclovia(
          countCiclovias > 0
            ? `Se detectaron ${countCiclovias} tramos de ciclovía cerca de ti.`
            : "No se detectaron ciclovías oficiales mapeadas aquí (puedes reportar el estado abajo)."
        );
      } else {
        setInfoCiclovia("");
      }
    } catch {
      // silent fallback
    } finally {
      setCargandoPOI(false);
    }
  };

  useEffect(() => {
    const centro = miUbicacion || COORDS_CHILE_WAZE[comunaActiva] || COORDS_CHILE_WAZE.Santiago;
    cargarPOIsCercanos(centro);
  }, [capasPOI, miUbicacion ? Math.round(miUbicacion[0] * 200) : 0, miUbicacion ? Math.round(miUbicacion[1] * 200) : 0]);

  // Search places across Chile ("¿Adónde vas?") — includes instant Metro directory!
  const buscarDireccion = async (texto: string) => {
    setBusqueda(texto);
    const tNorm = texto.trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    if (tNorm.length < 2) {
      setSugerencias([]);
      return;
    }

    // 1. Instant local Metro search (works in 0 ms for "metro", "carlos valdovinos", "l5", etc.)
    const origenRef = miUbicacion || COORDS_CHILE_WAZE[comunaActiva] || COORDS_CHILE_WAZE.Santiago;
    const metrosMatch: ResultadoBusqueda[] = ESTACIONES_METRO_CL
      .filter((st) => {
        const nom = st.nombre.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
        return nom.includes(tNorm) || st.linea.toLowerCase().includes(tNorm) || (tNorm === "metro" && true);
      })
      .sort((a, b) => haversineKm(origenRef, [a.lat, a.lng]) - haversineKm(origenRef, [b.lat, b.lng]))
      .slice(0, 6)
      .map((st) => ({
        display_name: `🚇 ${st.nombre} (${st.linea}) · Santiago`,
        lat: String(st.lat),
        lon: String(st.lng),
        type: "metro",
      }));

    if (metrosMatch.length > 0) {
      setSugerencias(metrosMatch);
    }

    if (tNorm.length < 3) return;
    setBuscandoLugar(true);
    try {
      const box = `${origenRef[1] - 0.18},${origenRef[0] + 0.18},${origenRef[1] + 0.18},${origenRef[0] - 0.18}`;
      const q = `${texto.trim()}, Chile`;
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&countrycodes=cl&limit=5&viewbox=${box}&bounded=0&q=${encodeURIComponent(q)}`
      );
      const data = await res.json();
      const remotos: ResultadoBusqueda[] = Array.isArray(data) ? data : [];
      setSugerencias([...metrosMatch.slice(0, 4), ...remotos].slice(0, 7));
    } catch {
      if (metrosMatch.length === 0) setSugerencias([]);
    } finally {
      setBuscandoLugar(false);
    }
  };

  // Calculate routes (A pie, Bicicleta, Metro)
  const calcularRutasHacia = async (destNombre: string, destCoords: [number, number]) => {
    const origen = miUbicacion || COORDS_CHILE_WAZE[comunaActiva] || COORDS_CHILE_WAZE.Santiago;
    setDestino({ nombre: destNombre, coords: destCoords });
    setSugerencias([]);
    setBusqueda(destNombre.split(",")[0]);
    setSeguirGPS(false);
    setCalculandoRuta(true);

    const nuevasRutas: Partial<Record<ModoRuta, RutaInfo>> = {};

    // Fetch one reliable street geometry from OSRM driving endpoint and compute REALISTIC times per mode
    let routeCoords: [number, number][] = [origen, destCoords];
    let distKmReal = Math.max(0.1, haversineKm(origen, destCoords) * 1.22);
    let autoMinReal = Math.max(2, Math.round((distKmReal / 28) * 60));
    let pasosDetalle: PasoNavegacion[] = [{ texto: `Dirígete hacia ${destNombre.split(",")[0]} (~${distKmReal.toFixed(1)} km)`, lat: destCoords[0], lng: destCoords[1] }];

    try {
      const url = `https://router.project-osrm.org/route/v1/driving/${origen[1]},${origen[0]};${destCoords[1]},${destCoords[0]}?overview=full&geometries=geojson&steps=true`;
      const res = await fetch(url);
      const data = await res.json();
      const route = data?.routes?.[0];
      if (route && route.geometry?.coordinates) {
        routeCoords = route.geometry.coordinates.map((c: [number, number]) => [c[1], c[0]]);
        distKmReal = Number((route.distance / 1000).toFixed(2));
        autoMinReal = Math.max(1, Math.round(route.duration / 60));
        pasosDetalle = (route.legs?.[0]?.steps || []).slice(0, 12).map(traducirPasoOSRM);
      }
    } catch {}

    const pasosText = pasosDetalle.map((x) => x.texto);
    nuevasRutas.pie = {
      modo: "pie",
      minutos: Math.max(1, Math.round((distKmReal / 4.5) * 60)), // ~4.5 km/h caminando
      km: distKmReal,
      coords: routeCoords,
      pasos: pasosText,
      pasosDetalle,
    };
    nuevasRutas.bici = {
      modo: "bici",
      minutos: Math.max(1, Math.round((distKmReal / 14) * 60)), // ~14 km/h en bicicleta
      km: distKmReal,
      coords: routeCoords,
      pasos: pasosText,
      pasosDetalle,
    };
    nuevasRutas.auto = {
      modo: "auto",
      minutos: autoMinReal,
      km: distKmReal,
      coords: routeCoords,
      pasos: pasosText,
      pasosDetalle,
    };

    // Metro estimate using nearest subway stations to origin and destination
    try {
      const metroQuery = `[out:json][timeout:8];(node["railway"="station"]["station"="subway"](around:2200,${origen[0]},${origen[1]});node["railway"="station"]["station"="subway"](around:2200,${destCoords[0]},${destCoords[1]}););out;`;
      const mRes = await fetch(`https://overpass-api.de/api/interpreter?data=${encodeURIComponent(metroQuery)}`);
      const mData = await mRes.json();
      const stations: EstacionMetro[] = (mData.elements || []).map((el: { lat: number; lon: number; tags?: { name?: string } }) => ({
        nombre: el.tags?.name || "Estación Metro",
        lat: el.lat,
        lng: el.lon,
        distKm: haversineKm(origen, [el.lat, el.lon]),
      }));
      const cercaOrigen = [...stations].sort((a, b) => a.distKm - b.distKm)[0];
      const cercaDestino = [...stations]
        .map((s) => ({ ...s, distKm: haversineKm(destCoords, [s.lat, s.lng]) }))
        .sort((a, b) => a.distKm - b.distKm)[0];

      const distTotal = Math.max(0.3, haversineKm(origen, destCoords));
      const minMetro = Math.max(
        5,
        Math.round((cercaOrigen ? cercaOrigen.distKm * 13 : 5) + distTotal * 2.5 + (cercaDestino ? cercaDestino.distKm * 13 : 5))
      );
      nuevasRutas.metro = {
        modo: "metro",
        minutos: minMetro,
        km: Number(distTotal.toFixed(2)),
        coords: cercaOrigen && cercaDestino ? [origen, [cercaOrigen.lat, cercaOrigen.lng], [cercaDestino.lat, cercaDestino.lng], destCoords] : [origen, destCoords],
        pasos: cercaOrigen && cercaDestino
          ? [
              `Camina ${Math.round(cercaOrigen.distKm * 1000)} m hasta Metro ${cercaOrigen.nombre}`,
              `Viaja en Metro hacia estación ${cercaDestino.nombre}`,
              `Baja y camina ${Math.round(cercaDestino.distKm * 1000)} m hasta tu destino`,
            ]
          : ["Abre Google Maps para ver micro/Metro con horarios en vivo."],
        metroOrigen: cercaOrigen,
        metroDestino: cercaDestino,
      };
    } catch {}

    setRutas(nuevasRutas);
    setCalculandoRuta(false);
  };

  // Draw active route polyline on the map
  useEffect(() => {
    if (!layerRutaRef.current || !mapRef.current) return;
    layerRutaRef.current.clearLayers();
    if (!destino) return;
    const activa = rutas[modoRuta];
    if (!activa) return;

    const color = modoRuta === "pie" ? "#0F766E" : modoRuta === "bici" ? "#7C3AED" : modoRuta === "auto" ? "#1E1B4B" : "#DC2626";
    const line = L.polyline(activa.coords, {
      color,
      weight: 6,
      opacity: 0.9,
      dashArray: modoRuta === "pie" ? "8 6" : undefined,
    }).addTo(layerRutaRef.current);

    L.marker(destino.coords, {
      icon: crearIconoPersonita("🏁", "#1E1B4B", "Destino", true),
    }).addTo(layerRutaRef.current);

    mapRef.current.invalidateSize(); mapRef.current.fitBounds(line.getBounds(), { padding: [45, 45], maxZoom: 17 });
  }, [destino, rutas, modoRuta]);

  // Detección automática por proximidad estilo Waze (<= 180 m): "¿Aún está aquí?"
  useEffect(() => {
    if (!miUbicacion || reportes.length === 0) return;
    let mejor: { rep: ReporteWaze; distM: number } | null = null;
    for (const rep of reportes) {
      if (votosLocales[rep.id]) continue;
      if ((rep.noCount || 0) >= 1) continue;
      const distM = haversineKm(miUbicacion, [rep.lat, rep.lng]) * 1000;
      if (distM <= 180 && (!mejor || distM < mejor.distM)) {
        mejor = { rep, distM: Math.round(distM) };
      }
    }
    setAlertaCercana(mejor);
  }, [miUbicacion, reportes, votosLocales]);

  // Guía hablada automática mientras caminas + alerta de voz si pasas cerca de un peligro
  useEffect(() => {
    if (!navegandoEnVivo || !miUbicacion) return;
    const activa = rutas[modoRuta];
    if (activa?.pasosDetalle && activa.pasosDetalle.length > 0) {
      const nextStepIdx = Math.min(pasoActualIdx + 1, activa.pasosDetalle.length - 1);
      const nextStep = activa.pasosDetalle[nextStepIdx];
      if (nextStep && nextStep.lat && nextStep.lng && nextStepIdx !== pasoActualIdx) {
        const distM = haversineKm(miUbicacion, [nextStep.lat, nextStep.lng]) * 1000;
        if (distM <= 35) {
          setPasoActualIdx(nextStepIdx);
          if (vozActiva) hablarEspanol(nextStep.texto);
        }
      }
    }
    if (vozActiva && alertaCercana && !alertasVozDichasRef.current[alertaCercana.rep.id]) {
      alertasVozDichasRef.current[alertaCercana.rep.id] = true;
      const meta = CATALOGO_WAZE.find((c) => c.tipo === alertaCercana.rep.tipo);
      if (meta) hablarEspanol(`Atención, a ${alertaCercana.distM} metros reportaron ${meta.label}`);
    }
  }, [miUbicacion, navegandoEnVivo, pasoActualIdx, rutas, modoRuta, vozActiva, alertaCercana]);

  // Render live report personita markers
  useEffect(() => {
    if (!layerReportesRef.current) return;
    layerReportesRef.current.clearLayers();
    const activos = reportes.filter((r) => !((r.noCount || 0) >= 1));
    const centroAlertas = destino?.coords || miUbicacion || COORDS_CHILE_WAZE[comunaActiva] || COORDS_CHILE_WAZE.Santiago;
    const cercanos = activos.filter((r) => typeof r.lat === "number" && typeof r.lng === "number" && haversineKm(centroAlertas, [r.lat, r.lng]) <= 2);
    const filtrados = filtroTipo === "todos" ? cercanos : cercanos.filter((r) => r.tipo === filtroTipo);

    // Si hay varias alertas en el mismo punto, las separamos en círculo para que se vean TODAS
    const vistosCoords: Record<string, number> = {};
    filtrados.forEach((rep) => {
      const claveCoord = `${rep.lat.toFixed(4)}_${rep.lng.toFixed(4)}`;
      const idx = vistosCoords[claveCoord] || 0;
      vistosCoords[claveCoord] = idx + 1;
      const offsetLat = idx === 0 ? 0 : Math.sin((idx * 2 * Math.PI) / 6) * 0.00022 * Math.ceil(idx / 6);
      const offsetLng = idx === 0 ? 0 : Math.cos((idx * 2 * Math.PI) / 6) * 0.00026 * Math.ceil(idx / 6);
      const meta = CATALOGO_WAZE.find((c) => c.tipo === rep.tipo) || CATALOGO_WAZE[0];
      const marker = L.marker([rep.lat + offsetLat, rep.lng + offsetLng], {
        icon: crearIconoPersonita(meta.emoji, meta.color, meta.short),
      });
      marker.bindPopup(`
        <div style="font-family:system-ui,sans-serif;min-width:170px;line-height:1.35;">
          <div style="font-weight:800;font-size:13px;color:#1E1B4B;">${meta.emoji} ${meta.label}</div>
          <div style="font-size:11px;color:#475569;margin-top:2px;">📍 ${rep.comuna || "Chile"} · ${tiempoHace(rep.timestamp)}</div>
          ${rep.detalle ? `<div style="font-size:11px;color:#0f172a;margin-top:4px;padding:4px 6px;background:#f1f5f9;border-radius:6px;">${rep.detalle.replace(/</g, "&lt;")}</div>` : ""}
          <div style="font-size:10px;color:#0F766E;font-weight:700;margin-top:4px;">👍 ${rep.siCount || 0} confirman · 👎 ${rep.noCount || 0} dicen no</div>
          <div style="font-size:10px;color:#64748b;margin-top:2px;">Reportado por ${rep.autor} · guardado en vivo</div>
        </div>
      `);
      marker.addTo(layerReportesRef.current!);
    });
  }, [reportes, filtroTipo, destino, miUbicacion, comunaActiva]);

  // Detección automática del lugar donde estás (<= 140 m): "Estás en Metro Carlos Valdovinos", "Estás en Plaza..."
  useEffect(() => {
    if (!miUbicacion || poisDetectados.length === 0) {
      setLugarActualCercano(null);
      return;
    }
    let mejor: { nombre: string; tipo: "metro" | "plaza" | "juego"; distM: number } | null = null;
    for (const poi of poisDetectados) {
      const distM = Math.round(haversineKm(miUbicacion, [poi.lat, poi.lng]) * 1000);
      if (distM <= 140 && (!mejor || distM < mejor.distM)) {
        mejor = { nombre: poi.nombre, tipo: poi.tipo, distM };
      }
    }
    setLugarActualCercano(mejor);
  }, [miUbicacion, poisDetectados]);

  // Render user avatar ("mini personita") + icono automático si está en Metro / Plaza / Juegos
  useEffect(() => {
    if (!mapRef.current || !miUbicacion) return;
    const emojiU = lugarActualCercano
      ? lugarActualCercano.tipo === "metro"
        ? "🚇"
        : lugarActualCercano.tipo === "juego"
        ? "🛝"
        : "🌳"
      : "🧒";
    const colorU = lugarActualCercano
      ? lugarActualCercano.tipo === "metro"
        ? "#DC2626"
        : lugarActualCercano.tipo === "juego"
        ? "#F97316"
        : "#0F766E"
      : "#0F766E";
    const labelU = lugarActualCercano
      ? lugarActualCercano.nombre.length > 18
        ? `${lugarActualCercano.nombre.slice(0, 17)}…`
        : lugarActualCercano.nombre
      : "Tú";
    const iconoU = crearIconoPersonita(emojiU, colorU, labelU, true);
    if (!userMarkerRef.current) {
      userMarkerRef.current = L.marker(miUbicacion, {
        icon: iconoU,
        zIndexOffset: 1000,
      }).addTo(mapRef.current);
    } else {
      userMarkerRef.current.setLatLng(miUbicacion);
      userMarkerRef.current.setIcon(iconoU);
    }
    const radio = precisionGps && precisionGps > 5 && precisionGps < 200 ? precisionGps : 22;
    if (!accuracyCircleRef.current) {
      accuracyCircleRef.current = L.circle(miUbicacion, {
        radius: radio,
        color: colorU,
        fillColor: colorU,
        fillOpacity: 0.14,
        weight: 1.5,
      }).addTo(mapRef.current);
    } else {
      accuracyCircleRef.current.setLatLng(miUbicacion);
      accuracyCircleRef.current.setRadius(radio);
      accuracyCircleRef.current.setStyle({ color: colorU, fillColor: colorU });
    }
  }, [miUbicacion, precisionGps, lugarActualCercano]);

  // Pending pin preview
  useEffect(() => {
    if (!mapRef.current) return;
    if (pendingMarkerRef.current) {
      pendingMarkerRef.current.remove();
      pendingMarkerRef.current = null;
    }
    if (!puntoElegido || !mostrarPanelReporte) return;
    const primero = tiposSel[0] || "tranquila_familiar";
    const meta = CATALOGO_WAZE.find((c) => c.tipo === primero) || CATALOGO_WAZE[0];
    pendingMarkerRef.current = L.marker(puntoElegido, {
      icon: crearIconoPersonita(meta.emoji, "#F97316", tiposSel.length > 1 ? `${tiposSel.length} aquí` : "Aquí", true),
    }).addTo(mapRef.current);
  }, [puntoElegido, mostrarPanelReporte, tiposSel]);

  const recentrarEnMi = () => {
    setSeguirGPS(true);
    if (miUbicacion && mapRef.current) {
      mapRef.current.setView(miUbicacion, 16, { animate: true });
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
    if (tiposSel.length === 0) return;
    setEnviando(true);
    try {
      const latBase = Number(target[0].toFixed(5));
      const lngBase = Number(target[1].toFixed(5));
      const comunaFinal = comunaActiva && comunaActiva !== "Todas" ? comunaActiva : "Chile";
      const detFinal = [lugarActualCercano ? `En ${lugarActualCercano.nombre}` : "", detalleSel.trim()].filter(Boolean).join(" · ") || undefined;
      for (const tipoItem of tiposSel) {
        await onNuevoReporte({
          tipo: tipoItem,
          lat: latBase,
          lng: lngBase,
          comuna: comunaFinal,
          detalle: detFinal,
        });
      }
      setDetalleSel("");
      setTiposSel(["tranquila_familiar"]);
      setMostrarPanelReporte(false);
      setPuntoElegido(null);
    } finally {
      setEnviando(false);
    }
  };

  const rutaActiva = rutas[modoRuta];
  const reportesActivos = reportes.filter((r) => !((r.noCount || 0) >= 1));
  const centroAlertasLista = destino?.coords || miUbicacion || COORDS_CHILE_WAZE[comunaActiva] || COORDS_CHILE_WAZE.Santiago;
  const reportesCercanos = reportesActivos.filter((r) => typeof r.lat === "number" && typeof r.lng === "number" && haversineKm(centroAlertasLista, [r.lat, r.lng]) <= 2);
  const filtrados = filtroTipo === "todos" ? reportesCercanos : reportesCercanos.filter((r) => r.tipo === filtroTipo);

  return (
    <div className="space-y-2.5">
      {/* Header compacto + Buscador "¿Adónde vas?" tipo Waze */}
      <div className="rounded-3xl bg-[#1E1B4B] text-white p-3.5 shadow-sm space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <div>
            <p className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-300">
              Navegador familiar · todo Chile
            </p>
            <h2 className="text-base font-extrabold leading-tight">🧍 Tu plaza en tiempo real</h2>
          </div>
          <span
            className={`text-[10px] font-extrabold px-2.5 py-1 rounded-full ${
              estadoGps === "activo"
                ? "bg-[#10B981] text-white"
                : estadoGps === "conectando"
                ? "bg-amber-500 text-white"
                : "bg-rose-600 text-white"
            }`}
          >
            {estadoGps === "activo"
              ? seguirGPS
                ? "● GPS vivo"
                : "● GPS listo"
              : estadoGps === "conectando"
              ? "◌ GPS..."
              : "⚠ Sin GPS"}
          </span>
        </div>

        {/* Buscador "¿Adónde vas?" */}
        <div className="relative">
          <div className="flex items-center gap-2 bg-white rounded-2xl px-3 py-2 text-slate-900 shadow-xs">
            <Search className="w-4 h-4 text-[#0F766E] shrink-0" />
            <input
              type="text"
              value={busqueda}
              onChange={(e) => buscarDireccion(e.target.value)}
              placeholder="¿Adónde vas? Calle, plaza, restaurante, mall..."
              className="w-full text-xs font-semibold outline-none bg-transparent placeholder:text-slate-400"
            />
            {busqueda && (
              <button
                type="button"
                onClick={() => {
                  setBusqueda("");
                  setSugerencias([]);
                  setDestino(null);
                  setRutas({});
                }}
                className="text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {sugerencias.length > 0 && (
            <div className="absolute left-0 right-0 mt-1 bg-white rounded-2xl shadow-xl border border-emerald-200 overflow-hidden z-[600]">
              {sugerencias.map((s, idx) => (
                <button
                  key={`${s.lat}-${s.lon}-${idx}`}
                  type="button"
                  onClick={() => calcularRutasHacia(s.display_name, [Number(s.lat), Number(s.lon)])}
                  className="w-full text-left px-3 py-2.5 text-xs text-slate-800 hover:bg-emerald-50 border-b last:border-b-0 border-slate-100 flex items-center gap-2 cursor-pointer"
                >
                  <MapPin className="w-3.5 h-3.5 text-[#0F766E] shrink-0" />
                  <span className="truncate">{s.display_name}</span>
                </button>
              ))}
            </div>
          )}
          {buscandoLugar && (
            <p className="text-[10px] text-indigo-200 mt-1">Buscando lugares en Chile...</p>
          )}
        </div>

        {/* Capas rápidas: Plazas/Juegos, Comida, Metro, Ciclovías */}
        <div className="flex gap-1.5 overflow-x-auto pb-0.5 no-scrollbar">
          <button
            type="button"
            onClick={() => setCapasPOI((p) => ({ ...p, plazas: !p.plazas }))}
            className={`shrink-0 text-[10px] font-extrabold px-2.5 py-1 rounded-full inline-flex items-center gap-1 cursor-pointer ${
              capasPOI.plazas ? "bg-[#0F766E] text-white" : "bg-white/15 text-indigo-100"
            }`}
          >
            <Trees className="w-3 h-3" /> Plazas / Juegos
          </button>
          <button
            type="button"
            onClick={() => setCapasPOI((p) => ({ ...p, comida: !p.comida }))}
            className={`shrink-0 text-[10px] font-extrabold px-2.5 py-1 rounded-full inline-flex items-center gap-1 cursor-pointer ${
              capasPOI.comida ? "bg-[#4F46E5] text-white" : "bg-white/15 text-indigo-100"
            }`}
          >
            <Utensils className="w-3 h-3" /> Comida / Cafés
          </button>
          <button
            type="button"
            onClick={() => setCapasPOI((p) => ({ ...p, metro: !p.metro }))}
            className={`shrink-0 text-[10px] font-extrabold px-2.5 py-1 rounded-full inline-flex items-center gap-1 cursor-pointer ${
              capasPOI.metro ? "bg-[#DC2626] text-white" : "bg-white/15 text-indigo-100"
            }`}
          >
            <TrainFront className="w-3 h-3" /> Metros
          </button>
          <button
            type="button"
            onClick={() => setCapasPOI((p) => ({ ...p, ciclovia: !p.ciclovia }))}
            className={`shrink-0 text-[10px] font-extrabold px-2.5 py-1 rounded-full inline-flex items-center gap-1 cursor-pointer ${
              capasPOI.ciclovia ? "bg-[#7C3AED] text-white" : "bg-white/15 text-indigo-100"
            }`}
          >
            <Bike className="w-3 h-3" /> Ciclovías
          </button>
        </div>
        {infoCiclovia && <p className="text-[10px] text-emerald-200 font-semibold">{infoCiclovia}</p>}
      </div>

      {/* Barra comparadora de rutas estilo Waze (A pie / Bicicleta / Metro) */}
      {destino && (
        <div className="rounded-3xl bg-white border-2 border-[#0F766E] shadow-md overflow-hidden">
          <div className="grid grid-cols-4 divide-x divide-slate-200 text-center">
            {(["pie", "bici", "metro", "auto"] as ModoRuta[]).map((m) => {
              const r = rutas[m];
              const act = modoRuta === m;
              const col = m === "pie" ? "#0F766E" : m === "bici" ? "#7C3AED" : m === "auto" ? "#1E1B4B" : "#DC2626";
              return (
                <button
                  key={m}
                  type="button"
                  onClick={() => { setModoRuta(m); setPasoActualIdx(0); }}
                  className={`py-2.5 px-0.5 transition cursor-pointer ${act ? "text-white" : "bg-white text-slate-800 hover:bg-slate-50"}`}
                  style={act ? { backgroundColor: col } : undefined}
                >
                  <div className="flex items-center justify-center gap-1 text-[10px] font-extrabold">
                    {m === "pie" && <Footprints className="w-3.5 h-3.5" />}
                    {m === "bici" && <Bike className="w-3.5 h-3.5" />}
                    {m === "metro" && <TrainFront className="w-3.5 h-3.5" />}
                    {m === "auto" && <Car className="w-3.5 h-3.5" />}
                    <span>{m === "pie" ? "Pie" : m === "bici" ? "Bici" : m === "auto" ? "Auto" : "Metro"}</span>
                  </div>
                  <p className="text-sm font-black mt-0.5">{calculandoRuta ? "..." : r ? `${r.minutos} min` : "—"}</p>
                  <p className={`text-[10px] ${act ? "text-white/90" : "text-slate-500"}`}>{r ? `${r.km} km` : ""}</p>
                </button>
              );
            })}
          </div>
          {rutaActiva && (
            <div className="px-3.5 py-2.5 bg-[#F4F8F6] border-t border-emerald-100 space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-extrabold text-[#1E1B4B] flex items-center gap-1.5 truncate">
                  <CornerUpRight className="w-4 h-4 text-[#0F766E] shrink-0" />
                  <span className="truncate">{rutaActiva.pasos[0] || "Sigue la línea marcada en el mapa"}</span>
                </p>
                <button
                  type="button"
                  onClick={() => setMostrarPasos((v) => !v)}
                  className="text-[10px] font-extrabold text-[#0F766E] underline shrink-0 cursor-pointer"
                >
                  {mostrarPasos ? "Ocultar" : "Ver pasos"}
                </button>
              </div>
              {mostrarPasos && (
                <ul className="space-y-1 pt-1 text-[11px] text-slate-700">
                  {rutaActiva.pasos.map((paso, i) => (
                    <li key={i} className="flex items-start gap-1.5">
                      <ArrowRight className="w-3 h-3 text-[#0F766E] mt-0.5 shrink-0" />
                      <span>{paso}</span>
                    </li>
                  ))}
                </ul>
              )}
              <div className="flex items-center justify-between gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    const nextNav = !navegandoEnVivo;
                    setNavegandoEnVivo(nextNav);
                    if (nextNav) {
                      setPasoActualIdx(0);
                      setSeguirGPS(true);
                      if (vozActiva && rutaActiva?.pasos?.[0]) {
                        hablarEspanol(`Iniciando ruta. ${rutaActiva.pasos[0]}`);
                      }
                      if (miUbicacion && mapRef.current) {
                        mapRef.current.setView(miUbicacion, 17, { animate: true });
                      } else if (mapRef.current) {
                        mapRef.current.setView(rutaActiva.coords[0], 17, { animate: true });
                      }
                    }
                  }}
                  className={`text-[11px] font-extrabold px-3.5 py-1.5 rounded-xl cursor-pointer ${
                    navegandoEnVivo
                      ? "bg-[#0F766E] text-white"
                      : "bg-[#1E1B4B] hover:bg-[#0F766E] text-white"
                  }`}
                >
                  {navegandoEnVivo ? "● Navegando en vivo" : "▶ Iniciar ruta aquí"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setNavegandoEnVivo(false);
                    setPasoActualIdx(0);
                    setDestino(null);
                    setRutas({});
                    setMostrarPasos(false);
                  }}
                  className="text-[10px] font-bold text-rose-600 cursor-pointer"
                >
                  ✕ Terminar
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Mapa principal interactivo */}
      <div className="relative rounded-3xl overflow-hidden border border-emerald-200 shadow-sm bg-slate-100">
        <div ref={mapDivRef} className="w-full h-[420px] sm:h-[470px] z-0" />
        {navegandoEnVivo && rutaActiva && (
          <div className="absolute top-2.5 left-2.5 right-2.5 z-[450] rounded-2xl bg-[#1E1B4B]/95 text-white p-3 shadow-xl border border-emerald-400/50 space-y-1.5">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <CornerUpRight className="w-6 h-6 text-[#34D399] shrink-0" />
                <div className="min-w-0">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-300">
                    {modoRuta === "pie" ? "🚶 A pie" : modoRuta === "bici" ? "🚲 Bicicleta" : modoRuta === "auto" ? "🚗 Auto" : "🚇 Metro"} · {rutaActiva.minutos} min ({rutaActiva.km} km)
                  </p>
                  <p className="text-xs font-extrabold leading-snug">
                    {rutaActiva.pasos[pasoActualIdx] || rutaActiva.pasos[0] || "Sigue la línea trazada en el mapa"}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={alternarVoz}
                  className="text-xs font-extrabold bg-white/15 hover:bg-white/25 p-1.5 rounded-lg cursor-pointer"
                  title={vozActiva ? "Silenciar voz" : "Activar voz"}
                >
                  {vozActiva ? <Volume2 className="w-4 h-4 text-emerald-300" /> : <VolumeX className="w-4 h-4 text-slate-300" />}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setNavegandoEnVivo(false);
                    if (typeof window !== "undefined" && "speechSynthesis" in window) window.speechSynthesis.cancel();
                  }}
                  className="text-xs font-extrabold bg-white/15 hover:bg-white/25 px-2 py-1 rounded-lg cursor-pointer"
                >
                  ✕
                </button>
              </div>
            </div>
            {rutaActiva.pasos.length > 1 && (
              <div className="flex items-center justify-between text-[10px] pt-0.5">
                <button
                  type="button"
                  disabled={pasoActualIdx === 0}
                  onClick={() => { const ni = Math.max(0, pasoActualIdx - 1); setPasoActualIdx(ni); if (vozActiva && rutaActiva.pasos[ni]) hablarEspanol(rutaActiva.pasos[ni]); }}
                  className="font-bold text-indigo-200 disabled:opacity-40 cursor-pointer"
                >
                  ← Paso anterior
                </button>
                <span className="text-indigo-200 font-semibold">
                  Paso {pasoActualIdx + 1} de {rutaActiva.pasos.length}
                </span>
                <button
                  type="button"
                  disabled={pasoActualIdx >= rutaActiva.pasos.length - 1}
                  onClick={() => { const ni = Math.min(rutaActiva.pasos.length - 1, pasoActualIdx + 1); setPasoActualIdx(ni); if (vozActiva && rutaActiva.pasos[ni]) hablarEspanol(rutaActiva.pasos[ni]); }}
                  className="font-extrabold text-emerald-300 disabled:opacity-40 cursor-pointer"
                >
                  Siguiente →
                </button>
              </div>
            )}
          </div>
        )}
        <div className={`absolute ${navegandoEnVivo && rutaActiva ? "top-28" : "top-2.5"} left-2.5 right-14 z-[400] flex flex-col gap-1 items-start pointer-events-none`}>
          {lugarActualCercano && (
            <div
              className="pointer-events-auto text-white text-[11px] font-extrabold px-3 py-1.5 rounded-2xl shadow-lg inline-flex items-center gap-1.5"
              style={{
                backgroundColor:
                  lugarActualCercano.tipo === "metro"
                    ? "#DC2626"
                    : lugarActualCercano.tipo === "juego"
                    ? "#F97316"
                    : "#0F766E",
              }}
            >
              <span>
                {lugarActualCercano.tipo === "metro" ? "🚇" : lugarActualCercano.tipo === "juego" ? "🛝" : "🌳"}
              </span>
              <span>Estás en {lugarActualCercano.nombre}</span>
            </div>
          )}
          <div className="bg-white/95 backdrop-blur-xs border border-emerald-200 rounded-xl px-2.5 py-1 text-[10px] font-extrabold text-[#1E1B4B] shadow-xs">
            {cargandoPOI ? "Cargando plazas y metros..." : estadoGps === "activo" ? `GPS vivo (±${precisionGps || 15} m)` : "Toca el mapa para alertar"}
          </div>
        </div>
        <div className="absolute bottom-3 left-3 z-[400] flex items-center gap-1.5">
          <button
            type="button"
            onClick={recentrarEnMi}
            className="bg-[#1E1B4B] hover:bg-[#0F766E] text-white text-[11px] font-extrabold px-3 py-2 rounded-full shadow-lg inline-flex items-center gap-1 cursor-pointer"
          >
            <LocateFixed className="w-3.5 h-3.5" />
            {seguirGPS ? "Siguiéndote" : "Centrar"}
          </button>
          <button
            type="button"
            onClick={alternarVoz}
            className={`text-[11px] font-extrabold px-2.5 py-2 rounded-full shadow-lg inline-flex items-center gap-1 cursor-pointer border ${
              vozActiva
                ? "bg-white text-[#0F766E] border-emerald-200"
                : "bg-slate-800 text-slate-200 border-slate-700"
            }`}
            title={vozActiva ? "Desactivar voz del mapa" : "Activar voz del mapa"}
          >
            {vozActiva ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
            <span>{vozActiva ? "Voz" : "Sin sonido"}</span>
          </button>
          {onRefrescar && (
            <button
              type="button"
              onClick={onRefrescar}
              className="bg-white text-[#1E1B4B] p-2 rounded-full shadow-lg border border-slate-200 cursor-pointer"
              title="Actualizar alertas"
            >
              <RefreshCw className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
        <button
          type="button"
          onClick={() => {
            if (miUbicacion) setPuntoElegido(miUbicacion);
            else if (mapRef.current) {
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

      {/* Aviso automático por proximidad estilo Waze: "¿Aún sigue aquí?" */}
      {alertaCercana && (() => {
        const meta = CATALOGO_WAZE.find((c) => c.tipo === alertaCercana.rep.tipo) || CATALOGO_WAZE[0];
        return (
          <div
            className="rounded-3xl border-2 p-3.5 shadow-lg space-y-2.5 animate-pulse-once"
            style={{ backgroundColor: meta.bg, borderColor: meta.color }}
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className="w-10 h-10 rounded-full bg-white flex items-center justify-center text-xl border-2 shrink-0" style={{ borderColor: meta.color }}>
                  {meta.emoji}
                </span>
                <div>
                  <p className="text-[10px] font-extrabold uppercase tracking-wider" style={{ color: meta.color }}>
                    Estás a ~{alertaCercana.distM} m · Confirmación en vivo
                  </p>
                  <h3 className="text-sm font-extrabold text-slate-900">
                    ¿Aún hay {meta.label.toLowerCase()}?
                  </h3>
                  <p className="text-[11px] text-slate-600">
                    {tiempoHace(alertaCercana.rep.timestamp)} · 👍 {alertaCercana.rep.siCount || 0} confirman · 👎 {alertaCercana.rep.noCount || 0} ya no
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setAlertaCercana(null)}
                className="text-slate-500 hover:text-slate-800 p-1 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => registrarVoto(alertaCercana.rep.id, "si")}
                className="rounded-2xl bg-[#0F766E] hover:bg-[#115E59] text-white text-xs font-extrabold py-2.5 cursor-pointer shadow-xs"
              >
                ✅ Sí, sigue aquí
              </button>
              <button
                type="button"
                onClick={() => registrarVoto(alertaCercana.rep.id, "no")}
                className="rounded-2xl bg-white hover:bg-rose-50 text-rose-700 border border-rose-300 text-xs font-extrabold py-2.5 cursor-pointer"
              >
                ❌ Ya no está
              </button>
            </div>
          </div>
        );
      })()}

      {/* Metros cercanos detectados */}
      {metrosCercanos.length > 0 && (
        <div className="rounded-2xl bg-rose-50 border border-rose-200 px-3 py-2 space-y-1">
          <p className="text-[10px] font-extrabold uppercase text-rose-800 flex items-center gap-1">
            <TrainFront className="w-3.5 h-3.5" /> Metros cercanos a ti:
          </p>
          <div className="flex flex-wrap gap-1.5">
            {metrosCercanos.map((st) => (
              <button
                key={`${st.nombre}-${st.lat}`}
                type="button"
                onClick={() => calcularRutasHacia(`Metro ${st.nombre}`, [st.lat, st.lng])}
                className="text-[10px] font-bold bg-white border border-rose-200 text-rose-900 px-2.5 py-1 rounded-full cursor-pointer hover:bg-rose-100"
              >
                🚇 {st.nombre} · {Math.round(st.distKm * 1000)} m
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Filtros de alertas en vivo (incluye ciclovías) */}
      <div className="flex gap-1.5 overflow-x-auto pb-1 no-scrollbar">
        <button
          type="button"
          onClick={() => setFiltroTipo("todos")}
          className={`shrink-0 text-[11px] font-extrabold px-3 py-1.5 rounded-full border cursor-pointer ${
            filtroTipo === "todos" ? "bg-[#1E1B4B] text-white border-[#1E1B4B]" : "bg-white text-slate-700 border-emerald-200"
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
                filtroTipo === item.tipo ? "text-white border-transparent" : "bg-white text-slate-700 border-slate-200"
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

      {/* Panel para publicar alerta (seguridad, limpieza y estado de ciclovía) */}
      {mostrarPanelReporte && (
        <div className="rounded-3xl bg-white border-2 border-[#0F766E] p-4 shadow-md space-y-3">
          <div className="flex items-center justify-between">
            <div><h3 className="text-sm font-extrabold text-[#1E1B4B]">¿Qué ves en este punto?</h3><p className="text-[10px] text-slate-500">Puedes marcar <strong>varias alertas a la vez</strong></p></div>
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
            {CATALOGO_WAZE.map((item) => {
              const marcado = tiposSel.includes(item.tipo);
              return (
                <button
                  key={item.tipo}
                  type="button"
                  onClick={() => {
                    setTiposSel((prev) =>
                      prev.includes(item.tipo)
                        ? prev.length > 1
                          ? prev.filter((x) => x !== item.tipo)
                          : prev
                        : [...prev, item.tipo]
                    );
                  }}
                  className={`relative rounded-2xl border p-2 text-center transition cursor-pointer flex flex-col items-center gap-1 ${
                    marcado ? "ring-2 ring-offset-1 font-extrabold" : "bg-slate-50 border-slate-200 hover:bg-white"
                  }`}
                  style={
                    marcado
                      ? { backgroundColor: item.bg, borderColor: item.color, color: item.color }
                      : undefined
                  }
                >
                  {marcado && (
                    <span className="absolute top-1 right-1 text-[9px] font-black bg-[#0F766E] text-white w-4 h-4 rounded-full flex items-center justify-center">
                      ✓
                    </span>
                  )}
                  <span className="text-xl leading-none">{item.emoji}</span>
                  <span className="text-[10px] leading-tight text-slate-800">{item.label}</span>
                </button>
              );
            })}
          </div>
          <input
            type="text"
            value={detalleSel}
            onChange={(e) => setDetalleSel(e.target.value)}
            placeholder="Nota opcional (ej: ciclovía cortada en la esquina, plaza muy limpia)..."
            className="w-full rounded-xl border border-emerald-200 px-3 py-2 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0F766E]"
          />
          <div className="flex items-center justify-between gap-2">
            <span className="text-[10px] text-slate-500">En vivo para todo Chile · guardado en vivo</span>
            <button
              type="button"
              disabled={enviando}
              onClick={confirmarReporte}
              className="text-xs font-extrabold bg-[#0F766E] hover:bg-[#115E59] text-white px-4 py-2 rounded-xl cursor-pointer disabled:opacity-50"
            >
              {enviando ? "Publicando..." : tiposSel.length > 1 ? `Publicar ${tiposSel.length} alertas` : "Publicar alerta"}
            </button>
          </div>
        </div>
      )}

      {/* Lista de avisos activos en las últimas 2 horas */}
      <div className="rounded-3xl bg-white border border-emerald-100 p-4 space-y-2.5">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#1E1B4B] flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-[#0F766E]" />
            Alertas en vivo (guardadas)
          </h3>
          <span className="text-[10px] font-bold text-slate-500">{filtrados.length} en pantalla</span>
        </div>
        {filtrados.length === 0 ? (
          <div className="rounded-2xl bg-[#F4F8F6] border border-dashed border-emerald-200 p-4 text-center text-xs text-slate-600">
            Aún no hay alertas guardadas. Toca <strong>+ Alertar</strong> para reportar seguridad, limpieza o estado de ciclovía.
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
                    <span className="w-8 h-8 rounded-full bg-white flex items-center justify-center text-base border-2 shrink-0" style={{ borderColor: meta.color }}>
                      {meta.emoji}
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs font-extrabold text-slate-900 truncate">{meta.label}</p>
                      <p className="text-[11px] text-slate-600 truncate">
                        📍 {rep.comuna} {rep.detalle ? `· ${rep.detalle}` : ""}
                      </p>
                      <p className="text-[10px] font-bold text-[#0F766E] mt-0.5">
                        👍 {rep.siCount || 0} confirman · 👎 {rep.noCount || 0} dicen no
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-1 shrink-0">
                    <span className="text-[10px] font-extrabold text-slate-600 bg-white px-2 py-0.5 rounded-full border border-slate-200">
                      {tiempoHace(rep.timestamp)}
                    </span>
                    <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                      <button
                        type="button"
                        onClick={() => registrarVoto(rep.id, "si")}
                        className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full border cursor-pointer ${
                          votosLocales[rep.id] === "si"
                            ? "bg-[#0F766E] text-white border-[#0F766E]"
                            : "bg-white text-emerald-700 border-emerald-200 hover:bg-emerald-50"
                        }`}
                      >
                        Sigue
                      </button>
                      <button
                        type="button"
                        onClick={() => registrarVoto(rep.id, "no")}
                        className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full border cursor-pointer ${
                          votosLocales[rep.id] === "no"
                            ? "bg-rose-600 text-white border-rose-600"
                            : "bg-white text-rose-700 border-rose-200 hover:bg-rose-50"
                        }`}
                      >
                        Ya no
                      </button>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

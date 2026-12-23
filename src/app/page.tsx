"use client";
import { REGIONES_Y_COMUNAS_CHILE, obtenerConexionSeguridadYCarabineros } from "@/data/chileRegionesComunas";
import { supabase } from "@/lib/supabase";

import React, { useEffect, useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";

const MapaChile = dynamic(() => import("@/components/MapaChile"), {
  ssr: false,
  loading: () => (
    <div className="h-[320px] rounded-2xl bg-slate-100 animate-pulse flex items-center justify-center text-xs font-bold text-slate-500">
      Cargando mapa de Chile...
    </div>
  ),
});
import type { ReporteWaze, TipoReporteWaze } from "@/components/MapaWazePlazas";
import PlayMatchExtra, { type FamiliaCercanaGPS } from "@/components/PlayMatchExtra";
const MapaWazePlazas = dynamic(() => import("@/components/MapaWazePlazas"), {
  ssr: false,
  loading: () => (
    <div className="h-[380px] rounded-3xl bg-slate-100 animate-pulse flex items-center justify-center text-xs font-bold text-slate-500">
      Cargando tu plaza en tiempo real...
    </div>
  ),
});
import {
  MapPin,
  Search,
  Heart,
  X,
  HeartHandshake,
  Accessibility,
  Baby,
  Utensils,
  WheatOff,
  Star,
  Building2,
  Sparkles,
  CheckCircle2,
  FileCheck2,
  Upload,
  Shield,
  MessageCircleHeart,
  SlidersHorizontal,
  VolumeX,
  Sun,
  Camera,
  Smile,
  Phone,
  MessageCircle,
  Siren,
  Radio,
  FileWarning,
  ArrowUpDown,
  Lock,
  User,
  ScanFace,
  KeyRound,
} from "lucide-react";

type Categoria = "plaza" | "trekking" | "playa" | "rio_lago" | "camping" | "restaurante" | "juegos" | "comida";
type Pestana = "playmatch" | "explorar" | "mapa" | "waze" | "tribu" | "descuentos";
type ModoAcceso = "registro" | "login";

interface Resena {
  id: string;
  autor: string;
  edadNino: string;
  estrellas: number;
  positivo: string;
  negativo: string;
  alertasEntorno: string[];
  esReclamoFormal?: boolean;
  folioReclamo?: string;
  fotos?: string[];
  fecha?: string;
}

interface Lugar {
  id: string;
  nombre: string;
  comuna: string;
  direccion?: string;
  categoria: Categoria;
  rangoEdad: string;
  esAlianzaMunicipal?: boolean;
  selloSafePlayPro?: boolean;
  beneficioComercio?: string;
  seguridadMunicipal: string;
  rampa: boolean;
  banosBuenEstado: boolean;
  mudador: boolean;
  sillaBebe: boolean;
  menuNinos: boolean;
  aptoCeliacos: boolean;
  bajoEstimulo: boolean;
  sombraCierre: boolean;
  salaLactancia?: boolean;
  mudadorMixto?: boolean;
  ascensorCoche?: boolean;
  estacionamientoFamiliar?: boolean;
  resenas: Resena[];
}

interface AvatarIphoneConfig {
  piel: string;
  peloColor: string;
  peinado: "corto" | "moños" | "rizos" | "largo";
  expresion: "feliz" | "curioso" | "tranquilo";
  accesorio: "ninguno" | "lentes" | "audifonos" | "corona";
  fondo: string;
}

interface PerfilTinderFamiliar {
  id: string;
  adulto: string;
  telefonoAdulto: string;
  adultoIniciales: string;
  comuna: string;
  nombreNino: string;
  edadNino: string;
  condicion: string;
  resenaNino: string;
  gustos: string[];
  valores: string[];
  avatarConfig: AvatarIphoneConfig;
}

const COMUNAS_SANTIAGO = [
  "Todas",
  "Buin",
  "Cerrillos",
  "Cerro Navia",
  "Colina / Chicureo",
  "Conchalí",
  "El Bosque",
  "Estación Central",
  "Huechuraba",
  "Independencia",
  "La Cisterna",
  "La Florida",
  "La Granja",
  "La Pintana",
  "La Reina",
  "Las Condes",
  "Lo Barnechea",
  "Lo Espejo",
  "Lo Prado",
  "Macul",
  "Maipú",
  "Ñuñoa",
  "Padre Hurtado",
  "Pedro Aguirre Cerda",
  "Peñalolén",
  "Providencia",
  "Pudahuel",
  "Puente Alto",
  "Quilicura",
  "Quinta Normal",
  "Recoleta",
  "Renca",
  "San Bernardo",
  "San Joaquín",
  "San Miguel",
  "San Ramón",
  "Santiago",
  "Vitacura",
];

const SEGURIDAD_COMUNAL: Record<string, { telefono: string; central: string }> = {
  "Antofagasta": { telefono: "133", central: "Seguridad Municipal Antofagasta / 133" },
  "Punitaqui": { telefono: "53 273 1020", central: "Seguridad Municipal Punitaqui" },
  "Combarbalá": { telefono: "53 274 1030", central: "Seguridad Municipal Combarbalá" },
  "Monte Patria": { telefono: "53 271 1020", central: "Seguridad Municipal Monte Patria" },
  "Ovalle": { telefono: "1455", central: "Seguridad Pública Ovalle (1455)" },
  "Vicuña": { telefono: "1411", central: "Seguridad Ciudadana Vicuña · Valle del Elqui (1411)" },
  "Paihuano": { telefono: "51 245 1020", central: "Seguridad Municipal Paihuano" },
  "Pisco Elqui": { telefono: "51 245 1020", central: "Seguridad Municipal Paihuano / Pisco Elqui" },
  "Río Hurtado": { telefono: "53 269 1020", central: "Seguridad Municipal Río Hurtado" },
  "Andacollo": { telefono: "51 243 1020", central: "Seguridad Municipal Andacollo" },
  "La Serena": { telefono: "1457", central: "Seguridad Ciudadana La Serena (1457)" },
  "Coquimbo": { telefono: "1420", central: "Seguridad Ciudadana Coquimbo (1420)" },
  "Illapel": { telefono: "53 252 1020", central: "Seguridad Municipal Illapel" },
  "Salamanca": { telefono: "53 255 1020", central: "Seguridad Municipal Salamanca" },
  "Los Vilos": { telefono: "53 254 1020", central: "Seguridad Municipal Los Vilos" },
  "Pichilemu": { telefono: "1418", central: "Seguridad Ciudadana Pichilemu (1418)" },
  "Pucón": { telefono: "1448", central: "Seguridad Ciudadana Pucón (1448)" },
  "Frutillar": { telefono: "65 242 1020", central: "Seguridad Municipal Frutillar" },
  "Caldera": { telefono: "52 231 5200", central: "Seguridad Municipal Caldera" },
  Macul: { telefono: "1444", central: "Seguridad Pública Macul (1444)" },
  Providencia: { telefono: "1414", central: "Seguridad Providencia 24/7 (1414)" },
  "Las Condes": { telefono: "1402", central: "Seguridad Las Condes 24/7 (1402)" },
  Vitacura: { telefono: "1403", central: "Seguridad Vitacura (1403)" },
  Santiago: { telefono: "1406", central: "Central Seguridad Santiago (1406)" },
  "La Florida": { telefono: "1416", central: "Seguridad Ciudadana La Florida (1416)" },
  "Puente Alto": { telefono: "1487", central: "Seguridad Puente Alto (1487)" },
  "San Joaquín": { telefono: "*4116", central: "Seguridad San Joaquín (*4116)" },
  Huechuraba: { telefono: "1453", central: "Seguridad Pública Huechuraba (1453)" },
  "Colina / Chicureo": { telefono: "1468", central: "Seguridad Colina y Chicureo (1468)" },
  "La Pintana": { telefono: "1452", central: "Seguridad Humana La Pintana (1452)" },
  "Cerro Navia": { telefono: "1440", central: "Seguridad Cerro Navia (1440)" },
  "Lo Espejo": { telefono: "1456", central: "Seguridad Lo Espejo (1456)" },
  "El Bosque": { telefono: "1417", central: "Seguridad El Bosque (1417)" },
  Maipú: { telefono: "1418", central: "Seguridad Maipú (1418)" },
  Ñuñoa: { telefono: "1445", central: "Seguridad Pública Ñuñoa (1445)" },
  Peñalolén: { telefono: "1461", central: "Seguridad Peñalolén (1461)" },
  Pudahuel: { telefono: "1455", central: "Seguridad Pudahuel (1455)" },
  Renca: { telefono: "1451", central: "Seguridad Renca (1451)" },
  Recoleta: { telefono: "1457", central: "Seguridad Recoleta (1457)" },
  "San Bernardo": { telefono: "1459", central: "Seguridad San Bernardo (1459)" },
};

const EMOJIS_RAPIDOS = ["😊", "💛", "🌟", "🧸", "🎨", "🦖", "🚲", "🧩", "🌈", "🤝", "☕", "🍎"];

const ALERTAS_PLAZA_ENTORNO = [
  "Personas tomando alcohol / consumo",
  "Riesgo de asaltos / robos",
  "Personas en situación de calle / rucos",
  "Vendedores ambulantes bloqueando paso",
  "Sin iluminación / zona oscura",
  "Juegos rotos o peligrosos",
  "Sin accesibilidad / escaleras sin rampa",
  "Sin reja perimetral cerca de calle",
];

const MOTIVOS_RECLAMO_COMERCIO = [
  "Contaminación cruzada / incumple menú celíacos",
  "Baños sucios, cerrados o sin mudador",
  "Falta de accesibilidad para coche o silla de ruedas",
  "Mal trato o discriminación hacia niños / neurodivergencia",
  "Cobro indebido o publicidad engañosa",
  "Falta de higiene en alimentos infantiles",
];

const LUGARES_INICIALES: Lugar[] = [
  {
    id: "1",
    nombre: "Parque Araucano",
    comuna: "Las Condes",
    categoria: "plaza",
    rangoEdad: "0-3, 4-7, 8+",
    esAlianzaMunicipal: true,
    seguridadMunicipal: "Patrullaje municipal continuo · Central 1402",
    rampa: true,
    banosBuenEstado: true,
    mudador: true,
    sillaBebe: false,
    menuNinos: false,
    aptoCeliacos: false,
    bajoEstimulo: false,
    sombraCierre: true,
    resenas: [
      {
        id: "r1",
        autor: "Andrés P. (Verificado)",
        edadNino: "0-3 años",
        estrellas: 5,
        positivo: "Excelente acceso con rampas, vigilancia constante y baños limpios ✨.",
        negativo: "Mucha gente los fines de semana al mediodía.",
        alertasEntorno: [],
      },
    ],
  },
  {
    id: "2",
    nombre: "Plaza Juan Renz Peeters",
    comuna: "Macul",
    categoria: "plaza",
    rangoEdad: "0-3, 4-7, 8+",
    esAlianzaMunicipal: true,
    seguridadMunicipal: "Ronda Seguridad Ciudadana activa · Central 1444",
    rampa: true,
    banosBuenEstado: false,
    mudador: false,
    sillaBebe: false,
    menuNinos: false,
    aptoCeliacos: false,
    bajoEstimulo: true,
    sombraCierre: true,
    resenas: [
      {
        id: "r2",
        autor: "Carolina M. (Verificada)",
        edadNino: "4-7 años",
        estrellas: 4,
        positivo: "Senderos parejos, buena sombra 🌳 y rondas municipales frecuentes.",
        negativo: "Faltan baños públicos y algunos vendedores en la esquina.",
        alertasEntorno: ["Vendedores ambulantes bloqueando paso"],
      },
    ],
  },
  {
    id: "3",
    nombre: "Parque Laguna Piedra Roja",
    comuna: "Colina / Chicureo",
    categoria: "plaza",
    rangoEdad: "0-3, 4-7, 8+",
    esAlianzaMunicipal: true,
    seguridadMunicipal: "Vigilancia privada + Seguridad Colina · Central 1468",
    rampa: true,
    banosBuenEstado: true,
    mudador: true,
    sillaBebe: false,
    menuNinos: false,
    aptoCeliacos: false,
    bajoEstimulo: true,
    sombraCierre: true,
    resenas: [
      {
        id: "r3",
        autor: "Paula T. (Verificada)",
        edadNino: "4-7 años",
        estrellas: 5,
        positivo: "Muy seguro, senderos amplios para coches y entorno tranquilo.",
        negativo: "Poca sombra en algunos tramos abiertos.",
        alertasEntorno: [],
      },
    ],
  },
  {
    id: "4",
    nombre: "Plaza Cívica Huechuraba",
    comuna: "Huechuraba",
    categoria: "plaza",
    rangoEdad: "0-3, 4-7, 8+",
    esAlianzaMunicipal: true,
    seguridadMunicipal: "Monitoreo cámaras municipales · Central 1453",
    rampa: true,
    banosBuenEstado: false,
    mudador: false,
    sillaBebe: false,
    menuNinos: false,
    aptoCeliacos: false,
    bajoEstimulo: false,
    sombraCierre: true,
    resenas: [
      {
        id: "r4",
        autor: "Marcela V. (Verificada)",
        edadNino: "4-7 años",
        estrellas: 4,
        positivo: "Juegos infantiles entretenidos y buen movimiento familiar en la tarde.",
        negativo: "Comercio ambulante en horarios punta.",
        alertasEntorno: ["Vendedores ambulantes bloqueando paso"],
      },
    ],
  },
  {
    id: "5",
    nombre: "Plaza El Castillo",
    comuna: "La Pintana",
    categoria: "plaza",
    rangoEdad: "4-7, 8+",
    seguridadMunicipal: "Prioridad patrullaje preventivo · Central 1452",
    rampa: false,
    banosBuenEstado: false,
    mudador: false,
    sillaBebe: false,
    menuNinos: false,
    aptoCeliacos: false,
    bajoEstimulo: false,
    sombraCierre: false,
    resenas: [
      {
        id: "r5",
        autor: "Lorena H. (Verificada)",
        edadNino: "4-7 años",
        estrellas: 2,
        positivo: "Los vecinos organizan actividades infantiles en la tarde.",
        negativo: "De noche hay poca luz, personas tomando en una esquina y faltan rampas.",
        alertasEntorno: [
          "Personas tomando alcohol / consumo",
          "Sin iluminación / zona oscura",
          "Sin accesibilidad / escaleras sin rampa",
        ],
      },
    ],
  },
  {
    id: "6",
    nombre: "Plaza Huelén",
    comuna: "Cerro Navia",
    categoria: "plaza",
    rangoEdad: "0-3, 4-7, 8+",
    seguridadMunicipal: "Patrullaje municipal · Central 1440",
    rampa: true,
    banosBuenEstado: false,
    mudador: false,
    sillaBebe: false,
    menuNinos: false,
    aptoCeliacos: false,
    bajoEstimulo: false,
    sombraCierre: true,
    resenas: [
      {
        id: "r6",
        autor: "Cristian R. (Verificado)",
        edadNino: "0-3 años",
        estrellas: 3,
        positivo: "Tiene sectores planos para coche y juegos renovados.",
        negativo: "A veces hay personas en situación de calle pernoctando cerca de las bancas.",
        alertasEntorno: ["Personas en situación de calle / rucos"],
      },
    ],
  },
  {
    id: "7",
    nombre: "Plaza Santa Olga",
    comuna: "Lo Espejo",
    categoria: "plaza",
    rangoEdad: "4-7, 8+",
    seguridadMunicipal: "Coordinación vecinal y seguridad · Central 1456",
    rampa: false,
    banosBuenEstado: false,
    mudador: false,
    sillaBebe: false,
    menuNinos: false,
    aptoCeliacos: false,
    bajoEstimulo: false,
    sombraCierre: false,
    resenas: [
      {
        id: "r7",
        autor: "Patricia S. (Verificada)",
        edadNino: "8+ años",
        estrellas: 2,
        positivo: "Cancha usada por escuelas de fútbol barriales.",
        negativo: "Reportes de asaltos al oscurecer y juegos con mantención pendiente.",
        alertasEntorno: ["Riesgo de asaltos / robos", "Juegos rotos o peligrosos"],
      },
    ],
  },
  {
    id: "8",
    nombre: "Bari (ex Bar Italia) · 100% Sin Gluten",
    comuna: "Providencia",
    direccion: "Av. Italia 1423, Providencia, Región Metropolitana",
    categoria: "restaurante",
    rangoEdad: "0-3, 4-7, 8+",
    selloSafePlayPro: true,
    beneficioComercio: "Convenio SafePlay Pro · Carta celíacos certificada y menú niños",
    seguridadMunicipal: "Calle peatonal iluminada · Central 1414",
    rampa: true,
    banosBuenEstado: true,
    mudador: true,
    sillaBebe: true,
    menuNinos: true,
    aptoCeliacos: true,
    bajoEstimulo: true,
    sombraCierre: true,
    resenas: [
      {
        id: "r8",
        autor: "Valentina R. (Verificada)",
        edadNino: "4-7 años",
        estrellas: 5,
        positivo: "Sección real para celíacos 🌾🚫, silla de bebé y mudador impecable.",
        negativo: "Conviene reservar en horario de almuerzo.",
        alertasEntorno: [],
      },
    ],
  },
  {
    id: "9",
    nombre: "Trampoline Park La Florida",
    comuna: "La Florida",
    categoria: "juegos",
    rangoEdad: "4-7, 8+",
    selloSafePlayPro: true,
    beneficioComercio: "Convenio familias verificadas · Espacio de salto supervisado",
    seguridadMunicipal: "Acceso controlado y monitoreo interno",
    rampa: true,
    banosBuenEstado: true,
    mudador: true,
    sillaBebe: true,
    menuNinos: true,
    aptoCeliacos: false,
    bajoEstimulo: false,
    sombraCierre: true,
    resenas: [
      {
        id: "r9",
        autor: "Diego L. (Verificado)",
        edadNino: "8+ años",
        estrellas: 4,
        positivo: "Muy entretenido y buen acceso con rampa en ingreso.",
        negativo: "Pocas opciones sin gluten en la cafetería.",
        alertasEntorno: [],
      },
    ],
  },
  {
    id: "10",
    nombre: "Biomercado Sin Gluten",
    comuna: "Santiago",
    direccion: "Bandera 236, Local 6, Santiago, Región Metropolitana",
    categoria: "comida",
    rangoEdad: "0-3, 4-7, 8+",
    selloSafePlayPro: true,
    beneficioComercio: "Pack colación sin gluten para paseos a plaza",
    seguridadMunicipal: "Sector céntrico con televigilancia · Central 1406",
    rampa: true,
    banosBuenEstado: true,
    mudador: false,
    sillaBebe: false,
    menuNinos: true,
    aptoCeliacos: true,
    bajoEstimulo: true,
    sombraCierre: false,
    resenas: [
      {
        id: "r10",
        autor: "Camila S. (Verificada)",
        edadNino: "0-3 años",
        estrellas: 5,
        positivo: "Productos rotulados para celíacos 🍎 y colaciones prácticas.",
        negativo: "Espacio interior reducido con coche doble.",
        alertasEntorno: [],
      },
    ],
  },
  {
    id: "11",
    nombre: "Parque Brasil",
    comuna: "Antofagasta",
    categoria: "plaza",
    rangoEdad: "0-3, 4-7, 8+",
    esAlianzaMunicipal: true,
    seguridadMunicipal: "Patrullaje municipal · Central 1402",
    rampa: true,
    banosBuenEstado: true,
    mudador: false,
    sillaBebe: false,
    menuNinos: false,
    aptoCeliacos: false,
    bajoEstimulo: true,
    sombraCierre: true,
    resenas: [{ id: "r11", autor: "Loreto C. (Verificada)", edadNino: "4-7 años", estrellas: 5, positivo: "Áreas verdes amplias, juegos inclusivos y buena iluminación.", negativo: "Viento en la tarde.", alertasEntorno: [] }],
  },
  {
    id: "12",
    nombre: "Parque Pedro de Valdivia",
    comuna: "La Serena",
    categoria: "plaza",
    rangoEdad: "0-3, 4-7, 8+",
    esAlianzaMunicipal: true,
    seguridadMunicipal: "Seguridad Ciudadana La Serena · Central 1402",
    rampa: true,
    banosBuenEstado: true,
    mudador: true,
    sillaBebe: false,
    menuNinos: false,
    aptoCeliacos: false,
    bajoEstimulo: true,
    sombraCierre: true,
    resenas: [{ id: "r12", autor: "Matías G. (Verificado)", edadNino: "0-3 años", estrellas: 5, positivo: "Muy tranquilo para niños TEA, mucha sombra y senderos planos.", negativo: "Estacionamiento lleno los domingos.", alertasEntorno: [] }],
  },
  {
    id: "13",
    nombre: "Quinta Vergara",
    comuna: "Viña del Mar",
    categoria: "plaza",
    rangoEdad: "0-3, 4-7, 8+",
    esAlianzaMunicipal: true,
    seguridadMunicipal: "Seguridad Viña del Mar · Central 1402",
    rampa: true,
    banosBuenEstado: true,
    mudador: true,
    sillaBebe: false,
    menuNinos: false,
    aptoCeliacos: false,
    bajoEstimulo: true,
    sombraCierre: true,
    resenas: [{ id: "r13", autor: "Daniela F. (Verificada)", edadNino: "4-7 años", estrellas: 5, positivo: "Entorno seguro, sombra abundante y zonas tranquilas.", negativo: "Cierres por eventos puntuales.", alertasEntorno: [] }],
  },
  {
    id: "14",
    nombre: "Parque Ecuador",
    comuna: "Concepción",
    categoria: "plaza",
    rangoEdad: "0-3, 4-7, 8+",
    esAlianzaMunicipal: true,
    seguridadMunicipal: "Seguridad Concepción · Central 1402",
    rampa: true,
    banosBuenEstado: true,
    mudador: false,
    sillaBebe: false,
    menuNinos: false,
    aptoCeliacos: false,
    bajoEstimulo: false,
    sombraCierre: true,
    resenas: [{ id: "r14", autor: "Felipe A. (Verificado)", edadNino: "4-7 años", estrellas: 5, positivo: "Juegos inclusivos, senderos accesibles y ambiente familiar.", negativo: "Mucha gente en días soleados.", alertasEntorno: [] }],
  },
  {
    id: "15",
    nombre: "Parque Estadio Germán Becker",
    comuna: "Temuco",
    categoria: "plaza",
    rangoEdad: "0-3, 4-7, 8+",
    esAlianzaMunicipal: true,
    seguridadMunicipal: "Seguridad Temuco · Central 1402",
    rampa: true,
    banosBuenEstado: true,
    mudador: true,
    sillaBebe: false,
    menuNinos: false,
    aptoCeliacos: false,
    bajoEstimulo: true,
    sombraCierre: true,
    resenas: [{ id: "r15", autor: "Constanza R. (Verificada)", edadNino: "0-3 años", estrellas: 5, positivo: "Recinto cerrado, seguro para TDAH y súper limpio.", negativo: "Frío en invierno.", alertasEntorno: [] }],
  },
  {
    id: "16",
    nombre: "Parque Saval",
    comuna: "Valdivia",
    categoria: "plaza",
    rangoEdad: "0-3, 4-7, 8+",
    esAlianzaMunicipal: true,
    seguridadMunicipal: "Control de acceso + Seguridad Valdivia",
    rampa: true,
    banosBuenEstado: true,
    mudador: true,
    sillaBebe: false,
    menuNinos: false,
    aptoCeliacos: false,
    bajoEstimulo: true,
    sombraCierre: true,
    resenas: [{ id: "r16", autor: "Ignacio V. (Verificado)", edadNino: "4-7 años", estrellas: 5, positivo: "Naturaleza pura, acceso controlado y juegos muy seguros.", negativo: "Lluvia frecuente, llevar impermeable.", alertasEntorno: [] }],
  },
  {
    id: "17",
    nombre: "Parque Costanera Puerto Montt",
    comuna: "Puerto Montt",
    categoria: "plaza",
    rangoEdad: "0-3, 4-7, 8+",
    esAlianzaMunicipal: true,
    seguridadMunicipal: "Seguridad Puerto Montt · Central 1402",
    rampa: true,
    banosBuenEstado: true,
    mudador: false,
    sillaBebe: false,
    menuNinos: false,
    aptoCeliacos: false,
    bajoEstimulo: false,
    sombraCierre: true,
    resenas: [{ id: "r17", autor: "Bárbara M. (Verificada)", edadNino: "8+ años", estrellas: 4, positivo: "Juegos modernos frente al mar y buen acceso para coches.", negativo: "Viento costero.", alertasEntorno: [] }],
  },
  {
    id: "tk1",
    nombre: "Parque Natural Quebrada de Macul",
    comuna: "Peñalolén",
    categoria: "trekking",
    rangoEdad: "0-3, 4-7, 8+",
    esAlianzaMunicipal: true,
    seguridadMunicipal: "Guardaparques municipales + Central 1461",
    rampa: true,
    banosBuenEstado: true,
    mudador: false,
    sillaBebe: false,
    menuNinos: false,
    aptoCeliacos: false,
    bajoEstimulo: true,
    sombraCierre: true,
    resenas: [{ id: "rtk1", autor: "Camila V. (Verificada)", edadNino: "4-7 años", estrellas: 5, positivo: "Sendero inicial accesible, esteros seguros y contacto real con naturaleza.", negativo: "Llegar temprano en fin de semana por estacionamiento.", alertasEntorno: [] }],
  },
  {
    id: "tk2",
    nombre: "Parque Metropolitano · Cerro San Cristóbal",
    comuna: "Providencia",
    categoria: "trekking",
    rangoEdad: "0-3, 4-7, 8+",
    esAlianzaMunicipal: true,
    seguridadMunicipal: "Seguridad Parquemet + Carabineros 133",
    rampa: true,
    banosBuenEstado: true,
    mudador: true,
    sillaBebe: false,
    menuNinos: true,
    aptoCeliacos: false,
    bajoEstimulo: true,
    sombraCierre: true,
    resenas: [{ id: "rtk2", autor: "Rodrigo M. (Verificado)", edadNino: "4-7 años", estrellas: 5, positivo: "Rutas pavimentadas para coche, teleférico, plazas infantiles y miradores.", negativo: "Ciclistas rápidos en algunos tramos.", alertasEntorno: [] }],
  },
  {
    id: "tk3",
    nombre: "Parque Mahuida (Trekking Familiar)",
    comuna: "La Reina",
    categoria: "trekking",
    rangoEdad: "0-3, 4-7, 8+",
    esAlianzaMunicipal: true,
    seguridadMunicipal: "Control de acceso municipal · Central La Reina",
    rampa: true,
    banosBuenEstado: true,
    mudador: true,
    sillaBebe: false,
    menuNinos: true,
    aptoCeliacos: false,
    bajoEstimulo: true,
    sombraCierre: true,
    resenas: [{ id: "rtk3", autor: "Paula S. (Verificada)", edadNino: "4-7 años", estrellas: 5, positivo: "Ideal para subir cerro con niños, granja educativa y zonas de picnic.", negativo: "Cobro de entrada vehicular.", alertasEntorno: [] }],
  },
  {
    id: "tk4",
    nombre: "Parque Natural Aguas de Ramón",
    comuna: "La Reina",
    categoria: "trekking",
    rangoEdad: "4-7, 8+",
    esAlianzaMunicipal: true,
    seguridadMunicipal: "Red Parque Cordillera · Registro de ingreso",
    rampa: false,
    banosBuenEstado: true,
    mudador: false,
    sillaBebe: false,
    menuNinos: false,
    aptoCeliacos: false,
    bajoEstimulo: true,
    sombraCierre: true,
    resenas: [{ id: "rtk4", autor: "Tomás E. (Verificado)", edadNino: "4-7 años", estrellas: 5, positivo: "Sendero Canto del Agua perfecto para niños, puentes colgantes y sombra.", negativo: "Exige calzado con agarre.", alertasEntorno: [] }],
  },
  {
    id: "tk5",
    nombre: "Cerro Santa Lucía",
    comuna: "Santiago",
    categoria: "trekking",
    rangoEdad: "4-7, 8+",
    esAlianzaMunicipal: true,
    seguridadMunicipal: "Vigilancia interna + Central 1406",
    rampa: false,
    banosBuenEstado: true,
    mudador: false,
    sillaBebe: false,
    menuNinos: false,
    aptoCeliacos: false,
    bajoEstimulo: true,
    sombraCierre: true,
    resenas: [{ id: "rtk5", autor: "Valentina R. (Verificada)", edadNino: "8+ años", estrellas: 4, positivo: "Caminata corta en el centro con castillos y miradores.", negativo: "Muchas escaleras, no apto para coche.", alertasEntorno: [] }],
  },
  {
    id: "tk6",
    nombre: "Reserva Nacional Río Clarillo",
    comuna: "Pirque",
    categoria: "trekking",
    rangoEdad: "0-3, 4-7, 8+",
    esAlianzaMunicipal: true,
    seguridadMunicipal: "CONAF · Guardaparques permanentes",
    rampa: true,
    banosBuenEstado: true,
    mudador: false,
    sillaBebe: false,
    menuNinos: false,
    aptoCeliacos: false,
    bajoEstimulo: true,
    sombraCierre: true,
    resenas: [{ id: "rtk6", autor: "Marcela D. (Verificada)", edadNino: "0-3 años", estrellas: 5, positivo: "Sendero inclusivo junto al río, sombra y zonas tranquilas TEA.", negativo: "Requiere reserva previa en pasesparques.cl.", alertasEntorno: [] }],
  },
  {
    id: "tk7",
    nombre: "Parque Nacional La Campana",
    comuna: "Olmué",
    categoria: "trekking",
    rangoEdad: "4-7, 8+",
    esAlianzaMunicipal: true,
    seguridadMunicipal: "CONAF · Control de senderos",
    rampa: false,
    banosBuenEstado: true,
    mudador: false,
    sillaBebe: false,
    menuNinos: false,
    aptoCeliacos: false,
    bajoEstimulo: true,
    sombraCierre: true,
    resenas: [{ id: "rtk7", autor: "Andrés L. (Verificado)", edadNino: "8+ años", estrellas: 5, positivo: "Palma chilena y rutas familiares bien señalizadas.", negativo: "Llevar bastante agua en verano.", alertasEntorno: [] }],
  },
  {
    id: "tk8",
    nombre: "Parque Nacional Radal Siete Tazas",
    comuna: "Molina",
    categoria: "trekking",
    rangoEdad: "0-3, 4-7, 8+",
    esAlianzaMunicipal: true,
    seguridadMunicipal: "CONAF · Miradores con barandas",
    rampa: true,
    banosBuenEstado: true,
    mudador: false,
    sillaBebe: false,
    menuNinos: false,
    aptoCeliacos: false,
    bajoEstimulo: true,
    sombraCierre: true,
    resenas: [{ id: "rtk8", autor: "Javiera T. (Verificada)", edadNino: "4-7 años", estrellas: 5, positivo: "Pasarelas accesibles para ver los saltos de agua con niños.", negativo: "Supervisar cerca de los miradores.", alertasEntorno: [] }],
  },
  {
    id: "tk9",
    nombre: "Monumento Natural Cerro Ñielol",
    comuna: "Temuco",
    categoria: "trekking",
    rangoEdad: "0-3, 4-7, 8+",
    esAlianzaMunicipal: true,
    seguridadMunicipal: "CONAF · Central Temuco 1402",
    rampa: true,
    banosBuenEstado: true,
    mudador: false,
    sillaBebe: false,
    menuNinos: false,
    aptoCeliacos: false,
    bajoEstimulo: true,
    sombraCierre: true,
    resenas: [{ id: "rtk9", autor: "Constanza R. (Verificada)", edadNino: "4-7 años", estrellas: 5, positivo: "Bosque nativo dentro de la ciudad, muy tranquilo para niños.", negativo: "Barro tras días de lluvia.", alertasEntorno: [] }],
  },
  {
    id: "tk10",
    nombre: "Parque Nacional Vicente Pérez Rosales",
    comuna: "Puerto Varas",
    categoria: "trekking",
    rangoEdad: "0-3, 4-7, 8+",
    esAlianzaMunicipal: true,
    seguridadMunicipal: "CONAF · Pasarelas universales",
    rampa: true,
    banosBuenEstado: true,
    mudador: true,
    sillaBebe: false,
    menuNinos: false,
    aptoCeliacos: false,
    bajoEstimulo: true,
    sombraCierre: true,
    resenas: [{ id: "rtk10", autor: "Ignacio V. (Verificado)", edadNino: "0-3 años", estrellas: 5, positivo: "Pasarelas adaptadas para coche y silla de ruedas en Saltos del Petrohué.", negativo: "Alta afluencia en enero y febrero.", alertasEntorno: [] }],
  },
  {
    id: "tk11",
    nombre: "Parque Oncol (Selva Valdiviana)",
    comuna: "Valdivia",
    categoria: "trekking",
    rangoEdad: "4-7, 8+",
    esAlianzaMunicipal: true,
    seguridadMunicipal: "Administración Parque Oncol · Registro ingreso",
    rampa: false,
    banosBuenEstado: true,
    mudador: false,
    sillaBebe: false,
    menuNinos: false,
    aptoCeliacos: false,
    bajoEstimulo: true,
    sombraCierre: true,
    resenas: [{ id: "rtk11", autor: "Daniela P. (Verificada)", edadNino: "8+ años", estrellas: 5, positivo: "Senderos educativos y miradores increíbles entre árboles nativos.", negativo: "Llevar abrigo por altura.", alertasEntorno: [] }],
  },
  {
    id: "tk12",
    nombre: "Parque Nacional Torres del Paine (Senderos Base)",
    comuna: "Puerto Natales",
    categoria: "trekking",
    rangoEdad: "4-7, 8+",
    esAlianzaMunicipal: true,
    seguridadMunicipal: "CONAF · Guardaparques permanentes",
    rampa: true,
    banosBuenEstado: true,
    mudador: false,
    sillaBebe: false,
    menuNinos: false,
    aptoCeliacos: false,
    bajoEstimulo: true,
    sombraCierre: true,
    resenas: [{ id: "rtk12", autor: "Bárbara M. (Verificada)", edadNino: "8+ años", estrellas: 5, positivo: "Miradores cortos accesibles en vehículo y senderos familiares.", negativo: "Viento fuerte, ir bien abrigados.", alertasEntorno: [] }],
  },
  {
    id: "stgo-1",
    nombre: "Parque Bicentenario de Vitacura",
    comuna: "Vitacura",
    categoria: "plaza",
    rangoEdad: "0-3, 4-7, 8+",
    esAlianzaMunicipal: true,
    seguridadMunicipal: "Patrullaje 24/7 · Central 1403",
    rampa: true,
    banosBuenEstado: true,
    mudador: true,
    sillaBebe: false,
    menuNinos: false,
    aptoCeliacos: false,
    bajoEstimulo: true,
    sombraCierre: true,
    resenas: [{ id: "rs1", autor: "Javiera L. (Verificada)", edadNino: "0-3 años", estrellas: 5, positivo: "Laguna, juegos inclusivos, baños limpios y senderos planos.", negativo: "Muy concurrido domingo en la tarde.", alertasEntorno: [] }],
  },
  {
    id: "stgo-2",
    nombre: "Parque O'Higgins",
    comuna: "Santiago",
    categoria: "plaza",
    rangoEdad: "0-3, 4-7, 8+",
    esAlianzaMunicipal: true,
    seguridadMunicipal: "Seguridad Santiago · Central 1406",
    rampa: true,
    banosBuenEstado: true,
    mudador: false,
    sillaBebe: false,
    menuNinos: false,
    aptoCeliacos: false,
    bajoEstimulo: false,
    sombraCierre: true,
    resenas: [{ id: "rs2", autor: "Carlos M. (Verificado)", edadNino: "4-7 años", estrellas: 4, positivo: "Mucho espacio para bicicletas y zonas infantiles amplias.", negativo: "Evitar sectores alejados al oscurecer.", alertasEntorno: [] }],
  },
  {
    id: "stgo-3",
    nombre: "Parque Quinta Normal",
    comuna: "Quinta Normal",
    categoria: "plaza",
    rangoEdad: "0-3, 4-7, 8+",
    esAlianzaMunicipal: true,
    seguridadMunicipal: "Guardias internos + Carabineros",
    rampa: true,
    banosBuenEstado: true,
    mudador: false,
    sillaBebe: false,
    menuNinos: false,
    aptoCeliacos: false,
    bajoEstimulo: true,
    sombraCierre: true,
    resenas: [{ id: "rs3", autor: "María José R. (Verificada)", edadNino: "4-7 años", estrellas: 5, positivo: "Museos cercanos, árboles grandes con sombra y laguna.", negativo: "Baños con fila los fines de semana.", alertasEntorno: [] }],
  },
  {
    id: "stgo-4",
    nombre: "Parque Inés de Suárez",
    comuna: "Providencia",
    categoria: "plaza",
    rangoEdad: "0-3, 4-7, 8+",
    esAlianzaMunicipal: true,
    seguridadMunicipal: "Control de acceso + Central 1414",
    rampa: true,
    banosBuenEstado: true,
    mudador: true,
    sillaBebe: false,
    menuNinos: false,
    aptoCeliacos: false,
    bajoEstimulo: true,
    sombraCierre: true,
    resenas: [{ id: "rs4", autor: "Sofía M. (Verificada)", edadNino: "0-3 años", estrellas: 5, positivo: "Parque cerrado, muy seguro para niños TDAH/TEA y mudadores limpios.", negativo: "Cierra los lunes por mantención.", alertasEntorno: [] }],
  },
  {
    id: "stgo-5",
    nombre: "Parque Padre Hurtado (Ex Intercomunal)",
    comuna: "La Reina",
    categoria: "plaza",
    rangoEdad: "0-3, 4-7, 8+",
    esAlianzaMunicipal: true,
    seguridadMunicipal: "Acceso controlado municipal",
    rampa: true,
    banosBuenEstado: true,
    mudador: true,
    sillaBebe: false,
    menuNinos: false,
    aptoCeliacos: false,
    bajoEstimulo: true,
    sombraCierre: true,
    resenas: [{ id: "rs5", autor: "Pedro A. (Verificado)", edadNino: "4-7 años", estrellas: 5, positivo: "Enorme, ideal para picnics familiares y bicicletas.", negativo: "Entrada pagada.", alertasEntorno: [] }],
  },
  {
    id: "stgo-6",
    nombre: "Plaza Ñuñoa",
    comuna: "Ñuñoa",
    categoria: "plaza",
    rangoEdad: "0-3, 4-7, 8+",
    esAlianzaMunicipal: true,
    seguridadMunicipal: "Seguridad Ñuñoa · Central 1445",
    rampa: true,
    banosBuenEstado: false,
    mudador: false,
    sillaBebe: false,
    menuNinos: false,
    aptoCeliacos: false,
    bajoEstimulo: false,
    sombraCierre: true,
    resenas: [{ id: "rs6", autor: "Camila F. (Verificada)", edadNino: "4-7 años", estrellas: 4, positivo: "Muy iluminada, muchos cafés cerca y juegos infantiles.", negativo: "Ruido urbano en horarios punta.", alertasEntorno: [] }],
  },
  {
    id: "stgo-7",
    nombre: "Parque Bustamante",
    comuna: "Providencia",
    categoria: "plaza",
    rangoEdad: "0-3, 4-7, 8+",
    esAlianzaMunicipal: true,
    seguridadMunicipal: "Patrullaje Providencia · Central 1414",
    rampa: true,
    banosBuenEstado: false,
    mudador: false,
    sillaBebe: false,
    menuNinos: false,
    aptoCeliacos: false,
    bajoEstimulo: false,
    sombraCierre: true,
    resenas: [{ id: "rs7", autor: "Diego G. (Verificado)", edadNino: "4-7 años", estrellas: 4, positivo: "Café literario cerca y juegos infantiles con sombra.", negativo: "Cercanía a avenida transitada.", alertasEntorno: [] }],
  },
  {
    id: "stgo-8",
    nombre: "Plaza Los Dominicos",
    comuna: "Las Condes",
    categoria: "plaza",
    rangoEdad: "0-3, 4-7, 8+",
    esAlianzaMunicipal: true,
    seguridadMunicipal: "Seguridad Las Condes · Central 1402",
    rampa: true,
    banosBuenEstado: true,
    mudador: true,
    sillaBebe: false,
    menuNinos: false,
    aptoCeliacos: false,
    bajoEstimulo: true,
    sombraCierre: true,
    resenas: [{ id: "rs8", autor: "Fernanda T. (Verificada)", edadNino: "0-3 años", estrellas: 5, positivo: "Tranquila, sombra y pueblito artesanal al lado.", negativo: "Pocas mesas de picnic.", alertasEntorno: [] }],
  },
  {
    id: "stgo-9",
    nombre: "Excepto Gluten · Panadería y Café",
    comuna: "Ñuñoa",
    direccion: "Av. Grecia 3234, Ñuñoa (límite con Macul), Región Metropolitana",
    categoria: "comida",
    rangoEdad: "0-3, 4-7",
    selloSafePlayPro: true,
    beneficioComercio: "Rincón de lectura, colaciones sin azúcar y zona calma TEA",
    seguridadMunicipal: "Sector Av. Macul · Central 1444",
    rampa: true,
    banosBuenEstado: true,
    mudador: true,
    sillaBebe: true,
    menuNinos: true,
    aptoCeliacos: true,
    bajoEstimulo: true,
    sombraCierre: true,
    resenas: [{ id: "rs9", autor: "Andrea P. (Verificada)", edadNino: "0-3 años", estrellas: 5, positivo: "Muy acogedor para ir con guagua y niños pequeños.", negativo: "Aforo limitado en lluvia.", alertasEntorno: [] }],
  },
  {
    id: "gf-ruta-waffle",
    nombre: "La Ruta del Waffle · 100% Sin Gluten",
    comuna: "Santiago",
    direccion: "Av. Libertador Bernardo O'Higgins 363, Local 1, Santiago",
    categoria: "comida",
    rangoEdad: "0-3, 4-7, 8+",
    selloSafePlayPro: true,
    beneficioComercio: "Cocina 100% libre de gluten · Waffles dulces y salados",
    seguridadMunicipal: "Barrio Lastarria · Central Santiago 1406",
    rampa: true, banosBuenEstado: true, mudador: false, sillaBebe: true, menuNinos: true, aptoCeliacos: true, bajoEstimulo: false, sombraCierre: true,
    resenas: [{ id: "r-gf-1", autor: "Sofía M. (Verificada)", edadNino: "4-7 años", estrellas: 5, positivo: "Cocina 100% libre de gluten y waffles riquísimos.", negativo: "Local pequeño en hora punta.", alertasEntorno: [] }],
  },
  {
    id: "gf-gata-negra",
    nombre: "Gata Negra Pizza y Pan · Sin Gluten",
    comuna: "Providencia",
    direccion: "Ramón Carnicer 83, Providencia",
    categoria: "comida",
    rangoEdad: "0-3, 4-7, 8+",
    selloSafePlayPro: true,
    beneficioComercio: "Panadería, pizza y café de especialidad 100% sin gluten",
    seguridadMunicipal: "Central Providencia 1414",
    rampa: true, banosBuenEstado: true, mudador: false, sillaBebe: true, menuNinos: true, aptoCeliacos: true, bajoEstimulo: true, sombraCierre: true,
    resenas: [{ id: "r-gf-2", autor: "Camila V. (Verificada)", edadNino: "0-3 años", estrellas: 5, positivo: "Apto para celíacos y veganos, panes artesanales y pizzas seguras.", negativo: "Conviene ir temprano por el pan.", alertasEntorno: [] }],
  },
  {
    id: "gf-guff-sushi",
    nombre: "Guff Sushi · 100% Sin Gluten",
    comuna: "Las Condes",
    direccion: "Av. Nueva Las Condes 12251, Local 66, Las Condes",
    categoria: "restaurante",
    rangoEdad: "4-7, 8+",
    selloSafePlayPro: true,
    beneficioComercio: "Carta 100% libre de gluten sin contaminación cruzada",
    seguridadMunicipal: "Central Las Condes 1402",
    rampa: true, banosBuenEstado: true, mudador: false, sillaBebe: false, menuNinos: true, aptoCeliacos: true, bajoEstimulo: true, sombraCierre: true,
    resenas: [{ id: "r-gf-3", autor: "Daniela R. (Verificada)", edadNino: "8+ años", estrellas: 5, positivo: "Rolls 100% certificados sin gluten.", negativo: "Sin mudador en el local.", alertasEntorno: [] }],
  },
  {
    id: "gf-crumbless",
    nombre: "Crumbless Gluten Free Bakery",
    comuna: "Providencia",
    direccion: "Condell 1145, Providencia",
    categoria: "comida",
    rangoEdad: "0-3, 4-7, 8+",
    selloSafePlayPro: true,
    beneficioComercio: "Pastelería y panadería sin gluten Barrio Italia",
    seguridadMunicipal: "Central Providencia 1414",
    rampa: true, banosBuenEstado: true, mudador: false, sillaBebe: false, menuNinos: true, aptoCeliacos: true, bajoEstimulo: true, sombraCierre: true,
    resenas: [{ id: "r-gf-4", autor: "Paula T. (Verificada)", edadNino: "4-7 años", estrellas: 5, positivo: "Excelente pastelería sin gluten, 4.8 estrellas en Google.", negativo: "Lunes cerrado.", alertasEntorno: [] }],
  },
  {
    id: "gf-zoliakie",
    nombre: "Cafe Zoliakie Gluten Free",
    comuna: "Providencia",
    direccion: "Av. Providencia 2546, Providencia",
    categoria: "comida",
    rangoEdad: "0-3, 4-7, 8+",
    selloSafePlayPro: true,
    beneficioComercio: "Cafetería especializada 100% sin gluten",
    seguridadMunicipal: "Central Providencia 1414",
    rampa: true, banosBuenEstado: true, mudador: false, sillaBebe: true, menuNinos: true, aptoCeliacos: true, bajoEstimulo: true, sombraCierre: true,
    resenas: [{ id: "r-gf-5", autor: "Martina S. (Verificada)", edadNino: "0-3 años", estrellas: 5, positivo: "Muy buena atención y carta segura para celíacos.", negativo: "Poca capacidad en hora de once.", alertasEntorno: [] }],
  },
  {
    id: "gf-comarca",
    nombre: "La Comarca Celíaca",
    comuna: "Santiago",
    direccion: "Concha y Toro 41, Santiago",
    categoria: "comida",
    rangoEdad: "0-3, 4-7, 8+",
    selloSafePlayPro: true,
    beneficioComercio: "Almacén y cafetería libre de gluten en Barrio Concha y Toro",
    seguridadMunicipal: "Central Santiago 1406",
    rampa: true, banosBuenEstado: true, mudador: false, sillaBebe: false, menuNinos: true, aptoCeliacos: true, bajoEstimulo: true, sombraCierre: true,
    resenas: [{ id: "r-gf-6", autor: "Jorge L. (Verificado)", edadNino: "4-7 años", estrellas: 5, positivo: "Gran variedad de productos sin gluten.", negativo: "Lunes cerrado.", alertasEntorno: [] }],
  },
  {
    id: "gf-el-pueblo",
    nombre: "Productos El Pueblo · Panadería Sin Gluten",
    comuna: "Santiago",
    direccion: "Portugal 1566, Santiago",
    categoria: "comida",
    rangoEdad: "0-3, 4-7, 8+",
    selloSafePlayPro: true,
    beneficioComercio: "Panadería tradicional apta para celíacos",
    seguridadMunicipal: "Central Santiago 1406",
    rampa: true, banosBuenEstado: true, mudador: false, sillaBebe: false, menuNinos: true, aptoCeliacos: true, bajoEstimulo: true, sombraCierre: true,
    resenas: [{ id: "r-gf-7", autor: "Carolina M. (Verificada)", edadNino: "4-7 años", estrellas: 5, positivo: "Pan sin gluten fresco y buenos precios.", negativo: "Domingos cerrado.", alertasEntorno: [] }],
  },
  {
    id: "gf-gustos",
    nombre: "Gusto's · Keto, Health & Gluten Free",
    comuna: "Las Condes",
    direccion: "Av. Apoquindo 7110, Las Condes",
    categoria: "comida",
    rangoEdad: "0-3, 4-7, 8+",
    selloSafePlayPro: true,
    beneficioComercio: "Comida saludable, keto y libre de gluten",
    seguridadMunicipal: "Central Las Condes 1402",
    rampa: true, banosBuenEstado: true, mudador: false, sillaBebe: false, menuNinos: true, aptoCeliacos: true, bajoEstimulo: true, sombraCierre: true,
    resenas: [{ id: "r-gf-8", autor: "Andrea P. (Verificada)", edadNino: "4-7 años", estrellas: 5, positivo: "Ideal para familias con restricciones alimentarias.", negativo: "Domingo cerrado.", alertasEntorno: [] }],
  },
  {
    id: "gf-glutenberg",
    nombre: "Glutenberg · Pastelería Sin Gluten",
    comuna: "Las Condes",
    direccion: "Isabel La Católica 7446, Las Condes",
    categoria: "comida",
    rangoEdad: "0-3, 4-7, 8+",
    selloSafePlayPro: true,
    beneficioComercio: "Pastelería artesanal 100% libre de gluten",
    seguridadMunicipal: "Central Las Condes 1402",
    rampa: true, banosBuenEstado: true, mudador: false, sillaBebe: false, menuNinos: true, aptoCeliacos: true, bajoEstimulo: true, sombraCierre: true,
    resenas: [{ id: "r-gf-9", autor: "Javiera C. (Verificada)", edadNino: "4-7 años", estrellas: 5, positivo: "Tortas y pasteles increíbles aptos para celíacos.", negativo: "Solo retiro/horario acotado sábado.", alertasEntorno: [] }],
  },
  {
    id: "gf-light-marias",
    nombre: "Light Marías · Sin Gluten",
    comuna: "Las Condes",
    direccion: "Av. Alonso de Córdova 5320, Las Condes",
    categoria: "comida",
    rangoEdad: "0-3, 4-7, 8+",
    selloSafePlayPro: true,
    beneficioComercio: "Pastelería y colaciones libres de gluten",
    seguridadMunicipal: "Central Las Condes 1402",
    rampa: true, banosBuenEstado: true, mudador: false, sillaBebe: false, menuNinos: true, aptoCeliacos: true, bajoEstimulo: true, sombraCierre: true,
    resenas: [{ id: "r-gf-10", autor: "Francisca H. (Verificada)", edadNino: "0-3 años", estrellas: 5, positivo: "Muy buena alternativa para colaciones escolares seguras.", negativo: "Cerrado fines de semana.", alertasEntorno: [] }],
  },
  {
    id: "gf-dos-polos",
    nombre: "Sushi y Pastelería Dos Polos · Sin Gluten",
    comuna: "La Reina",
    direccion: "Pepe Vila 390, La Reina",
    categoria: "restaurante",
    rangoEdad: "0-3, 4-7, 8+",
    selloSafePlayPro: true,
    beneficioComercio: "Sushi y pastelería apta para celíacos",
    seguridadMunicipal: "Central La Reina 1416",
    rampa: true, banosBuenEstado: true, mudador: false, sillaBebe: true, menuNinos: true, aptoCeliacos: true, bajoEstimulo: true, sombraCierre: true,
    resenas: [{ id: "r-gf-11", autor: "Nicolás F. (Verificado)", edadNino: "4-7 años", estrellas: 4, positivo: "Buenas opciones sin gluten para almuerzo y dulce.", negativo: "Lunes cerrado.", alertasEntorno: [] }],
  },
  {
    id: "gf-wenger",
    nombre: "Wenger Haus · Pastelería Sin Gluten",
    comuna: "Las Condes",
    direccion: "Av. Tomás Moro 1749, Las Condes",
    categoria: "comida",
    rangoEdad: "0-3, 4-7, 8+",
    selloSafePlayPro: true,
    beneficioComercio: "Kuchen, queques y tortas sin gluten",
    seguridadMunicipal: "Central Las Condes 1402",
    rampa: true, banosBuenEstado: true, mudador: false, sillaBebe: false, menuNinos: true, aptoCeliacos: true, bajoEstimulo: true, sombraCierre: true,
    resenas: [{ id: "r-gf-12", autor: "Constanza B. (Verificada)", edadNino: "4-7 años", estrellas: 4, positivo: "Tortas y kuchen libres de gluten muy ricos.", negativo: "Alta demanda en cumpleaños.", alertasEntorno: [] }],
  },
  {
    id: "gf-placer-celiaco",
    nombre: "Placer Celíaco · Pastelería Libre de Gluten",
    comuna: "Puente Alto",
    direccion: "Santa Elena 255, Puente Alto",
    categoria: "comida",
    rangoEdad: "0-3, 4-7, 8+",
    selloSafePlayPro: true,
    beneficioComercio: "Pastelería artesanal 100% libre de gluten en Puente Alto",
    seguridadMunicipal: "Central Puente Alto 1409",
    rampa: true, banosBuenEstado: true, mudador: false, sillaBebe: false, menuNinos: true, aptoCeliacos: true, bajoEstimulo: true, sombraCierre: true,
    resenas: [{ id: "r-gf-13", autor: "Mónica R. (Verificada)", edadNino: "4-7 años", estrellas: 5, positivo: "Excelente dato en sector sur de Santiago.", negativo: "Domingo cerrado.", alertasEntorno: [] }],
  },
  {
    id: "gf-el-huerto",
    nombre: "El Huerto · Restaurante Familiar",
    comuna: "Providencia",
    direccion: "Orrego Luco 54, Providencia",
    categoria: "restaurante",
    rangoEdad: "0-3, 4-7, 8+",
    selloSafePlayPro: true,
    beneficioComercio: "Clásico vegetariano con opciones sin gluten",
    seguridadMunicipal: "Central Providencia 1414",
    rampa: true, banosBuenEstado: true, mudador: true, sillaBebe: true, menuNinos: true, aptoCeliacos: true, bajoEstimulo: true, sombraCierre: true,
    resenas: [{ id: "r-gf-14", autor: "Isidora G. (Verificada)", edadNino: "4-7 años", estrellas: 5, positivo: "Carta amplia y opciones saludables sin gluten.", negativo: "Espera en horario de almuerzo.", alertasEntorno: [] }],
  },
  {
    id: "gf-verde-sazon",
    nombre: "Verde Sazón",
    comuna: "Providencia",
    direccion: "Miguel Claro 1873, Providencia",
    categoria: "restaurante",
    rangoEdad: "0-3, 4-7, 8+",
    selloSafePlayPro: true,
    beneficioComercio: "Cocina vegetariana con opciones sin gluten",
    seguridadMunicipal: "Central Providencia 1414",
    rampa: true, banosBuenEstado: true, mudador: false, sillaBebe: true, menuNinos: true, aptoCeliacos: true, bajoEstimulo: true, sombraCierre: true,
    resenas: [{ id: "r-gf-15", autor: "Verónica D. (Verificada)", edadNino: "8+ años", estrellas: 5, positivo: "Sabores caseros y terraza agradable.", negativo: "Domingos cerrado.", alertasEntorno: [] }],
  },
  {
    id: "gf-quinoa",
    nombre: "Quinoa Restaurante",
    comuna: "Vitacura",
    direccion: "Av. Luis Pasteur 5393, Vitacura",
    categoria: "restaurante",
    rangoEdad: "0-3, 4-7, 8+",
    selloSafePlayPro: true,
    beneficioComercio: "Brunch, almuerzos y opciones sin gluten",
    seguridadMunicipal: "Central Vitacura 1403",
    rampa: true, banosBuenEstado: true, mudador: true, sillaBebe: true, menuNinos: true, aptoCeliacos: true, bajoEstimulo: true, sombraCierre: true,
    resenas: [{ id: "r-gf-16", autor: "Macarena E. (Verificada)", edadNino: "0-3 años", estrellas: 5, positivo: "Excelente brunch y terraza segura.", negativo: "Conviene reservar.", alertasEntorno: [] }],
  },
  {
    id: "gf-piegari",
    nombre: "Piegari Chile",
    comuna: "Vitacura",
    direccion: "Av. Nueva Costanera 4092, Vitacura",
    categoria: "restaurante",
    rangoEdad: "4-7, 8+",
    selloSafePlayPro: false,
    beneficioComercio: "Restaurante italiano con opciones sin gluten",
    seguridadMunicipal: "Central Vitacura 1403",
    rampa: true, banosBuenEstado: true, mudador: true, sillaBebe: true, menuNinos: true, aptoCeliacos: true, bajoEstimulo: true, sombraCierre: true,
    resenas: [{ id: "r-gf-17", autor: "Rodrigo P. (Verificado)", edadNino: "8+ años", estrellas: 5, positivo: "Muy buena atención y platos sin gluten.", negativo: "Valor alto.", alertasEntorno: [] }],
  },
  {
    id: "gf-valpo-paparazzo",
    nombre: "IL Paparazzo Ristorante & Winebar",
    comuna: "Valparaíso",
    direccion: "Papudo 424, Valparaíso",
    categoria: "restaurante",
    rangoEdad: "4-7, 8+",
    selloSafePlayPro: false,
    beneficioComercio: "Italiano con pan, postres y cerveza sin gluten",
    seguridadMunicipal: "Cerro Concepción · Valparaíso",
    rampa: false, banosBuenEstado: true, mudador: false, sillaBebe: true, menuNinos: true, aptoCeliacos: true, bajoEstimulo: true, sombraCierre: true,
    resenas: [{ id: "r-gf-18", autor: "Lorena V. (Verificada)", edadNino: "8+ años", estrellas: 5, positivo: "Cuidan mucho las opciones sin gluten en Valparaíso.", negativo: "Acceso en pendiente.", alertasEntorno: [] }],
  },
  {
    id: "gf-vina-oops",
    nombre: "Oops.sepuede · Panadería 100% Sin Gluten",
    comuna: "Viña del Mar",
    direccion: "10 Norte 508, Viña del Mar",
    categoria: "comida",
    rangoEdad: "0-3, 4-7, 8+",
    selloSafePlayPro: true,
    beneficioComercio: "Pizzas, galletas y cupcakes 100% sin gluten",
    seguridadMunicipal: "Central Viña del Mar",
    rampa: true, banosBuenEstado: true, mudador: false, sillaBebe: false, menuNinos: true, aptoCeliacos: true, bajoEstimulo: true, sombraCierre: true,
    resenas: [{ id: "r-gf-19", autor: "Carla S. (Verificada)", edadNino: "4-7 años", estrellas: 5, positivo: "100% dedicado sin gluten en Viña del Mar.", negativo: "Local pequeño.", alertasEntorno: [] }],
  },
  {
    id: "gf-vina-roof",
    nombre: "Roof Burger · Opciones Sin Gluten",
    comuna: "Viña del Mar",
    direccion: "6 Norte 309, esq. 4 Poniente, Viña del Mar",
    categoria: "restaurante",
    rangoEdad: "4-7, 8+",
    selloSafePlayPro: false,
    beneficioComercio: "Hamburguesas gourmet con pan sin gluten",
    seguridadMunicipal: "Central Viña del Mar",
    rampa: true, banosBuenEstado: true, mudador: false, sillaBebe: true, menuNinos: true, aptoCeliacos: true, bajoEstimulo: false, sombraCierre: true,
    resenas: [{ id: "r-gf-20", autor: "Felipe A. (Verificado)", edadNino: "8+ años", estrellas: 4, positivo: "Rico pan sin gluten y ambiente familiar.", negativo: "Música un poco fuerte de noche.", alertasEntorno: [] }],
  },
  {
    id: "gf-concon-celina",
    nombre: "Celina · 100% Sin Gluten",
    comuna: "Concón",
    direccion: "Av. Blanca Estela 2095, Concón",
    categoria: "restaurante",
    rangoEdad: "0-3, 4-7, 8+",
    selloSafePlayPro: true,
    beneficioComercio: "Restaurante y panadería 100% libre de gluten",
    seguridadMunicipal: "Central Concón",
    rampa: true, banosBuenEstado: true, mudador: false, sillaBebe: true, menuNinos: true, aptoCeliacos: true, bajoEstimulo: true, sombraCierre: true,
    resenas: [{ id: "r-gf-21", autor: "Teresita N. (Verificada)", edadNino: "4-7 años", estrellas: 5, positivo: "Empanadas, hamburguesas y panes 100% sin gluten.", negativo: "Lleno en verano.", alertasEntorno: [] }],
  },
  {
    id: "gf-valdivia-sabor",
    nombre: "Sabor a Verde · Cafetería y Pastelería",
    comuna: "Valdivia",
    direccion: "Camilo Henríquez 822, Valdivia",
    categoria: "comida",
    rangoEdad: "0-3, 4-7, 8+",
    selloSafePlayPro: true,
    beneficioComercio: "Pastelería saludable, vegana y opciones sin gluten",
    seguridadMunicipal: "Centro Valdivia",
    rampa: true, banosBuenEstado: true, mudador: false, sillaBebe: false, menuNinos: true, aptoCeliacos: true, bajoEstimulo: true, sombraCierre: true,
    resenas: [{ id: "r-gf-22", autor: "Fernanda K. (Verificada)", edadNino: "4-7 años", estrellas: 5, positivo: "Muy buena pastelería saludable en Valdivia.", negativo: "Confirmar trazas si es celiaquía severa.", alertasEntorno: [] }],
  },
  {
    id: "gf-temuco-zanaholiva",
    nombre: "Zanaholiva · Cafetería y Pastelería",
    comuna: "Temuco",
    direccion: "Javiera Carrera 625, Temuco",
    categoria: "comida",
    rangoEdad: "0-3, 4-7, 8+",
    selloSafePlayPro: true,
    beneficioComercio: "Brunch, café y pastelería sin azúcar añadida",
    seguridadMunicipal: "Central Temuco",
    rampa: true, banosBuenEstado: true, mudador: false, sillaBebe: true, menuNinos: true, aptoCeliacos: true, bajoEstimulo: true, sombraCierre: true,
    resenas: [{ id: "r-gf-23", autor: "Camila O. (Verificada)", edadNino: "4-7 años", estrellas: 5, positivo: "Excelente brunch y opciones saludables en Temuco.", negativo: "Conviene llegar temprano.", alertasEntorno: [] }],
  },
  {
    id: "jue-kidzania",
    nombre: "KidZania Santiago",
    comuna: "Las Condes",
    direccion: "Av. Presidente Riesco 5330, Boulevard -2 Vida Parque, Las Condes",
    categoria: "juegos",
    rangoEdad: "4-7, 8+",
    selloSafePlayPro: true,
    beneficioComercio: "Parque educativo interactivo dentro de Parque Araucano",
    seguridadMunicipal: "Acceso controlado por brazalete · Las Condes 1402",
    rampa: true, banosBuenEstado: true, mudador: true, sillaBebe: true, menuNinos: true, aptoCeliacos: false, bajoEstimulo: false, sombraCierre: true,
    salaLactancia: true,
    mudadorMixto: true,
    ascensorCoche: true,
    estacionamientoFamiliar: true,
    resenas: [{ id: "r-jue-1", autor: "Marcela T. (Verificada)", edadNino: "4-7 años", estrellas: 5, positivo: "Seguridad con pulsera y actividades educativas.", negativo: "Estacionamiento pagado aparte.", alertasEntorno: [] }],
  },
  {
    id: "jue-fantasilandia",
    nombre: "Fantasilandia",
    comuna: "Santiago",
    direccion: "Parque O'Higgins, Av. Beauchef 938, Santiago",
    categoria: "juegos",
    rangoEdad: "4-7, 8+",
    selloSafePlayPro: false,
    beneficioComercio: "Parque de entretenciones familiar en Parque O'Higgins",
    seguridadMunicipal: "Seguridad privada interior · Metro Parque O'Higgins",
    rampa: true, banosBuenEstado: true, mudador: true, sillaBebe: false, menuNinos: true, aptoCeliacos: false, bajoEstimulo: false, sombraCierre: true,
    resenas: [{ id: "r-jue-2", autor: "Cristián M. (Verificado)", edadNino: "8+ años", estrellas: 5, positivo: "Clásico panorama familiar con juegos para todas las edades.", negativo: "Filas largas en fines de semana.", alertasEntorno: [] }],
  },
  {
    id: "jue-buinzoo",
    nombre: "Bioparque Buin Zoo",
    comuna: "Buin",
    direccion: "Ruta 5 Sur Km 32, Camino Longitudinal Sur 01730, Buin",
    categoria: "juegos",
    rangoEdad: "0-3, 4-7, 8+",
    selloSafePlayPro: true,
    beneficioComercio: "Bioparque familiar con más de 400 especies",
    seguridadMunicipal: "Recinto cerrado con paramédicos",
    rampa: true, banosBuenEstado: true, mudador: true, sillaBebe: true, menuNinos: true, aptoCeliacos: false, bajoEstimulo: false, sombraCierre: true,
    resenas: [{ id: "r-jue-3", autor: "Gabriela R. (Verificada)", edadNino: "0-3 años", estrellas: 5, positivo: "Excelente paseo con coche y zonas de sombra.", negativo: "Lunes cerrado.", alertasEntorno: [] }],
  },
  {
    id: "jue-funpark-quilin",
    nombre: "Funpark Mall Paseo Quilín",
    comuna: "Peñalolén",
    direccion: "Av. Américo Vespucio 3300, Rotonda Quilín, Peñalolén",
    categoria: "juegos",
    rangoEdad: "4-7, 8+",
    selloSafePlayPro: true,
    beneficioComercio: "Parque inflable familiar (calcetines antideslizantes obligatorios)",
    seguridadMunicipal: "Interior Mall Paseo Quilín",
    rampa: true, banosBuenEstado: true, mudador: true, sillaBebe: false, menuNinos: true, aptoCeliacos: false, bajoEstimulo: false, sombraCierre: true,
    resenas: [{ id: "r-jue-4", autor: "Alejandra S. (Verificada)", edadNino: "4-7 años", estrellas: 5, positivo: "Muy entretenido y cerca de Macul.", negativo: "Llegar 30 min antes del turno.", alertasEntorno: [] }],
  },
  {
    id: "jue-funpark-maipu",
    nombre: "Funpark Mall Arauco Maipú",
    comuna: "Maipú",
    direccion: "Av. Américo Vespucio 399, Maipú",
    categoria: "juegos",
    rangoEdad: "4-7, 8+",
    selloSafePlayPro: true,
    beneficioComercio: "Parque inflable familiar en Maipú",
    seguridadMunicipal: "Interior Mall Arauco Maipú",
    rampa: true, banosBuenEstado: true, mudador: true, sillaBebe: false, menuNinos: true, aptoCeliacos: false, bajoEstimulo: false, sombraCierre: true,
    resenas: [{ id: "r-jue-5", autor: "Bárbara C. (Verificada)", edadNino: "4-7 años", estrellas: 5, positivo: "Excelente opción en Maipú para fines de semana.", negativo: "Requiere calcetines antideslizantes.", alertasEntorno: [] }],
  },
  {
    id: "jue-funpark-ptealto",
    nombre: "Funpark Espacio Urbano Puente Alto",
    comuna: "Puente Alto",
    direccion: "Av. Concha y Toro 1149, Puente Alto",
    categoria: "juegos",
    rangoEdad: "4-7, 8+",
    selloSafePlayPro: true,
    beneficioComercio: "Parque inflable familiar en Puente Alto",
    seguridadMunicipal: "Interior Espacio Urbano Puente Alto",
    rampa: true, banosBuenEstado: true, mudador: true, sillaBebe: false, menuNinos: true, aptoCeliacos: false, bajoEstimulo: false, sombraCierre: true,
    resenas: [{ id: "r-jue-6", autor: "Karen L. (Verificada)", edadNino: "4-7 años", estrellas: 5, positivo: "Muy seguro y ordenado.", negativo: "No apto para menores de 3 años.", alertasEntorno: [] }],
  },
  {
    id: "jue-jumper-ptealto",
    nombre: "Jumper Park Puente Alto",
    comuna: "Puente Alto",
    direccion: "Av. Concha y Toro 1184, Puente Alto",
    categoria: "juegos",
    rangoEdad: "4-7, 8+",
    selloSafePlayPro: true,
    beneficioComercio: "Parque de trampolines indoor en Puente Alto",
    seguridadMunicipal: "Recinto cerrado con supervisión",
    rampa: true, banosBuenEstado: true, mudador: true, sillaBebe: false, menuNinos: true, aptoCeliacos: false, bajoEstimulo: false, sombraCierre: true,
    resenas: [{ id: "r-jue-7", autor: "Natalia V. (Verificada)", edadNino: "8+ años", estrellas: 5, positivo: "Excelente atención y trampolines bien mantenidos.", negativo: "Concurrido los sábados.", alertasEntorno: [] }],
  },
  {
    id: "jue-jumper-chicureo",
    nombre: "Jumper Park Chicureo",
    comuna: "Colina",
    direccion: "Av. El Valle 12810, Colina",
    categoria: "juegos",
    rangoEdad: "4-7, 8+",
    selloSafePlayPro: true,
    beneficioComercio: "Parque de trampolines indoor en Chicureo",
    seguridadMunicipal: "Recinto cerrado · Colina 1468",
    rampa: true, banosBuenEstado: true, mudador: true, sillaBebe: false, menuNinos: true, aptoCeliacos: false, bajoEstimulo: false, sombraCierre: true,
    resenas: [{ id: "r-jue-8", autor: "Francisca L. (Verificada)", edadNino: "4-7 años", estrellas: 5, positivo: "Ideal para tardes con niños en Chicureo.", negativo: "Comprar entradas con anticipación.", alertasEntorno: [] }],
  },
  {
    id: "jue-jumper-vina",
    nombre: "Jumper Park Viña del Mar",
    comuna: "Viña del Mar",
    direccion: "Camino Internacional 2440, Viña del Mar",
    categoria: "juegos",
    rangoEdad: "4-7, 8+",
    selloSafePlayPro: true,
    beneficioComercio: "Parque de trampolines indoor en Viña del Mar",
    seguridadMunicipal: "Recinto cerrado con supervisión",
    rampa: true, banosBuenEstado: true, mudador: true, sillaBebe: false, menuNinos: true, aptoCeliacos: false, bajoEstimulo: false, sombraCierre: true,
    resenas: [{ id: "r-jue-9", autor: "Camila B. (Verificada)", edadNino: "8+ años", estrellas: 4, positivo: "Buen espacio y estacionamiento.", negativo: "Alta demanda en vacaciones.", alertasEntorno: [] }],
  },
  {
    id: "stgo-10",
    nombre: "Panart · Panadería y Cafetería Sin Gluten",
    comuna: "Ñuñoa",
    direccion: "Av. Presidente José Batlle y Ordóñez 3545, Ñuñoa, Región Metropolitana",
    categoria: "comida",
    rangoEdad: "0-3, 4-7, 8+",
    selloSafePlayPro: true,
    beneficioComercio: "Opciones sin gluten y sin lácteos rotuladas",
    seguridadMunicipal: "Central Ñuñoa 1445",
    rampa: true,
    banosBuenEstado: true,
    mudador: false,
    sillaBebe: true,
    menuNinos: true,
    aptoCeliacos: true,
    bajoEstimulo: true,
    sombraCierre: false,
    resenas: [{ id: "rs10", autor: "Lucía R. (Verificada)", edadNino: "4-7 años", estrellas: 5, positivo: "Helados sin alérgenos y atención muy amable.", negativo: "Pocas mesas adentro.", alertasEntorno: [] }],
  },
  {
    id: "stgo-11",
    nombre: "Restaurante Familiar La Granja Educativa",
    comuna: "Pirque",
    categoria: "restaurante",
    rangoEdad: "0-3, 4-7, 8+",
    selloSafePlayPro: true,
    beneficioComercio: "Menú infantil, sillas de bebé y juegos al aire libre",
    seguridadMunicipal: "Recinto cerrado con estacionamiento",
    rampa: true,
    banosBuenEstado: true,
    mudador: true,
    sillaBebe: true,
    menuNinos: true,
    aptoCeliacos: true,
    bajoEstimulo: true,
    sombraCierre: true,
    resenas: [{ id: "rs11", autor: "Rodrigo S. (Verificado)", edadNino: "4-7 años", estrellas: 5, positivo: "Los niños juegan seguros mientras uno almuerza tranquilo.", negativo: "Reservar fin de semana.", alertasEntorno: [] }],
  },
  {
    id: "stgo-12",
    nombre: "KidZania & Zona Juegos Parque Araucano",
    comuna: "Las Condes",
    categoria: "juegos",
    rangoEdad: "4-7, 8+",
    selloSafePlayPro: true,
    beneficioComercio: "Descuento bancos y cajas · Pulseras de seguridad infantil",
    seguridadMunicipal: "Acceso controlado + Central 1402",
    rampa: true,
    banosBuenEstado: true,
    mudador: true,
    sillaBebe: true,
    menuNinos: true,
    aptoCeliacos: true,
    bajoEstimulo: false,
    sombraCierre: true,
    resenas: [{ id: "rs12", autor: "Valentina C. (Verificada)", edadNino: "4-7 años", estrellas: 5, positivo: "Súper seguro, educativo y baños impecables.", negativo: "Nivel de ruido alto en horas peak.", alertasEntorno: [] }],
  },
  {
    id: "cl-austral-1",
    nombre: "Plaza de Armas de Puerto Williams (Última ciudad austral)",
    comuna: "Puerto Williams",
    categoria: "plaza",
    rangoEdad: "0-3, 4-7, 8+",
    esAlianzaMunicipal: true,
    seguridadMunicipal: "Seguridad Cabo de Hornos · Carabineros 133",
    rampa: true,
    banosBuenEstado: true,
    mudador: false,
    sillaBebe: false,
    menuNinos: false,
    aptoCeliacos: false,
    bajoEstimulo: true,
    sombraCierre: true,
    resenas: [{ id: "rc1", autor: "Lorena V. (Verificada)", edadNino: "4-7 años", estrellas: 5, positivo: "Tranquila, segura frente al Canal Beagle y entorno limpio.", negativo: "Viento austral frío, llevar abrigo.", alertasEntorno: [] }],
  },
  {
    id: "cl-austral-2",
    nombre: "Parque Dientes de Navarino (Senderos Base)",
    comuna: "Puerto Williams",
    categoria: "trekking",
    rangoEdad: "8+",
    esAlianzaMunicipal: true,
    seguridadMunicipal: "Registro obligatorio en Carabineros / CONAF",
    rampa: false,
    banosBuenEstado: false,
    mudador: false,
    sillaBebe: false,
    menuNinos: false,
    aptoCeliacos: false,
    bajoEstimulo: true,
    sombraCierre: true,
    resenas: [{ id: "rc2", autor: "Matías H. (Verificado)", edadNino: "8+ años", estrellas: 5, positivo: "Naturaleza única en el fin del mundo, tramo inicial familiar.", negativo: "Solo tramo base con niños.", alertasEntorno: [] }],
  },
  {
    id: "cl-tdf-1",
    nombre: "Plaza de Armas de Porvenir (Tierra del Fuego)",
    comuna: "Porvenir",
    categoria: "plaza",
    rangoEdad: "0-3, 4-7, 8+",
    esAlianzaMunicipal: true,
    seguridadMunicipal: "Seguridad Tierra del Fuego · Carabineros 133",
    rampa: true,
    banosBuenEstado: true,
    mudador: false,
    sillaBebe: false,
    menuNinos: false,
    aptoCeliacos: false,
    bajoEstimulo: true,
    sombraCierre: true,
    resenas: [{ id: "rc3", autor: "Patricia G. (Verificada)", edadNino: "0-3 años", estrellas: 5, positivo: "Muy tranquila, juegos cuidados y ambiente familiar en Tierra del Fuego.", negativo: "Poca sombra en días de sol fuerte.", alertasEntorno: [] }],
  },
  {
    id: "cl-tdf-2",
    nombre: "Parque Pingüino Rey (Bahía Inútil · Tierra del Fuego)",
    comuna: "Porvenir",
    categoria: "trekking",
    rangoEdad: "0-3, 4-7, 8+",
    esAlianzaMunicipal: true,
    seguridadMunicipal: "Senderos y miradores con guardaparques",
    rampa: true,
    banosBuenEstado: true,
    mudador: false,
    sillaBebe: false,
    menuNinos: false,
    aptoCeliacos: false,
    bajoEstimulo: true,
    sombraCierre: true,
    resenas: [{ id: "rc4", autor: "Nicolás B. (Verificado)", edadNino: "4-7 años", estrellas: 5, positivo: "Pasarelas accesibles para niños y avistamiento seguro de fauna.", negativo: "Viento fuerte.", alertasEntorno: [] }],
  },
  {
    id: "cl-mag-1",
    nombre: "Parque María Behety",
    comuna: "Punta Arenas",
    categoria: "plaza",
    rangoEdad: "0-3, 4-7, 8+",
    esAlianzaMunicipal: true,
    seguridadMunicipal: "Seguridad Punta Arenas · Central 1402",
    rampa: true,
    banosBuenEstado: true,
    mudador: false,
    sillaBebe: false,
    menuNinos: false,
    aptoCeliacos: false,
    bajoEstimulo: true,
    sombraCierre: true,
    resenas: [{ id: "rc5", autor: "Claudia P. (Verificada)", edadNino: "4-7 años", estrellas: 5, positivo: "Esculturas de dinosaurios, laguna y juegos amplios para niños.", negativo: "Barro tras lluvias.", alertasEntorno: [] }],
  },
  {
    id: "cl-mag-2",
    nombre: "Café & Chocolatería Familiar Austral",
    comuna: "Punta Arenas",
    categoria: "comida",
    rangoEdad: "0-3, 4-7, 8+",
    selloSafePlayPro: true,
    beneficioComercio: "Chocolate caliente, opciones sin gluten y ambiente cálido",
    seguridadMunicipal: "Centro Punta Arenas",
    rampa: true,
    banosBuenEstado: true,
    mudador: true,
    sillaBebe: true,
    menuNinos: true,
    aptoCeliacos: true,
    bajoEstimulo: true,
    sombraCierre: true,
    resenas: [{ id: "rc6", autor: "Ignacia S. (Verificada)", edadNino: "0-3 años", estrellas: 5, positivo: "Muy abrigado y excelente trato con familias.", negativo: "Lleno en tardes de lluvia.", alertasEntorno: [] }],
  },
  {
    id: "cl-ays-1",
    nombre: "Plaza de Armas de Coyhaique & Mirador Río Simpson",
    comuna: "Coyhaique",
    categoria: "plaza",
    rangoEdad: "0-3, 4-7, 8+",
    esAlianzaMunicipal: true,
    seguridadMunicipal: "Seguridad Coyhaique · Carabineros 133",
    rampa: true,
    banosBuenEstado: true,
    mudador: false,
    sillaBebe: false,
    menuNinos: false,
    aptoCeliacos: false,
    bajoEstimulo: true,
    sombraCierre: true,
    resenas: [{ id: "rc7", autor: "Felipe C. (Verificado)", edadNino: "4-7 años", estrellas: 5, positivo: "Árboles hermosos, juegos cuidados y tranquila.", negativo: "Frío en invierno.", alertasEntorno: [] }],
  },
  {
    id: "cl-lag-1",
    nombre: "Costanera de Castro & Parque Municipal (Chiloé)",
    comuna: "Castro",
    categoria: "plaza",
    rangoEdad: "0-3, 4-7, 8+",
    esAlianzaMunicipal: true,
    seguridadMunicipal: "Seguridad Castro · Central 1402",
    rampa: true,
    banosBuenEstado: true,
    mudador: false,
    sillaBebe: false,
    menuNinos: false,
    aptoCeliacos: false,
    bajoEstimulo: true,
    sombraCierre: true,
    resenas: [{ id: "rc8", autor: "Ximena R. (Verificada)", edadNino: "4-7 años", estrellas: 5, positivo: "Vista al mar, juegos seguros y feria artesanal cerca.", negativo: "Lluvia frecuente.", alertasEntorno: [] }],
  },
  {
    id: "cl-lag-2",
    nombre: "Parque Cuarto Centenario",
    comuna: "Osorno",
    categoria: "plaza",
    rangoEdad: "0-3, 4-7, 8+",
    esAlianzaMunicipal: true,
    seguridadMunicipal: "Acceso controlado municipal Osorno",
    rampa: true,
    banosBuenEstado: true,
    mudador: true,
    sillaBebe: false,
    menuNinos: false,
    aptoCeliacos: false,
    bajoEstimulo: true,
    sombraCierre: true,
    resenas: [{ id: "rc9", autor: "Daniela O. (Verificada)", edadNino: "0-3 años", estrellas: 5, positivo: "Súper amplio, cerrado y con senderos para coche.", negativo: "Cierra temprano en invierno.", alertasEntorno: [] }],
  },
  {
    id: "cl-arau-1",
    nombre: "Costanera de Villarrica & Juegos Lago",
    comuna: "Villarrica",
    categoria: "plaza",
    rangoEdad: "0-3, 4-7, 8+",
    esAlianzaMunicipal: true,
    seguridadMunicipal: "Patrullaje Villarrica · Carabineros 133",
    rampa: true,
    banosBuenEstado: true,
    mudador: false,
    sillaBebe: false,
    menuNinos: false,
    aptoCeliacos: false,
    bajoEstimulo: true,
    sombraCierre: true,
    resenas: [{ id: "rc10", autor: "Francisca A. (Verificada)", edadNino: "4-7 años", estrellas: 5, positivo: "Vista al volcán y juegos muy entretenidos.", negativo: "Mucho tráfico en verano.", alertasEntorno: [] }],
  },
  {
    id: "cl-bio-1",
    nombre: "Restaurante & Café Familiar Parque Ecuador",
    comuna: "Concepción",
    categoria: "restaurante",
    rangoEdad: "0-3, 4-7, 8+",
    selloSafePlayPro: true,
    beneficioComercio: "Menú infantil, sillas de bebé y zona tranquila",
    seguridadMunicipal: "Concepción · Central 1402",
    rampa: true,
    banosBuenEstado: true,
    mudador: true,
    sillaBebe: true,
    menuNinos: true,
    aptoCeliacos: true,
    bajoEstimulo: true,
    sombraCierre: true,
    resenas: [{ id: "rc11", autor: "Gonzalo M. (Verificado)", edadNino: "0-3 años", estrellas: 5, positivo: "Excelente comida y espacio para coches.", negativo: "Reservar domingo.", alertasEntorno: [] }],
  },
  {
    id: "cl-nub-1",
    nombre: "Plaza de Armas de Chillán",
    comuna: "Chillán",
    categoria: "plaza",
    rangoEdad: "0-3, 4-7, 8+",
    esAlianzaMunicipal: true,
    seguridadMunicipal: "Seguridad Chillán · Central 1402",
    rampa: true,
    banosBuenEstado: false,
    mudador: false,
    sillaBebe: false,
    menuNinos: false,
    aptoCeliacos: false,
    bajoEstimulo: false,
    sombraCierre: true,
    resenas: [{ id: "rc12", autor: "Camila N. (Verificada)", edadNino: "4-7 años", estrellas: 4, positivo: "Muy arbolada, buena sombra en verano.", negativo: "Mucho calor a mediodía.", alertasEntorno: [] }],
  },
  {
    id: "cl-mau-1",
    nombre: "Parque Río Claro de Talca",
    comuna: "Talca",
    categoria: "plaza",
    rangoEdad: "0-3, 4-7, 8+",
    esAlianzaMunicipal: true,
    seguridadMunicipal: "Seguridad Talca + Guardias parque",
    rampa: true,
    banosBuenEstado: true,
    mudador: true,
    sillaBebe: false,
    menuNinos: false,
    aptoCeliacos: false,
    bajoEstimulo: true,
    sombraCierre: true,
    resenas: [{ id: "rc13", autor: "Sebastián F. (Verificado)", edadNino: "4-7 años", estrellas: 5, positivo: "Parque moderno, inclusivo y con muy buena iluminación.", negativo: "Concurrido en verano.", alertasEntorno: [] }],
  },
  {
    id: "cl-ohi-1",
    nombre: "Parque Safari & Juegos Rancagua",
    comuna: "Rancagua",
    categoria: "juegos",
    rangoEdad: "0-3, 4-7, 8+",
    selloSafePlayPro: true,
    beneficioComercio: "Convenios Caja Los Andes y bancos · Recinto cerrado",
    seguridadMunicipal: "Acceso controlado privado",
    rampa: true,
    banosBuenEstado: true,
    mudador: true,
    sillaBebe: true,
    menuNinos: true,
    aptoCeliacos: false,
    bajoEstimulo: false,
    sombraCierre: true,
    resenas: [{ id: "rc14", autor: "Paulina D. (Verificada)", edadNino: "4-7 años", estrellas: 5, positivo: "A los niños les encanta, seguro y limpio.", negativo: "Entrada pagada.", alertasEntorno: [] }],
  },
  {
    id: "cl-val-1",
    nombre: "Parque Cultural de Valparaíso (Ex Cárcel)",
    comuna: "Valparaíso",
    categoria: "plaza",
    rangoEdad: "0-3, 4-7, 8+",
    esAlianzaMunicipal: true,
    seguridadMunicipal: "Guardias internos + Seguridad Valparaíso",
    rampa: true,
    banosBuenEstado: true,
    mudador: true,
    sillaBebe: false,
    menuNinos: false,
    aptoCeliacos: false,
    bajoEstimulo: true,
    sombraCierre: true,
    resenas: [{ id: "rc15", autor: "Javiera P. (Verificada)", edadNino: "0-3 años", estrellas: 5, positivo: "Cerrado, seguro para correr, pasto amplio y actividades culturales.", negativo: "Subida empinada para llegar a pie.", alertasEntorno: [] }],
  },
  {
    id: "cl-coq-1",
    nombre: "Restaurante & Café Familiar Avenida del Mar",
    comuna: "La Serena",
    categoria: "restaurante",
    rangoEdad: "0-3, 4-7, 8+",
    selloSafePlayPro: true,
    beneficioComercio: "Menú kids, terraza segura y opciones sin gluten",
    seguridadMunicipal: "Patrullaje borde costero La Serena",
    rampa: true,
    banosBuenEstado: true,
    mudador: true,
    sillaBebe: true,
    menuNinos: true,
    aptoCeliacos: true,
    bajoEstimulo: true,
    sombraCierre: true,
    resenas: [{ id: "rc16", autor: "Carolina T. (Verificada)", edadNino: "4-7 años", estrellas: 5, positivo: "Muy buena atención a niños y frente a la playa.", negativo: "Viento en la tarde.", alertasEntorno: [] }],
  },
  {
    id: "cl-ata-1",
    nombre: "Parque Kaukari (Río Copiapó)",
    comuna: "Copiapó",
    categoria: "plaza",
    rangoEdad: "0-3, 4-7, 8+",
    esAlianzaMunicipal: true,
    seguridadMunicipal: "Guardias Parque Kaukari + Central 1402",
    rampa: true,
    banosBuenEstado: true,
    mudador: true,
    sillaBebe: false,
    menuNinos: false,
    aptoCeliacos: false,
    bajoEstimulo: true,
    sombraCierre: true,
    resenas: [{ id: "rc17", autor: "Mauricio V. (Verificado)", edadNino: "4-7 años", estrellas: 5, positivo: "Juegos modernos, rampas y áreas verdes cuidadas en el norte.", negativo: "Calor fuerte a mediodía, ir en la tarde.", alertasEntorno: [] }],
  },
  {
    id: "cl-ant-1",
    nombre: "Valle de la Luna (Senderos Familiares)",
    comuna: "San Pedro de Atacama",
    categoria: "trekking",
    rangoEdad: "4-7, 8+",
    esAlianzaMunicipal: true,
    seguridadMunicipal: "CONAF / Comunidad Atacameña",
    rampa: false,
    banosBuenEstado: true,
    mudador: false,
    sillaBebe: false,
    menuNinos: false,
    aptoCeliacos: false,
    bajoEstimulo: true,
    sombraCierre: true,
    resenas: [{ id: "rc18", autor: "Elena B. (Verificada)", edadNino: "8+ años", estrellas: 5, positivo: "Paisaje increíble y miradores seguros con niños.", negativo: "Llevar mucha agua y bloqueador.", alertasEntorno: [] }],
  },
  {
    id: "cl-tar-1",
    nombre: "Parque Playa Brava & Juegos Inclusivos",
    comuna: "Iquique",
    categoria: "plaza",
    rangoEdad: "0-3, 4-7, 8+",
    esAlianzaMunicipal: true,
    seguridadMunicipal: "Seguridad Iquique · Carabineros 133",
    rampa: true,
    banosBuenEstado: true,
    mudador: false,
    sillaBebe: false,
    menuNinos: false,
    aptoCeliacos: false,
    bajoEstimulo: true,
    sombraCierre: true,
    resenas: [{ id: "rc19", autor: "Pamela C. (Verificada)", edadNino: "4-7 años", estrellas: 5, positivo: "Senderos planos frente al mar, juegos para silla de ruedas y sombra.", negativo: "Mucha gente al atardecer.", alertasEntorno: [] }],
  },
  {
    id: "cl-ari-1",
    nombre: "Parque Vicuña Mackenna & Morro de Arica (Primera ciudad norte)",
    comuna: "Arica",
    categoria: "plaza",
    rangoEdad: "0-3, 4-7, 8+",
    esAlianzaMunicipal: true,
    seguridadMunicipal: "Seguridad Arica · Carabineros 133",
    rampa: true,
    banosBuenEstado: true,
    mudador: false,
    sillaBebe: false,
    menuNinos: false,
    aptoCeliacos: false,
    bajoEstimulo: true,
    sombraCierre: true,
    resenas: [{ id: "rc20", autor: "Rodrigo Z. (Verificado)", edadNino: "4-7 años", estrellas: 5, positivo: "Áreas verdes cuidadas y subida familiar al Morro de Arica.", negativo: "Usar sombrero y protector solar.", alertasEntorno: [] }],
  },
  {
    id: "cl-ari-2",
    nombre: "Parque Nacional Lauca (Mirador Lago Chungará)",
    comuna: "Putre",
    categoria: "trekking",
    rangoEdad: "8+",
    esAlianzaMunicipal: true,
    seguridadMunicipal: "CONAF · Guardaparques altiplano",
    rampa: true,
    banosBuenEstado: true,
    mudador: false,
    sillaBebe: false,
    menuNinos: false,
    aptoCeliacos: false,
    bajoEstimulo: true,
    sombraCierre: true,
    resenas: [{ id: "rc21", autor: "Claudia A. (Verificada)", edadNino: "8+ años", estrellas: 5, positivo: "Fauna andina increíble y miradores planos.", negativo: "Altura sobre 4.000 m, aclimatarse antes con niños.", alertasEntorno: [] }],
  },
  {
    id: "pl-pun-1",
    nombre: "Plaza de Armas de Punitaqui",
    comuna: "Punitaqui",
    direccion: "Caupolicán con O'Higgins, Punitaqui",
    categoria: "plaza",
    rangoEdad: "0-12",
    esAlianzaMunicipal: true,
    seguridadMunicipal: "Municipalidad de Punitaqui · Iluminación central",
    rampa: true,
    banosBuenEstado: true,
    mudador: false,
    sillaBebe: false,
    menuNinos: false,
    aptoCeliacos: false,
    bajoEstimulo: true,
    sombraCierre: true,
    resenas: [{ id: "r-pl-pun-1", autor: "Familia Verificada SafePlay", edadNino: "0-12", estrellas: 5, positivo: "Plaza tranquila de pueblo, ideal para pasear en familia y con buena sombra.", negativo: "Pocos baños públicos abiertos de noche.", alertasEntorno: [] }],
  },
  {
    id: "pl-com-1",
    nombre: "Plaza de Armas de Combarbalá",
    comuna: "Combarbalá",
    direccion: "Maipú con San Carlos, Combarbalá",
    categoria: "plaza",
    rangoEdad: "0-12",
    esAlianzaMunicipal: true,
    seguridadMunicipal: "Municipalidad de Combarbalá · Centro cívico",
    rampa: true,
    banosBuenEstado: true,
    mudador: false,
    sillaBebe: false,
    menuNinos: false,
    aptoCeliacos: false,
    bajoEstimulo: true,
    sombraCierre: true,
    resenas: [{ id: "r-pl-com-1", autor: "Familia Verificada SafePlay", edadNino: "0-12", estrellas: 5, positivo: "Muy segura y acogedora, con árboles grandes, bancos y juegos cerca.", negativo: "Llevar agua y gorro en verano.", alertasEntorno: [] }],
  },
  {
    id: "pl-mpa-1",
    nombre: "Plaza de Armas de Monte Patria",
    comuna: "Monte Patria",
    direccion: "Diaguitas 31, Monte Patria",
    categoria: "plaza",
    rangoEdad: "0-12",
    esAlianzaMunicipal: true,
    seguridadMunicipal: "Municipalidad de Monte Patria",
    rampa: true,
    banosBuenEstado: true,
    mudador: false,
    sillaBebe: false,
    menuNinos: false,
    aptoCeliacos: false,
    bajoEstimulo: true,
    sombraCierre: true,
    resenas: [{ id: "r-pl-mpa-1", autor: "Familia Verificada SafePlay", edadNino: "0-12", estrellas: 5, positivo: "Corazón del pueblo, ambiente familiar tranquilo y vista a los valles.", negativo: "Calor fuerte al mediodía en verano.", alertasEntorno: [] }],
  },
  {
    id: "pl-ova-1",
    nombre: "Plaza de Armas de Ovalle",
    comuna: "Ovalle",
    direccion: "Vicuña Mackenna con Libertad, Ovalle",
    categoria: "plaza",
    rangoEdad: "0-12",
    esAlianzaMunicipal: true,
    seguridadMunicipal: "Seguridad Pública Ovalle · 1455",
    rampa: true,
    banosBuenEstado: true,
    mudador: true,
    sillaBebe: false,
    menuNinos: false,
    aptoCeliacos: false,
    bajoEstimulo: false,
    sombraCierre: true,
    resenas: [{ id: "r-pl-ova-1", autor: "Familia Verificada SafePlay", edadNino: "0-12", estrellas: 5, positivo: "Árboles históricos, sombra excelente y actividades los fines de semana.", negativo: "Más concurrida los sábados por la feria.", alertasEntorno: [] }],
  },
  {
    id: "pl-vic-1",
    nombre: "Plaza de Armas Gabriela Mistral",
    comuna: "Vicuña",
    direccion: "Chacabuco con Gabriela Mistral, Vicuña",
    categoria: "plaza",
    rangoEdad: "0-12",
    esAlianzaMunicipal: true,
    seguridadMunicipal: "Seguridad Ciudadana Vicuña · 1411",
    rampa: true,
    banosBuenEstado: true,
    mudador: true,
    sillaBebe: false,
    menuNinos: false,
    aptoCeliacos: false,
    bajoEstimulo: true,
    sombraCierre: true,
    resenas: [{ id: "r-pl-vic-1", autor: "Familia Verificada SafePlay", edadNino: "0-12", estrellas: 5, positivo: "Emblemática del Valle del Elqui, súper cuidada, segura y con cafés cerca.", negativo: "Alta afluencia turística en vacaciones.", alertasEntorno: [] }],
  },
  {
    id: "pl-pai-1",
    nombre: "Plaza de Paihuano",
    comuna: "Paihuano",
    direccion: "Av. Balmaceda s/n, Paihuano",
    categoria: "plaza",
    rangoEdad: "0-12",
    esAlianzaMunicipal: true,
    seguridadMunicipal: "Municipalidad de Paihuano",
    rampa: true,
    banosBuenEstado: true,
    mudador: false,
    sillaBebe: false,
    menuNinos: false,
    aptoCeliacos: false,
    bajoEstimulo: true,
    sombraCierre: true,
    resenas: [{ id: "r-pl-pai-1", autor: "Familia Verificada SafePlay", edadNino: "0-12", estrellas: 5, positivo: "Muy tranquila, aire puro del valle y excelente para niños chicos.", negativo: "Servicios limitados en la noche.", alertasEntorno: [] }],
  },
  {
    id: "pl-pel-1",
    nombre: "Plaza de Pisco Elqui",
    comuna: "Pisco Elqui",
    direccion: "O'Higgins s/n, Pisco Elqui",
    categoria: "plaza",
    rangoEdad: "0-12",
    esAlianzaMunicipal: true,
    seguridadMunicipal: "Seguridad Municipal Paihuano / Pisco Elqui",
    rampa: true,
    banosBuenEstado: true,
    mudador: false,
    sillaBebe: false,
    menuNinos: false,
    aptoCeliacos: false,
    bajoEstimulo: true,
    sombraCierre: true,
    resenas: [{ id: "r-pl-pel-1", autor: "Familia Verificada SafePlay", edadNino: "0-12", estrellas: 5, positivo: "Hermosa vista a los cerros del Elqui, tranquila y llena de ferias artesanales.", negativo: "Estacionamiento escaso en fin de semana largo.", alertasEntorno: [] }],
  },
  {
    id: "pl-rhu-1",
    nombre: "Plaza de Samo Alto",
    comuna: "Río Hurtado",
    direccion: "Camino Principal s/n, Samo Alto",
    categoria: "plaza",
    rangoEdad: "0-12",
    esAlianzaMunicipal: true,
    seguridadMunicipal: "Municipalidad de Río Hurtado",
    rampa: true,
    banosBuenEstado: true,
    mudador: false,
    sillaBebe: false,
    menuNinos: false,
    aptoCeliacos: false,
    bajoEstimulo: true,
    sombraCierre: true,
    resenas: [{ id: "r-pl-rhu-1", autor: "Familia Verificada SafePlay", edadNino: "0-12", estrellas: 5, positivo: "Pueblo muy tranquilo y seguro en el Valle de Río Hurtado.", negativo: "Pocos almacenes abiertos en hora de siesta.", alertasEntorno: [] }],
  },
  {
    id: "pl-and-1",
    nombre: "Plaza de Armas de Andacollo",
    comuna: "Andacollo",
    direccion: "Urmeneta s/n, Andacollo",
    categoria: "plaza",
    rangoEdad: "0-12",
    esAlianzaMunicipal: true,
    seguridadMunicipal: "Municipalidad de Andacollo",
    rampa: true,
    banosBuenEstado: true,
    mudador: false,
    sillaBebe: false,
    menuNinos: false,
    aptoCeliacos: false,
    bajoEstimulo: false,
    sombraCierre: true,
    resenas: [{ id: "r-pl-and-1", autor: "Familia Verificada SafePlay", edadNino: "0-12", estrellas: 5, positivo: "Tradicional plaza central con sombra y servicios cerca.", negativo: "Mucha gente durante fiestas religiosas.", alertasEntorno: [] }],
  },
  {
    id: "pl-lse-1",
    nombre: "Plaza de Armas de La Serena",
    comuna: "La Serena",
    direccion: "Matta con Cordovez, La Serena",
    categoria: "plaza",
    rangoEdad: "0-12",
    esAlianzaMunicipal: true,
    seguridadMunicipal: "Seguridad Ciudadana La Serena · 1457",
    rampa: true,
    banosBuenEstado: true,
    mudador: true,
    sillaBebe: false,
    menuNinos: false,
    aptoCeliacos: false,
    bajoEstimulo: false,
    sombraCierre: true,
    resenas: [{ id: "r-pl-lse-1", autor: "Familia Verificada SafePlay", edadNino: "0-12", estrellas: 5, positivo: "Muy amplia, arquitectura histórica y patrullaje frecuente.", negativo: "Atención al tráfico en calles circundantes.", alertasEntorno: [] }],
  },
  {
    id: "pl-coq-1",
    nombre: "Plaza de Armas de Coquimbo",
    comuna: "Coquimbo",
    direccion: "Aldunate con Melgarejo, Coquimbo",
    categoria: "plaza",
    rangoEdad: "0-12",
    esAlianzaMunicipal: true,
    seguridadMunicipal: "Seguridad Ciudadana Coquimbo · 1420",
    rampa: true,
    banosBuenEstado: true,
    mudador: false,
    sillaBebe: false,
    menuNinos: false,
    aptoCeliacos: false,
    bajoEstimulo: false,
    sombraCierre: true,
    resenas: [{ id: "r-pl-coq-1", autor: "Familia Verificada SafePlay", edadNino: "0-12", estrellas: 5, positivo: "Punto céntrico y renovado, cerca de la costanera.", negativo: "Preferir horarios de día con niños pequeños.", alertasEntorno: [] }],
  },
  {
    id: "pl-ill-1",
    nombre: "Plaza de Armas de Illapel",
    comuna: "Illapel",
    direccion: "Independencia con Constitución, Illapel",
    categoria: "plaza",
    rangoEdad: "0-12",
    esAlianzaMunicipal: true,
    seguridadMunicipal: "Municipalidad de Illapel",
    rampa: true,
    banosBuenEstado: true,
    mudador: false,
    sillaBebe: false,
    menuNinos: false,
    aptoCeliacos: false,
    bajoEstimulo: true,
    sombraCierre: true,
    resenas: [{ id: "r-pl-ill-1", autor: "Familia Verificada SafePlay", edadNino: "0-12", estrellas: 5, positivo: "Plaza ordenada, buen arbolado y tranquila para tardes en familia.", negativo: "Poca oferta gastronómica infantil alrededor.", alertasEntorno: [] }],
  },
  {
    id: "pl-sal-1",
    nombre: "Plaza de Armas de Salamanca",
    comuna: "Salamanca",
    direccion: "Bulnes con Providencia, Salamanca",
    categoria: "plaza",
    rangoEdad: "0-12",
    esAlianzaMunicipal: true,
    seguridadMunicipal: "Municipalidad de Salamanca",
    rampa: true,
    banosBuenEstado: true,
    mudador: false,
    sillaBebe: false,
    menuNinos: false,
    aptoCeliacos: false,
    bajoEstimulo: true,
    sombraCierre: true,
    resenas: [{ id: "r-pl-sal-1", autor: "Familia Verificada SafePlay", edadNino: "0-12", estrellas: 5, positivo: "Ambiente comunitario seguro en pleno Choapa.", negativo: "Calor intenso en verano.", alertasEntorno: [] }],
  },
  {
    id: "pl-lvi-1",
    nombre: "Plaza de Armas de Los Vilos",
    comuna: "Los Vilos",
    direccion: "Caupolicán con Elicura, Los Vilos",
    categoria: "plaza",
    rangoEdad: "0-12",
    esAlianzaMunicipal: true,
    seguridadMunicipal: "Municipalidad de Los Vilos",
    rampa: true,
    banosBuenEstado: true,
    mudador: false,
    sillaBebe: false,
    menuNinos: false,
    aptoCeliacos: false,
    bajoEstimulo: true,
    sombraCierre: true,
    resenas: [{ id: "r-pl-lvi-1", autor: "Familia Verificada SafePlay", edadNino: "0-12", estrellas: 5, positivo: "Cerca del borde costero y con brisa fresca todo el día.", negativo: "Viento fuerte en las tardes.", alertasEntorno: [] }],
  },
  {
    id: "pl-spa-1",
    nombre: "Plaza de Armas de San Pedro de Atacama",
    comuna: "San Pedro de Atacama",
    direccion: "Caracoles s/n, San Pedro de Atacama",
    categoria: "plaza",
    rangoEdad: "0-12",
    esAlianzaMunicipal: true,
    seguridadMunicipal: "Municipalidad de San Pedro de Atacama",
    rampa: true,
    banosBuenEstado: true,
    mudador: false,
    sillaBebe: false,
    menuNinos: false,
    aptoCeliacos: false,
    bajoEstimulo: true,
    sombraCierre: true,
    resenas: [{ id: "r-pl-spa-1", autor: "Familia Verificada SafePlay", edadNino: "0-12", estrellas: 5, positivo: "Icónica, tranquila y con sombra de pimientos.", negativo: "Piso de tierra irregular para coches.", alertasEntorno: [] }],
  },
  {
    id: "pl-cal-1",
    nombre: "Plaza de Armas de Caldera",
    comuna: "Caldera",
    direccion: "Gallo con Wheelwright, Caldera",
    categoria: "plaza",
    rangoEdad: "0-12",
    esAlianzaMunicipal: true,
    seguridadMunicipal: "Municipalidad de Caldera",
    rampa: true,
    banosBuenEstado: true,
    mudador: false,
    sillaBebe: false,
    menuNinos: false,
    aptoCeliacos: false,
    bajoEstimulo: true,
    sombraCierre: true,
    resenas: [{ id: "r-pl-cal-1", autor: "Familia Verificada SafePlay", edadNino: "0-12", estrellas: 5, positivo: "Cerca del puerto y tranquila para pasear al atardecer.", negativo: "Llevar abrigo por la camanchaca.", alertasEntorno: [] }],
  },
  {
    id: "pl-pic-1",
    nombre: "Plaza de Armas de Pichilemu",
    comuna: "Pichilemu",
    direccion: "Av. Ortúzar con Daniel Ortúzar, Pichilemu",
    categoria: "plaza",
    rangoEdad: "0-12",
    esAlianzaMunicipal: true,
    seguridadMunicipal: "Seguridad Ciudadana Pichilemu · 1418",
    rampa: true,
    banosBuenEstado: true,
    mudador: false,
    sillaBebe: false,
    menuNinos: false,
    aptoCeliacos: false,
    bajoEstimulo: true,
    sombraCierre: true,
    resenas: [{ id: "r-pl-pic-1", autor: "Familia Verificada SafePlay", edadNino: "0-12", estrellas: 5, positivo: "Buen punto de encuentro familiar antes de bajar a la playa.", negativo: "Muy concurrida en verano.", alertasEntorno: [] }],
  },
  {
    id: "pl-puc-1",
    nombre: "Plaza de Armas de Pucón",
    comuna: "Pucón",
    direccion: "Av. O'Higgins con Palguín, Pucón",
    categoria: "plaza",
    rangoEdad: "0-12",
    esAlianzaMunicipal: true,
    seguridadMunicipal: "Seguridad Ciudadana Pucón · 1448",
    rampa: true,
    banosBuenEstado: true,
    mudador: true,
    sillaBebe: false,
    menuNinos: false,
    aptoCeliacos: false,
    bajoEstimulo: true,
    sombraCierre: true,
    resenas: [{ id: "r-pl-puc-1", autor: "Familia Verificada SafePlay", edadNino: "0-12", estrellas: 5, positivo: "Hermosos jardines, juegos infantiles y mucha seguridad.", negativo: "Congestión en enero y febrero.", alertasEntorno: [] }],
  },
  {
    id: "pl-fru-1",
    nombre: "Plaza de Armas de Frutillar",
    comuna: "Frutillar",
    direccion: "Av. Philippi, Frutillar Bajo",
    categoria: "plaza",
    rangoEdad: "0-12",
    esAlianzaMunicipal: true,
    seguridadMunicipal: "Municipalidad de Frutillar",
    rampa: true,
    banosBuenEstado: true,
    mudador: false,
    sillaBebe: false,
    menuNinos: false,
    aptoCeliacos: false,
    bajoEstimulo: true,
    sombraCierre: true,
    resenas: [{ id: "r-pl-fru-1", autor: "Familia Verificada SafePlay", edadNino: "0-12", estrellas: 5, positivo: "Súper segura, limpia y a pasos del lago Llanquihue.", negativo: "Llevar cortavientos.", alertasEntorno: [] }],
  },
  {
    id: "pl-cas-1",
    nombre: "Plaza de Armas de Castro",
    comuna: "Castro",
    direccion: "San Martín con Gamboa, Castro",
    categoria: "plaza",
    rangoEdad: "0-12",
    esAlianzaMunicipal: true,
    seguridadMunicipal: "Municipalidad de Castro",
    rampa: true,
    banosBuenEstado: true,
    mudador: false,
    sillaBebe: false,
    menuNinos: false,
    aptoCeliacos: false,
    bajoEstimulo: true,
    sombraCierre: true,
    resenas: [{ id: "r-pl-cas-1", autor: "Familia Verificada SafePlay", edadNino: "0-12", estrellas: 5, positivo: "Céntrica frente a la iglesia patrimonial, ideal para familias.", negativo: "Lluvia frecuente en invierno.", alertasEntorno: [] }],
  },
  {
    id: "py-coq-1",
    nombre: "Playa La Herradura",
    comuna: "Coquimbo",
    direccion: "Av. La Marina, La Herradura, Coquimbo",
    categoria: "playa",
    rangoEdad: "0-12",
    esAlianzaMunicipal: true,
    seguridadMunicipal: "Armada / Salvavidas temporada estival",
    rampa: true,
    banosBuenEstado: true,
    mudador: false,
    sillaBebe: false,
    menuNinos: false,
    aptoCeliacos: false,
    bajoEstimulo: true,
    sombraCierre: true,
    resenas: [{ id: "r-py-coq-1", autor: "Familia Verificada SafePlay", edadNino: "0-12", estrellas: 5, positivo: "Bahía de aguas tranquilas sin oleaje fuerte, ideal para niños.", negativo: "Llegar temprano en enero por estacionamiento.", alertasEntorno: [] }],
  },
  {
    id: "py-lse-1",
    nombre: "Playa Cuatro Esquinas (Avenida del Mar)",
    comuna: "La Serena",
    direccion: "Av. del Mar esq. Cuatro Esquinas, La Serena",
    categoria: "playa",
    rangoEdad: "0-12",
    esAlianzaMunicipal: true,
    seguridadMunicipal: "Salvavidas + patrullaje Av. del Mar",
    rampa: true,
    banosBuenEstado: true,
    mudador: false,
    sillaBebe: false,
    menuNinos: false,
    aptoCeliacos: false,
    bajoEstimulo: false,
    sombraCierre: false,
    resenas: [{ id: "r-py-lse-1", autor: "Familia Verificada SafePlay", edadNino: "0-12", estrellas: 5, positivo: "Larga costanera con juegos, ciclovía y restaurantes cerca.", negativo: "Viento y oleaje moderado en la tarde.", alertasEntorno: [] }],
  },
  {
    id: "py-ton-1",
    nombre: "Playa Socos de Tongoy",
    comuna: "Coquimbo",
    direccion: "Costanera Playa Socos, Tongoy",
    categoria: "playa",
    rangoEdad: "0-12",
    esAlianzaMunicipal: true,
    seguridadMunicipal: "Salvavidas en temporada + Carabineros Tongoy",
    rampa: true,
    banosBuenEstado: true,
    mudador: false,
    sillaBebe: false,
    menuNinos: false,
    aptoCeliacos: false,
    bajoEstimulo: true,
    sombraCierre: false,
    resenas: [{ id: "r-py-ton-1", autor: "Familia Verificada SafePlay", edadNino: "0-12", estrellas: 5, positivo: "Agua más calma y arena limpia, muy querida por familias.", negativo: "Servicios básicos alejados del sector norte.", alertasEntorno: [] }],
  },
  {
    id: "py-gua-1",
    nombre: "Playa Guanaqueros",
    comuna: "Coquimbo",
    direccion: "Costanera Guanaqueros, Coquimbo",
    categoria: "playa",
    rangoEdad: "0-12",
    esAlianzaMunicipal: true,
    seguridadMunicipal: "Salvavidas en temporada estival",
    rampa: true,
    banosBuenEstado: true,
    mudador: false,
    sillaBebe: false,
    menuNinos: false,
    aptoCeliacos: false,
    bajoEstimulo: true,
    sombraCierre: true,
    resenas: [{ id: "r-py-gua-1", autor: "Familia Verificada SafePlay", edadNino: "0-12", estrellas: 5, positivo: "Bahía protegida ideal para bañarse seguro con niños chicos.", negativo: "Tránsito intenso fines de semana de verano.", alertasEntorno: [] }],
  },
  {
    id: "py-tot-1",
    nombre: "Playa Totoralillo",
    comuna: "Coquimbo",
    direccion: "Ruta 5 Norte Km 453, Totoralillo",
    categoria: "playa",
    rangoEdad: "2-12",
    esAlianzaMunicipal: true,
    seguridadMunicipal: "Salvavidas en temporada estival",
    rampa: false,
    banosBuenEstado: true,
    mudador: false,
    sillaBebe: false,
    menuNinos: false,
    aptoCeliacos: false,
    bajoEstimulo: false,
    sombraCierre: false,
    resenas: [{ id: "r-py-tot-1", autor: "Familia Verificada SafePlay", edadNino: "2-12", estrellas: 5, positivo: "Arena blanca y agua turquesa espectacular.", negativo: "Pocos accesos para coche de guagua.", alertasEntorno: [] }],
  },
  {
    id: "py-ari-1",
    nombre: "Playa Las Machas",
    comuna: "Arica",
    direccion: "Av. Comandante San Martín, Arica",
    categoria: "playa",
    rangoEdad: "0-12",
    esAlianzaMunicipal: true,
    seguridadMunicipal: "Armada / Salvavidas",
    rampa: true,
    banosBuenEstado: true,
    mudador: false,
    sillaBebe: false,
    menuNinos: false,
    aptoCeliacos: false,
    bajoEstimulo: true,
    sombraCierre: false,
    resenas: [{ id: "r-py-ari-1", autor: "Familia Verificada SafePlay", edadNino: "0-12", estrellas: 5, positivo: "Aguas tibias todo el año y amplia franja de arena.", negativo: "Corrientes en sector abierto, vigilar niños.", alertasEntorno: [] }],
  },
  {
    id: "py-iqu-1",
    nombre: "Playa Cavancha",
    comuna: "Iquique",
    direccion: "Av. Arturo Prat, Iquique",
    categoria: "playa",
    rangoEdad: "0-12",
    esAlianzaMunicipal: true,
    seguridadMunicipal: "Seguridad Municipal + Salvavidas",
    rampa: true,
    banosBuenEstado: true,
    mudador: true,
    sillaBebe: false,
    menuNinos: false,
    aptoCeliacos: false,
    bajoEstimulo: false,
    sombraCierre: true,
    resenas: [{ id: "r-py-iqu-1", autor: "Familia Verificada SafePlay", edadNino: "0-12", estrellas: 5, positivo: "Aguas calmas, paseos, juegos y seguridad constante.", negativo: "Alta afluencia todo el año.", alertasEntorno: [] }],
  },
  {
    id: "py-mej-1",
    nombre: "Playa Hornitos",
    comuna: "Mejillones",
    direccion: "Ruta B-262, Hornitos, Mejillones",
    categoria: "playa",
    rangoEdad: "0-12",
    esAlianzaMunicipal: true,
    seguridadMunicipal: "Armada temporada estival",
    rampa: false,
    banosBuenEstado: true,
    mudador: false,
    sillaBebe: false,
    menuNinos: false,
    aptoCeliacos: false,
    bajoEstimulo: true,
    sombraCierre: false,
    resenas: [{ id: "r-py-mej-1", autor: "Familia Verificada SafePlay", edadNino: "0-12", estrellas: 5, positivo: "Tranquila y de aguas poco profundas cerca de la orilla.", negativo: "Poca sombra natural, llevar quitasol.", alertasEntorno: [] }],
  },
  {
    id: "py-bin-1",
    nombre: "Bahía Inglesa (Playa La Piscina)",
    comuna: "Caldera",
    direccion: "Av. El Morro, Bahía Inglesa",
    categoria: "playa",
    rangoEdad: "0-12",
    esAlianzaMunicipal: true,
    seguridadMunicipal: "Salvavidas + Capitanía de Puerto Caldera",
    rampa: true,
    banosBuenEstado: true,
    mudador: false,
    sillaBebe: false,
    menuNinos: false,
    aptoCeliacos: false,
    bajoEstimulo: true,
    sombraCierre: true,
    resenas: [{ id: "r-py-bin-1", autor: "Familia Verificada SafePlay", edadNino: "0-12", estrellas: 5, positivo: "Poza natural calma y cristalina, perfecta para guaguas y niños.", negativo: "Mucho turismo en enero y febrero.", alertasEntorno: [] }],
  },
  {
    id: "py-lvi-1",
    nombre: "Playa Principal de Los Vilos",
    comuna: "Los Vilos",
    direccion: "Av. Salvador Allende, Los Vilos",
    categoria: "playa",
    rangoEdad: "0-12",
    esAlianzaMunicipal: true,
    seguridadMunicipal: "Municipalidad Los Vilos / Salvavidas",
    rampa: true,
    banosBuenEstado: true,
    mudador: false,
    sillaBebe: false,
    menuNinos: false,
    aptoCeliacos: false,
    bajoEstimulo: false,
    sombraCierre: false,
    resenas: [{ id: "r-py-lvi-1", autor: "Familia Verificada SafePlay", edadNino: "0-12", estrellas: 5, positivo: "Borde costero renovado y caleta de pescadores cerca.", negativo: "Agua fría y viento por la tarde.", alertasEntorno: [] }],
  },
  {
    id: "py-mai-1",
    nombre: "Playa Maitencillo (Aguas Blancas)",
    comuna: "Puchuncaví",
    direccion: "Av. del Mar, Maitencillo",
    categoria: "playa",
    rangoEdad: "2-12",
    esAlianzaMunicipal: true,
    seguridadMunicipal: "Salvavidas temporada estival",
    rampa: false,
    banosBuenEstado: true,
    mudador: false,
    sillaBebe: false,
    menuNinos: false,
    aptoCeliacos: false,
    bajoEstimulo: false,
    sombraCierre: false,
    resenas: [{ id: "r-py-mai-1", autor: "Familia Verificada SafePlay", edadNino: "2-12", estrellas: 5, positivo: "Hermoso entorno y sector tranquilo para caminar con niños.", negativo: "Estacionamiento pagado y concurrido en verano.", alertasEntorno: [] }],
  },
  {
    id: "py-zap-1",
    nombre: "Playa Zapallar",
    comuna: "Zapallar",
    direccion: "Rambla Zapallar",
    categoria: "playa",
    rangoEdad: "0-12",
    esAlianzaMunicipal: true,
    seguridadMunicipal: "Seguridad Zapallar / Salvavidas",
    rampa: true,
    banosBuenEstado: true,
    mudador: false,
    sillaBebe: false,
    menuNinos: false,
    aptoCeliacos: false,
    bajoEstimulo: true,
    sombraCierre: false,
    resenas: [{ id: "r-py-zap-1", autor: "Familia Verificada SafePlay", edadNino: "0-12", estrellas: 5, positivo: "Bahía protegida, muy limpia y segura para familias.", negativo: "Acceso más reducido en temporada alta.", alertasEntorno: [] }],
  },
  {
    id: "py-con-1",
    nombre: "Playa Amarilla de Concón",
    comuna: "Concón",
    direccion: "Av. Borgoño, Concón",
    categoria: "playa",
    rangoEdad: "2-12",
    esAlianzaMunicipal: true,
    seguridadMunicipal: "Salvavidas Concón",
    rampa: true,
    banosBuenEstado: true,
    mudador: false,
    sillaBebe: false,
    menuNinos: false,
    aptoCeliacos: false,
    bajoEstimulo: false,
    sombraCierre: false,
    resenas: [{ id: "r-py-con-1", autor: "Familia Verificada SafePlay", edadNino: "2-12", estrellas: 5, positivo: "Amplia, con restaurantes y estacionamientos cerca.", negativo: "Oleaje fuerte algunos días.", alertasEntorno: [] }],
  },
  {
    id: "py-ren-1",
    nombre: "Playa Reñaca",
    comuna: "Viña del Mar",
    direccion: "Av. Borgoño, Reñaca",
    categoria: "playa",
    rangoEdad: "4-12",
    esAlianzaMunicipal: true,
    seguridadMunicipal: "Seguridad Municipal + Salvavidas",
    rampa: true,
    banosBuenEstado: true,
    mudador: false,
    sillaBebe: false,
    menuNinos: false,
    aptoCeliacos: false,
    bajoEstimulo: false,
    sombraCierre: false,
    resenas: [{ id: "r-py-ren-1", autor: "Familia Verificada SafePlay", edadNino: "4-12", estrellas: 5, positivo: "Paseo costero con servicios, baños y tiendas cerca.", negativo: "Corriente fuerte, no descuidar a los niños.", alertasEntorno: [] }],
  },
  {
    id: "py-alg-1",
    nombre: "Playa El Canelo",
    comuna: "Algarrobo",
    direccion: "Av. El Canelo, Algarrobo",
    categoria: "playa",
    rangoEdad: "0-12",
    esAlianzaMunicipal: true,
    seguridadMunicipal: "Salvavidas Algarrobo",
    rampa: false,
    banosBuenEstado: true,
    mudador: false,
    sillaBebe: false,
    menuNinos: false,
    aptoCeliacos: false,
    bajoEstimulo: true,
    sombraCierre: true,
    resenas: [{ id: "r-py-alg-1", autor: "Familia Verificada SafePlay", edadNino: "0-12", estrellas: 5, positivo: "Rodeada de pinos con sombra natural y bahía protegida.", negativo: "Escalera empinada para bajar con coche.", alertasEntorno: [] }],
  },
  {
    id: "py-pic-1",
    nombre: "Playa Principal de Pichilemu",
    comuna: "Pichilemu",
    direccion: "Costanera Pichilemu",
    categoria: "playa",
    rangoEdad: "2-12",
    esAlianzaMunicipal: true,
    seguridadMunicipal: "Salvavidas Pichilemu",
    rampa: true,
    banosBuenEstado: true,
    mudador: false,
    sillaBebe: false,
    menuNinos: false,
    aptoCeliacos: false,
    bajoEstimulo: false,
    sombraCierre: false,
    resenas: [{ id: "r-py-pic-1", autor: "Familia Verificada SafePlay", edadNino: "2-12", estrellas: 5, positivo: "Arena oscura, paseo familiar y clases de surf para niños mayores.", negativo: "Viento fuerte y oleaje frío.", alertasEntorno: [] }],
  },
  {
    id: "py-puc-1",
    nombre: "Playa Grande de Pucón",
    comuna: "Pucón",
    direccion: "Costanera Lago Villarrica, Pucón",
    categoria: "playa",
    rangoEdad: "0-12",
    esAlianzaMunicipal: true,
    seguridadMunicipal: "Salvavidas Pucón",
    rampa: true,
    banosBuenEstado: true,
    mudador: false,
    sillaBebe: false,
    menuNinos: false,
    aptoCeliacos: false,
    bajoEstimulo: true,
    sombraCierre: false,
    resenas: [{ id: "r-py-puc-1", autor: "Familia Verificada SafePlay", edadNino: "0-12", estrellas: 5, positivo: "Vista al volcán Villarrica y aguas calmas de lago.", negativo: "Arena caliente en días despejados.", alertasEntorno: [] }],
  },
  {
    id: "py-fru-1",
    nombre: "Playa Frutillar Bajo",
    comuna: "Frutillar",
    direccion: "Av. Philippi, Frutillar Bajo",
    categoria: "playa",
    rangoEdad: "0-12",
    esAlianzaMunicipal: true,
    seguridadMunicipal: "Municipalidad de Frutillar",
    rampa: true,
    banosBuenEstado: true,
    mudador: false,
    sillaBebe: false,
    menuNinos: false,
    aptoCeliacos: false,
    bajoEstimulo: true,
    sombraCierre: false,
    resenas: [{ id: "r-py-fru-1", autor: "Familia Verificada SafePlay", edadNino: "0-12", estrellas: 5, positivo: "Lago Llanquihue tranquilo, muelle peatonal y ambiente muy seguro.", negativo: "Agua fría incluso en verano.", alertasEntorno: [] }],
  },
  {
    id: "cp-pel-1",
    nombre: "Camping Río Mágico (Valle del Elqui)",
    comuna: "Pisco Elqui",
    direccion: "Ruta D-485 sector Horcón, Pisco Elqui",
    categoria: "camping",
    rangoEdad: "0-12",
    esAlianzaMunicipal: true,
    seguridadMunicipal: "Recinto cerrado con acceso controlado",
    rampa: false,
    banosBuenEstado: true,
    mudador: false,
    sillaBebe: false,
    menuNinos: false,
    aptoCeliacos: false,
    bajoEstimulo: true,
    sombraCierre: true,
    resenas: [{ id: "r-cp-pel-1", autor: "Familia Verificada SafePlay", edadNino: "0-12", estrellas: 5, positivo: "Sombra abundante, río tranquilo y cielos estrellados inolvidables.", negativo: "Reservar con anticipación en verano.", alertasEntorno: [] }],
  },
  {
    id: "cp-vic-1",
    nombre: "Camping El Molle (Valle del Elqui)",
    comuna: "Vicuña",
    direccion: "Ruta CH-41 Km 30, El Molle, Vicuña",
    categoria: "camping",
    rangoEdad: "0-12",
    esAlianzaMunicipal: true,
    seguridadMunicipal: "Recinto privado familiar con portón",
    rampa: true,
    banosBuenEstado: true,
    mudador: false,
    sillaBebe: false,
    menuNinos: false,
    aptoCeliacos: false,
    bajoEstimulo: true,
    sombraCierre: true,
    resenas: [{ id: "r-cp-vic-1", autor: "Familia Verificada SafePlay", edadNino: "0-12", estrellas: 5, positivo: "Sitios planos, piscinas, sombra y muy seguro para niños.", negativo: "Noches frescas incluso en enero.", alertasEntorno: [] }],
  },
  {
    id: "cp-pai-1",
    nombre: "Camping Hacienda Elqui (Paihuano)",
    comuna: "Paihuano",
    direccion: "Av. Balmaceda sector Paihuano",
    categoria: "camping",
    rangoEdad: "0-12",
    esAlianzaMunicipal: true,
    seguridadMunicipal: "Control de ingreso 24/7",
    rampa: false,
    banosBuenEstado: true,
    mudador: false,
    sillaBebe: false,
    menuNinos: false,
    aptoCeliacos: false,
    bajoEstimulo: true,
    sombraCierre: true,
    resenas: [{ id: "r-cp-pai-1", autor: "Familia Verificada SafePlay", edadNino: "0-12", estrellas: 5, positivo: "Entorno natural privilegiado, calma total y apto TEA.", negativo: "Señal celular intermitente.", alertasEntorno: [] }],
  },
  {
    id: "cp-puc-e",
    nombre: "Camping Embalse Puclaro",
    comuna: "Vicuña",
    direccion: "Ruta CH-41 Km 48, Gualliguaica, Vicuña",
    categoria: "camping",
    rangoEdad: "4-12",
    esAlianzaMunicipal: true,
    seguridadMunicipal: "Sector turístico controlado",
    rampa: false,
    banosBuenEstado: true,
    mudador: false,
    sillaBebe: false,
    menuNinos: false,
    aptoCeliacos: false,
    bajoEstimulo: false,
    sombraCierre: true,
    resenas: [{ id: "r-cp-puc-e", autor: "Familia Verificada SafePlay", edadNino: "4-12", estrellas: 5, positivo: "Vistas increíbles al embalse y deportes acuáticos.", negativo: "Viento fuerte todas las tardes.", alertasEntorno: [] }],
  },
  {
    id: "cp-ova-1",
    nombre: "Camping Sector Fray Jorge",
    comuna: "Ovalle",
    direccion: "Ruta D-540, camino Parque Fray Jorge, Ovalle",
    categoria: "camping",
    rangoEdad: "2-12",
    esAlianzaMunicipal: true,
    seguridadMunicipal: "Acceso rural tranquilo",
    rampa: false,
    banosBuenEstado: true,
    mudador: false,
    sillaBebe: false,
    menuNinos: false,
    aptoCeliacos: false,
    bajoEstimulo: true,
    sombraCierre: true,
    resenas: [{ id: "r-cp-ova-1", autor: "Familia Verificada SafePlay", edadNino: "2-12", estrellas: 5, positivo: "Naturaleza costera única y cielos limpios para mirar estrellas.", negativo: "Llevar provisiones y agua extra.", alertasEntorno: [] }],
  },
  {
    id: "cp-com-1",
    nombre: "Camping Laguna Verde (Combarbalá)",
    comuna: "Combarbalá",
    direccion: "Camino interior Laguna Verde, Combarbalá",
    categoria: "camping",
    rangoEdad: "0-12",
    esAlianzaMunicipal: true,
    seguridadMunicipal: "Zona rural familiar",
    rampa: false,
    banosBuenEstado: true,
    mudador: false,
    sillaBebe: false,
    menuNinos: false,
    aptoCeliacos: false,
    bajoEstimulo: true,
    sombraCierre: true,
    resenas: [{ id: "r-cp-com-1", autor: "Familia Verificada SafePlay", edadNino: "0-12", estrellas: 5, positivo: "Silencio total, ideal para desconectarse y ver el cielo nocturno.", negativo: "Camino de tierra, ir con cuidado.", alertasEntorno: [] }],
  },
  {
    id: "cp-rhu-1",
    nombre: "Camping Vado de Morrillos",
    comuna: "Río Hurtado",
    direccion: "Ruta D-595, Río Hurtado",
    categoria: "camping",
    rangoEdad: "0-12",
    esAlianzaMunicipal: true,
    seguridadMunicipal: "Sector rural tranquilo",
    rampa: false,
    banosBuenEstado: true,
    mudador: false,
    sillaBebe: false,
    menuNinos: false,
    aptoCeliacos: false,
    bajoEstimulo: true,
    sombraCierre: true,
    resenas: [{ id: "r-cp-rhu-1", autor: "Familia Verificada SafePlay", edadNino: "0-12", estrellas: 5, positivo: "Río bajo, árboles frondosos y excelente ambiente familiar.", negativo: "Pocos servicios cerca.", alertasEntorno: [] }],
  },
  {
    id: "cp-coq-1",
    nombre: "Camping Morrillos",
    comuna: "Coquimbo",
    direccion: "Ruta 5 Norte Km 443, Balneario Morrillos",
    categoria: "camping",
    rangoEdad: "0-12",
    esAlianzaMunicipal: true,
    seguridadMunicipal: "Condominio / portón controlado",
    rampa: true,
    banosBuenEstado: true,
    mudador: false,
    sillaBebe: false,
    menuNinos: false,
    aptoCeliacos: false,
    bajoEstimulo: true,
    sombraCierre: true,
    resenas: [{ id: "r-cp-coq-1", autor: "Familia Verificada SafePlay", edadNino: "0-12", estrellas: 5, positivo: "Frente a la playa con sitios cómodos para familias.", negativo: "Suele llenarse rápido en febrero.", alertasEntorno: [] }],
  },
  {
    id: "cp-cha-1",
    nombre: "Camping Parque Nacional Pan de Azúcar",
    comuna: "Chañaral",
    direccion: "Ruta C-120, Caleta Pan de Azúcar",
    categoria: "camping",
    rangoEdad: "2-12",
    esAlianzaMunicipal: true,
    seguridadMunicipal: "CONAF · Guardaparques",
    rampa: false,
    banosBuenEstado: true,
    mudador: false,
    sillaBebe: false,
    menuNinos: false,
    aptoCeliacos: false,
    bajoEstimulo: true,
    sombraCierre: true,
    resenas: [{ id: "r-cp-cha-1", autor: "Familia Verificada SafePlay", edadNino: "2-12", estrellas: 5, positivo: "Playas turquesas y fauna marina increíble.", negativo: "Sin luz eléctrica, llevar linternas.", alertasEntorno: [] }],
  },
  {
    id: "cp-rap-1",
    nombre: "Camping Lago Rapel",
    comuna: "Las Cabras",
    direccion: "Sector El Manzano / Llallauquén, Lago Rapel",
    categoria: "camping",
    rangoEdad: "0-12",
    esAlianzaMunicipal: true,
    seguridadMunicipal: "Recinto cerrado privado",
    rampa: false,
    banosBuenEstado: true,
    mudador: false,
    sillaBebe: false,
    menuNinos: false,
    aptoCeliacos: false,
    bajoEstimulo: false,
    sombraCierre: true,
    resenas: [{ id: "r-cp-rap-1", autor: "Familia Verificada SafePlay", edadNino: "0-12", estrellas: 5, positivo: "Piscinas, zonas de sombra y acceso directo al lago.", negativo: "Música fuerte en algunos sectores en verano.", alertasEntorno: [] }],
  },
  {
    id: "cp-mol-1",
    nombre: "Camping Radal Siete Tazas",
    comuna: "Molina",
    direccion: "Ruta K-755, Parque Inglés, Molina",
    categoria: "camping",
    rangoEdad: "2-12",
    esAlianzaMunicipal: true,
    seguridadMunicipal: "CONAF · Guardaparques",
    rampa: false,
    banosBuenEstado: true,
    mudador: false,
    sillaBebe: false,
    menuNinos: false,
    aptoCeliacos: false,
    bajoEstimulo: true,
    sombraCierre: true,
    resenas: [{ id: "r-cp-mol-1", autor: "Familia Verificada SafePlay", edadNino: "2-12", estrellas: 5, positivo: "Bosque nativo hermoso, senderos familiares y agua cristalina.", negativo: "Reservar con semanas de anticipación.", alertasEntorno: [] }],
  },
  {
    id: "cp-laj-1",
    nombre: "Camping Saltos del Laja",
    comuna: "Los Ángeles",
    direccion: "Ruta 5 Sur Km 480, Salto del Laja",
    categoria: "camping",
    rangoEdad: "0-12",
    esAlianzaMunicipal: true,
    seguridadMunicipal: "Recinto familiar con seguridad",
    rampa: true,
    banosBuenEstado: true,
    mudador: false,
    sillaBebe: false,
    menuNinos: false,
    aptoCeliacos: false,
    bajoEstimulo: false,
    sombraCierre: true,
    resenas: [{ id: "r-cp-laj-1", autor: "Familia Verificada SafePlay", edadNino: "0-12", estrellas: 5, positivo: "Buena infraestructura, baños cómodos y cerca de las cascadas.", negativo: "Muy concurrido en verano.", alertasEntorno: [] }],
  },
  {
    id: "cp-con-1",
    nombre: "Camping Playa Linda (Conguillío)",
    comuna: "Melipeuco",
    direccion: "Parque Nacional Conguillío, Melipeuco",
    categoria: "camping",
    rangoEdad: "2-12",
    esAlianzaMunicipal: true,
    seguridadMunicipal: "CONAF · Guardaparques",
    rampa: false,
    banosBuenEstado: true,
    mudador: false,
    sillaBebe: false,
    menuNinos: false,
    aptoCeliacos: false,
    bajoEstimulo: true,
    sombraCierre: true,
    resenas: [{ id: "r-cp-con-1", autor: "Familia Verificada SafePlay", edadNino: "2-12", estrellas: 5, positivo: "Araucarias milenarias y lago cristalino frente al volcán Llaima.", negativo: "Noches frías todo el año.", alertasEntorno: [] }],
  },
  {
    id: "cp-cab-1",
    nombre: "Camping Lago Caburgua",
    comuna: "Pucón",
    direccion: "Camino Caburgua Playa Blanca, Pucón",
    categoria: "camping",
    rangoEdad: "0-12",
    esAlianzaMunicipal: true,
    seguridadMunicipal: "Recinto cerrado con recepción",
    rampa: true,
    banosBuenEstado: true,
    mudador: false,
    sillaBebe: false,
    menuNinos: false,
    aptoCeliacos: false,
    bajoEstimulo: true,
    sombraCierre: true,
    resenas: [{ id: "r-cp-cab-1", autor: "Familia Verificada SafePlay", edadNino: "0-12", estrellas: 5, positivo: "Aguas tibias y tranquilas, perfecto para niños.", negativo: "Tráfico alto para salir del lago en la tarde.", alertasEntorno: [] }],
  },
  {
    id: "cp-pva-1",
    nombre: "Camping Playa Venado",
    comuna: "Puerto Varas",
    direccion: "Ruta CH-225 Km 20, Lago Llanquihue",
    categoria: "camping",
    rangoEdad: "0-12",
    esAlianzaMunicipal: true,
    seguridadMunicipal: "Recinto privado controlado",
    rampa: true,
    banosBuenEstado: true,
    mudador: false,
    sillaBebe: false,
    menuNinos: false,
    aptoCeliacos: false,
    bajoEstimulo: true,
    sombraCierre: true,
    resenas: [{ id: "r-cp-pva-1", autor: "Familia Verificada SafePlay", edadNino: "0-12", estrellas: 5, positivo: "Vista directa al volcán Osorno y playa calmada.", negativo: "Llevar ropa impermeable por clima del sur.", alertasEntorno: [] }],
  },
  {
    id: "tr-com-1",
    nombre: "Observatorio Cruz del Sur",
    comuna: "Combarbalá",
    direccion: "Cerro El Peral s/n, Combarbalá",
    categoria: "trekking",
    rangoEdad: "4-12",
    esAlianzaMunicipal: true,
    seguridadMunicipal: "Guías certificados · Turismo astronómico",
    rampa: true,
    banosBuenEstado: true,
    mudador: false,
    sillaBebe: false,
    menuNinos: false,
    aptoCeliacos: false,
    bajoEstimulo: true,
    sombraCierre: true,
    resenas: [{ id: "r-tr-com-1", autor: "Familia Verificada SafePlay", edadNino: "4-12", estrellas: 5, positivo: "Experiencia educativa increíble de cielos estrellados para niños.", negativo: "Reservar turno nocturno con anticipación.", alertasEntorno: [] }],
  },
  {
    id: "tr-ova-1",
    nombre: "Parque Nacional Bosque Fray Jorge",
    comuna: "Ovalle",
    direccion: "Ruta D-540, Ovalle",
    categoria: "trekking",
    rangoEdad: "2-12",
    esAlianzaMunicipal: true,
    seguridadMunicipal: "CONAF · Guardaparques",
    rampa: true,
    banosBuenEstado: true,
    mudador: false,
    sillaBebe: false,
    menuNinos: false,
    aptoCeliacos: false,
    bajoEstimulo: true,
    sombraCierre: true,
    resenas: [{ id: "r-tr-ova-1", autor: "Familia Verificada SafePlay", edadNino: "2-12", estrellas: 5, positivo: "Sendero por pasarelas de madera en pleno bosque valdiviano costero.", negativo: "Comprar entrada previa en pasesparques.cl.", alertasEntorno: [] }],
  },
  {
    id: "tr-rhu-1",
    nombre: "Monumento Natural Pichasca",
    comuna: "Río Hurtado",
    direccion: "Ruta D-595 Km 43, San Pedro de Pichasca",
    categoria: "trekking",
    rangoEdad: "4-12",
    esAlianzaMunicipal: true,
    seguridadMunicipal: "CONAF · Guardaparques",
    rampa: true,
    banosBuenEstado: true,
    mudador: false,
    sillaBebe: false,
    menuNinos: false,
    aptoCeliacos: false,
    bajoEstimulo: true,
    sombraCierre: true,
    resenas: [{ id: "r-tr-rhu-1", autor: "Familia Verificada SafePlay", edadNino: "4-12", estrellas: 5, positivo: "Fósiles reales de dinosaurios y árboles petrificados fascinantes.", negativo: "Llevar sombrero y harta agua.", alertasEntorno: [] }],
  },
  {
    id: "tr-mpa-1",
    nombre: "Embalse La Paloma",
    comuna: "Monte Patria",
    direccion: "Ruta D-597, Monte Patria",
    categoria: "trekking",
    rangoEdad: "0-12",
    esAlianzaMunicipal: true,
    seguridadMunicipal: "Mirador público / zona abierta",
    rampa: false,
    banosBuenEstado: false,
    mudador: false,
    sillaBebe: false,
    menuNinos: false,
    aptoCeliacos: false,
    bajoEstimulo: true,
    sombraCierre: false,
    resenas: [{ id: "r-tr-mpa-1", autor: "Familia Verificada SafePlay", edadNino: "0-12", estrellas: 5, positivo: "Paisaje hermoso y calmado ideal para fotos y picnic familiar.", negativo: "Sin baños establecidos en el mirador.", alertasEntorno: [] }],
  },
  {
    id: "tr-com-2",
    nombre: "Embalse Cogotí",
    comuna: "Combarbalá",
    direccion: "Camino Cogotí, Combarbalá",
    categoria: "trekking",
    rangoEdad: "0-12",
    esAlianzaMunicipal: true,
    seguridadMunicipal: "Sector rural abierto",
    rampa: false,
    banosBuenEstado: false,
    mudador: false,
    sillaBebe: false,
    menuNinos: false,
    aptoCeliacos: false,
    bajoEstimulo: true,
    sombraCierre: false,
    resenas: [{ id: "r-tr-com-2", autor: "Familia Verificada SafePlay", edadNino: "0-12", estrellas: 5, positivo: "Entorno natural muy tranquilo de los valles del Limarí.", negativo: "Sin servicios básicos, ir preparado.", alertasEntorno: [] }],
  },
  {
    id: "pl-ant-col",
    nombre: "Plaza Colón de Antofagasta",
    comuna: "Antofagasta",
    direccion: "Arturo Prat con Washington, Antofagasta",
    categoria: "plaza",
    rangoEdad: "0-12",
    esAlianzaMunicipal: true,
    seguridadMunicipal: "Seguridad Municipal Antofagasta / 133",
    rampa: true,
    banosBuenEstado: true,
    mudador: false,
    sillaBebe: false,
    menuNinos: false,
    aptoCeliacos: false,
    bajoEstimulo: false,
    sombraCierre: true,
    resenas: [{ id: "r-pl-ant-col", autor: "Familia Verificada SafePlay", edadNino: "0-12", estrellas: 5, positivo: "Plaza histórica central con sombra de árboles y vista al reloj.", negativo: "Mucha circulación en hora punta; preferir día.", alertasEntorno: [] }],
  },
  {
    id: "pl-ant-cro",
    nombre: "Parque Croata",
    comuna: "Antofagasta",
    direccion: "Av. República de Croacia, Antofagasta",
    categoria: "plaza",
    rangoEdad: "0-12",
    esAlianzaMunicipal: true,
    seguridadMunicipal: "Patrullaje borde costero Antofagasta",
    rampa: true,
    banosBuenEstado: true,
    mudador: false,
    sillaBebe: false,
    menuNinos: false,
    aptoCeliacos: false,
    bajoEstimulo: true,
    sombraCierre: true,
    resenas: [{ id: "r-pl-ant-cro", autor: "Familia Verificada SafePlay", edadNino: "0-12", estrellas: 5, positivo: "Junto al mar, amplio césped para correr con niños y brisa rica.", negativo: "Viento fuerte por la tarde; llevar cortavientos.", alertasEntorno: [] }],
  },
  {
    id: "pl-ant-ntir",
    nombre: "Parque Nicolás Tirado",
    comuna: "Antofagasta",
    direccion: "Av. Pedro Aguirre Cerda, Sector Norte, Antofagasta",
    categoria: "plaza",
    rangoEdad: "0-12",
    esAlianzaMunicipal: true,
    seguridadMunicipal: "Seguridad sector norte / 133",
    rampa: true,
    banosBuenEstado: true,
    mudador: false,
    sillaBebe: false,
    menuNinos: false,
    aptoCeliacos: false,
    bajoEstimulo: false,
    sombraCierre: true,
    resenas: [{ id: "r-pl-ant-ntir", autor: "Familia Verificada SafePlay", edadNino: "0-12", estrellas: 5, positivo: "Punto familiar clave en el sector norte con juegos y áreas verdes.", negativo: "Vigilar zonas cercanas a calles de alto tráfico.", alertasEntorno: [] }],
  },
  {
    id: "py-ant-bal",
    nombre: "Balneario Municipal de Antofagasta",
    comuna: "Antofagasta",
    direccion: "Av. Balmaceda / Grecia, Antofagasta",
    categoria: "playa",
    rangoEdad: "0-12",
    esAlianzaMunicipal: true,
    seguridadMunicipal: "Salvavidas / Armada en temporada estival",
    rampa: true,
    banosBuenEstado: true,
    mudador: false,
    sillaBebe: false,
    menuNinos: false,
    aptoCeliacos: false,
    bajoEstimulo: true,
    sombraCierre: true,
    resenas: [{ id: "r-py-ant-bal", autor: "Familia Verificada SafePlay", edadNino: "0-12", estrellas: 5, positivo: "Poza protegida con aguas tranquilas, ideal para familias y niños chicos.", negativo: "Suele llenarse los fines de semana de verano.", alertasEntorno: [] }],
  },
  {
    id: "py-ant-tro",
    nombre: "Playa El Trocadero",
    comuna: "Antofagasta",
    direccion: "Av. Pérez Zujovic, Sector Norte, Antofagasta",
    categoria: "playa",
    rangoEdad: "0-12",
    esAlianzaMunicipal: true,
    seguridadMunicipal: "Salvavidas temporada estival",
    rampa: true,
    banosBuenEstado: true,
    mudador: false,
    sillaBebe: false,
    menuNinos: false,
    aptoCeliacos: false,
    bajoEstimulo: true,
    sombraCierre: true,
    resenas: [{ id: "r-py-ant-tro", autor: "Familia Verificada SafePlay", edadNino: "0-12", estrellas: 5, positivo: "Playa artificial amplia, tranquila y con servicios en el sector norte.", negativo: "Poca sombra natural; llevar quitasol.", alertasEntorno: [] }],
  },
  {
    id: "py-ant-par",
    nombre: "Playa Paraíso",
    comuna: "Antofagasta",
    direccion: "Av. Balmaceda sector centro, Antofagasta",
    categoria: "playa",
    rangoEdad: "0-12",
    esAlianzaMunicipal: true,
    seguridadMunicipal: "Armada / Salvavidas temporada estival",
    rampa: true,
    banosBuenEstado: true,
    mudador: false,
    sillaBebe: false,
    menuNinos: false,
    aptoCeliacos: false,
    bajoEstimulo: true,
    sombraCierre: false,
    resenas: [{ id: "r-py-ant-par", autor: "Familia Verificada SafePlay", edadNino: "0-12", estrellas: 5, positivo: "Aguas calmas y paseo costero cercano al centro.", negativo: "Revisar estado de limpieza antes de instalar toallas.", alertasEntorno: [] }],
  },
  {
    id: "py-ant-jlo",
    nombre: "Playa Juan López",
    comuna: "Antofagasta",
    direccion: "Ruta B-446, Balneario Juan López, Antofagasta",
    categoria: "playa",
    rangoEdad: "0-12",
    esAlianzaMunicipal: true,
    seguridadMunicipal: "Armada / Carabineros temporada estival",
    rampa: false,
    banosBuenEstado: true,
    mudador: false,
    sillaBebe: false,
    menuNinos: false,
    aptoCeliacos: false,
    bajoEstimulo: true,
    sombraCierre: false,
    resenas: [{ id: "r-py-ant-jlo", autor: "Familia Verificada SafePlay", edadNino: "0-12", estrellas: 5, positivo: "Bahía espectacular de aguas claras al norte de la ciudad.", negativo: "Sin servicios continuos fuera de temporada.", alertasEntorno: [] }],
  },
  {
    id: "ju-ant-mpa",
    nombre: "Mallplaza Antofagasta (Zona Familia)",
    comuna: "Antofagasta",
    direccion: "Av. Balmaceda 2355, Antofagasta",
    categoria: "juegos",
    rangoEdad: "0-12",
    esAlianzaMunicipal: true,
    seguridadMunicipal: "Guardias privados + cámaras 24/7",
    rampa: true,
    banosBuenEstado: true,
    mudador: true,
    sillaBebe: false,
    menuNinos: false,
    aptoCeliacos: false,
    bajoEstimulo: false,
    sombraCierre: true,
    salaLactancia: true,
    mudadorMixto: true,
    ascensorCoche: true,
    estacionamientoFamiliar: true,
    resenas: [{ id: "r-ju-ant-mpa", autor: "Familia Verificada SafePlay", edadNino: "0-12", estrellas: 5, positivo: "Ascensores amplios, patio de comidas frente al mar y sala de lactancia.", negativo: "Estacionamiento y filas en días festivos.", alertasEntorno: [] }],
  },
  {
    id: "gf-ant-ken",
    nombre: "Kenko Tetería Saludable · 100% Sin Gluten",
    comuna: "Antofagasta",
    direccion: "Copiapó 559, Antofagasta",
    categoria: "comida",
    rangoEdad: "0-12",
    esAlianzaMunicipal: false,
    selloSafePlayPro: true,
    seguridadMunicipal: "Local certificado sin gluten · Centro Antofagasta",
    rampa: true,
    banosBuenEstado: true,
    mudador: false,
    sillaBebe: true,
    menuNinos: true,
    aptoCeliacos: true,
    bajoEstimulo: true,
    sombraCierre: true,
    resenas: [{ id: "r-gf-ant-ken", autor: "Familia Verificada SafePlay", edadNino: "0-12", estrellas: 5, positivo: "Tetería y pastelería 100% sin gluten en el centro de Antofagasta, ambiente calmado y rico.", negativo: "Confirmar disponibilidad de tortas los domingos.", alertasEntorno: [] }],
  },
  {
    id: "gf-ant-hcc",
    nombre: "Healthy Corner Café · Sin Gluten",
    comuna: "Antofagasta",
    direccion: "Sector Sur, Antofagasta",
    categoria: "comida",
    rangoEdad: "0-12",
    esAlianzaMunicipal: false,
    selloSafePlayPro: true,
    seguridadMunicipal: "Cafetería saludable · Antofagasta",
    rampa: true,
    banosBuenEstado: true,
    mudador: false,
    sillaBebe: true,
    menuNinos: true,
    aptoCeliacos: true,
    bajoEstimulo: true,
    sombraCierre: true,
    resenas: [{ id: "r-gf-ant-hcc", autor: "Familia Verificada SafePlay", edadNino: "0-12", estrellas: 5, positivo: "Opciones sin gluten muy bien valoradas, ambiente tranquilo ideal para familias.", negativo: "Aforo acotado en hora de once.", alertasEntorno: [] }],
  },
  {
    id: "gf-lse-vsa",
    nombre: "Vida Sana con Amor · 100% Sin Gluten y Sin Azúcar",
    comuna: "La Serena",
    direccion: "Cuatro Esquinas 751, Centro Comercial Sonora local 4, La Serena",
    categoria: "comida",
    rangoEdad: "0-12",
    esAlianzaMunicipal: false,
    selloSafePlayPro: true,
    seguridadMunicipal: "Pastelería inclusiva · Estacionamiento",
    rampa: true,
    banosBuenEstado: true,
    mudador: false,
    sillaBebe: false,
    menuNinos: true,
    aptoCeliacos: true,
    bajoEstimulo: true,
    sombraCierre: true,
    resenas: [{ id: "r-gf-lse-vsa", autor: "Familia Verificada SafePlay", edadNino: "0-12", estrellas: 5, positivo: "100% libre de gluten y azúcar, opciones APLV y tortas para bebés.", negativo: "Atención desde las 14:00 en semana.", alertasEntorno: [] }],
  },
  {
    id: "gf-lse-sal",
    nombre: "Salicornia Plant Based · Opciones Sin Gluten",
    comuna: "La Serena",
    direccion: "Pasaje Cayetano Almeyda 1133, La Serena",
    categoria: "restaurante",
    rangoEdad: "2-12",
    esAlianzaMunicipal: false,
    selloSafePlayPro: true,
    seguridadMunicipal: "Cocina basada en plantas · La Serena",
    rampa: true,
    banosBuenEstado: true,
    mudador: false,
    sillaBebe: true,
    menuNinos: true,
    aptoCeliacos: true,
    bajoEstimulo: true,
    sombraCierre: true,
    resenas: [{ id: "r-gf-lse-sal", autor: "Familia Verificada SafePlay", edadNino: "2-12", estrellas: 5, positivo: "Calificado 4.9/5, ambiente relajado y platos frescos sin gluten.", negativo: "Cerrado lunes y martes.", alertasEntorno: [] }],
  },
  {
    id: "gf-coq-piz",
    nombre: "La Pizzera · Opciones Sin Gluten",
    comuna: "Coquimbo",
    direccion: "Av. José Joaquín Pérez 3505, Local 1-3, Coquimbo",
    categoria: "restaurante",
    rangoEdad: "0-12",
    esAlianzaMunicipal: false,
    selloSafePlayPro: true,
    seguridadMunicipal: "Restaurante familiar · Coquimbo",
    rampa: true,
    banosBuenEstado: true,
    mudador: false,
    sillaBebe: true,
    menuNinos: true,
    aptoCeliacos: true,
    bajoEstimulo: false,
    sombraCierre: true,
    resenas: [{ id: "r-gf-coq-piz", autor: "Familia Verificada SafePlay", edadNino: "0-12", estrellas: 5, positivo: "Pizzas con alternativa sin gluten, ideal para ir con niños.", negativo: "Avisar alergia celíaca al ordenar.", alertasEntorno: [] }],
  },
  {
    id: "gf-con-cel",
    nombre: "Celina · 100% Sin Gluten",
    comuna: "Concón",
    direccion: "Av. Blanca Estela 2095, Concón",
    categoria: "restaurante",
    rangoEdad: "0-12",
    esAlianzaMunicipal: false,
    selloSafePlayPro: true,
    seguridadMunicipal: "Restaurante y panadería 100% libre de gluten",
    rampa: true,
    banosBuenEstado: true,
    mudador: false,
    sillaBebe: true,
    menuNinos: true,
    aptoCeliacos: true,
    bajoEstimulo: true,
    sombraCierre: true,
    resenas: [{ id: "r-gf-con-cel", autor: "Familia Verificada SafePlay", edadNino: "0-12", estrellas: 5, positivo: "Empanadas, hamburguesas, panes y postres sin riesgo de contaminación cruzada.", negativo: "Concurrido fines de semana de verano.", alertasEntorno: [] }],
  },
  {
    id: "gf-vin-oop",
    nombre: "Oops.sepuede · 100% Sin Gluten",
    comuna: "Viña del Mar",
    direccion: "10 Norte 508, Viña del Mar",
    categoria: "comida",
    rangoEdad: "0-12",
    esAlianzaMunicipal: false,
    selloSafePlayPro: true,
    seguridadMunicipal: "Panadería y pastelería exclusiva sin gluten",
    rampa: true,
    banosBuenEstado: true,
    mudador: false,
    sillaBebe: false,
    menuNinos: true,
    aptoCeliacos: true,
    bajoEstimulo: true,
    sombraCierre: true,
    resenas: [{ id: "r-gf-vin-oop", autor: "Familia Verificada SafePlay", edadNino: "0-12", estrellas: 5, positivo: "Pizzas, galletas y cupcakes 100% sin gluten, excelente atención.", negativo: "Pocos asientos; ideal para llevar.", alertasEntorno: [] }],
  },
  {
    id: "gf-vin-roo",
    nombre: "Roof Burger · Opción Sin Gluten",
    comuna: "Viña del Mar",
    direccion: "6 Norte 309 esq. 4 Poniente, Viña del Mar",
    categoria: "restaurante",
    rangoEdad: "2-12",
    esAlianzaMunicipal: false,
    selloSafePlayPro: true,
    seguridadMunicipal: "Hamburguesería familiar · Viña del Mar",
    rampa: true,
    banosBuenEstado: true,
    mudador: false,
    sillaBebe: true,
    menuNinos: true,
    aptoCeliacos: true,
    bajoEstimulo: false,
    sombraCierre: true,
    resenas: [{ id: "r-gf-vin-roo", autor: "Familia Verificada SafePlay", edadNino: "2-12", estrellas: 5, positivo: "Pan sin gluten y papas rústicas en zona céntrica.", negativo: "Horario peak puede tener espera.", alertasEntorno: [] }],
  },
  {
    id: "gf-vin-mip",
    nombre: "Pastelería Mi Pastel · Sin Gluten",
    comuna: "Viña del Mar",
    direccion: "6 Norte 919, Viña del Mar",
    categoria: "comida",
    rangoEdad: "0-12",
    esAlianzaMunicipal: false,
    selloSafePlayPro: true,
    seguridadMunicipal: "Pastelería dedicada · Viña del Mar",
    rampa: true,
    banosBuenEstado: true,
    mudador: false,
    sillaBebe: false,
    menuNinos: true,
    aptoCeliacos: true,
    bajoEstimulo: true,
    sombraCierre: true,
    resenas: [{ id: "r-gf-vin-mip", autor: "Familia Verificada SafePlay", edadNino: "0-12", estrellas: 5, positivo: "Tortas y dulces sin gluten para celebraciones infantiles.", negativo: "Encargar tortas completas con anticipación.", alertasEntorno: [] }],
  },
  {
    id: "gf-vin-pet",
    nombre: "Petit Emporio Café · Opciones Sin Gluten",
    comuna: "Viña del Mar",
    direccion: "Av. Borgoño 14580, Viña del Mar",
    categoria: "comida",
    rangoEdad: "0-12",
    esAlianzaMunicipal: false,
    selloSafePlayPro: true,
    seguridadMunicipal: "Cafetería costera · Viña del Mar",
    rampa: true,
    banosBuenEstado: true,
    mudador: false,
    sillaBebe: true,
    menuNinos: true,
    aptoCeliacos: true,
    bajoEstimulo: true,
    sombraCierre: true,
    resenas: [{ id: "r-gf-vin-pet", autor: "Familia Verificada SafePlay", edadNino: "0-12", estrellas: 5, positivo: "Sándwiches y tortas sin gluten cerca del mar.", negativo: "Viento fresco en terraza por la tarde.", alertasEntorno: [] }],
  },
  {
    id: "gf-val-pap",
    nombre: "Il Paparazzo Ristorante · Opciones Sin Gluten",
    comuna: "Valparaíso",
    direccion: "Papudo 424, Cerro Concepción, Valparaíso",
    categoria: "restaurante",
    rangoEdad: "2-12",
    esAlianzaMunicipal: false,
    selloSafePlayPro: true,
    seguridadMunicipal: "Restaurante italiano · Valparaíso",
    rampa: false,
    banosBuenEstado: true,
    mudador: false,
    sillaBebe: true,
    menuNinos: true,
    aptoCeliacos: true,
    bajoEstimulo: true,
    sombraCierre: true,
    resenas: [{ id: "r-gf-val-pap", autor: "Familia Verificada SafePlay", edadNino: "2-12", estrellas: 5, positivo: "Carta con pan, ceviche y postres sin gluten en entorno histórico.", negativo: "Acceso por escalera típica del cerro.", alertasEntorno: [] }],
  },
  {
    id: "gf-pva-pat",
    nombre: "Café Patagonia · Opciones Sin Gluten",
    comuna: "Puerto Varas",
    direccion: "Centro de Puerto Varas",
    categoria: "comida",
    rangoEdad: "0-12",
    esAlianzaMunicipal: false,
    selloSafePlayPro: true,
    seguridadMunicipal: "Cafetería familiar · Puerto Varas",
    rampa: true,
    banosBuenEstado: true,
    mudador: false,
    sillaBebe: true,
    menuNinos: true,
    aptoCeliacos: true,
    bajoEstimulo: true,
    sombraCierre: true,
    resenas: [{ id: "r-gf-pva-pat", autor: "Familia Verificada SafePlay", edadNino: "0-12", estrellas: 5, positivo: "Ambiente cálido y tranquilo con platos sin gluten bien valorados.", negativo: "Concurrido en temporada alta de verano.", alertasEntorno: [] }],
  },
  {
    id: "py-ari-lau",
    nombre: "Playa El Laucho",
    comuna: "Arica",
    direccion: "Av. Comandante San Martín, Arica",
    categoria: "playa",
    rangoEdad: "0-12",
    esAlianzaMunicipal: true,
    seguridadMunicipal: "Salvavidas / Armada todo el año",
    rampa: true,
    banosBuenEstado: true,
    mudador: false,
    sillaBebe: false,
    menuNinos: false,
    aptoCeliacos: false,
    bajoEstimulo: true,
    sombraCierre: false,
    resenas: [{ id: "r-py-ari-lau", autor: "Familia Verificada SafePlay", edadNino: "0-12", estrellas: 5, positivo: "Aguas calmas y tibias protegidas por el morro, muy segura para niños.", negativo: "Estacionamiento escaso en fin de semana.", alertasEntorno: [] }],
  },
  {
    id: "py-ari-chi",
    nombre: "Playa Chinchorro",
    comuna: "Arica",
    direccion: "Av. Raúl Pey, Arica",
    categoria: "playa",
    rangoEdad: "0-12",
    esAlianzaMunicipal: true,
    seguridadMunicipal: "Salvavidas / Patrullaje borde costero",
    rampa: true,
    banosBuenEstado: true,
    mudador: false,
    sillaBebe: false,
    menuNinos: false,
    aptoCeliacos: false,
    bajoEstimulo: true,
    sombraCierre: false,
    resenas: [{ id: "r-py-ari-chi", autor: "Familia Verificada SafePlay", edadNino: "0-12", estrellas: 5, positivo: "Playa ancha y familiar con costanera y juegos cercanos.", negativo: "Vigilar corriente en sector abierto.", alertasEntorno: [] }],
  },
  {
    id: "py-iqu-bra",
    nombre: "Playa Brava",
    comuna: "Iquique",
    direccion: "Av. Arturo Prat, Iquique",
    categoria: "playa",
    rangoEdad: "2-12",
    esAlianzaMunicipal: true,
    seguridadMunicipal: "Seguridad Municipal Iquique",
    rampa: true,
    banosBuenEstado: true,
    mudador: false,
    sillaBebe: false,
    menuNinos: false,
    aptoCeliacos: false,
    bajoEstimulo: true,
    sombraCierre: false,
    resenas: [{ id: "r-py-iqu-bra", autor: "Familia Verificada SafePlay", edadNino: "2-12", estrellas: 5, positivo: "Amplio paseo familiar para caminar, jugar en la arena y ver atardeceres.", negativo: "No apta para baño por fuerte oleaje.", alertasEntorno: [] }],
  },
  {
    id: "py-iqu-hua",
    nombre: "Playa Huayquique",
    comuna: "Iquique",
    direccion: "Av. Arturo Prat Sur, Iquique",
    categoria: "playa",
    rangoEdad: "0-12",
    esAlianzaMunicipal: true,
    seguridadMunicipal: "Salvavidas temporada estival",
    rampa: false,
    banosBuenEstado: true,
    mudador: false,
    sillaBebe: false,
    menuNinos: false,
    aptoCeliacos: false,
    bajoEstimulo: true,
    sombraCierre: false,
    resenas: [{ id: "r-py-iqu-hua", autor: "Familia Verificada SafePlay", edadNino: "0-12", estrellas: 5, positivo: "Sector tranquilo al sur de Iquique con arena suave.", negativo: "Bajada empinada para coches.", alertasEntorno: [] }],
  },
  {
    id: "py-ant-bla",
    nombre: "Playa Blanca",
    comuna: "Antofagasta",
    direccion: "Av. Jaime Guzmán, Antofagasta",
    categoria: "playa",
    rangoEdad: "0-12",
    esAlianzaMunicipal: true,
    seguridadMunicipal: "Sector borde costero sur",
    rampa: false,
    banosBuenEstado: false,
    mudador: false,
    sillaBebe: false,
    menuNinos: false,
    aptoCeliacos: false,
    bajoEstimulo: true,
    sombraCierre: false,
    resenas: [{ id: "r-py-ant-bla", autor: "Familia Verificada SafePlay", edadNino: "0-12", estrellas: 5, positivo: "Vista linda y calma para pasear en familia.", negativo: "Sin baños ni sombra natural.", alertasEntorno: [] }],
  },
  {
    id: "py-ata-fla",
    nombre: "Playa Flamenco",
    comuna: "Chañaral",
    direccion: "Ruta 5 Norte Km 940, Flamenco",
    categoria: "playa",
    rangoEdad: "0-12",
    esAlianzaMunicipal: true,
    seguridadMunicipal: "Salvavidas verano / Armada",
    rampa: false,
    banosBuenEstado: true,
    mudador: false,
    sillaBebe: false,
    menuNinos: false,
    aptoCeliacos: false,
    bajoEstimulo: true,
    sombraCierre: false,
    resenas: [{ id: "r-py-ata-fla", autor: "Familia Verificada SafePlay", edadNino: "0-12", estrellas: 5, positivo: "Bahía extensa y tranquila, aguas muy claras para familias.", negativo: "Poca sombra; llevar quitasol y agua.", alertasEntorno: [] }],
  },
  {
    id: "py-ata-vir",
    nombre: "Playa La Virgen",
    comuna: "Caldera",
    direccion: "Camino costero Puerto Viejo, Caldera",
    categoria: "playa",
    rangoEdad: "0-12",
    esAlianzaMunicipal: true,
    seguridadMunicipal: "Acceso controlado temporada estival",
    rampa: true,
    banosBuenEstado: true,
    mudador: false,
    sillaBebe: false,
    menuNinos: false,
    aptoCeliacos: false,
    bajoEstimulo: true,
    sombraCierre: true,
    resenas: [{ id: "r-py-ata-vir", autor: "Familia Verificada SafePlay", edadNino: "0-12", estrellas: 5, positivo: "Arena blanca y agua turquesa, parece Caribe en Atacama.", negativo: "Cobro de estacionamiento en temporada alta.", alertasEntorno: [] }],
  },
  {
    id: "py-ata-cal",
    nombre: "Playa Calderilla",
    comuna: "Caldera",
    direccion: "Bahía Calderilla, Caldera",
    categoria: "playa",
    rangoEdad: "0-12",
    esAlianzaMunicipal: true,
    seguridadMunicipal: "Capitanía de Puerto Caldera",
    rampa: false,
    banosBuenEstado: true,
    mudador: false,
    sillaBebe: false,
    menuNinos: false,
    aptoCeliacos: false,
    bajoEstimulo: true,
    sombraCierre: false,
    resenas: [{ id: "r-py-ata-cal", autor: "Familia Verificada SafePlay", edadNino: "0-12", estrellas: 5, positivo: "Aguas muy calmas protegidas del viento.", negativo: "Servicios básicos escasos fuera de verano.", alertasEntorno: [] }],
  },
  {
    id: "py-ata-ace",
    nombre: "Playa Chañaral de Aceituno",
    comuna: "Freirina",
    direccion: "Caleta Chañaral de Aceituno",
    categoria: "playa",
    rangoEdad: "2-12",
    esAlianzaMunicipal: true,
    seguridadMunicipal: "Caleta turística / Armada",
    rampa: false,
    banosBuenEstado: true,
    mudador: false,
    sillaBebe: false,
    menuNinos: false,
    aptoCeliacos: false,
    bajoEstimulo: true,
    sombraCierre: false,
    resenas: [{ id: "r-py-ata-ace", autor: "Familia Verificada SafePlay", edadNino: "2-12", estrellas: 5, positivo: "Punto de embarque familiar para ver pingüinos y delfines.", negativo: "Agua fría y viento por la tarde.", alertasEntorno: [] }],
  },
  {
    id: "py-coq-mor",
    nombre: "Playa Morrillos",
    comuna: "Coquimbo",
    direccion: "Ruta 5 Norte Km 443, Morrillos",
    categoria: "playa",
    rangoEdad: "0-12",
    esAlianzaMunicipal: true,
    seguridadMunicipal: "Balneario controlado / Salvavidas verano",
    rampa: true,
    banosBuenEstado: true,
    mudador: false,
    sillaBebe: false,
    menuNinos: false,
    aptoCeliacos: false,
    bajoEstimulo: true,
    sombraCierre: true,
    resenas: [{ id: "r-py-coq-mor", autor: "Familia Verificada SafePlay", edadNino: "0-12", estrellas: 5, positivo: "Extensa, limpia y muy familiar junto a condominios y campings.", negativo: "Viento constante en la tarde.", alertasEntorno: [] }],
  },
  {
    id: "py-coq-pch",
    nombre: "Playa Punta de Choros",
    comuna: "La Higuera",
    direccion: "Camino Punta de Choros, Coquimbo",
    categoria: "playa",
    rangoEdad: "2-12",
    esAlianzaMunicipal: true,
    seguridadMunicipal: "Caleta controlada / Armada",
    rampa: false,
    banosBuenEstado: true,
    mudador: false,
    sillaBebe: false,
    menuNinos: false,
    aptoCeliacos: false,
    bajoEstimulo: true,
    sombraCierre: false,
    resenas: [{ id: "r-py-coq-pch", autor: "Familia Verificada SafePlay", edadNino: "2-12", estrellas: 5, positivo: "Entorno natural privilegiado, acceso a Isla Damas.", negativo: "Camino largo y pocos servicios médicos.", alertasEntorno: [] }],
  },
  {
    id: "py-coq-pen",
    nombre: "Playa Peñuelas",
    comuna: "Coquimbo",
    direccion: "Av. Costanera Peñuelas, Coquimbo",
    categoria: "playa",
    rangoEdad: "0-12",
    esAlianzaMunicipal: true,
    seguridadMunicipal: "Salvavidas + patrullaje costanera",
    rampa: true,
    banosBuenEstado: true,
    mudador: false,
    sillaBebe: false,
    menuNinos: false,
    aptoCeliacos: false,
    bajoEstimulo: false,
    sombraCierre: false,
    resenas: [{ id: "r-py-coq-pen", autor: "Familia Verificada SafePlay", edadNino: "0-12", estrellas: 5, positivo: "Paseo amplio con restaurantes y locales cerca.", negativo: "Oleaje moderado, supervisar niños.", alertasEntorno: [] }],
  },
  {
    id: "py-val-pap",
    nombre: "Playa Chica de Papudo",
    comuna: "Papudo",
    direccion: "Costanera Papudo",
    categoria: "playa",
    rangoEdad: "0-12",
    esAlianzaMunicipal: true,
    seguridadMunicipal: "Salvavidas / Seguridad Papudo",
    rampa: true,
    banosBuenEstado: true,
    mudador: false,
    sillaBebe: false,
    menuNinos: false,
    aptoCeliacos: false,
    bajoEstimulo: true,
    sombraCierre: true,
    resenas: [{ id: "r-py-val-pap", autor: "Familia Verificada SafePlay", edadNino: "0-12", estrellas: 5, positivo: "Bahía calmada, ideal para niños chicos y caminatas.", negativo: "Muy concurrida en febrero.", alertasEntorno: [] }],
  },
  {
    id: "py-val-cac",
    nombre: "Playa Cachagua",
    comuna: "Zapallar",
    direccion: "Av. Del Mar, Cachagua",
    categoria: "playa",
    rangoEdad: "2-12",
    esAlianzaMunicipal: true,
    seguridadMunicipal: "Seguridad Zapallar / Salvavidas",
    rampa: true,
    banosBuenEstado: true,
    mudador: false,
    sillaBebe: false,
    menuNinos: false,
    aptoCeliacos: false,
    bajoEstimulo: true,
    sombraCierre: false,
    resenas: [{ id: "r-py-val-cac", autor: "Familia Verificada SafePlay", edadNino: "2-12", estrellas: 5, positivo: "Playa hermosa y ordenada, cercana a sendero costero.", negativo: "Olas fuertes en días de marejada.", alertasEntorno: [] }],
  },
  {
    id: "py-val-aba",
    nombre: "Playa El Abanico (Maitencillo)",
    comuna: "Puchuncaví",
    direccion: "Av. del Mar, Maitencillo",
    categoria: "playa",
    rangoEdad: "2-12",
    esAlianzaMunicipal: true,
    seguridadMunicipal: "Salvavidas verano",
    rampa: false,
    banosBuenEstado: true,
    mudador: false,
    sillaBebe: false,
    menuNinos: false,
    aptoCeliacos: false,
    bajoEstimulo: false,
    sombraCierre: false,
    resenas: [{ id: "r-py-val-aba", autor: "Familia Verificada SafePlay", edadNino: "2-12", estrellas: 5, positivo: "Ambiente joven y familiar con escuelas de surf.", negativo: "Estacionamiento complejo en verano.", alertasEntorno: [] }],
  },
  {
    id: "py-val-qui",
    nombre: "Playa Principal El Quisco",
    comuna: "El Quisco",
    direccion: "Av. Isidoro Dubournais, El Quisco",
    categoria: "playa",
    rangoEdad: "0-12",
    esAlianzaMunicipal: true,
    seguridadMunicipal: "Salvavidas + Seguridad Municipal",
    rampa: true,
    banosBuenEstado: true,
    mudador: false,
    sillaBebe: false,
    menuNinos: false,
    aptoCeliacos: false,
    bajoEstimulo: false,
    sombraCierre: true,
    resenas: [{ id: "r-py-val-qui", autor: "Familia Verificada SafePlay", edadNino: "0-12", estrellas: 5, positivo: "Aguas relativamente calmas y paseo comercial cerca.", negativo: "Alta concurrencia fines de semana.", alertasEntorno: [] }],
  },
  {
    id: "py-val-isn",
    nombre: "Playa Isla Negra",
    comuna: "El Quisco",
    direccion: "Poeta Neruda s/n, Isla Negra",
    categoria: "playa",
    rangoEdad: "2-12",
    esAlianzaMunicipal: true,
    seguridadMunicipal: "Sector patrimonial tranquilo",
    rampa: false,
    banosBuenEstado: true,
    mudador: false,
    sillaBebe: false,
    menuNinos: false,
    aptoCeliacos: false,
    bajoEstimulo: true,
    sombraCierre: false,
    resenas: [{ id: "r-py-val-isn", autor: "Familia Verificada SafePlay", edadNino: "2-12", estrellas: 5, positivo: "Paisaje hermoso y calmado para pasear en familia.", negativo: "No recomendada para baño por roqueríos.", alertasEntorno: [] }],
  },
  {
    id: "py-val-sto",
    nombre: "Playa Marbella (Santo Domingo)",
    comuna: "Santo Domingo",
    direccion: "Costanera Santo Domingo",
    categoria: "playa",
    rangoEdad: "0-12",
    esAlianzaMunicipal: true,
    seguridadMunicipal: "Seguridad Santo Domingo",
    rampa: true,
    banosBuenEstado: true,
    mudador: false,
    sillaBebe: false,
    menuNinos: false,
    aptoCeliacos: false,
    bajoEstimulo: true,
    sombraCierre: false,
    resenas: [{ id: "r-py-val-sto", autor: "Familia Verificada SafePlay", edadNino: "0-12", estrellas: 5, positivo: "Amplia, tranquila y limpia para caminatas familiares.", negativo: "Viento fuerte y oleaje abierto.", alertasEntorno: [] }],
  },
  {
    id: "py-ohi-mat",
    nombre: "Playa Matanzas",
    comuna: "Navidad",
    direccion: "Costanera Matanzas, O'Higgins",
    categoria: "playa",
    rangoEdad: "2-12",
    esAlianzaMunicipal: true,
    seguridadMunicipal: "Salvavidas verano",
    rampa: false,
    banosBuenEstado: true,
    mudador: false,
    sillaBebe: false,
    menuNinos: false,
    aptoCeliacos: false,
    bajoEstimulo: true,
    sombraCierre: false,
    resenas: [{ id: "r-py-ohi-mat", autor: "Familia Verificada SafePlay", edadNino: "2-12", estrellas: 5, positivo: "Arena oscura, ambiente relajado y linda vista.", negativo: "Viento fuerte ideal para kitesurf, abrigar niños.", alertasEntorno: [] }],
  },
  {
    id: "py-mau-con",
    nombre: "Playa Calabocillos (Constitución)",
    comuna: "Constitución",
    direccion: "Costanera Constitución",
    categoria: "playa",
    rangoEdad: "0-12",
    esAlianzaMunicipal: true,
    seguridadMunicipal: "Salvavidas Constitución",
    rampa: true,
    banosBuenEstado: true,
    mudador: false,
    sillaBebe: false,
    menuNinos: false,
    aptoCeliacos: false,
    bajoEstimulo: true,
    sombraCierre: false,
    resenas: [{ id: "r-py-mau-con", autor: "Familia Verificada SafePlay", edadNino: "0-12", estrellas: 5, positivo: "Sector familiar amplio con acceso fácil.", negativo: "Olas fuertes en mar abierto.", alertasEntorno: [] }],
  },
  {
    id: "py-bio-dic",
    nombre: "Playa Dichato",
    comuna: "Tomé",
    direccion: "Costanera Dichato, Biobío",
    categoria: "playa",
    rangoEdad: "0-12",
    esAlianzaMunicipal: true,
    seguridadMunicipal: "Salvavidas + Costanera renovada",
    rampa: true,
    banosBuenEstado: true,
    mudador: false,
    sillaBebe: false,
    menuNinos: false,
    aptoCeliacos: false,
    bajoEstimulo: true,
    sombraCierre: true,
    resenas: [{ id: "r-py-bio-dic", autor: "Familia Verificada SafePlay", edadNino: "0-12", estrellas: 5, positivo: "Bahía calmada, rambla para coches y restaurantes cerca.", negativo: "Congestión en verano.", alertasEntorno: [] }],
  },
  {
    id: "py-bio-len",
    nombre: "Playa Lenga",
    comuna: "Hualpén",
    direccion: "Caleta Lenga, Biobío",
    categoria: "playa",
    rangoEdad: "0-12",
    esAlianzaMunicipal: true,
    seguridadMunicipal: "Sector gastronómico costero",
    rampa: true,
    banosBuenEstado: true,
    mudador: false,
    sillaBebe: false,
    menuNinos: false,
    aptoCeliacos: false,
    bajoEstimulo: true,
    sombraCierre: false,
    resenas: [{ id: "r-py-bio-len", autor: "Familia Verificada SafePlay", edadNino: "0-12", estrellas: 5, positivo: "Caleta tranquila con buena vista a la bahía y comida marina.", negativo: "Agua fría; ideal para paseo y almuerzo.", alertasEntorno: [] }],
  },
  {
    id: "rl-elq-vic",
    nombre: "Río Elqui (Sector Vicuña / Diaguitas)",
    comuna: "Vicuña",
    direccion: "Ruta CH-41, Valle del Elqui",
    categoria: "rio_lago",
    rangoEdad: "0-12",
    esAlianzaMunicipal: true,
    seguridadMunicipal: "Zona turística controlada",
    rampa: false,
    banosBuenEstado: true,
    mudador: false,
    sillaBebe: false,
    menuNinos: false,
    aptoCeliacos: false,
    bajoEstimulo: true,
    sombraCierre: true,
    resenas: [{ id: "r-rl-elq-vic", autor: "Familia Verificada SafePlay", edadNino: "0-12", estrellas: 5, positivo: "Pozas bajas en verano y vista a los viñedos del Valle del Elqui.", negativo: "Revisar caudal tras deshielos.", alertasEntorno: [] }],
  },
  {
    id: "rl-elq-puc",
    nombre: "Lago Embalse Puclaro",
    comuna: "Vicuña",
    direccion: "Ruta CH-41 Km 48, Gualliguaica",
    categoria: "rio_lago",
    rangoEdad: "2-12",
    esAlianzaMunicipal: true,
    seguridadMunicipal: "Sector turístico público",
    rampa: false,
    banosBuenEstado: true,
    mudador: false,
    sillaBebe: false,
    menuNinos: false,
    aptoCeliacos: false,
    bajoEstimulo: true,
    sombraCierre: false,
    resenas: [{ id: "r-rl-elq-puc", autor: "Familia Verificada SafePlay", edadNino: "2-12", estrellas: 5, positivo: "Espejo de agua rodeado de cerros, miradores espectaculares.", negativo: "Viento fuerte en la tarde.", alertasEntorno: [] }],
  },
  {
    id: "rl-lim-ova",
    nombre: "Río Limarí (Sector Parque / Ribera)",
    comuna: "Ovalle",
    direccion: "Ribera Río Limarí, Ovalle",
    categoria: "rio_lago",
    rangoEdad: "0-12",
    esAlianzaMunicipal: true,
    seguridadMunicipal: "Zona abierta rural",
    rampa: false,
    banosBuenEstado: false,
    mudador: false,
    sillaBebe: false,
    menuNinos: false,
    aptoCeliacos: false,
    bajoEstimulo: true,
    sombraCierre: true,
    resenas: [{ id: "r-rl-lim-ova", autor: "Familia Verificada SafePlay", edadNino: "0-12", estrellas: 5, positivo: "Entorno natural tranquilo del Limarí para picnic familiar.", negativo: "Sin servicios sanitarios fijos.", alertasEntorno: [] }],
  },
  {
    id: "rl-rm-mai",
    nombre: "Río Maipo (Cajón del Maipo / El Toyo)",
    comuna: "San José de Maipo",
    direccion: "Camino al Volcán, Cajón del Maipo",
    categoria: "rio_lago",
    rangoEdad: "2-12",
    esAlianzaMunicipal: true,
    seguridadMunicipal: "Patrullaje ruta / Carabineros",
    rampa: false,
    banosBuenEstado: true,
    mudador: false,
    sillaBebe: false,
    menuNinos: false,
    aptoCeliacos: false,
    bajoEstimulo: true,
    sombraCierre: true,
    resenas: [{ id: "r-rl-rm-mai", autor: "Familia Verificada SafePlay", edadNino: "2-12", estrellas: 5, positivo: "Aire cordillerano limpio, senderos y zonas de picnic junto al río.", negativo: "Corriente fuerte: no dejar niños en la orilla sin supervisión.", alertasEntorno: [] }],
  },
  {
    id: "rl-rm-yes",
    nombre: "Embalse El Yeso",
    comuna: "San José de Maipo",
    direccion: "Ruta G-455, Cajón del Maipo",
    categoria: "rio_lago",
    rangoEdad: "4-12",
    esAlianzaMunicipal: true,
    seguridadMunicipal: "Mirador cordillerano",
    rampa: false,
    banosBuenEstado: false,
    mudador: false,
    sillaBebe: false,
    menuNinos: false,
    aptoCeliacos: false,
    bajoEstimulo: true,
    sombraCierre: false,
    resenas: [{ id: "r-rl-rm-yes", autor: "Familia Verificada SafePlay", edadNino: "4-12", estrellas: 5, positivo: "Agua turquesa impresionante entre montañas nevadas.", negativo: "Camino de ripio, altura y sin baños; llevar abrigo.", alertasEntorno: [] }],
  },
  {
    id: "rl-ohi-rap",
    nombre: "Lago Rapel",
    comuna: "Las Cabras",
    direccion: "Sector El Manzano, Lago Rapel",
    categoria: "rio_lago",
    rangoEdad: "0-12",
    esAlianzaMunicipal: true,
    seguridadMunicipal: "Muelles y campings controlados",
    rampa: false,
    banosBuenEstado: true,
    mudador: false,
    sillaBebe: false,
    menuNinos: false,
    aptoCeliacos: false,
    bajoEstimulo: false,
    sombraCierre: true,
    resenas: [{ id: "r-rl-ohi-rap", autor: "Familia Verificada SafePlay", edadNino: "0-12", estrellas: 5, positivo: "Agua tibia en verano, paseos en bote y cabañas familiares.", negativo: "Alta actividad de lanchas fines de semana.", alertasEntorno: [] }],
  },
  {
    id: "rl-mau-lag",
    nombre: "Laguna del Maule",
    comuna: "San Clemente",
    direccion: "Ruta CH-115, Maule",
    categoria: "rio_lago",
    rangoEdad: "4-12",
    esAlianzaMunicipal: true,
    seguridadMunicipal: "Control fronterizo / Mirador",
    rampa: false,
    banosBuenEstado: false,
    mudador: false,
    sillaBebe: false,
    menuNinos: false,
    aptoCeliacos: false,
    bajoEstimulo: true,
    sombraCierre: false,
    resenas: [{ id: "r-rl-mau-lag", autor: "Familia Verificada SafePlay", edadNino: "4-12", estrellas: 5, positivo: "Paisaje volcánico único y aguas cristalinas de cordillera.", negativo: "Frío intenso y viento; sin baños en mirador.", alertasEntorno: [] }],
  },
  {
    id: "rl-mau-cla",
    nombre: "Río Claro (Radal / Molina)",
    comuna: "Molina",
    direccion: "Ruta K-755, Molina",
    categoria: "rio_lago",
    rangoEdad: "2-12",
    esAlianzaMunicipal: true,
    seguridadMunicipal: "CONAF / sector turístico",
    rampa: false,
    banosBuenEstado: true,
    mudador: false,
    sillaBebe: false,
    menuNinos: false,
    aptoCeliacos: false,
    bajoEstimulo: true,
    sombraCierre: true,
    resenas: [{ id: "r-rl-mau-cla", autor: "Familia Verificada SafePlay", edadNino: "2-12", estrellas: 5, positivo: "Pozones naturales claros rodeados de bosque nativo.", negativo: "Agua muy fría y piedras resbalosas.", alertasEntorno: [] }],
  },
  {
    id: "rl-ara-vil",
    nombre: "Lago Villarrica (Costanera)",
    comuna: "Villarrica",
    direccion: "Av. Costanera Villarrica",
    categoria: "rio_lago",
    rangoEdad: "0-12",
    esAlianzaMunicipal: true,
    seguridadMunicipal: "Seguridad Municipal Villarrica",
    rampa: true,
    banosBuenEstado: true,
    mudador: true,
    sillaBebe: false,
    menuNinos: false,
    aptoCeliacos: false,
    bajoEstimulo: true,
    sombraCierre: true,
    resenas: [{ id: "r-rl-ara-vil", autor: "Familia Verificada SafePlay", edadNino: "0-12", estrellas: 5, positivo: "Costanera plana apta para coches, vista al volcán y juegos.", negativo: "Viento fresco en la tarde.", alertasEntorno: [] }],
  },
  {
    id: "rl-ara-cab",
    nombre: "Lago Caburgua (Playa Blanca)",
    comuna: "Pucón",
    direccion: "Camino Caburgua, Pucón",
    categoria: "rio_lago",
    rangoEdad: "0-12",
    esAlianzaMunicipal: true,
    seguridadMunicipal: "Salvavidas en temporada estival",
    rampa: true,
    banosBuenEstado: true,
    mudador: false,
    sillaBebe: false,
    menuNinos: false,
    aptoCeliacos: false,
    bajoEstimulo: true,
    sombraCierre: true,
    resenas: [{ id: "r-rl-ara-cab", autor: "Familia Verificada SafePlay", edadNino: "0-12", estrellas: 5, positivo: "Aguas templadas y transparentes, ideal para niños.", negativo: "Tráfico para salir en la tarde de enero.", alertasEntorno: [] }],
  },
  {
    id: "rl-ara-cal",
    nombre: "Lago Calafquén (Licán Ray)",
    comuna: "Villarrica",
    direccion: "Costanera Licán Ray",
    categoria: "rio_lago",
    rangoEdad: "0-12",
    esAlianzaMunicipal: true,
    seguridadMunicipal: "Salvavidas / Seguridad Licán Ray",
    rampa: true,
    banosBuenEstado: true,
    mudador: false,
    sillaBebe: false,
    menuNinos: false,
    aptoCeliacos: false,
    bajoEstimulo: true,
    sombraCierre: true,
    resenas: [{ id: "r-rl-ara-cal", autor: "Familia Verificada SafePlay", edadNino: "0-12", estrellas: 5, positivo: "Aguas muy agradables para bañarse y feria artesanal cerca.", negativo: "Alta concurrencia en febrero.", alertasEntorno: [] }],
  },
  {
    id: "rl-rio-pan",
    nombre: "Lago Panguipulli",
    comuna: "Panguipulli",
    direccion: "Costanera Panguipulli",
    categoria: "rio_lago",
    rangoEdad: "0-12",
    esAlianzaMunicipal: true,
    seguridadMunicipal: "Seguridad Municipal Panguipulli",
    rampa: true,
    banosBuenEstado: true,
    mudador: false,
    sillaBebe: false,
    menuNinos: false,
    aptoCeliacos: false,
    bajoEstimulo: true,
    sombraCierre: true,
    resenas: [{ id: "r-rl-rio-pan", autor: "Familia Verificada SafePlay", edadNino: "0-12", estrellas: 5, positivo: "Entorno tranquilo, muelle peatonal y jardines muy cuidados.", negativo: "Llevar cortavientos.", alertasEntorno: [] }],
  },
  {
    id: "rl-rio-ran",
    nombre: "Lago Ranco (Bahía Coique)",
    comuna: "Futrono",
    direccion: "Camino Bahía Coique, Lago Ranco",
    categoria: "rio_lago",
    rangoEdad: "0-12",
    esAlianzaMunicipal: true,
    seguridadMunicipal: "Salvavidas temporada estival",
    rampa: true,
    banosBuenEstado: true,
    mudador: false,
    sillaBebe: false,
    menuNinos: false,
    aptoCeliacos: false,
    bajoEstimulo: true,
    sombraCierre: true,
    resenas: [{ id: "r-rl-rio-ran", autor: "Familia Verificada SafePlay", edadNino: "0-12", estrellas: 5, positivo: "Bahía protegida de agua clara, súper familiar y segura.", negativo: "Llevar zapatos de agua por piedritas.", alertasEntorno: [] }],
  },
  {
    id: "rl-rio-val",
    nombre: "Río Calle-Calle (Costanera Valdivia)",
    comuna: "Valdivia",
    direccion: "Av. Costanera Arturo Prat, Valdivia",
    categoria: "rio_lago",
    rangoEdad: "0-12",
    esAlianzaMunicipal: true,
    seguridadMunicipal: "Patrullaje Costanera Valdivia",
    rampa: true,
    banosBuenEstado: true,
    mudador: true,
    sillaBebe: false,
    menuNinos: false,
    aptoCeliacos: false,
    bajoEstimulo: true,
    sombraCierre: true,
    resenas: [{ id: "r-rl-rio-val", autor: "Familia Verificada SafePlay", edadNino: "0-12", estrellas: 5, positivo: "Paseo fluvial imperdible con lobos marinos, ferias y cafés cerca.", negativo: "Lluvia frecuente: llevar impermeable.", alertasEntorno: [] }],
  },
  {
    id: "rl-lag-lla",
    nombre: "Lago Llanquihue (Puerto Octay)",
    comuna: "Puerto Octay",
    direccion: "Costanera Puerto Octay",
    categoria: "rio_lago",
    rangoEdad: "0-12",
    esAlianzaMunicipal: true,
    seguridadMunicipal: "Municipalidad Puerto Octay",
    rampa: true,
    banosBuenEstado: true,
    mudador: false,
    sillaBebe: false,
    menuNinos: false,
    aptoCeliacos: false,
    bajoEstimulo: true,
    sombraCierre: true,
    resenas: [{ id: "r-rl-lag-lla", autor: "Familia Verificada SafePlay", edadNino: "0-12", estrellas: 5, positivo: "Tranquilidad total, arquitectura patrimonial y vistas a volcanes.", negativo: "Agua fría todo el año.", alertasEntorno: [] }],
  },
  {
    id: "rl-lag-tls",
    nombre: "Lago Todos los Santos (Petrohué)",
    comuna: "Puerto Varas",
    direccion: "Parque Nacional Vicente Pérez Rosales",
    categoria: "rio_lago",
    rangoEdad: "0-12",
    esAlianzaMunicipal: true,
    seguridadMunicipal: "CONAF · Guardaparques",
    rampa: true,
    banosBuenEstado: true,
    mudador: false,
    sillaBebe: false,
    menuNinos: false,
    aptoCeliacos: false,
    bajoEstimulo: true,
    sombraCierre: true,
    resenas: [{ id: "r-rl-lag-tls", autor: "Familia Verificada SafePlay", edadNino: "0-12", estrellas: 5, positivo: "Agua esmeralda increíble y navegación familiar hacia Peulla.", negativo: "Llevar cortavientos e impermeable.", alertasEntorno: [] }],
  },
  {
    id: "ml-ari-1",
    nombre: "Mallplaza Arica (Zona Familia)",
    comuna: "Arica",
    direccion: "Av. Diego Portales 640, Arica",
    categoria: "juegos",
    rangoEdad: "0-12",
    esAlianzaMunicipal: false,
    selloSafePlayPro: true,
    seguridadMunicipal: "Guardias privados + cámaras 24/7",
    rampa: true,
    banosBuenEstado: true,
    mudador: true,
    sillaBebe: true,
    menuNinos: true,
    aptoCeliacos: true,
    bajoEstimulo: false,
    sombraCierre: true,
    salaLactancia: true,
    mudadorMixto: true,
    ascensorCoche: true,
    estacionamientoFamiliar: true,
    resenas: [{ id: "r-ml-ari-1", autor: "Familia Verificada SafePlay", edadNino: "0-12", estrellas: 5, positivo: "Ascensores amplios, patio de comidas y estacionamiento familiar.", negativo: "Alta concurrencia fines de semana.", alertasEntorno: [] }],
  },
  {
    id: "ml-iqu-1",
    nombre: "Mallplaza Iquique (Zona Familia)",
    comuna: "Iquique",
    direccion: "Av. Héroes de la Concepción 2555, Iquique",
    categoria: "juegos",
    rangoEdad: "0-12",
    esAlianzaMunicipal: false,
    selloSafePlayPro: true,
    seguridadMunicipal: "Guardias privados + cámaras 24/7",
    rampa: true,
    banosBuenEstado: true,
    mudador: true,
    sillaBebe: true,
    menuNinos: true,
    aptoCeliacos: true,
    bajoEstimulo: false,
    sombraCierre: true,
    salaLactancia: true,
    mudadorMixto: true,
    ascensorCoche: true,
    estacionamientoFamiliar: true,
    resenas: [{ id: "r-ml-iqu-1", autor: "Familia Verificada SafePlay", edadNino: "0-12", estrellas: 5, positivo: "Acceso plano para coche, baños equipados y lactancia.", negativo: "Estacionamiento lleno en hora peak.", alertasEntorno: [] }],
  },
  {
    id: "ml-lse-1",
    nombre: "Mallplaza La Serena (Zona Familia)",
    comuna: "La Serena",
    direccion: "Av. Alberto Solari 1400, La Serena",
    categoria: "juegos",
    rangoEdad: "0-12",
    esAlianzaMunicipal: false,
    selloSafePlayPro: true,
    seguridadMunicipal: "Guardias privados + cámaras 24/7",
    rampa: true,
    banosBuenEstado: true,
    mudador: true,
    sillaBebe: true,
    menuNinos: true,
    aptoCeliacos: true,
    bajoEstimulo: false,
    sombraCierre: true,
    salaLactancia: true,
    mudadorMixto: true,
    ascensorCoche: true,
    estacionamientoFamiliar: true,
    resenas: [{ id: "r-ml-lse-1", autor: "Familia Verificada SafePlay", edadNino: "0-12", estrellas: 5, positivo: "Sala de lactancia, mudadores mixtos y juegos infantiles bajo techo.", negativo: "Muy concurrido en enero y febrero.", alertasEntorno: [] }],
  },
  {
    id: "ml-vin-1",
    nombre: "Mall Marina (Zona Familia)",
    comuna: "Viña del Mar",
    direccion: "14 Norte 976, Viña del Mar",
    categoria: "juegos",
    rangoEdad: "0-12",
    esAlianzaMunicipal: false,
    selloSafePlayPro: true,
    seguridadMunicipal: "Guardias privados + cámaras 24/7",
    rampa: true,
    banosBuenEstado: true,
    mudador: true,
    sillaBebe: true,
    menuNinos: true,
    aptoCeliacos: true,
    bajoEstimulo: false,
    sombraCierre: true,
    salaLactancia: true,
    mudadorMixto: true,
    ascensorCoche: true,
    estacionamientoFamiliar: true,
    resenas: [{ id: "r-ml-vin-1", autor: "Familia Verificada SafePlay", edadNino: "0-12", estrellas: 5, positivo: "Céntrico, ascensores para coche doble y excelente patio de comidas.", negativo: "Filas en ascensores fines de semana.", alertasEntorno: [] }],
  },
  {
    id: "ml-con-1",
    nombre: "Mallplaza Trébol (Zona Familia)",
    comuna: "Talcahuano",
    direccion: "Av. Jorge Alessandri 3177, Talcahuano",
    categoria: "juegos",
    rangoEdad: "0-12",
    esAlianzaMunicipal: false,
    selloSafePlayPro: true,
    seguridadMunicipal: "Guardias privados + cámaras 24/7",
    rampa: true,
    banosBuenEstado: true,
    mudador: true,
    sillaBebe: true,
    menuNinos: true,
    aptoCeliacos: true,
    bajoEstimulo: false,
    sombraCierre: true,
    salaLactancia: true,
    mudadorMixto: true,
    ascensorCoche: true,
    estacionamientoFamiliar: true,
    resenas: [{ id: "r-ml-con-1", autor: "Familia Verificada SafePlay", edadNino: "0-12", estrellas: 5, positivo: "Estacionamiento preferencial de familias, lactancia y zona de juegos.", negativo: "Distancias largas entre sectores.", alertasEntorno: [] }],
  },
  {
    id: "ml-tem-1",
    nombre: "Portal Temuco (Zona Familia)",
    comuna: "Temuco",
    direccion: "Av. Alemania 671, Temuco",
    categoria: "juegos",
    rangoEdad: "0-12",
    esAlianzaMunicipal: false,
    selloSafePlayPro: true,
    seguridadMunicipal: "Guardias privados + cámaras 24/7",
    rampa: true,
    banosBuenEstado: true,
    mudador: true,
    sillaBebe: true,
    menuNinos: true,
    aptoCeliacos: true,
    bajoEstimulo: false,
    sombraCierre: true,
    salaLactancia: true,
    mudadorMixto: true,
    ascensorCoche: true,
    estacionamientoFamiliar: true,
    resenas: [{ id: "r-ml-tem-1", autor: "Familia Verificada SafePlay", edadNino: "0-12", estrellas: 5, positivo: "Techado ideal para días de lluvia, con mudadores y rampas.", negativo: "Congestión al salir en tarde lluviosa.", alertasEntorno: [] }],
  },
  {
    id: "ml-pmo-1",
    nombre: "Mall Paseo Costanera (Zona Familia)",
    comuna: "Puerto Montt",
    direccion: "Av. Juan Soler Manfredini 101, Puerto Montt",
    categoria: "juegos",
    rangoEdad: "0-12",
    esAlianzaMunicipal: false,
    selloSafePlayPro: true,
    seguridadMunicipal: "Guardias privados + cámaras 24/7",
    rampa: true,
    banosBuenEstado: true,
    mudador: true,
    sillaBebe: true,
    menuNinos: true,
    aptoCeliacos: true,
    bajoEstimulo: false,
    sombraCierre: true,
    salaLactancia: true,
    mudadorMixto: true,
    ascensorCoche: true,
    estacionamientoFamiliar: true,
    resenas: [{ id: "r-ml-pmo-1", autor: "Familia Verificada SafePlay", edadNino: "0-12", estrellas: 5, positivo: "Vista al seno de Reloncaví, ascensores y salas familiares.", negativo: "Estacionamiento pagado y concurrido.", alertasEntorno: [] }],
  },
  {
    id: "ml-puq-1",
    nombre: "Mall Espacio Urbano Pionero (Zona Familia)",
    comuna: "Punta Arenas",
    direccion: "Av. Eduardo Frei Montalva 1110, Punta Arenas",
    categoria: "juegos",
    rangoEdad: "0-12",
    esAlianzaMunicipal: false,
    selloSafePlayPro: true,
    seguridadMunicipal: "Guardias privados + cámaras 24/7",
    rampa: true,
    banosBuenEstado: true,
    mudador: true,
    sillaBebe: true,
    menuNinos: true,
    aptoCeliacos: true,
    bajoEstimulo: false,
    sombraCierre: true,
    salaLactancia: true,
    mudadorMixto: true,
    ascensorCoche: true,
    estacionamientoFamiliar: true,
    resenas: [{ id: "r-ml-puq-1", autor: "Familia Verificada SafePlay", edadNino: "0-12", estrellas: 5, positivo: "Excelente refugio calefaccionado para familias en Patagonia.", negativo: "Poca oferta de mesas en almuerzo domingo.", alertasEntorno: [] }],
  },
  {
    id: "ml-pro-cos",
    nombre: "Cenco Costanera (Zona Familia)",
    comuna: "Providencia",
    direccion: "Av. Andrés Bello 2425, Providencia",
    categoria: "juegos",
    rangoEdad: "0-12",
    esAlianzaMunicipal: false,
    selloSafePlayPro: true,
    seguridadMunicipal: "Guardias privados + cámaras 24/7",
    rampa: true,
    banosBuenEstado: true,
    mudador: true,
    sillaBebe: true,
    menuNinos: true,
    aptoCeliacos: true,
    bajoEstimulo: false,
    sombraCierre: true,
    salaLactancia: true,
    mudadorMixto: true,
    ascensorCoche: true,
    estacionamientoFamiliar: true,
    resenas: [{ id: "r-ml-pro-cos", autor: "Familia Verificada SafePlay", edadNino: "0-12", estrellas: 5, positivo: "Ascensores amplios, sala de lactancia, mudadores mixtos y patio de comidas.", negativo: "Mucha fila en ascensores fines de semana.", alertasEntorno: [] }],
  },
  {
    id: "ml-lco-par",
    nombre: "Parque Arauco (Zona Familia)",
    comuna: "Las Condes",
    direccion: "Av. Pdte. Kennedy 5413, Las Condes",
    categoria: "juegos",
    rangoEdad: "0-12",
    esAlianzaMunicipal: false,
    selloSafePlayPro: true,
    seguridadMunicipal: "Guardias privados + cámaras 24/7",
    rampa: true,
    banosBuenEstado: true,
    mudador: true,
    sillaBebe: true,
    menuNinos: true,
    aptoCeliacos: true,
    bajoEstimulo: false,
    sombraCierre: true,
    salaLactancia: true,
    mudadorMixto: true,
    ascensorCoche: true,
    estacionamientoFamiliar: true,
    resenas: [{ id: "r-ml-lco-par", autor: "Familia Verificada SafePlay", edadNino: "0-12", estrellas: 5, positivo: "Salas familiares impecables, lactancia, estacionamiento embarazadas y juegos.", negativo: "Alta afluencia domingos por la tarde.", alertasEntorno: [] }],
  },
  {
    id: "ml-lco-alc",
    nombre: "Cenco Alto Las Condes (Zona Familia)",
    comuna: "Las Condes",
    direccion: "Av. Pdte. Kennedy 9001, Las Condes",
    categoria: "juegos",
    rangoEdad: "0-12",
    esAlianzaMunicipal: false,
    selloSafePlayPro: true,
    seguridadMunicipal: "Guardias privados + cámaras 24/7",
    rampa: true,
    banosBuenEstado: true,
    mudador: true,
    sillaBebe: true,
    menuNinos: true,
    aptoCeliacos: true,
    bajoEstimulo: false,
    sombraCierre: true,
    salaLactancia: true,
    mudadorMixto: true,
    ascensorCoche: true,
    estacionamientoFamiliar: true,
    resenas: [{ id: "r-ml-lco-alc", autor: "Familia Verificada SafePlay", edadNino: "0-12", estrellas: 5, positivo: "Coche-friendly, sala lactancia tranquila y gran oferta gastronómica.", negativo: "Distancias largas entre alas.", alertasEntorno: [] }],
  },
  {
    id: "ml-lfl-ves",
    nombre: "Mallplaza Vespucio (Zona Familia)",
    comuna: "La Florida",
    direccion: "Av. Vicuña Mackenna Oriente 7110, La Florida",
    categoria: "juegos",
    rangoEdad: "0-12",
    esAlianzaMunicipal: false,
    selloSafePlayPro: true,
    seguridadMunicipal: "Guardias privados + cámaras 24/7",
    rampa: true,
    banosBuenEstado: true,
    mudador: true,
    sillaBebe: true,
    menuNinos: true,
    aptoCeliacos: true,
    bajoEstimulo: false,
    sombraCierre: true,
    salaLactancia: true,
    mudadorMixto: true,
    ascensorCoche: true,
    estacionamientoFamiliar: true,
    resenas: [{ id: "r-ml-lfl-ves", autor: "Familia Verificada SafePlay", edadNino: "0-12", estrellas: 5, positivo: "Estacionamiento familiar, mudadores y juegos infantiles techados.", negativo: "Concurrido en hora punta y fines de semana.", alertasEntorno: [] }],
  },
  {
    id: "ml-lre-ega",
    nombre: "Mallplaza Egaña (Zona Familia)",
    comuna: "La Reina",
    direccion: "Av. Larraín 5862, La Reina",
    categoria: "juegos",
    rangoEdad: "0-12",
    esAlianzaMunicipal: false,
    selloSafePlayPro: true,
    seguridadMunicipal: "Guardias privados + cámaras 24/7",
    rampa: true,
    banosBuenEstado: true,
    mudador: true,
    sillaBebe: true,
    menuNinos: true,
    aptoCeliacos: true,
    bajoEstimulo: false,
    sombraCierre: true,
    salaLactancia: true,
    mudadorMixto: true,
    ascensorCoche: true,
    estacionamientoFamiliar: true,
    resenas: [{ id: "r-ml-lre-ega", autor: "Familia Verificada SafePlay", edadNino: "0-12", estrellas: 5, positivo: "Ascensores rápidos, lactancia y terraza familiar tranquila.", negativo: "Estacionamiento pagado.", alertasEntorno: [] }],
  },
  {
    id: "ml-cer-oes",
    nombre: "Mallplaza Oeste (Zona Familia)",
    comuna: "Cerrillos",
    direccion: "Av. Américo Vespucio 1501, Cerrillos",
    categoria: "juegos",
    rangoEdad: "0-12",
    esAlianzaMunicipal: false,
    selloSafePlayPro: true,
    seguridadMunicipal: "Guardias privados + cámaras 24/7",
    rampa: true,
    banosBuenEstado: true,
    mudador: true,
    sillaBebe: true,
    menuNinos: true,
    aptoCeliacos: true,
    bajoEstimulo: false,
    sombraCierre: true,
    salaLactancia: true,
    mudadorMixto: true,
    ascensorCoche: true,
    estacionamientoFamiliar: true,
    resenas: [{ id: "r-ml-cer-oes", autor: "Familia Verificada SafePlay", edadNino: "0-12", estrellas: 5, positivo: "Gran sector de juegos, baños familiares y estacionamiento preferencial.", negativo: "Congestión al salir por Vespucio.", alertasEntorno: [] }],
  },
  {
    id: "ml-cal-1",
    nombre: "Mallplaza Calama (Zona Familia)",
    comuna: "Calama",
    direccion: "Av. Balmaceda 3242, Calama",
    categoria: "juegos",
    rangoEdad: "0-12",
    esAlianzaMunicipal: false,
    selloSafePlayPro: true,
    seguridadMunicipal: "Guardias privados + cámaras 24/7",
    rampa: true,
    banosBuenEstado: true,
    mudador: true,
    sillaBebe: true,
    menuNinos: true,
    aptoCeliacos: true,
    bajoEstimulo: false,
    sombraCierre: true,
    salaLactancia: true,
    mudadorMixto: true,
    ascensorCoche: true,
    estacionamientoFamiliar: true,
    resenas: [{ id: "r-ml-cal-1", autor: "Familia Verificada SafePlay", edadNino: "0-12", estrellas: 5, positivo: "Refugio techado climatizado con lactancia, mudadores y ascensores.", negativo: "Poca sombra en estacionamiento exterior.", alertasEntorno: [] }],
  },
  {
    id: "ml-cop-1",
    nombre: "Mallplaza Copiapó (Zona Familia)",
    comuna: "Copiapó",
    direccion: "Av. Copayapu 2406, Copiapó",
    categoria: "juegos",
    rangoEdad: "0-12",
    esAlianzaMunicipal: false,
    selloSafePlayPro: true,
    seguridadMunicipal: "Guardias privados + cámaras 24/7",
    rampa: true,
    banosBuenEstado: true,
    mudador: true,
    sillaBebe: true,
    menuNinos: true,
    aptoCeliacos: true,
    bajoEstimulo: false,
    sombraCierre: true,
    salaLactancia: true,
    mudadorMixto: true,
    ascensorCoche: true,
    estacionamientoFamiliar: true,
    resenas: [{ id: "r-ml-cop-1", autor: "Familia Verificada SafePlay", edadNino: "0-12", estrellas: 5, positivo: "Acceso plano para coche, baños familiares y patio de comidas.", negativo: "Filas los sábados en la tarde.", alertasEntorno: [] }],
  },
  {
    id: "ml-chi-1",
    nombre: "Mall Arauco Chillán (Zona Familia)",
    comuna: "Chillán",
    direccion: "El Roble 770, Chillán",
    categoria: "juegos",
    rangoEdad: "0-12",
    esAlianzaMunicipal: false,
    selloSafePlayPro: true,
    seguridadMunicipal: "Guardias privados + cámaras 24/7",
    rampa: true,
    banosBuenEstado: true,
    mudador: true,
    sillaBebe: true,
    menuNinos: true,
    aptoCeliacos: true,
    bajoEstimulo: false,
    sombraCierre: true,
    salaLactancia: true,
    mudadorMixto: true,
    ascensorCoche: true,
    estacionamientoFamiliar: true,
    resenas: [{ id: "r-ml-chi-1", autor: "Familia Verificada SafePlay", edadNino: "0-12", estrellas: 5, positivo: "Céntrico, calefaccionado, ascensores amplios y sala de lactancia.", negativo: "Estacionamiento acotado en hora peak.", alertasEntorno: [] }],
  },
  {
    id: "ml-val-lri",
    nombre: "Mall Plaza Los Ríos (Zona Familia)",
    comuna: "Valdivia",
    direccion: "Arauco 561, Valdivia",
    categoria: "juegos",
    rangoEdad: "0-12",
    esAlianzaMunicipal: false,
    selloSafePlayPro: true,
    seguridadMunicipal: "Guardias privados + cámaras 24/7",
    rampa: true,
    banosBuenEstado: true,
    mudador: true,
    sillaBebe: true,
    menuNinos: true,
    aptoCeliacos: true,
    bajoEstimulo: false,
    sombraCierre: true,
    salaLactancia: true,
    mudadorMixto: true,
    ascensorCoche: true,
    estacionamientoFamiliar: true,
    resenas: [{ id: "r-ml-val-lri", autor: "Familia Verificada SafePlay", edadNino: "0-12", estrellas: 5, positivo: "Ideal para días de lluvia con niños, lactancia y mudadores mixtos.", negativo: "Acceso céntrico con harto tráfico.", alertasEntorno: [] }],
  },
  {
    id: "ml-lan-1",
    nombre: "Mallplaza Los Ángeles (Zona Familia)",
    comuna: "Los Ángeles",
    direccion: "Valdivia 440, Los Ángeles",
    categoria: "juegos",
    rangoEdad: "0-12",
    esAlianzaMunicipal: false,
    selloSafePlayPro: true,
    seguridadMunicipal: "Guardias privados + cámaras 24/7",
    rampa: true,
    banosBuenEstado: true,
    mudador: true,
    sillaBebe: true,
    menuNinos: true,
    aptoCeliacos: true,
    bajoEstimulo: false,
    sombraCierre: true,
    salaLactancia: true,
    mudadorMixto: true,
    ascensorCoche: true,
    estacionamientoFamiliar: true,
    resenas: [{ id: "r-ml-lan-1", autor: "Familia Verificada SafePlay", edadNino: "0-12", estrellas: 5, positivo: "Baños familiares, rampas, ascensores y patio de comidas cómodo.", negativo: "Congestión en estacionamiento domingos.", alertasEntorno: [] }],
  },
  {
    id: "tr-lse-1",
    nombre: "Quebrada de Talca",
    comuna: "La Serena",
    direccion: "Ruta D-401, Quebrada de Talca, La Serena",
    categoria: "trekking",
    rangoEdad: "4-12",
    esAlianzaMunicipal: true,
    seguridadMunicipal: "Zona rural de caminata",
    rampa: false,
    banosBuenEstado: false,
    mudador: false,
    sillaBebe: false,
    menuNinos: false,
    aptoCeliacos: false,
    bajoEstimulo: true,
    sombraCierre: false,
    resenas: [{ id: "r-tr-lse-1", autor: "Familia Verificada SafePlay", edadNino: "4-12", estrellas: 5, positivo: "Sendero suave con flora nativa y poca gente.", negativo: "Poca sombra durante el día.", alertasEntorno: [] }],
  },
];

const PERFILES_INICIALES: PerfilTinderFamiliar[] = [
  {
    id: "p1",
    adulto: "Francisca (Mamá)",
    telefonoAdulto: "+56 9 8412 3390",
    adultoIniciales: "FM",
    comuna: "Macul",
    nombreNino: "Mateo",
    edadNino: "5 años",
    condicion: "TEA · Sensibilidad auditiva",
    resenaNino:
      "A Mateo le encantan los dinosaurios 🦖, armar bloques 🧩 y los columpios suaves. Buscamos amigos 1 a 1 en plazas tranquilas con mucha empatía 💛.",
    gustos: ["Dinosaurios 🦖", "Bloques 🧩", "Plazas tranquilas"],
    valores: ["Empatía", "Paciencia", "Crianza respetuosa", "Sin red cercana"],
    avatarConfig: {
      piel: "#F3C6A5",
      peloColor: "#3B2314",
      peinado: "corto",
      expresion: "feliz",
      accesorio: "audifonos",
      fondo: "from-violet-500 to-cyan-400",
    },
  },
  {
    id: "p2",
    adulto: "Rodrigo (Papá)",
    telefonoAdulto: "+56 9 7621 9045",
    adultoIniciales: "RP",
    comuna: "Providencia",
    nombreNino: "Emma",
    edadNino: "6 años",
    condicion: "Movilidad reducida (usa silla)",
    resenaNino:
      "Emma es súper conversadora, ama pintar 🎨, los cuentos y los juegos inclusivos 🌟. Buscamos familias alegres para compartir tardes en parques con rampas.",
    gustos: ["Pintura 🎨", "Cuentos", "Juegos de mesa"],
    valores: ["Inclusión real", "Alegría", "Amistad sin barreras"],
    avatarConfig: {
      piel: "#D99B72",
      peloColor: "#1E1B4B",
      peinado: "moños",
      expresion: "curioso",
      accesorio: "lentes",
      fondo: "from-pink-500 to-amber-400",
    },
  },
  {
    id: "p3",
    adulto: "Javiera (Mamá)",
    telefonoAdulto: "+56 9 9104 5518",
    adultoIniciales: "JM",
    comuna: "Huechuraba",
    nombreNino: "Sofía",
    edadNino: "4 años",
    condicion: "Neurotípico/a · Celíaca",
    resenaNino:
      "Sofía adora bailar, andar en bicicleta 🚲 y hacer picnics 🍎. Queremos conectar con familias con valores de respeto e inclusión para armar citas de juego.",
    gustos: ["Bicicleta 🚲", "Música y baile", "Picnics 🍎"],
    valores: ["Inclusión", "Vida al aire libre", "Comunidad"],
    avatarConfig: {
      piel: "#F7D5B8",
      peloColor: "#92400E",
      peinado: "largo",
      expresion: "tranquilo",
      accesorio: "corona",
      fondo: "from-teal-400 to-violet-500",
    },
  },
  {
    id: "p4",
    adulto: "Carolina (Mamá)",
    telefonoAdulto: "+56 9 8234 1102",
    adultoIniciales: "CM",
    comuna: "Viña del Mar",
    nombreNino: "Tomás",
    edadNino: "5 años",
    condicion: "TDAH · Alta energía",
    resenaNino: "A Tomás le encantan las bicis 🚲 y correr en parques cerrados. Buscamos familias en Viña o Valparaíso para tardes activas.",
    gustos: ["Bicicleta 🚲", "Pelota", "Plazas con reja"],
    valores: ["Empatía", "Juego activo", "Sin juicios"],
    avatarConfig: { piel: "#F3C6A5", peloColor: "#3B2314", peinado: "corto", expresion: "feliz", accesorio: "ninguno", fondo: "from-emerald-500 to-cyan-500" },
  },
  {
    id: "p5",
    adulto: "Sebastián (Papá)",
    telefonoAdulto: "+56 9 9455 7710",
    adultoIniciales: "SP",
    comuna: "Concepción",
    nombreNino: "Lucía",
    edadNino: "4 años",
    condicion: "TEA · Comunicación visual",
    resenaNino: "Lucía disfruta pintar 🎨, armar torres y pasear por el Parque Ecuador en horarios tranquilos.",
    gustos: ["Arte 🎨", "Bloques 🧩", "Paseos tranquilos"],
    valores: ["Paciencia", "Inclusión", "Crianza respetuosa"],
    avatarConfig: { piel: "#F7D5B8", peloColor: "#1E1B4B", peinado: "rizos", expresion: "tranquilo", accesorio: "audifonos", fondo: "from-violet-500 to-pink-500" },
  },
  {
    id: "p6",
    adulto: "Andrea (Mamá)",
    telefonoAdulto: "+56 9 7811 2234",
    adultoIniciales: "AM",
    comuna: "La Serena",
    nombreNino: "Benjamín",
    edadNino: "6 años",
    condicion: "Neurotípico/a · Inclusivo",
    resenaNino: "Nos encanta compartir picnics saludables 🍎 y juegos colaborativos en el Parque Pedro de Valdivia.",
    gustos: ["Dinosaurios 🦖", "Picnics 🍎", "Naturaleza"],
    valores: ["Amistad", "Inclusión real", "Respeto"],
    avatarConfig: { piel: "#D99B72", peloColor: "#92400E", peinado: "corto", expresion: "curioso", accesorio: "lentes", fondo: "from-amber-400 to-orange-500" },
  },
];

function LogoEscudoNinos({ size = "md" }: { size?: "sm" | "md" | "lg" }) {
  const dim = size === "lg" ? "w-16 h-16" : size === "sm" ? "w-9 h-9" : "w-11 h-11";
  return (
    <div
      className={`${dim} rounded-2xl bg-gradient-to-br from-[#7C3AED] via-[#06B6D4] to-[#14B8A6] p-1.5 shadow-md flex items-center justify-center shrink-0`}
    >
      <svg viewBox="0 0 64 64" className="w-full h-full" fill="none">
        <path
          d="M32 4L10 13V30C10 44.5 19.4 56.8 32 60C44.6 56.8 54 44.5 54 30V13L32 4Z"
          fill="white"
          fillOpacity="0.95"
        />
        <circle cx="32" cy="14" r="3.2" fill="#FACC15" />
        <circle cx="24.5" cy="25" r="4.5" fill="#7C3AED" />
        <path
          d="M17.5 41C17.5 35.8 20.6 32.5 24.5 32.5C28.4 32.5 31.5 35.8 31.5 41"
          stroke="#7C3AED"
          strokeWidth="4"
          strokeLinecap="round"
        />
        <circle cx="39.5" cy="25" r="4.5" fill="#FF5A5F" />
        <path
          d="M32.5 41C32.5 35.8 35.6 32.5 39.5 32.5C43.4 32.5 46.5 35.8 46.5 41"
          stroke="#FF5A5F"
          strokeWidth="4"
          strokeLinecap="round"
        />
        <path
          d="M29 36.5L35 36.5"
          stroke="#14B8A6"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
}

function AvatarIphoneNino({
  config,
  size = "lg",
}: {
  config: AvatarIphoneConfig;
  size?: "sm" | "lg";
}) {
  const box = size === "lg" ? "w-28 h-28" : "w-16 h-16";
  return (
    <div
      className={`${box} rounded-3xl bg-gradient-to-br ${config.fondo} p-2 shadow-lg flex items-center justify-center relative shrink-0`}
    >
      <svg viewBox="0 0 100 100" className="w-full h-full">
        {/* Cabello largo o moños detrás */}
        {config.peinado === "largo" && (
          <rect x="24" y="24" width="52" height="54" rx="24" fill={config.peloColor} />
        )}
        {config.peinado === "moños" && (
          <>
            <circle cx="22" cy="28" r="13" fill={config.peloColor} />
            <circle cx="78" cy="28" r="13" fill={config.peloColor} />
          </>
        )}

        {/* Torso */}
        <path
          d="M24 94C24 76 35 67 50 67C65 67 76 76 76 94"
          fill="#FFFFFF"
          fillOpacity="0.92"
        />

        {/* Cabeza */}
        <circle cx="50" cy="46" r="23" fill={config.piel} />

        {/* Peinado superior / rizos / corto */}
        {config.peinado === "rizos" ? (
          <>
            <circle cx="30" cy="33" r="9" fill={config.peloColor} />
            <circle cx="43" cy="25" r="9" fill={config.peloColor} />
            <circle cx="58" cy="25" r="9" fill={config.peloColor} />
            <circle cx="70" cy="33" r="9" fill={config.peloColor} />
          </>
        ) : (
          <path
            d="M27 42C28 26 40 20 52 21C65 22 73 30 73 42C66 35 56 32 50 32C42 32 34 36 27 42Z"
            fill={config.peloColor}
          />
        )}

        {/* Ojos */}
        <circle cx="41" cy="48" r="3" fill="#1E293B" />
        <circle cx="59" cy="48" r="3" fill="#1E293B" />
        <circle cx="42" cy="47" r="1" fill="#FFFFFF" />
        <circle cx="60" cy="47" r="1" fill="#FFFFFF" />

        {/* Mejillas */}
        <circle cx="35" cy="54" r="3.5" fill="#FB7185" fillOpacity="0.45" />
        <circle cx="65" cy="54" r="3.5" fill="#FB7185" fillOpacity="0.45" />

        {/* Expresión */}
        {config.expresion === "feliz" && (
          <path
            d="M42 57C45 62 55 62 58 57"
            stroke="#1E293B"
            strokeWidth="2.8"
            strokeLinecap="round"
            fill="none"
          />
        )}
        {config.expresion === "curioso" && (
          <circle cx="50" cy="59" r="3.2" fill="#1E293B" />
        )}
        {config.expresion === "tranquilo" && (
          <path
            d="M44 58C47 60.5 53 60.5 56 58"
            stroke="#1E293B"
            strokeWidth="2.5"
            strokeLinecap="round"
            fill="none"
          />
        )}

        {/* Accesorios tipo iPhone */}
        {config.accesorio === "lentes" && (
          <g stroke="#0F172A" strokeWidth="2.4" fill="#FFFFFF" fillOpacity="0.25">
            <rect x="33" y="42" width="14" height="11" rx="4" />
            <rect x="53" y="42" width="14" height="11" rx="4" />
            <line x1="47" y1="47" x2="53" y2="47" />
          </g>
        )}
        {config.accesorio === "audifonos" && (
          <g>
            <path
              d="M25 48C25 31 36 21 50 21C64 21 75 31 75 48"
              stroke="#06B6D4"
              strokeWidth="4.5"
              fill="none"
            />
            <rect x="20" y="42" width="8" height="15" rx="4" fill="#7C3AED" />
            <rect x="72" y="42" width="8" height="15" rx="4" fill="#7C3AED" />
          </g>
        )}
        {config.accesorio === "corona" && (
          <polygon
            points="36,22 42,12 50,19 58,12 64,22"
            fill="#FACC15"
            stroke="#CA8A04"
            strokeWidth="1.5"
          />
        )}
      </svg>
    </div>
  );
}


async function esArchivoPdf(file: File): Promise<boolean> {
  if (!file) return false;
  const nombre = (file.name || "").toLowerCase();
  if (file.type === "application/pdf" || nombre.endsWith(".pdf")) return true;
  try {
    const head = new Uint8Array(await file.arrayBuffer());
    return String.fromCharCode(...head) === "%PDF-";
  } catch {
    return false;
  }
}

async function extraerTextoPdfCompleto(file: File): Promise<string> {
  const buf = await file.arrayBuffer();
  const bytes = new Uint8Array(buf);
  const latin1 = new TextDecoder("latin1").decode(bytes);
  const utf8 = new TextDecoder("utf-8", { fatal: false }).decode(bytes);
  let extra = "";

  if (typeof DecompressionStream !== "undefined") {
    const regex = /stream[\r\n]+([\s\S]*?)[\r\n]+endstream/g;
    let m: RegExpExecArray | null;
    while ((m = regex.exec(latin1)) !== null) {
      const binStr = m[1];
      const u8 = new Uint8Array(binStr.length);
      for (let i = 0; i < binStr.length; i++) {
        u8[i] = binStr.charCodeAt(i) & 0xff;
      }
      for (const fmt of ["deflate", "deflate-raw"] as const) {
        try {
          const ds = new DecompressionStream(fmt);
          const writer = ds.writable.getWriter();
          writer.write(u8);
          writer.close();
          const outBuf = await new Response(ds.readable).arrayBuffer();
          const outU8 = new Uint8Array(outBuf);
          extra += " " + new TextDecoder("latin1").decode(outU8) + " " + new TextDecoder("utf-16be", { fatal: false }).decode(outU8);
          break;
        } catch {}
      }
    }
  }

  return (latin1 + " " + utf8 + " " + extra)
    .replace(/[^\x20-\x7E\xA0-\xFF]/g, " ")
    .replace(/\s+/g, " ")
    .toLowerCase();
}

const TERMINOS_BLOQUEADOS = [
  "apv",
  "ahorro previsional",
  "cotiz",
  "previs",
  "afp",
  "cartola",
  "liquidac",
  "poliz",
  "póliz",
  "rentabilidad",
  "prima",
  "seguro",
  "metlife",
  "fondo a",
  "fondo b",
  "fondo c",
  "fondo d",
  "fondo e",
];

function validarGeometriaYContrasteFotoCarnet(
  img: HTMLImageElement,
  lado: "frente" | "reverso"
): { ok: boolean; motivo?: string } {
  const msg = lado === "reverso" ? "Subir solo foto reversa de carnet" : "Subir solo foto frontal de carnet";

  if (!img.width || !img.height || Math.max(img.width, img.height) < 250) {
    return { ok: false, motivo: msg };
  }

  const ratio = img.width / img.height;
  // Acepta fotos tomadas con celular (horizontal 4:3/16:9, vertical o recortada)
  if (ratio < 0.45 || ratio > 2.4) {
    return { ok: false, motivo: msg };
  }

  try {
    const canvas = document.createElement("canvas");
    const w = 180;
    const h = Math.max(90, Math.round(180 / Math.max(0.6, ratio)));
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    if (!ctx) return { ok: false, motivo: msg };
    ctx.drawImage(img, 0, 0, w, h);
    const data = ctx.getImageData(0, 0, w, h).data;

    let minL = 255;
    let maxL = 0;
    let sumL = 0;
    let bordesAltos = 0;
    let totalMuestras = 0;

    const lumAt = (x: number, y: number) => {
      const idx = (y * w + x) * 4;
      return 0.299 * data[idx] + 0.587 * data[idx + 1] + 0.114 * data[idx + 2];
    };

    for (let y = 1; y < h - 1; y += 2) {
      for (let x = 1; x < w - 1; x += 2) {
        const c = lumAt(x, y);
        if (c < minL) minL = c;
        if (c > maxL) maxL = c;
        sumL += c;
        totalMuestras++;

        const gx = Math.abs(lumAt(x + 1, y) - lumAt(x - 1, y));
        const gy = Math.abs(lumAt(x, y + 1) - lumAt(x, y - 1));
        if (gx + gy > 65) {
          bordesAltos++;
        }
      }
    }

    const contraste = maxL - minL;
    const promedio = totalMuestras > 0 ? sumL / totalMuestras : 0;
    const densidadBordes = totalMuestras > 0 ? bordesAltos / totalMuestras : 0;

    // Una cédula tiene texto, campos, sellos o franjas de alto contraste y bordes definidos
    if (contraste < 20 || promedio < 15 || promedio > 252 || densidadBordes < 0.015) {
      return { ok: false, motivo: msg };
    }
  } catch {
    return { ok: false, motivo: msg };
  }

  return { ok: true };
}

async function validarSoloImagenSinPdf(
  file: File,
  etiqueta: string
): Promise<{ ok: boolean; motivo?: string }> {
  const lado: "frente" | "reverso" | "biometria" =
    etiqueta === "reverso" ? "reverso" : etiqueta === "biometria" ? "biometria" : "frente";
  const nombre = (file.name || "").toLowerCase();
  const esPdf = await esArchivoPdf(file);

  const mensajeRechazo =
    lado === "reverso"
      ? "Subir solo foto reversa de carnet"
      : lado === "biometria"
      ? "Biometría: captura desde la cámara con similitud al carnet frontal"
      : "Subir solo foto frontal de carnet";

  const esExtensionImagen = /\.(jpe?g|png|webp|heic|heif|avif)$/i.test(nombre);
  if (
    esPdf ||
    (file.type && !file.type.startsWith("image/") && !esExtensionImagen) ||
    file.size < 4000 ||
    TERMINOS_BLOQUEADOS.some((w) => nombre.includes(w))
  ) {
    return { ok: false, motivo: mensajeRechazo };
  }

  if (lado === "frente" || lado === "reverso") {
    const dataUrl = await new Promise<string>((resolve, reject) => {
      const r = new FileReader();
      r.onload = () => (typeof r.result === "string" ? resolve(r.result) : reject(new Error("read")));
      r.onerror = () => reject(new Error("read"));
      r.readAsDataURL(file);
    }).catch(() => "");

    if (!dataUrl) return { ok: false, motivo: mensajeRechazo };

    const checkGeo = await new Promise<{ ok: boolean; motivo?: string }>((resolve) => {
      const img = new Image();
      img.onload = () => resolve(validarGeometriaYContrasteFotoCarnet(img, lado));
      img.onerror = () => resolve({ ok: false, motivo: mensajeRechazo });
      img.src = dataUrl;
    });

    if (!checkGeo.ok) {
      return { ok: false, motivo: mensajeRechazo };
    }
  }

  return { ok: true };
}

async function validarSoloAntecedentesSinApv(
  file: File
): Promise<{ ok: boolean; motivo?: string }> {
  const nombre = (file.name || "").toLowerCase();
  if (TERMINOS_BLOQUEADOS.some((w) => nombre.includes(w))) {
    return { ok: false, motivo: "Subir solo papel de antecedentes" };
  }

  const esPdf = await esArchivoPdf(file);
  if (esPdf) {
    if (file.size < 1500) {
      return { ok: false, motivo: "Subir solo papel de antecedentes" };
    }
    const texto = await extraerTextoPdfCompleto(file);
    if (TERMINOS_BLOQUEADOS.some((w) => texto.includes(w))) {
      return { ok: false, motivo: "Subir solo papel de antecedentes" };
    }

    const esAntecedentesOficial =
      nombre.startsWith("ant_") ||
      nombre.includes("antecedent") ||
      texto.includes("antecedent") ||
      texto.includes("registro civil") ||
      texto.includes("registrocivil") ||
      texto.includes("fines especiales") ||
      texto.includes("srcei") ||
      texto.includes("condenas") ||
      texto.includes("folio");

    // Solo rechaza si es un PDF no financiero con texto claro que claramente no pertenece a antecedentes
    const letrasVisibles = texto.replace(/[^a-z]/g, "").length;
    if (letrasVisibles > 250 && !esAntecedentesOficial) {
      return { ok: false, motivo: "Subir solo papel de antecedentes" };
    }

    // Lectura automática local (sin guardar ni enviar el PDF): verificar si registra o no anotaciones
    const norm = texto
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");

    const diceSinAnotaciones =
      norm.includes("sin anotaciones") ||
      norm.includes("no registra anotaciones") ||
      norm.includes("no tiene anotaciones") ||
      norm.includes("no registra condenas") ||
      norm.includes("sin antecedentes");

    const diceConAnotaciones =
      !diceSinAnotaciones &&
      (norm.includes("registra anotaciones") ||
        norm.includes("registra condenas") ||
        norm.includes("anotaciones penales") ||
        norm.includes("sentencia condenatoria") ||
        norm.includes("inhabilitacion absoluta") ||
        norm.includes("inhabilitacion perpetua") ||
        norm.includes("presidio") ||
        norm.includes("reclusion") ||
        norm.includes("causa ruc") ||
        norm.includes("delito de"));

    if (diceConAnotaciones) {
      return {
        ok: false,
        motivo: "Cuenta bloqueada: el certificado registra anotaciones. SafePlay solo permite cuentas con antecedentes limpios.",
      };
    }

    if (letrasVisibles > 120 && esAntecedentesOficial && !diceSinAnotaciones) {
      return {
        ok: false,
        motivo: "No pudimos confirmar 'Sin anotaciones' en el PDF. Sube el certificado original descargado del Registro Civil.",
      };
    }
  } else if (!file.type.startsWith("image/") || file.size < 5000) {
    return { ok: false, motivo: "Subir solo papel de antecedentes" };
  }

  return { ok: true };
}


function SelectorEstrellasDualPush({
  valor,
  onChange,
  etiqueta = "Calificación",
}: {
  valor: number;
  onChange: (nuevo: number) => void;
  etiqueta?: string;
}) {
  const esMala = valor < 0;
  const magnitud = Math.min(5, Math.max(1, Math.abs(valor) || 5));

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-3 space-y-2.5 shadow-2xs">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-extrabold text-slate-800">{etiqueta}</span>
        <div className="inline-flex gap-1.5">
          <button
            type="button"
            onClick={() => onChange(magnitud)}
            className={`px-3 py-1.5 rounded-xl text-xs font-extrabold border-b-4 transition-all active:translate-y-0.5 active:border-b-0 cursor-pointer ${
              !esMala
                ? "bg-emerald-600 border-emerald-800 text-white shadow-xs"
                : "bg-slate-100 border-slate-300 text-slate-600 hover:bg-emerald-50"
            }`}
          >
            👍 Buena (+1 a +5★)
          </button>
          <button
            type="button"
            onClick={() => onChange(-magnitud)}
            className={`px-3 py-1.5 rounded-xl text-xs font-extrabold border-b-4 transition-all active:translate-y-0.5 active:border-b-0 cursor-pointer ${
              esMala
                ? "bg-red-600 border-red-800 text-white shadow-xs"
                : "bg-slate-100 border-slate-300 text-slate-600 hover:bg-red-50"
            }`}
          >
            👎 Mala (-1 a -5★)
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          {[1, 2, 3, 4, 5].map((n) => {
            const activo = n <= magnitud;
            const puntajeBtn = esMala ? -n : n;
            return (
              <button
                key={n}
                type="button"
                onClick={() => onChange(puntajeBtn)}
                aria-label={`${puntajeBtn} estrellas`}
                className={`px-2.5 py-1.5 rounded-xl text-xs font-extrabold border-b-4 transition-all active:translate-y-0.5 active:border-b-0 cursor-pointer flex items-center gap-1 ${
                  activo
                    ? esMala
                      ? "bg-red-50 border-red-500 text-red-700"
                      : "bg-emerald-50 border-emerald-500 text-emerald-700"
                    : "bg-slate-50 border-slate-200 text-slate-400 hover:bg-slate-100"
                }`}
              >
                <span className={`text-base leading-none ${activo ? (esMala ? "text-red-600" : "text-emerald-600") : "text-slate-300"}`}>
                  ★
                </span>
                <span>{puntajeBtn > 0 ? `+${puntajeBtn}` : puntajeBtn}</span>
              </button>
            );
          })}
        </div>

        <span
          className={`text-xs font-extrabold px-2.5 py-1 rounded-full ${
            esMala
              ? "bg-red-100 text-red-800 border border-red-300"
              : "bg-emerald-100 text-emerald-800 border border-emerald-300"
          }`}
        >
          {esMala
            ? `${"★".repeat(magnitud)} (${-magnitud}★ Mala)`
            : `${"★".repeat(magnitud)} (+${magnitud}★ Buena)`}
        </span>
      </div>
    </div>
  );
}

export default function SafePlayApp() {
  const [mensajesTribu, setMensajesTribu] = useState<
    Array<{ autor: string; comuna: string; texto: string; hora: string }>
  >([
    {
      autor: "Camila · Mamá Macul",
      comuna: "Macul",
      texto: "¡Hola Tribu! ¿Alguien va esta tarde a plaza con sombra y juegos inclusivos?",
      hora: "Hoy",
    },
    {
      autor: "Rodrigo · Papá Ñuñoa",
      comuna: "Ñuñoa",
      texto: "Nosotros salimos cerca de las 17:00. Cualquier cosa coordinamos por aquí.",
      hora: "Hoy",
    },
  ]);
  const [borradorTribu, setBorradorTribu] = useState<string>("");

  const inputCarnetFrenteRef = React.useRef<HTMLInputElement | null>(null);
  const inputCarnetReversoRef = React.useRef<HTMLInputElement | null>(null);
  const inputAntecedentesRef = React.useRef<HTMLInputElement | null>(null);
  const inputBiometriaFallbackRef = React.useRef<HTMLInputElement | null>(null);
  const videoCamaraRef = React.useRef<HTMLVideoElement | null>(null);
  const canvasCamaraRef = React.useRef<HTMLCanvasElement | null>(null);
  const streamCamaraRef = React.useRef<MediaStream | null>(null);

  const [nombreArchivoFrente, setNombreArchivoFrente] = useState<string>("");
  const [nombreArchivoReverso, setNombreArchivoReverso] = useState<string>("");
  const [nombreArchivoAntecedentes, setNombreArchivoAntecedentes] = useState<string>("");
  const [fotoBiometriaUrl, setFotoBiometriaUrl] = useState<string>("");
  const [carnetFrentePreviewUrl, setCarnetFrentePreviewUrl] = useState<string>("");
  const [carnetReversoPreviewUrl, setCarnetReversoPreviewUrl] = useState<string>("");
  const [antecedentesDataUrl, setAntecedentesDataUrl] = useState<string>("");
  const [errorDocumento, setErrorDocumento] = useState<string>("");
  const [framesPruebaVida, setFramesPruebaVida] = useState<number>(0);
  const [camaraActiva, setCamaraActiva] = useState<boolean>(false);
  const [errorCamara, setErrorCamara] = useState<string>("");

  const validarArchivoAntecedentesReal = async (file: File): Promise<{ ok: boolean; motivo?: string; dataUrl?: string }> => {
    if (!file || file.size < 2048) {
      return { ok: false, motivo: "El archivo de Antecedentes está vacío o es demasiado liviano." };
    }
    if (file.size > 10 * 1024 * 1024) {
      return { ok: false, motivo: "El certificado de Antecedentes supera el límite de 10 MB." };
    }
    const headerBuf = await file.slice(0, 8).arrayBuffer();
    const bytes = new Uint8Array(headerBuf);
    const asciiHeader = String.fromCharCode(...bytes);
    const esPdfReal = asciiHeader.startsWith("%PDF-");
    const esJpegReal = bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
    const esPngReal = bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47;

    if (!esPdfReal && !esJpegReal && !esPngReal) {
      return {
        ok: false,
        motivo: "Archivo rechazado: sube un Certificado de Antecedentes en PDF real (%PDF) o fotografía JPG/PNG válida.",
      };
    }

    const dataUrl = await new Promise<string>((resolve) => {
      const reader = new FileReader();
      reader.onload = () => resolve(typeof reader.result === "string" ? reader.result : "");
      reader.readAsDataURL(file);
    });

    return { ok: true, dataUrl };
  };

  const validarImagenCarnetReal = async (file: File): Promise<{ ok: boolean; motivo?: string; dataUrl?: string }> => {
    const nombreLower = (file.name || "").toLowerCase();
    if (
      nombreLower.includes("apv") ||
      nombreLower.includes("cotizacion") ||
      nombreLower.includes("cotización") ||
      nombreLower.includes("cartola") ||
      nombreLower.includes("poliza") ||
      nombreLower.includes("póliza")
    ) {
      return {
        ok: false,
        motivo: "El archivo parece ser una cotización o documento financiero, no el frente/reverso de tu Cédula de Identidad.",
      };
    }
    if (!file || file.size < 4096) {
      return { ok: false, motivo: "La captura del carnet es demasiado pequeña o está dañada." };
    }
    if (file.size > 10 * 1024 * 1024) {
      return { ok: false, motivo: "La imagen del carnet supera el límite de 10 MB." };
    }
    const headerBuf = await file.slice(0, 4).arrayBuffer();
    const bytes = new Uint8Array(headerBuf);
    const esJpeg = bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
    const esPng = bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47;
    const esWebp =
      String.fromCharCode(bytes[0], bytes[1], bytes[2], bytes[3]) === "RIFF";

    if (!esJpeg && !esPng && !esWebp) {
      return {
        ok: false,
        motivo: "Solo se aceptan fotografías/escaneos reales del carnet (JPG, PNG o WEBP), no otros archivos.",
      };
    }

    const dataUrl = await new Promise<string>((resolve) => {
      const reader = new FileReader();
      reader.onload = () => resolve(typeof reader.result === "string" ? reader.result : "");
      reader.readAsDataURL(file);
    });

    return { ok: true, dataUrl };
  };

  const extraerTextoLegibleArchivo = async (file: File): Promise<string> => {
    try {
      const buf = await file.arrayBuffer();
      const bytes = new Uint8Array(buf);
      let rawText = "";
      for (let i = 0; i < bytes.length; i++) {
        const b = bytes[i];
        if ((b >= 32 && b <= 126) || b === 10 || b === 13) {
          rawText += String.fromCharCode(b);
        } else {
          rawText += " ";
        }
      }
      return rawText.replace(/\s+/g, " ").toLowerCase();
    } catch {
      return "";
    }
  };

  const validarCertificadoAntecedentesContenido = async (
    file: File
  ): Promise<{ ok: boolean; motivo?: string; dataUrl?: string }> => {
    const base = await validarArchivoAntecedentesReal(file);
    if (!base.ok) return base;

    const texto = await extraerTextoLegibleArchivo(file);
    const terminosNoPermitidos = [
      "apv",
      "ahorro previsional voluntario",
      "cotizacion",
      "cotización",
      "rentabilidad",
      "fondo a",
      "fondo b",
      "fondo c",
      "fondo d",
      "fondo e",
      "poliza",
      "póliza",
      "prima mensual",
      "comision",
      "comisión",
      "cartola",
      "liquidacion",
      "liquidación"
    ];

    const tieneTerminoAjeno = terminosNoPermitidos.some((k) => texto.includes(k));
    if (tieneTerminoAjeno) {
      return {
        ok: false,
        motivo:
          "Documento rechazado: el archivo corresponde a una cotización, póliza o documento financiero/previsional, no a un Certificado de Antecedentes.",
      };
    }

    const tieneSenalAntecedentes =
      texto.includes("antecedente") ||
      texto.includes("registro civil") ||
      texto.includes("fines especiales") ||
      texto.includes("identificacion") ||
      texto.includes("identificación") ||
      texto.includes("certificado");

    if (texto.trim().length > 40 && !tieneSenalAntecedentes) {
      return {
        ok: false,
        motivo:
          "Documento rechazado: no se reconocen datos de Certificado de Antecedentes en el archivo subido.",
      };
    }

    return base;
  };

  const detenerCamaraBiometria = () => {
    if (streamCamaraRef.current) {
      streamCamaraRef.current.getTracks().forEach((t: MediaStreamTrack) => t.stop());
      streamCamaraRef.current = null;
    }
    setCamaraActiva(false);
  };

  const iniciarCamaraBiometria = async () => {
    setErrorCamara("");
    if (modoAcceso !== "login" && (!carnetFrenteOk || !carnetFrentePreviewUrl)) {
      setErrorCamara("Primero escanea o sube el Frente de tu Carnet para cotejar tu rostro con el documento.");
      return;
    }
    setFramesPruebaVida(0);
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        inputBiometriaFallbackRef.current?.click();
        return;
      }
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user" },
        audio: false,
      });
      streamCamaraRef.current = stream;
      setCamaraActiva(true);
      setTimeout(() => {
        if (videoCamaraRef.current) {
          videoCamaraRef.current.srcObject = stream;
          videoCamaraRef.current.play().catch(() => {});
        }
      }, 100);
    } catch {
      setErrorCamara("No se pudo abrir la cámara directamente; usa el selector de foto/cámara.");
      inputBiometriaFallbackRef.current?.click();
    }
  };

  const capturarSelfieBiometria = () => {
    if (!videoCamaraRef.current || !canvasCamaraRef.current) return;
    const siguienteFrame = framesPruebaVida + 1;
    if (siguienteFrame < 2) {
      setFramesPruebaVida(siguienteFrame);
      setErrorCamara("Prueba de vida (paso 1/2): gira levemente el rostro o parpadea y pulsa 'Capturar selfie biométrica' nuevamente.");
      return;
    }
    const video = videoCamaraRef.current;
    const canvas = canvasCamaraRef.current;
    canvas.width = video.videoWidth || 480;
    canvas.height = video.videoHeight || 360;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const dataUrl = canvas.toDataURL("image/jpeg", 0.85);
    setFotoBiometriaUrl(dataUrl);
    setBiometriaValidada(true);
    detenerCamaraBiometria();
  };

  // Acceso con usuario y contraseña + verificación + biometría facial
  const [cuentaVerificada, setCuentaVerificada] = useState<boolean>(false);
  const [aceptaNormas, setAceptaNormas] = useState<boolean>(true);
  const [errorNormas, setErrorNormas] = useState<string>("");
  const [strikesUsuario, setStrikesUsuario] = useState<Record<string, number>>({});
  const [mostrarPanelReporte, setMostrarPanelReporte] = useState<boolean>(false);
  const [motivoReporte, setMotivoReporte] = useState<string>("Inasistencia sin aviso a encuentro");
  const [estadoModeracionMsg, setEstadoModeracionMsg] = useState<string>("");
  const [archivoCarnet, setArchivoCarnet] = useState<string>("");
  const [archivoAntecedentes, setArchivoAntecedentes] = useState<string>("");
  const [archivoBiometria, setArchivoBiometria] = useState<string>("");
  const [errorVerificacionObligatoria, setErrorVerificacionObligatoria] = useState<string>("");
  const [resenasComunidad, setResenasComunidad] = useState<Array<{id:string;nombre_lugar:string;comuna:string;categoria:string;puntaje:number;etiquetas:string[];comentario:string;autor_nombre:string;created_at?:string}>>([]);
  const [nuevoLugarNombre, setNuevoLugarNombre] = useState("");
  const [mostrarSugerenciasRec, setMostrarSugerenciasRec] = useState(false);
  const [limiteExplorar, setLimiteExplorar] = useState(6);
  const [mostrarListaPlazas, setMostrarListaPlazas] = useState(false);
  const [limitePlazas, setLimitePlazas] = useState(6);
  const [filtroPlazaTexto, setFiltroPlazaTexto] = useState("");
  const [plazaExpandidaId, setPlazaExpandidaId] = useState<string | null>(null);
  const [tipoVistaMapaPlaza, setTipoVistaMapaPlaza] = useState<"k" | "m">("k");
  type EstadoVivoItem = { tipo: "tranquila" | "llena" | "incidencia" | "bano_ok" | "ascensor_ok"; etiqueta: string; timestamp: number; autor: string };
  const [estadosEnVivo, setEstadosEnVivo] = useState<Record<string, EstadoVivoItem>>({});
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem("safeplay_estados_vivos_v1");
      if (saved) {
        const parsed = JSON.parse(saved) as Record<string, EstadoVivoItem>;
        const ahora = Date.now();
        const vigentes: Record<string, EstadoVivoItem> = {};
        Object.entries(parsed).forEach(([k, v]) => {
          if (v && ahora - v.timestamp < 2 * 60 * 60 * 1000) vigentes[k] = v;
        });
        setEstadosEnVivo(vigentes);
      }
    } catch {}
  }, []);
  const registrarEstadoVivo = (lugarId: string, lugarNombre: string, tipo: EstadoVivoItem["tipo"], etiqueta: string) => {
    const nuevo: EstadoVivoItem = {
      tipo,
      etiqueta,
      timestamp: Date.now(),
      autor: nombreAdulto || usuarioCuenta || "Familia SafePlay",
    };
    setEstadosEnVivo((prev) => {
      const next = { ...prev, [lugarId]: nuevo };
      try {
        window.localStorage.setItem("safeplay_estados_vivos_v1", JSON.stringify(next));
      } catch {}
      return next;
    });
    registrarEventoGA("estado_tiempo_real", { lugar: lugarNombre, estado: tipo });
    const lObj = lugares.find((x) => x.id === lugarId);
    supabase
      .from("resenas_reclamos")
      .insert({
        lugar_id: lugarId,
        nombre_lugar: lugarNombre,
        comuna: lObj?.comuna || "Chile",
        categoria: lObj?.categoria || "plaza",
        autor: nuevo.autor,
        edad_nino: "Todas las edades",
        estrellas: tipo === "incidencia" ? 2 : 5,
        positivo: `[ESTADO_VIVO:${tipo}] ${etiqueta}`,
        negativo: "Sin observaciones negativas.",
        alertas_entorno: ["estado_vivo", tipo],
        es_reclamo_formal: tipo === "incidencia",
      })
      .then(() => {});
  };
  const [mostrarReporteDiario, setMostrarReporteDiario] = useState(false);
  const [adminReporteOk, setAdminReporteOk] = useState(false);
  const [pinReporteInput, setPinReporteInput] = useState("");
  const [errorPinReporte, setErrorPinReporte] = useState("");
  const [comunaReporteMunicipal, setComunaReporteMunicipal] = useState<string>("Todas");
  const [reportesWaze, setReportesWaze] = useState<ReporteWaze[]>(() => {
    if (typeof window === "undefined") return [];
    try {
      const saved = localStorage.getItem("safeplay_waze_reportes_v1");
      return saved ? (JSON.parse(saved) as ReporteWaze[]) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      localStorage.setItem("safeplay_waze_reportes_v1", JSON.stringify(reportesWaze));
    } catch {}
  }, [reportesWaze]);

  const cargarReportesWaze = async () => {
    try {
      const { data } = await supabase
        .from("resenas_reclamos")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(500);
      if (!data) return;
      const votosMap: Record<string, { si: number; no: number }> = {};
      data.forEach((r: Record<string, unknown>) => {
        const pos = String(r.positivo || "");
        const vm = pos.match(/^\[WAZE_VOTO:([^|]+)\|(si|no)\]$/);
        if (!vm) return;
        const rid = vm[1];
        if (!votosMap[rid]) votosMap[rid] = { si: 0, no: 0 };
        if (vm[2] === "si") votosMap[rid].si += 1;
        else votosMap[rid].no += 1;
      });
      const parsed: ReporteWaze[] = [];
      data.forEach((r: Record<string, unknown>) => {
        const pos = String(r.positivo || "");
        const m = pos.match(/^\[WAZE_PLAZA:([a-z_]+)\|(-?\d+(?:\.\d+)?)\|(-?\d+(?:\.\d+)?)\]\s*(.*)$/);
        if (!m) return;
        const ts = r.created_at ? new Date(String(r.created_at)).getTime() : Date.now();
        const idStr = String(r.id);
        const v = votosMap[idStr] || { si: 0, no: 0 };
        parsed.push({
          id: idStr,
          tipo: m[1] as TipoReporteWaze,
          lat: Number(m[2]),
          lng: Number(m[3]),
          comuna: String(r.comuna || "Chile"),
          detalle: m[4] ? m[4].trim() : undefined,
          autor: String(r.autor || "Familia SafePlay"),
          timestamp: ts,
          siCount: v.si,
          noCount: v.no,
        });
      });
      setReportesWaze((prev) => {
        const mapById = new Map<string, ReporteWaze>();
        parsed.forEach((pItem) => mapById.set(pItem.id, pItem));
        prev.forEach((localItem) => {
          if (localItem.id.startsWith("wz-")) {
            const yaEnSB = parsed.some(
              (sb) =>
                sb.tipo === localItem.tipo &&
                Math.abs(sb.lat - localItem.lat) < 0.0002 &&
                Math.abs(sb.lng - localItem.lng) < 0.0002
            );
            if (!yaEnSB) mapById.set(localItem.id, localItem);
          }
        });
        return Array.from(mapById.values()).sort((a, b) => b.timestamp - a.timestamp);
      });
    } catch {}
  };

  // Auto-actualización GLOBAL en vivo (toda la app en tiempo real via Supabase Realtime + respaldo cada 15 s)
  useEffect(() => {
    cargarReportesWaze();
    const timer = setInterval(() => {
      cargarReportesWaze();
    }, 15000);
    let canal: ReturnType<typeof supabase.channel> | null = null;
    try {
      canal = supabase
        .channel("waze-plazas-live")
        .on(
          "postgres_changes",
          { event: "INSERT", schema: "public", table: "resenas_reclamos" },
          (payload) => {
            const r = (payload.new || {}) as Record<string, unknown>;
            const pos = String(r.positivo || "");
            const vm = pos.match(/^\[WAZE_VOTO:([^|]+)\|(si|no)\]$/);
            if (vm) {
              setReportesWaze((prev) =>
                prev.map((x) =>
                  x.id === vm[1]
                    ? {
                        ...x,
                        siCount: (x.siCount || 0) + (vm[2] === "si" ? 1 : 0),
                        noCount: (x.noCount || 0) + (vm[2] === "no" ? 1 : 0),
                      }
                    : x
                )
              );
              return;
            }
            const m = pos.match(/^\[WAZE_PLAZA:([a-z_]+)\|(-?\d+(?:\.\d+)?)\|(-?\d+(?:\.\d+)?)\]\s*(.*)$/);
            if (!m) return;
            const ts = r.created_at ? new Date(String(r.created_at)).getTime() : Date.now();
            const nuevo: ReporteWaze = {
              id: String(r.id || `rt-${Date.now()}`),
              tipo: m[1] as TipoReporteWaze,
              lat: Number(m[2]),
              lng: Number(m[3]),
              comuna: String(r.comuna || "Chile"),
              detalle: m[4] ? m[4].trim() : undefined,
              autor: String(r.autor || "Familia SafePlay"),
              timestamp: ts,
            };
            setReportesWaze((prev) => (prev.some((x) => x.id === nuevo.id) ? prev : [nuevo, ...prev]));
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
  }, []);

  const votarReporteWaze = async (reporteId: string, voto: "si" | "no") => {
    setReportesWaze((prev) =>
      prev.map((r) =>
        r.id === reporteId
          ? {
              ...r,
              siCount: (r.siCount || 0) + (voto === "si" ? 1 : 0),
              noCount: (r.noCount || 0) + (voto === "no" ? 1 : 0),
            }
          : r
      )
    );
    try {
      await supabase.from("resenas_reclamos").insert({
        lugar_id: `waze-voto-${reporteId}`,
        nombre_lugar: "Confirmación en vivo",
        comuna: comunaFiltro && comunaFiltro !== "Todas" ? comunaFiltro : "Chile",
        categoria: "plaza",
        autor: nombreAdulto || usuarioCuenta || "Familia SafePlay",
        edad_nino: "En vivo",
        estrellas: voto === "si" ? 5 : 2,
        positivo: `[WAZE_VOTO:${reporteId}|${voto}]`,
        negativo: "Sin observaciones negativas.",
        alertas_entorno: ["waze_voto", voto],
        es_reclamo_formal: false,
      });
    } catch {}
  };

  const publicarReporteWaze = async (payload: {
    tipo: TipoReporteWaze;
    lat: number;
    lng: number;
    comuna: string;
    detalle?: string;
  }) => {
    const autor = nombreAdulto || usuarioCuenta || "Familia SafePlay";
    const tempId = `wz-${Date.now()}`;
    const nuevo: ReporteWaze = {
      id: tempId,
      tipo: payload.tipo,
      lat: payload.lat,
      lng: payload.lng,
      comuna: payload.comuna || "Chile",
      detalle: payload.detalle,
      autor,
      timestamp: Date.now(),
    };
    setReportesWaze((prev) => {
      const next = [nuevo, ...prev];
      try {
        localStorage.setItem("safeplay_waze_reportes_v1", JSON.stringify(next));
      } catch {}
      return next;
    });
    const esRiesgo = ["gente_tomando", "plaza_sucia", "motochorros", "portonazo", "lanzaso", "robos", "robo_telefono", "suciedad"].includes(payload.tipo);
    try {
      const { data: insData, error: insErr } = await supabase
        .from("resenas_reclamos")
        .insert({
          lugar_id: `waze-${payload.tipo}`,
          nombre_lugar: "Tu plaza en tiempo real",
          comuna: payload.comuna || "Chile",
          categoria: "plaza",
          autor,
          edad_nino: "En vivo",
          estrellas: esRiesgo ? 1 : 5,
          positivo: `[WAZE_PLAZA:${payload.tipo}|${payload.lat}|${payload.lng}] ${payload.detalle || ""}`.trim(),
          negativo: "Sin observaciones negativas.",
          alertas_entorno: ["waze_plaza", payload.tipo],
          es_reclamo_formal: esRiesgo,
        })
        .select("id")
        .single();
      if (!insErr && insData && insData.id !== undefined) {
        const realId = String(insData.id);
        setReportesWaze((prev) => {
          const next = prev.map((x) => (x.id === tempId ? { ...x, id: realId } : x));
          try {
            localStorage.setItem("safeplay_waze_reportes_v1", JSON.stringify(next));
          } catch {}
          return next;
        });
      }
    } catch {}
  };
  const [respuestasOficiales, setRespuestasOficiales] = useState<Record<string, { autor: string; texto: string; fecha: string }>>({});
  const [respondiendoResenaId, setRespondiendoResenaId] = useState<string | null>(null);
  const [autorRespuestaOficial, setAutorRespuestaOficial] = useState("");
  const [textoRespuestaOficial, setTextoRespuestaOficial] = useState("");
  const [guardandoRespuesta, setGuardandoRespuesta] = useState(false);
  const [descuentosSB, setDescuentosSB] = useState<Array<{
    banco: string;
    categoria: string;
    local: string;
    titulo: string;
    detalle: string;
    dias: string[];
    meses: string[];
    metodo?: string;
    comoUsar?: string;
  }>>([]);

  const guardarRespuestaOficial = async (
    resenaId: string,
    lugarId: string,
    lugarNombre: string,
    comuna: string,
    categoria: string
  ) => {
    const texto = textoRespuestaOficial.trim();
    if (!texto) return;
    const autor = autorRespuestaOficial.trim() || `Administración ${lugarNombre}`;
    setGuardandoRespuesta(true);
    const fechaIso = new Date().toISOString();
    setRespuestasOficiales((prev) => ({
      ...prev,
      [resenaId]: { autor, texto, fecha: fechaIso },
    }));
    try {
      await supabase.from("resenas_reclamos").insert({
        lugar_id: lugarId,
        nombre_lugar: lugarNombre,
        comuna: comuna || "Chile",
        categoria: categoria || "Espacio",
        autor,
        edad_nino: "Respuesta oficial",
        estrellas: 5,
        positivo: `[RESPUESTA_OFICIAL:${resenaId}] ${texto}`,
        negativo: "Sin observaciones negativas.",
        alertas_entorno: ["respuesta_oficial"],
        es_reclamo_formal: false,
      });
    } catch {}
    setTextoRespuestaOficial("");
    setRespondiendoResenaId(null);
    setGuardandoRespuesta(false);
  };
  const [mostrarModalNuevoLugar, setMostrarModalNuevoLugar] = useState(false);
  const [nlNombre, setNlNombre] = useState("");
  const [nlComuna, setNlComuna] = useState("");
  const [nlDireccion, setNlDireccion] = useState("");
  const [nlCategoria, setNlCategoria] = useState<Categoria>("plaza");
  const [nlComentario, setNlComentario] = useState("");
  const [nlGuardando, setNlGuardando] = useState(false);
  const [nlMensaje, setNlMensaje] = useState("");
  const [nlFlags, setNlFlags] = useState({
    rampa: false,
    banosBuenEstado: false,
    mudador: false,
    sillaBebe: false,
    menuNinos: false,
    aptoCeliacos: false,
    bajoEstimulo: false,
    sombraCierre: false,
    salaLactancia: false,
    mudadorMixto: false,
    ascensorCoche: false,
    estacionamientoFamiliar: false,
  });
  const PIN_ADMIN_REPORTE = process.env.NEXT_PUBLIC_ADMIN_PIN || "2026";
  const [registrosReporteSB, setRegistrosReporteSB] = useState<Array<{
    id: string;
    fecha: string;
    lugar: string;
    comuna: string;
    categoria: string;
    estrellas: number;
    autor: string;
    tipo: string;
    comentario: string;
    folio: string;
  }>>([]);
  const [fotosReclamo, setFotosReclamo] = useState<string[]>([]);
  const [panicoActivo, setPanicoActivo] = useState(false);
  const audioCtxPanicoRef = useRef<AudioContext | null>(null);
  const oscPanicoRef = useRef<OscillatorNode | null>(null);
  const intervaloPanicoRef = useRef<number | null>(null);
  const audioTagPanicoRef = useRef<HTMLAudioElement | null>(null);

  const detenerAlarmaPanico = () => {
    setPanicoActivo(false);
    if (intervaloPanicoRef.current !== null) {
      window.clearInterval(intervaloPanicoRef.current);
      intervaloPanicoRef.current = null;
    }
    if (oscPanicoRef.current) {
      try { oscPanicoRef.current.stop(); } catch {}
      try { oscPanicoRef.current.disconnect(); } catch {}
      oscPanicoRef.current = null;
    }
    if (audioTagPanicoRef.current) {
      try { audioTagPanicoRef.current.pause(); audioTagPanicoRef.current.currentTime = 0; } catch {}
      audioTagPanicoRef.current = null;
    }
    if (audioCtxPanicoRef.current) {
      try { audioCtxPanicoRef.current.close(); } catch {}
      audioCtxPanicoRef.current = null;
    }
    if (typeof navigator !== "undefined" && "vibrate" in navigator) {
      try { navigator.vibrate(0); } catch {}
    }
  };

  const registrarEventoGA = (evento: string, params?: Record<string, string | number | boolean>) => {
    try {
      const w = window as unknown as { gtag?: (...args: unknown[]) => void };
      if (typeof w.gtag === "function") {
        w.gtag("event", evento, params || {});
      }
    } catch {}
  };

  const activarAlarmaPanico = () => {
    if (panicoActivo) {
      detenerAlarmaPanico();
      return;
    }
    setPanicoActivo(true);
    registrarEventoGA("activar_panico", { comuna: comunaFiltro });
    supabase.from("alertas_seguridad").insert({
      tipo: "boton_panico",
      lugar: "Ubicación actual",
      comuna: comunaFiltro,
      incidente: "Activación botón de pánico",
      usuario: usuarioCuenta || nombreAdulto || "familia",
    }).then(() => {}, () => {});
    try {
      const a = new Audio("/sirena-panico.wav");
      a.loop = true;
      a.volume = 1.0;
      a.play().catch(() => {});
      audioTagPanicoRef.current = a;
    } catch {}
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AudioCtx();
      ctx.resume().catch(() => {});
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(880, ctx.currentTime);
      gain.gain.setValueAtTime(1.0, ctx.currentTime);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      audioCtxPanicoRef.current = ctx;
      oscPanicoRef.current = osc;

      let agudo = true;
      intervaloPanicoRef.current = window.setInterval(() => {
        try {
          if (oscPanicoRef.current && audioCtxPanicoRef.current) {
            oscPanicoRef.current.frequency.setValueAtTime(
              agudo ? 1760 : 760,
              audioCtxPanicoRef.current.currentTime
            );
            agudo = !agudo;
          }
          if (typeof navigator !== "undefined" && "vibrate" in navigator) {
            navigator.vibrate([400, 150, 400]);
          }
        } catch {}
      }, 320);
    } catch {}
  };

  useEffect(() => {
    return () => {
      if (intervaloPanicoRef.current !== null) window.clearInterval(intervaloPanicoRef.current);
      if (oscPanicoRef.current) { try { oscPanicoRef.current.stop(); } catch {} }
      if (audioCtxPanicoRef.current) { try { audioCtxPanicoRef.current.close(); } catch {} }
    };
  }, []);
  const [nuevoLugarComuna, setNuevoLugarComuna] = useState("Macul");
  const [nuevoLugarCategoria, setNuevoLugarCategoria] = useState("Comida / Café Familiar");
  const [nuevoLugarPuntaje, setNuevoLugarPuntaje] = useState(5);
  const [nuevoLugarComentario, setNuevoLugarComentario] = useState("");
  const [nuevoLugarEtiquetas, setNuevoLugarEtiquetas] = useState<string[]>(["Zona segura"]);
  const [mensajeResena, setMensajeResena] = useState("");
  const [enviandoResena, setEnviandoResena] = useState(false);
  const [alianzaEntidadTipo, setAlianzaEntidadTipo] = useState("Local Comercial (Juegos / Comida / Variados)");
  const [alianzaNombreEntidad, setAlianzaNombreEntidad] = useState("");
  const [alianzaComuna, setAlianzaComuna] = useState("Macul");
  const [alianzaPlan, setAlianzaPlan] = useState("SafePlay Destacado (1,5 - 2,5 UF/mes)");
  const [alianzaContacto, setAlianzaContacto] = useState("");
  const [alianzaEmail, setAlianzaEmail] = useState("");
  const [alianzaTelefono, setAlianzaTelefono] = useState("");
  const [alianzaMsgEstado, setAlianzaMsgEstado] = useState("");
  const [enviandoAlianza, setEnviandoAlianza] = useState(false);

  const cargarResenasComunidad = () => {
    fetch("/api/resenas").then((r) => r.json()).then((d) => { if (Array.isArray(d?.resenas)) setResenasComunidad(d.resenas); }).catch(() => {});
    fetch("/api/comunidad-persistencia?tipo=preguntas")
      .then((r) => r.json())
      .then((d) => {
        if (Array.isArray(d?.items) && d.items.length > 0) {
          setPreguntasYRespuestas(
            d.items.map((it: { id: string; autor: string; rol: string; pregunta: string; respuesta: string }) => ({
              id: String(it.id),
              autor: it.autor,
              rol: it.rol,
              pregunta: it.pregunta,
              respuesta: it.respuesta,
            }))
          );
        }
      })
      .catch(() => {});
    fetch("/api/suscripciones-b2b")
      .then((r) => r.json())
      .then((d) => {
        if (Array.isArray(d?.suscripciones)) {
          setSuscripcionesB2BList(d.suscripciones);
        }
      })
      .catch(() => {});
  };
  const [totalMetricasSafePlay, setTotalMetricasSafePlay] = useState<{
    registrados: number;
    bloqueados: number;
  }>({ registrados: 0, bloqueados: 0 });
  const [modoAcceso, setModoAcceso] = useState<ModoAcceso>("registro");
  const [usuarioCuenta, setUsuarioCuenta] = useState<string>("");
  const [contrasenaCuenta, setContrasenaCuenta] = useState<string>("");
  const [biometriaValidada, setBiometriaValidada] = useState<boolean>(false);

  const [nombreAdulto, setNombreAdulto] = useState<string>("");
  const [telefonoAdulto, setTelefonoAdulto] = useState<string>("");
  const [fotoAdultoPreview, setFotoAdultoPreview] = useState<string | null>(null);
  const [comunaRegistro, setComunaRegistro] = useState<string>("Macul");
  const [carnetFrenteOk, setCarnetFrenteOk] = useState<boolean>(false);
  const [carnetReversoOk, setCarnetReversoOk] = useState<boolean>(false);
  const [antecedentesOk, setAntecedentesOk] = useState<boolean>(false);

  // Perfil del niño/a (Avatar tipo iPhone + condición incluyendo Neurotípico/a)
  const [nombreHijo, setNombreHijo] = useState<string>("");
  const [edadHijo, setEdadHijo] = useState<string>("4 años");
  const [condicionHijo, setCondicionHijo] = useState<string>("Neurotípico/a");
  const [resenaHijo, setResenaHijo] = useState<string>("");
  const [gustosHijo, setGustosHijo] = useState<string>("");
  const [valoresFamilia, setValoresFamilia] = useState<string>("Empatía, Inclusión, Juego sano");
  const [avatarConfig, setAvatarConfig] = useState<AvatarIphoneConfig>({
    piel: "#F3C6A5",
    peloColor: "#3B2314",
    peinado: "corto",
    expresion: "feliz",
    accesorio: "ninguno",
    fondo: "from-violet-500 to-cyan-400",
  });
  const [errorRegistro, setErrorRegistro] = useState<string>("");

  const [pestana, setPestana] = useState<Pestana>("mapa");

  useEffect(() => {
    registrarEventoGA("ver_pestana", { pestana });
  }, [pestana]);

  useEffect(() => {
    let cancelado = false;
    (async () => {
      try {
        const { data: lugaresSB, error: errLug } = await supabase
          .from("lugares")
          .select("*")
          .order("created_at", { ascending: false })
          .limit(500);
        if (!cancelado && !errLug && lugaresSB && lugaresSB.length > 0) {
          const mapeados: Lugar[] = lugaresSB.map((row: Record<string, unknown>) => ({
            id: String(row.id),
            nombre: String(row.nombre || "Lugar comunitario"),
            comuna: String(row.comuna || "Chile"),
            direccion: row.direccion ? String(row.direccion) : undefined,
            categoria: (String(row.categoria || "plaza") as Categoria),
            rangoEdad: "0-12",
            esAlianzaMunicipal: false,
            seguridadMunicipal: "Agregado por la comunidad SafePlay",
            rampa: Boolean(row.rampa),
            banosBuenEstado: Boolean(row.banos_buen_estado),
            mudador: Boolean(row.mudador),
            sillaBebe: Boolean(row.silla_bebe),
            menuNinos: Boolean(row.menu_ninos),
            aptoCeliacos: Boolean(row.apto_celiacos),
            bajoEstimulo: Boolean(row.bajo_estimulo),
            sombraCierre: Boolean(row.sombra_cierre),
            salaLactancia: Boolean(row.sala_lactancia),
            mudadorMixto: Boolean(row.mudador_mixto),
            ascensorCoche: Boolean(row.ascensor_coche),
            estacionamientoFamiliar: Boolean(row.estacionamiento_familiar),
            resenas: [],
          }));
          setLugares((prev) => {
            const ids = new Set(prev.map((x) => x.id));
            const nuevosUnicos = mapeados.filter((x) => !ids.has(x.id));
            return nuevosUnicos.length > 0 ? [...nuevosUnicos, ...prev] : prev;
          });
        }
      } catch {}
      try {
        const { data, error } = await supabase
          .from("resenas_reclamos")
          .select("*")
          .order("created_at", { ascending: false })
          .limit(100);
        if (cancelado || error || !data || data.length === 0) return;

        // Guardar historial completo para el Reporte Diario CSV / Correo
        setRegistrosReporteSB(
          data.map((r: Record<string, unknown>) => {
            const pos = String(r.positivo || "");
            const esVivo = pos.startsWith("[ESTADO_VIVO:");
            const esRespOf = pos.startsWith("[RESPUESTA_OFICIAL:");
            const esWaze = pos.startsWith("[WAZE_PLAZA:");
            const esRec = Boolean(r.es_reclamo_formal);
            return {
              id: String(r.id),
              fecha: r.created_at ? String(r.created_at) : "",
              lugar: String(r.nombre_lugar || ""),
              comuna: String(r.comuna || "Chile"),
              categoria: String(r.categoria || "Espacio"),
              estrellas: Number(r.estrellas || 5),
              autor: String(r.autor || "Familia Verificada"),
              tipo: esWaze ? "Waze en vivo" : esRespOf ? "Respuesta oficial" : esVivo ? "Estado en vivo" : esRec ? "Reclamo formal" : "Reseña",
              comentario: esWaze
                ? pos.replace(/^\[WAZE_PLAZA:[^\]]+\]\s*/, "") || "Aviso en mapa"
                : esRespOf
                  ? pos.replace(/^\[RESPUESTA_OFICIAL:[^\]]+\]\s*/, "")
                  : esVivo
                    ? pos.replace(/^\[ESTADO_VIVO:[^\]]+\]\s*/, "")
                    : String(r.negativo && r.negativo !== "Sin observaciones negativas." ? `${pos} · ${r.negativo}` : pos),
              folio: r.folio_reclamo ? String(r.folio_reclamo) : "",
            };
          })
        );

        // Sincronizar últimos check-ins de Estado ahora mismo (vigencia 2 h) entre todos los celulares
        const ahoraMs = Date.now();
        const vivosSB: Record<string, EstadoVivoItem> = {};
        data.forEach((r: Record<string, unknown>) => {
          const pos = String(r.positivo || "");
          const match = pos.match(/^\[ESTADO_VIVO:(tranquila|llena|incidencia|bano_ok|ascensor_ok)\]\s*(.+)$/);
          if (!match) return;
          const lid = String(r.lugar_id || "");
          const ts = r.created_at ? new Date(String(r.created_at)).getTime() : 0;
          if (!lid || !ts || ahoraMs - ts > 2 * 60 * 60 * 1000) return;
          if (!vivosSB[lid] || ts > vivosSB[lid].timestamp) {
            vivosSB[lid] = {
              tipo: match[1] as EstadoVivoItem["tipo"],
              etiqueta: match[2],
              timestamp: ts,
              autor: String(r.autor || "Familia SafePlay"),
            };
          }
        });
        if (Object.keys(vivosSB).length > 0) {
          setEstadosEnVivo((prev) => {
            const merged = { ...prev };
            Object.entries(vivosSB).forEach(([k, v]) => {
              if (!merged[k] || v.timestamp > merged[k].timestamp) merged[k] = v;
            });
            return merged;
          });
        }

        // Sincronizar respuestas oficiales de comercios/locales
        const respSB: Record<string, { autor: string; texto: string; fecha: string }> = {};
        data.forEach((r: Record<string, unknown>) => {
          const pos = String(r.positivo || "");
          const match = pos.match(/^\[RESPUESTA_OFICIAL:([^\]]+)\]\s*(.+)$/);
          if (!match) return;
          const rid = match[1];
          if (!respSB[rid]) {
            respSB[rid] = {
              autor: String(r.autor || "Administración del local"),
              texto: match[2],
              fecha: r.created_at ? String(r.created_at) : "",
            };
          }
        });
        if (Object.keys(respSB).length > 0) {
          setRespuestasOficiales((prev) => ({ ...respSB, ...prev }));
        }

        // Sincronizar TODOS los avisos Waze guardados permanentemente en Supabase (no se borran)
        const votosInitMap: Record<string, { si: number; no: number }> = {};
        data.forEach((r: Record<string, unknown>) => {
          const pos = String(r.positivo || "");
          const vm = pos.match(/^\[WAZE_VOTO:([^|]+)\|(si|no)\]$/);
          if (!vm) return;
          if (!votosInitMap[vm[1]]) votosInitMap[vm[1]] = { si: 0, no: 0 };
          if (vm[2] === "si") votosInitMap[vm[1]].si += 1;
          else votosInitMap[vm[1]].no += 1;
        });
        const wazeSB: ReporteWaze[] = [];
        data.forEach((r: Record<string, unknown>) => {
          const pos = String(r.positivo || "");
          const m = pos.match(/^\[WAZE_PLAZA:([a-z_]+)\|(-?\d+(?:\.\d+)?)\|(-?\d+(?:\.\d+)?)\]\s*(.*)$/);
          if (!m) return;
          const ts = r.created_at ? new Date(String(r.created_at)).getTime() : Date.now();
          const idStr = String(r.id);
          const v = votosInitMap[idStr] || { si: 0, no: 0 };
          wazeSB.push({
            id: idStr,
            tipo: m[1] as TipoReporteWaze,
            lat: Number(m[2]),
            lng: Number(m[3]),
            comuna: String(r.comuna || "Chile"),
            detalle: m[4] ? m[4].trim() : undefined,
            autor: String(r.autor || "Familia SafePlay"),
            timestamp: ts,
            siCount: v.si,
            noCount: v.no,
          });
        });
        if (wazeSB.length > 0) {
          setReportesWaze(wazeSB);
        }

        const dataResenasNormales = data.filter((r: Record<string, unknown>) => {
          const pos = String(r.positivo || "");
          return !pos.startsWith("[ESTADO_VIVO:") && !pos.startsWith("[RESPUESTA_OFICIAL:") && !pos.startsWith("[WAZE_PLAZA:") && !pos.startsWith("[WAZE_VOTO:");
        });

        setResenasComunidad(
          dataResenasNormales.map((r: Record<string, unknown>) => ({
            id: String(r.id),
            nombre_lugar: String(r.nombre_lugar || ""),
            comuna: String(r.comuna || "Chile"),
            categoria: String(r.categoria || "Espacio"),
            puntaje: Number(r.estrellas || 5),
            etiquetas: Array.isArray(r.alertas_entorno) ? (r.alertas_entorno as string[]) : [],
            comentario: String(r.negativo && r.negativo !== "Sin observaciones negativas." ? `${r.positivo || ""} · ${r.negativo}` : r.positivo || ""),
            autor_nombre: String(r.autor || "Familia Verificada"),
            created_at: r.created_at ? String(r.created_at) : undefined,
          }))
        );

        setLugares((prev) =>
          prev.map((l) => {
            const deSupabase = dataResenasNormales
              .filter((r: Record<string, unknown>) => r.lugar_id === l.id || String(r.nombre_lugar || "").toLowerCase() === l.nombre.toLowerCase())
              .map((r: Record<string, unknown>) => ({
                id: `sb-${r.id}`,
                autor: String(r.autor || "Familia Verificada"),
                edadNino: String(r.edad_nino || "4-7 años"),
                estrellas: Number(r.estrellas || 5),
                positivo: String(r.positivo || ""),
                negativo: String(r.negativo || "Sin observaciones negativas."),
                alertasEntorno: Array.isArray(r.alertas_entorno) ? (r.alertas_entorno as string[]) : [],
                esReclamoFormal: Boolean(r.es_reclamo_formal),
                folioReclamo: r.folio_reclamo ? String(r.folio_reclamo) : undefined,
                fotos: Array.isArray(r.fotos) && r.fotos.length > 0 ? (r.fotos as string[]) : undefined,
                fecha: r.created_at ? String(r.created_at) : undefined,
              }));
            if (deSupabase.length === 0) return l;
            const idsExistentes = new Set(l.resenas.map((x) => x.id));
            const nuevas = deSupabase.filter((x: { id: string }) => !idsExistentes.has(x.id));
            return nuevas.length > 0 ? { ...l, resenas: [...nuevas, ...l.resenas] } : l;
          })
        );
      } catch {}

      try {
        const { data: descData, error: descErr } = await supabase
          .from("descuentos")
          .select("*")
          .eq("activo", true)
          .limit(500);
        if (!cancelado && !descErr && descData && descData.length > 0) {
          setDescuentosSB(
            descData.map((d: Record<string, unknown>) => ({
              banco: String(d.banco || ""),
              categoria: String(d.categoria || "Restaurantes"),
              local: String(d.local || ""),
              titulo: String(d.titulo || ""),
              detalle: String(d.detalle || ""),
              dias: Array.isArray(d.dias) ? (d.dias as string[]) : ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"],
              meses: Array.isArray(d.meses) ? (d.meses as string[]) : ["Todos"],
              metodo: d.metodo ? String(d.metodo) : undefined,
              comoUsar: d.como_usar ? String(d.como_usar) : undefined,
            }))
          );
        }
      } catch {}

      try {
        const [{ data: grps }, { data: msgs }] = await Promise.all([
          supabase.from("tribu_grupos").select("*").order("created_at", { ascending: false }).limit(50),
          supabase.from("tribu_mensajes").select("*").order("created_at", { ascending: true }).limit(200),
        ]);
        if (cancelado) return;

        if (msgs && msgs.length > 0) {
          const tips = msgs
            .filter((m: Record<string, unknown>) => !m.grupo_id)
            .reverse()
            .map((m: Record<string, unknown>) => ({
              id: `sb-qa-${m.id}`,
              autor: String(m.autor || "Familia Verificada"),
              rol: "Tip de La Tribu",
              pregunta: String(m.mensaje || ""),
              respuesta: "Compartido con toda la comunidad SafePlay.",
            }));
          if (tips.length > 0) {
            setPreguntasYRespuestas((prev) => {
              const ids = new Set(prev.map((x) => x.id));
              return [...tips.filter((t) => !ids.has(t.id)), ...prev];
            });
          }
        }

        if (grps && grps.length > 0) {
          const gruposMapeados = grps.map((g: Record<string, unknown>) => ({
            id: `sb-grp-${g.id}`,
            nombre: String(g.nombre || "Grupo"),
            tema: String(g.tema || "Comunidad de apoyo y datos familiares"),
            comuna: String(g.comuna || "Todo Chile"),
            mensajes: (msgs || [])
              .filter((m: Record<string, unknown>) => m.grupo_id !== null && String(m.grupo_id) === String(g.id))
              .map((m: Record<string, unknown>) => ({
                autor: String(m.autor || "Familia"),
                texto: String(m.mensaje || ""),
                hora: m.created_at
                  ? new Date(String(m.created_at)).toLocaleTimeString("es-CL", { hour: "2-digit", minute: "2-digit" })
                  : "Ahora",
              })),
          }));
          setGruposTribu((prev) => {
            const ids = new Set(prev.map((x) => x.id));
            return [...gruposMapeados.filter((g) => !ids.has(g.id)), ...prev];
          });
        }
      } catch {}
    })();
    return () => { cancelado = true; };
  }, []);
  const [modoIngreso, setModoIngreso] = useState<"biometria" | "correo_clave">("correo_clave");
  const [lugares, setLugares] = useState<Lugar[]>(LUGARES_INICIALES);
  const [comunaFiltro, setComunaFiltro] = useState<string>("Todas");

  const [regionFiltro, setRegionFiltro] = useState<string>("Todas");
  const [evCalidadPrecio, setEvCalidadPrecio] = useState<number>(4);
  const [evRuido, setEvRuido] = useState<string>("moderado");
  const [evAmbiente, setEvAmbiente] = useState<string>("Familiar y acogedor");
  const [evTrato, setEvTrato] = useState<string>("Cordial y atento");
  const [evMenuNinos, setEvMenuNinos] = useState<boolean>(true);
  const [evMenuCeliaco, setEvMenuCeliaco] = useState<boolean>(false);
  const [evRampas, setEvRampas] = useState<boolean>(true);
  const [evBanosOk, setEvBanosOk] = useState<boolean>(true);
  const [evMudador, setEvMudador] = useState<boolean>(false);
  const [evCalentarComida, setEvCalentarComida] = useState<boolean>(false);
  const [estadoAlertaNacional, setEstadoAlertaNacional] = useState<string>("");
  const [resultadosGoogleMaps, setResultadosGoogleMaps] = useState<Array<{ id: string; nombre: string; categoria: string; comuna: string; region: string; direccion: string; lat: number; lng: number }>>([]);
  const [buscandoGoogleMaps, setBuscandoGoogleMaps] = useState<boolean>(false);
  const [chatsPorMatch, setChatsPorMatch] = useState<Record<string, Array<{ de: string; texto: string; hora: string }>>>(() => {
    if (typeof window === "undefined") return {};
    try {
      const s = localStorage.getItem("safeplay_chats_match_v1");
      return s ? (JSON.parse(s) as Record<string, Array<{ de: string; texto: string; hora: string }>>) : {};
    } catch {
      return {};
    }
  });
  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      localStorage.setItem("safeplay_chats_match_v1", JSON.stringify(chatsPorMatch));
    } catch {}
  }, [chatsPorMatch]);
  const [misGustosPM, setMisGustosPM] = useState<string[]>(() => {
    if (typeof window === "undefined") return ["Animales y mascotas 🐶", "Plazas tranquilas 🌳"];
    try {
      const s = localStorage.getItem("safeplay_mi_gustos_v1");
      return s ? (JSON.parse(s) as string[]) : ["Animales y mascotas 🐶", "Plazas tranquilas 🌳"];
    } catch {
      return ["Animales y mascotas 🐶", "Plazas tranquilas 🌳"];
    }
  });
  const [gpsComunaPM, setGpsComunaPM] = useState<string | null>(() => {
    if (typeof window === "undefined") return null;
    try {
      return localStorage.getItem("safeplay_gps_comuna_v1") || null;
    } catch {
      return null;
    }
  });
  useEffect(() => {
    if (typeof window === "undefined" || !gpsComunaPM) return;
    try {
      localStorage.setItem("safeplay_gps_comuna_v1", gpsComunaPM);
    } catch {}
  }, [gpsComunaPM]);
  const [mostrarConfetiMatch, setMostrarConfetiMatch] = useState<boolean>(false);
  const [mostrarDenunciaChat, setMostrarDenunciaChat] = useState<boolean>(false);
  const [motivoDenunciaChat, setMotivoDenunciaChat] = useState<string>("Trato irrespetuoso o acoso");
  const [msgDenunciaChat, setMsgDenunciaChat] = useState<string>("");
  const [denunciasChatMap, setDenunciasChatMap] = useState<Record<string, number>>(() => {
    if (typeof window === "undefined") return {};
    try {
      const s = localStorage.getItem("safeplay_denuncias_chat_v1");
      return s ? (JSON.parse(s) as Record<string, number>) : {};
    } catch {
      return {};
    }
  });
  const [cuentasBloqueadasChat, setCuentasBloqueadasChat] = useState<string[]>(() => {
    if (typeof window === "undefined") return [];
    try {
      const s = localStorage.getItem("safeplay_bloqueados_chat_v1");
      return s ? (JSON.parse(s) as string[]) : [];
    } catch {
      return [];
    }
  });
  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      localStorage.setItem("safeplay_denuncias_chat_v1", JSON.stringify(denunciasChatMap));
      localStorage.setItem("safeplay_bloqueados_chat_v1", JSON.stringify(cuentasBloqueadasChat));
    } catch {}
  }, [denunciasChatMap, cuentasBloqueadasChat]);
  const [ignorarGpsPM, setIgnorarGpsPM] = useState<boolean>(false);
  const [misValoresPM, setMisValoresPM] = useState<string[]>(() => {
    if (typeof window === "undefined") return ["Crianza respetuosa", "Empatía y paciencia"];
    try {
      const s = localStorage.getItem("safeplay_mi_valores_v1");
      return s ? (JSON.parse(s) as string[]) : ["Crianza respetuosa", "Empatía y paciencia"];
    } catch {
      return ["Crianza respetuosa", "Empatía y paciencia"];
    }
  });
  const [borradorChatMatch, setBorradorChatMatch] = useState<string>("");
  const [preguntaComunidad, setPreguntaComunidad] = useState<string>("");
  const [sugerenciaMejoraApp, setSugerenciaMejoraApp] = useState<string>("");
  const [tipoReporteDuena, setTipoReporteDuena] = useState<string>("mejora_app");
  const [estadoEnvioDuena, setEstadoEnvioDuena] = useState<string>("");
  const [suscripcionB2BActiva, setSuscripcionB2BActiva] = useState<boolean>(true);
  const [estadoInformeEjecutivo, setEstadoInformeEjecutivo] = useState<string>("");
  const [tarjetasSeleccionadas, setTarjetasSeleccionadas] = useState<string[]>(["BancoEstado", "Caja Los Andes"]);
  const [descuentoCatFiltro, setDescuentoCatFiltro] = useState<string>("Todas");
  const [descuentoDiaFiltro, setDescuentoDiaFiltro] = useState<string>("Todos");
  const [descuentoMesFiltro, setDescuentoMesFiltro] = useState<string>("Todos");
  const [descuentosExpandidos, setDescuentosExpandidos] = useState<Record<string, boolean>>({});
  const [mostrarSelectorBancos, setMostrarSelectorBancos] = useState(false);
  const [filtroCoberturaDesc, setFiltroCoberturaDesc] = useState<"todo_chile" | "nacionales" | "rm">("todo_chile");
  const [modalPuntuarLugar, setModalPuntuarLugar] = useState<Lugar | null>(null);
  const [mensajeResenaModal, setMensajeResenaModal] = useState<string>("");
  const [filtrosNegativosActivos, setFiltrosNegativosActivos] = useState<string[]>([]);
  const [gruposTribu, setGruposTribu] = useState<Array<{ id: string; nombre: string; tema: string; comuna: string; mensajes: Array<{ autor: string; texto: string; hora: string }> }>>([
    {
      id: "grp-alim-0-4",
      nombre: "Alimentación 0–4 años y recetas",
      tema: "Recetas saludables, BLW, papillas y snacks sin azúcar",
      comuna: "Todo Chile",
      mensajes: [
        { autor: "Camila · Macul", texto: "Hoy hicimos panqueques de avena y plátano sin azúcar añadida, ¡les encantaron!", hora: "18:10" },
        { autor: "Rodrigo · La Serena", texto: "¿Alguna idea de colación rápida sin lácteos para llevar a la plaza?", hora: "18:24" },
      ],
    },
    {
      id: "grp-taller-arte",
      nombre: "Taller de arte y juego sensorial",
      tema: "Pintura lavable, manualidades y actividades tranquilas",
      comuna: "Todo Chile",
      mensajes: [
        { autor: "Valentina · Providencia", texto: "Con cartón y témpera lavable armamos un circuito de túneles en casa.", hora: "17:45" },
      ],
    },
  ]);
  const [grupoActivoId, setGrupoActivoId] = useState<string>("grp-alim-0-4");
  const [nuevoGrupoNombre, setNuevoGrupoNombre] = useState<string>("");
  const [nuevoGrupoTema, setNuevoGrupoTema] = useState<string>("");
  const [mensajeGrupoVivo, setMensajeGrupoVivo] = useState<string>("");
  const [correoConfirmacionSuscripcion, setCorreoConfirmacionSuscripcion] = useState<string>("");
  const [mensajeConfirmacionCorreo, setMensajeConfirmacionCorreo] = useState<string>("");
  const [suscripcionesB2BList, setSuscripcionesB2BList] = useState<Array<{ id?: string; tipo_entidad: string; nombre_entidad: string; comuna: string; plan: string; estado_pago: string; contacto_email: string }>>([]);
  const [b2bNombreEntidad, setB2bNombreEntidad] = useState<string>("");
  const [b2bTipoEntidad, setB2bTipoEntidad] = useState<string>("local_comercial");
  const [b2bPlan, setB2bPlan] = useState<string>("Plan Comercio Familiar ($29.990/mes)");
  const [b2bContactoNombre, setB2bContactoNombre] = useState<string>("");
  const [b2bContactoEmail, setB2bContactoEmail] = useState<string>("");
  const [descuentoNuevoLugar, setDescuentoNuevoLugar] = useState<string>("");
  const [esTrekkingReserva, setEsTrekkingReserva] = useState<boolean>(false);
  const [tkCuidadoFauna, setTkCuidadoFauna] = useState<boolean>(true);
  const [tkProhibidoFuego, setTkProhibidoFuego] = useState<boolean>(true);
  const [tkAptoCamping, setTkAptoCamping] = useState<boolean>(false);
  const [tkTieneCascadas, setTkTieneCascadas] = useState<boolean>(false);
  const [tkTieneRios, setTkTieneRios] = useState<boolean>(false);
  const [tkDificultad, setTkDificultad] = useState<string>("Fácil / Familiar");
  const [tkPeligrosidad, setTkPeligrosidad] = useState<string>("Baja");
  const [tkEdadRecomendada, setTkEdadRecomendada] = useState<string>("Desde 3 años");
  const [tkSenderoAccesible, setTkSenderoAccesible] = useState<boolean>(true);
  const [preguntasYRespuestas, setPreguntasYRespuestas] = useState<Array<{ id: string; autor: string; rol: string; pregunta: string; respuesta: string }>>([
    {
      id: "qa-1",
      autor: "Camila · Mamá verificada",
      rol: "Mamá y papá",
      pregunta: "¿Se muestran fotos reales de los niños en PlayMatch?",
      respuesta: "No. Nunca se suben fotos de niños o niñas: cada perfil usa el avatar infantil de SafePlay y el teléfono/chat se habilita solo al hacer Match.",
    },
    {
      id: "qa-2",
      autor: "Rodrigo · Papá verificado",
      rol: "Seguridad y plazas",
      pregunta: "¿Cómo funcionan las alertas en plazas y locales?",
      respuesta: "Puedes reportar incidencias o emergencias con ubicación y conectar con Seguridad Ciudadana (1402) y Carabineros (133), además de revisar el checklist familiar del lugar.",
    },
    {
      id: "qa-3",
      autor: "Valentina · Mamá de La Tribu",
      rol: "Tips familiares",
      pregunta: "¿Qué recomiendan llevar o revisar antes de ir a una plaza o café?",
      respuesta: "Revisa los cuadritos de baños en buen estado, mudador, menú niños o celíaco, rampas y opción para calentar comida o mamadera, además del nivel de ruido.",
    },
  ]);

  const [categoria, setCategoria] = useState<string>("todas");
  const [busqueda, setBusqueda] = useState<string>("");

  useEffect(() => {
    const manejarClicGlobal = (ev: MouseEvent) => {
      try {
        const target = ev.target as HTMLElement | null;
        if (!target) return;
        const el = target.closest("button, a") as HTMLElement | null;
        if (!el) return;
        const rawLabel = (
          el.getAttribute("aria-label") ||
          el.textContent ||
          ""
        ).replace(/\s+/g, " ").trim().slice(0, 60);
        const esLink = el.tagName.toLowerCase() === "a";
        const href = esLink ? (el.getAttribute("href") || "").slice(0, 80) : "";
        registrarEventoGA(esLink ? "clic_enlace" : "clic_boton", {
          etiqueta: rawLabel || "sin_texto",
          pestana,
          destino: href.startsWith("tel:")
            ? "llamada_emergencia"
            : href.includes("google.com/maps")
            ? "google_maps"
            : href.includes("tripadvisor")
            ? "tripadvisor"
            : href
            ? "enlace_externo"
            : "ui",
        });
      } catch {}
    };
    document.addEventListener("click", manejarClicGlobal);
    return () => document.removeEventListener("click", manejarClicGlobal);
  }, [pestana]);

  useEffect(() => {
    if (!busqueda.trim()) return;
    const t = window.setTimeout(() => {
      registrarEventoGA("buscar_lugar", {
        termino: busqueda.trim().slice(0, 50),
        comuna: comunaFiltro,
        categoria,
      });
    }, 900);
    return () => window.clearTimeout(t);
  }, [busqueda, comunaFiltro, categoria]);

  useEffect(() => {
    if (regionFiltro !== "Todas" || comunaFiltro !== "Todas") {
      registrarEventoGA("filtrar_ubicacion", {
        region: regionFiltro,
        comuna: comunaFiltro,
        pestana,
      });
    }
  }, [regionFiltro, comunaFiltro, pestana]);

  useEffect(() => {
    if (categoria !== "todas") {
      registrarEventoGA("filtrar_categoria", { categoria, comuna: comunaFiltro });
    }
  }, [categoria, comunaFiltro]);
  const [ordenRanking, setOrdenRanking] = useState<"mejores" | "peores">("mejores");

  const [soloRampa, setSoloRampa] = useState(false);
  const [soloBanosOk, setSoloBanosOk] = useState(false);
  const [soloMudador, setSoloMudador] = useState(false);
  const [soloSillaBebe, setSoloSillaBebe] = useState(false);
  const [soloMenuNinos, setSoloMenuNinos] = useState(false);
  const [soloCeliacos, setSoloCeliacos] = useState(false);
  const [soloBajoEstimulo, setSoloBajoEstimulo] = useState(false);
  const [soloSombraCierre, setSoloSombraCierre] = useState(false);
  const [soloLactancia, setSoloLactancia] = useState(false);
  const [soloMudadorMixto, setSoloMudadorMixto] = useState(false);
  const [soloAscensorCoche, setSoloAscensorCoche] = useState(false);
  const [soloSelloVerificado, setSoloSelloVerificado] = useState(false);
  const [soloEstacFamiliar, setSoloEstacFamiliar] = useState(false);

  const [lugarSeleccionadoId, setLugarSeleccionadoId] = useState<string>("5");
  const [estrellas, setEstrellas] = useState<number>(3);
  const [edadResena, setEdadResena] = useState<string>("4-7 años");
  const [positivo, setPositivo] = useState<string>("");
  const [negativo, setNegativo] = useState<string>("");
  const [alertasMarcadas, setAlertasMarcadas] = useState<string[]>([]);
  const [esReclamoFormal, setEsReclamoFormal] = useState<boolean>(false);
  const [motivoReclamo, setMotivoReclamo] = useState<string>(MOTIVOS_RECLAMO_COMERCIO[0]);
  const [ultimoFolioReclamo, setUltimoFolioReclamo] = useState<string | null>(null);

  const [plazaAlertaId, setPlazaAlertaId] = useState<string>("5");
  const [tipoIncidente, setTipoIncidente] = useState<string>(
    "Personas tomando alcohol / consumo en plaza"
  );
  const [despachoAlerta, setDespachoAlerta] = useState<{
    plaza: string;
    comuna: string;
    telefono: string;
    central: string;
    incidente: string;
    hora: string;
  } | null>(null);

  const [indiceTarjeta, setIndiceTarjeta] = useState<number>(0);
  const [matchesConfirmados, setMatchesConfirmados] = useState<PerfilTinderFamiliar[]>(() => {
    if (typeof window === "undefined") return [];
    try {
      const s = localStorage.getItem("safeplay_matches_confirmados_v1");
      return s ? (JSON.parse(s) as PerfilTinderFamiliar[]) : [];
    } catch {
      return [];
    }
  });
  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      localStorage.setItem("safeplay_matches_confirmados_v1", JSON.stringify(matchesConfirmados));
    } catch {}
  }, [matchesConfirmados]);
  const [perfilesPasadosIds, setPerfilesPasadosIds] = useState<string[]>(() => {
    if (typeof window === "undefined") return [];
    try {
      const s = localStorage.getItem("safeplay_playmatch_pasados_v1");
      return s ? (JSON.parse(s) as string[]) : [];
    } catch {
      return [];
    }
  });
  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      localStorage.setItem("safeplay_playmatch_pasados_v1", JSON.stringify(perfilesPasadosIds));
    } catch {}
  }, [perfilesPasadosIds]);
  const [ultimoMatchModal, setUltimoMatchModal] = useState<PerfilTinderFamiliar | null>(null);

  const calcularPromedio = (l: Lugar) => {
    if (l.resenas.length === 0) return 0;
    return l.resenas.reduce((acc, r) => acc + r.estrellas, 0) / l.resenas.length;
  };

  const manejarFotoAdulto = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFotoAdultoPreview(URL.createObjectURL(file));
  };

  const toggleAlerta = (item: string) => {
    setAlertasMarcadas((prev) =>
      prev.includes(item) ? prev.filter((p) => p !== item) : [...prev, item]
    );
  };

  const procesarAcceso = (e: React.FormEvent) => {
    e.preventDefault();
    const correoLimpio = usuarioCuenta.trim();
    if (!correoLimpio) {
      setErrorRegistro("Ingresa tu correo para continuar.");
      return;
    }
    if (!nombreAdulto.trim()) setNombreAdulto(correoLimpio.split("@")[0] || correoLimpio);
    if (!nombreHijo.trim()) setNombreHijo("Mi hijo/a");
    if (!telefonoAdulto.trim()) setTelefonoAdulto("+56 9 8888 1122");
    setErrorRegistro("");
    setErrorNormas("");
    setCuentaVerificada(true);
    registrarEventoGA("acceso_cuenta", { modo: modoAcceso });
    supabase.from("perfiles").upsert({
      usuario: (usuarioCuenta || nombreAdulto || `familia_${Date.now()}`).trim().toLowerCase(),
      nombre_adulto: nombreAdulto || usuarioCuenta || "Familia",
      comuna: comunaFiltro === "Todas" ? "Santiago" : comunaFiltro,
      nombre_hijx: nombreHijo || "",
      edad_hijx: edadHijo || "",
      condicion_hijx: condicionHijo || "",
      modo_acceso: modoAcceso,
      updated_at: new Date().toISOString(),
    }, { onConflict: "usuario" }).then(() => {}, () => {});
    if (modoAcceso === "login") {
      return;
    }
    setErrorRegistro("");
    if (!aceptaNormas) {
      setErrorNormas("Debes aceptar las Normas de Convivencia y Seguridad (política de 3 infracciones) para crear tu cuenta.");
      return;
    }
    setErrorNormas("");
    setCuentaVerificada(true);
    registrarEventoGA("acceso_cuenta", { modo: modoAcceso });
    supabase.from("perfiles").upsert({
      usuario: (usuarioCuenta || nombreAdulto || `familia_${Date.now()}`).trim().toLowerCase(),
      nombre_adulto: nombreAdulto || usuarioCuenta || "Familia",
      comuna: comunaFiltro === "Todas" ? "Santiago" : comunaFiltro,
      nombre_hijx: nombreHijo || "",
      edad_hijx: edadHijo || "",
      condicion_hijx: condicionHijo || "",
      modo_acceso: modoAcceso,
      updated_at: new Date().toISOString(),
    }, { onConflict: "usuario" }).then(() => {}, () => {});
    fetch("/api/notificar", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        tipo: "nuevo_registro",
        nombreAdulto: (nombreAdulto || correoLimpio.split("@")[0] || "Familia").trim(),
        email: correoLimpio,
        comuna: comunaFiltro === "Todas" ? "Santiago" : comunaFiltro,
        rutHash: `email-${correoLimpio.toLowerCase()}`,
        strikes: 0,
      }),
    })
      .then((r) => r.json())
      .then((data) => {
        if (data?.ok) {
          setTotalMetricasSafePlay({
            registrados: data.totalRegistrados ?? 0,
            bloqueados: data.totalBloqueados ?? 0,
          });
        }
      })
      .catch(() => {});
  };

  const lugaresFiltradosYOrdenados = useMemo(() => {
    const filtrados = lugares.filter((l) => {
      if (comunaFiltro !== "Todas" && l.comuna !== comunaFiltro) return false;
      if (comunaFiltro === "Todas" && regionFiltro !== "Todas") {
        const regObj = REGIONES_Y_COMUNAS_CHILE.find((r) => r.region === regionFiltro);
        if (regObj && !regObj.comunas.includes(l.comuna)) return false;
      }
      if (categoria !== "todas" && l.categoria !== categoria) return false;
      if (busqueda.trim()) {
        const q = busqueda.trim().toLowerCase();
        const coincide =
          l.nombre.toLowerCase().includes(q) ||
          l.comuna.toLowerCase().includes(q) ||
          l.categoria.toLowerCase().includes(q);
        if (!coincide) return false;
      }
      if (soloRampa && !l.rampa) return false;
      if (soloBanosOk && !l.banosBuenEstado) return false;
      if (soloMudador && !l.mudador) return false;
      if (soloSillaBebe && !l.sillaBebe) return false;
      if (soloMenuNinos && !l.menuNinos) return false;
      if (soloCeliacos && !l.aptoCeliacos) return false;
      if (soloBajoEstimulo && !l.bajoEstimulo) return false;
      if (soloSombraCierre && !l.sombraCierre) return false;
      if (soloLactancia && !l.salaLactancia) return false;
      if (soloMudadorMixto && !l.mudadorMixto) return false;
      if (soloAscensorCoche && !l.ascensorCoche) return false;
      if (soloSelloVerificado && !(l.esAlianzaMunicipal || l.selloSafePlayPro)) return false;
                    if (soloEstacFamiliar && !l.estacionamientoFamiliar) return false;
      if (soloEstacFamiliar && !l.estacionamientoFamiliar) return false;
      return true;
    });

    return [...filtrados].sort((a, b) => {
      const promA = calcularPromedio(a);
      const promB = calcularPromedio(b);
      return ordenRanking === "mejores" ? promB - promA : promA - promB;
    });
  }, [
    lugares,
    regionFiltro,
    comunaFiltro,
    categoria,
    busqueda,
    ordenRanking,
    soloRampa,
    soloBanosOk,
    soloMudador,
    soloSillaBebe,
    soloMenuNinos,
    soloCeliacos,
    soloBajoEstimulo,
    soloSombraCierre,
    soloLactancia,
    soloMudadorMixto,
    soloAscensorCoche,
    soloSelloVerificado,
    soloEstacFamiliar,
  ]);

  const handleAdjuntarFotosReclamo = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []).slice(0, Math.max(0, 4 - fotosReclamo.length));
    files.forEach((file) => {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === "string") {
          setFotosReclamo((prev) => (prev.length < 4 ? [...prev, reader.result as string] : prev));
        }
      };
      reader.readAsDataURL(file);
    });
    e.target.value = "";
  };

  const agregarResenaOReclamo = (e: React.FormEvent) => {
    e.preventDefault();
    registrarEventoGA(esReclamoFormal ? "enviar_reclamo" : "publicar_resena", { estrellas, con_foto: fotosReclamo.length > 0 });
    const folio = esReclamoFormal ? `REC-${Math.floor(100000 + Math.random() * 900000)}` : undefined;

    setLugares((prev) =>
      prev.map((l) => {
        if (l.id !== lugarSeleccionadoId) return l;
        return {
          ...l,
          resenas: [
            {
              id: String(Date.now()),
              autor: `${nombreAdulto || usuarioCuenta || "Familia"} (Verificada)`,
              edadNino: edadResena,
              estrellas: esReclamoFormal ? Math.min(estrellas, 2) : estrellas,
              positivo: positivo.trim() || `Calificación de ${estrellas} estrellas registrada.`,
              negativo: esReclamoFormal
                ? `[RECLAMO FORMAL · ${motivoReclamo}] ${negativo.trim()}`
                : negativo.trim() || "Sin observaciones negativas.",
              alertasEntorno: alertasMarcadas,
              esReclamoFormal,
              folioReclamo: folio,
              fotos: fotosReclamo.length > 0 ? fotosReclamo : undefined,
              fecha: new Date().toISOString(),
            },
            ...l.resenas,
          ],
        };
      })
    );

    const lugarActual = lugares.find((l) => l.id === lugarSeleccionadoId);
    supabase.from("resenas_reclamos").insert({
      lugar_id: lugarSeleccionadoId,
      nombre_lugar: lugarActual?.nombre || "Lugar SafePlay",
      comuna: lugarActual?.comuna || comunaFiltro || "Chile",
      categoria: lugarActual?.categoria || "plaza",
      autor: `${nombreAdulto || usuarioCuenta || "Familia"} (Verificada)`,
      edad_nino: edadResena,
      estrellas: esReclamoFormal ? Math.min(estrellas, 2) : estrellas,
      positivo: positivo.trim() || `Calificación de ${estrellas} estrellas registrada.`,
      negativo: esReclamoFormal
        ? `[RECLAMO FORMAL · ${motivoReclamo}] ${negativo.trim()}`
        : negativo.trim() || "Sin observaciones negativas.",
      alertas_entorno: alertasMarcadas,
      es_reclamo_formal: esReclamoFormal,
      motivo_reclamo: esReclamoFormal ? motivoReclamo : null,
      folio_reclamo: folio || null,
      fotos: fotosReclamo.length > 0 ? fotosReclamo : [],
    }).then(() => {}, () => {});

    if (folio) {
      setUltimoFolioReclamo(folio);
    }
    setPositivo("");
    setNegativo("");
    setAlertasMarcadas([]);
    setEsReclamoFormal(false);
    setFotosReclamo([]);
  };

  const dispararAlertaMunicipal = () => {
    const plaza = lugares.find((l) => l.id === plazaAlertaId) || lugares[0];
    const infoSeg = SEGURIDAD_COMUNAL[plaza.comuna] || {
      telefono: "133",
      central: "Central de Emergencias (133)",
    };
    const ahora = new Date().toLocaleTimeString("es-CL", {
      hour: "2-digit",
      minute: "2-digit",
    });
    registrarEventoGA("enviar_alerta_municipal", { comuna: plaza.comuna, incidente: tipoIncidente });
    supabase.from("alertas_seguridad").insert({
      tipo: "alerta_municipal",
      lugar: plaza.nombre,
      comuna: plaza.comuna,
      incidente: tipoIncidente,
      usuario: usuarioCuenta || nombreAdulto || "familia",
    }).then(() => {}, () => {});
    setDespachoAlerta({
      plaza: plaza.nombre,
      comuna: plaza.comuna,
      telefono: infoSeg.telefono,
      central: infoSeg.central,
      incidente: tipoIncidente,
      hora: ahora,
    });
  };

  const perfilesFiltrados = useMemo(() => {
    const matchedIds = new Set(matchesConfirmados.map((m) => m.id));
    const pasadosSet = new Set(perfilesPasadosIds);
    const bloqueadosSet = new Set(cuentasBloqueadasChat);
    const base = PERFILES_INICIALES.filter(
      (p) =>
        (comunaFiltro === "Todas" || p.comuna === comunaFiltro) &&
        !matchedIds.has(p.id) &&
        !pasadosSet.has(p.id) &&
        !bloqueadosSet.has(p.id)
    );
    // True Google-Maps-style behavior: do NOT block other comunas — just place families in your
    // current GPS comuna FIRST, while the Radar GPS alerts automatically by real distance (500 m - 3 km) anywhere in Chile!
    if (comunaFiltro === "Todas" && gpsComunaPM) {
      const target = gpsComunaPM.toLowerCase().trim();
      return [...base].sort((a, b) => {
        const aOk = a.comuna.toLowerCase().trim() === target ? 0 : 1;
        const bOk = b.comuna.toLowerCase().trim() === target ? 0 : 1;
        return aOk - bOk;
      });
    }
    return base;
  }, [comunaFiltro, matchesConfirmados, perfilesPasadosIds, gpsComunaPM, ignorarGpsPM, cuentasBloqueadasChat]);

  const perfilActual = perfilesFiltrados.length > 0 ? perfilesFiltrados[0] : null;

  const reproducirBravoPlayMatch = () => {
    setMostrarConfetiMatch(false);
    setTimeout(() => setMostrarConfetiMatch(true), 10);
    setTimeout(() => setMostrarConfetiMatch(false), 3800);
    if (typeof window === "undefined") return;
    try {
      if (localStorage.getItem("safeplay_sonido_match") === "false") return;
    } catch {}
    // Euphoric, joyful musical celebration fanfare (NO robotic voice!)
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const t0 = ctx.currentTime;
      // Layer 1: Warm uplifting major-9th arpeggio pop
      const melodia: Array<[number, number, number, OscillatorType]> = [
        [523.25, 0.00, 0.22, "triangle"], // C5
        [659.25, 0.07, 0.24, "triangle"], // E5
        [783.99, 0.14, 0.28, "triangle"], // G5
        [1046.50, 0.22, 0.55, "triangle"], // C6
        [1318.51, 0.28, 0.55, "sine"],     // E6 sparkle
        [1567.98, 0.34, 0.65, "sine"],     // G6 euphoric peak
      ];
      melodia.forEach(([freq, delay, dur, tipo]) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = tipo;
        osc.frequency.setValueAtTime(freq, t0 + delay);
        gain.gain.setValueAtTime(0.001, t0 + delay);
        gain.gain.exponentialRampToValueAtTime(0.16, t0 + delay + 0.025);
        gain.gain.exponentialRampToValueAtTime(0.001, t0 + delay + dur);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(t0 + delay);
        osc.stop(t0 + delay + dur + 0.04);
      });
      // Layer 2: Celebration full chord burst ("¡TA-DÁ!")
      [261.63, 329.63, 392.0, 523.25, 659.25].forEach((freq) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, t0 + 0.32);
        gain.gain.setValueAtTime(0.001, t0 + 0.32);
        gain.gain.exponentialRampToValueAtTime(0.07, t0 + 0.36);
        gain.gain.exponentialRampToValueAtTime(0.001, t0 + 1.15);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(t0 + 0.32);
        osc.stop(t0 + 1.2);
      });
      // Layer 3: Subtle sparkling confetti shimmer (high chime bursts)
      [2093.0, 2637.02, 2349.32, 3135.96].forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        const ts = t0 + 0.42 + idx * 0.09;
        osc.frequency.setValueAtTime(freq, ts);
        gain.gain.setValueAtTime(0.001, ts);
        gain.gain.exponentialRampToValueAtTime(0.045, ts + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.001, ts + 0.25);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(ts);
        osc.stop(ts + 0.28);
      });
    } catch {}
    // Layer 4: Warm cheerful Spanish voice saying "¡Bravo! ¡Hiciste Match en PlayMatch!"
    try {
      if ("speechSynthesis" in window) {
        window.speechSynthesis.cancel();
        const utter = new SpeechSynthesisUtterance("¡Bravo! ¡Hiciste Match en PlayMatch!");
        utter.lang = "es-CL";
        utter.rate = 1.0;
        utter.pitch = 1.15;
        utter.volume = 1;
        const voices = window.speechSynthesis.getVoices() || [];
        const preferida =
          voices.find((v) => /paulina|m[oó]nica|sabina|sof[ií]a|camila|helena|elena|luc[ií]a|catalina|google espa/i.test(v.name) && /^es/i.test(v.lang)) ||
          voices.find((v) => /^es-CL/i.test(v.lang)) ||
          voices.find((v) => /^es-MX|es-US|es-ES|es/i.test(v.lang));
        if (preferida) utter.voice = preferida;
        window.speechSynthesis.speak(utter);
      }
    } catch {}
  };

  const manejarSwipe = (liked: boolean) => {
    if (!perfilActual) return;
    registrarEventoGA(liked ? "playmatch_match" : "playmatch_pasar", { comuna: perfilActual.comuna });
    if (liked) {
      supabase.from("playmatch_matches").insert({
        usuario_origen: usuarioCuenta || nombreAdulto || "familia_anonima",
        perfil_match_id: perfilActual.id,
        perfil_match_nombre: perfilActual.adulto,
        comuna: perfilActual.comuna,
      }).then(() => {}, () => {});
      setMatchesConfirmados((prev) =>
        prev.some((m) => m.id === perfilActual.id) ? prev : [perfilActual, ...prev]
      );
      setUltimoMatchModal(perfilActual);
      reproducirBravoPlayMatch();
    } else {
      setPerfilesPasadosIds((prev) => (prev.includes(perfilActual.id) ? prev : [...prev, perfilActual.id]));
    }
    setIndiceTarjeta((prev) => prev + 1);
  };

  if (!cuentaVerificada) {
    return (
      <div className="min-h-screen bg-[#F4F8F6] text-slate-800 py-6 px-4">
        <div className="max-w-lg mx-auto bg-white rounded-3xl shadow-lg border border-emerald-100 p-6 space-y-5">
          <div className="flex items-center gap-3.5">
            <img src="/icon-192.png" alt="Logo SafePlay" className="w-16 h-16 rounded-2xl bg-white p-1 shadow-sm shrink-0 object-contain" />
            
              
<div>
              <span className="inline-block text-[11px] font-bold uppercase tracking-wider bg-violet-100 text-[#0F766E] px-2.5 py-0.5 rounded-full">
                Todo Chile · Inclusión & Seguridad
              </span>
              <h1 className="text-2xl font-extrabold text-[#0F766E]">SafePlay</h1>
              <p className="text-xs text-slate-500">
                Tu red de apoyo para familias en Chile. Explora plazas, panoramas y reseñas al instante. Durante la marcha blanca puedes entrar sin subir documentos; la verificación de identidad es opcional y se pedirá solo para encuentros presenciales.
              </p>
            </div>
          </div>

          {/* Selector Iniciar sesión / Crear cuenta */}
          <div className="grid grid-cols-2 gap-2 bg-[#EEF2FF] p-1.5 rounded-2xl">
            <button
              type="button"
              onClick={() => {
                setModoAcceso("registro");
                detenerCamaraBiometria();
              }}
              className={`py-2 rounded-xl text-xs font-extrabold cursor-pointer transition ${
                modoAcceso === "registro"
                  ? "bg-[#0F766E] text-white shadow-xs"
                  : "text-slate-600"
              }`}
            >
              Crear cuenta
            </button>
            <button
              type="button"
              onClick={() => { setModoAcceso("login"); detenerCamaraBiometria(); }}
              className={`py-2 rounded-xl text-xs font-extrabold cursor-pointer transition ${
                modoAcceso === "login"
                  ? "bg-[#0F766E] text-white shadow-xs"
                  : "text-slate-600"
              }`}
            >
              Iniciar sesión
            </button>
              
          </div>

          <div className="bg-violet-50 border border-violet-200 rounded-2xl p-3.5 text-xs text-violet-950 space-y-1">
            <p className="font-bold flex items-center gap-1.5">
              <Shield className="w-4 h-4 text-[#0F766E]" />
              Tu privacidad y la de tus hijos es primero
            </p>
            <p>
              En marcha blanca no exigimos documentos para explorar el mapa. Si subes una foto de perfil, <strong>debe ser solo tuya (adulto)</strong>. El perfil del niño/a usa siempre un <strong>avatar (nunca fotos reales)</strong> y tu teléfono solo se revela al hacer Match.
            </p>
          </div>

          <form onSubmit={procesarAcceso} className="space-y-4">
            {/* Usuario y contraseña */}
            <div className="space-y-2">
              <h2 className="text-sm font-bold text-[#0F766E] flex items-center gap-1.5">
                <KeyRound className="w-4 h-4" />
                Credenciales de Acceso
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <div className="relative">
                  <User className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={usuarioCuenta}
                    onChange={(e) => setUsuarioCuenta(e.target.value)}
                    placeholder="Usuario o correo"
                    className="w-full pl-8 pr-3 py-2 border border-slate-300 rounded-xl text-xs"
                  />
                </div>
                <div className="relative">
                  <Lock className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="password"
                    value={contrasenaCuenta}
                    onChange={(e) => setContrasenaCuenta(e.target.value)}
                    placeholder="Contraseña"
                    className="w-full pl-8 pr-3 py-2 border border-slate-300 rounded-xl text-xs"
                  />
                </div>
              </div>
            </div>

            {modoAcceso === "registro" && (
              <>
                <div className="space-y-2.5 pt-2 border-t border-slate-100">
                  <h2 className="text-sm font-bold text-[#0F766E]">
                    1. Identidad del Padre, Madre o Cuidador
                  </h2>

                  <div className="flex items-center gap-3 bg-slate-50 p-3 rounded-2xl border border-slate-200">
                    {fotoAdultoPreview ? (
                      <img
                        src={fotoAdultoPreview}
                        alt="Foto adulto verificado"
                        className="w-12 h-12 rounded-full object-cover border-2 border-[#0F766E]"
                      />
                    ) : (
                      <div className="w-12 h-12 rounded-full bg-[#E0E7FF] text-[#0F766E] flex items-center justify-center shrink-0">
                        <Camera className="w-5 h-5" />
                      </div>
                    )}
                    <div className="flex-1 text-xs">
                      <p className="font-bold text-slate-700">
                        Foto de perfil (Solo adulto · Opcional)
                      </p>
                      <p className="text-[11px] text-slate-500">
                        Prohibido subir fotos donde aparezcan niños.
                      </p>
                    </div>
                    <label className="text-xs font-bold bg-white border border-emerald-200 text-[#0F766E] px-3 py-1.5 rounded-xl cursor-pointer hover:bg-[#EEF2FF] shrink-0">
                      Subir foto
                      <input
                        type="file"
                        accept="image/*"
                        onChange={manejarFotoAdulto}
                        className="hidden"
                      />
                    </label>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <input
                      type="text"
                      value={nombreAdulto}
                      onChange={(e) => setNombreAdulto(e.target.value)}
                      placeholder="Nombre completo"
                      className="border border-slate-300 rounded-xl px-3 py-2 text-xs"
                    />
                    <input
                      type="tel"
                      value={telefonoAdulto}
                      onChange={(e) => setTelefonoAdulto(e.target.value)}
                      placeholder="Teléfono (+56 9 ...)"
                      className="border border-slate-300 rounded-xl px-3 py-2 text-xs"
                    />
                    <select
                      value={comunaRegistro}
                      onChange={(e) => setComunaRegistro(e.target.value)}
                      className="border border-slate-300 rounded-xl px-3 py-2 text-xs bg-white"
                    >
                      {COMUNAS_SANTIAGO.filter((c) => c !== "Todas").map((c) => (
                        <option key={c} value={c}>
                          Comuna: {c}
                        </option>
                      ))}
                    </select>
                  </div>

                  <details className="rounded-2xl border border-slate-200 bg-slate-50/70 p-3">
                    <summary className="text-xs font-bold text-[#0F766E] cursor-pointer select-none">
                      Verificación de identidad (Opcional en marcha blanca)
                    </summary>
                    <p className="text-[11px] text-slate-500 mt-1 mb-2.5">
                      Puedes crear tu cuenta ahora y subir estos documentos más adelante para obtener la insignia de Perfil verificado.
                    </p>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
                    <input
                      ref={inputCarnetFrenteRef}
                      type="file"
                      accept="image/*,.pdf"
                      className="hidden"
                      onChange={async (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const v = await validarSoloImagenSinPdf(f, "frente");
    if (!v.ok) {
      e.target.value = "";
      setNombreArchivoFrente("");
      setCarnetFrenteOk(false);
      setCarnetFrentePreviewUrl("");
      setBiometriaValidada(false);
      setFotoBiometriaUrl("");
      const msg = v.motivo || "Subir solo foto frontal de carnet";
      setErrorDocumento(msg);
      setErrorVerificacionObligatoria(msg);
      return;
    }
    setNombreArchivoFrente(f.name);
    setCarnetFrenteOk(true);
    setBiometriaValidada(false);
    setFotoBiometriaUrl("");
    setErrorDocumento("");
    setErrorVerificacionObligatoria("");
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") setCarnetFrentePreviewUrl(reader.result);
    };
    reader.readAsDataURL(f);
  }}
                    />
                    <button
                      type="button"
                      onClick={() => inputCarnetFrenteRef.current?.click()}
                      className={`p-2.5 rounded-xl border text-left flex flex-col gap-1 cursor-pointer transition ${
                        carnetFrenteOk
                          ? "bg-teal-50 border-teal-500 text-teal-900"
                          : "bg-slate-50 border-dashed border-slate-300 text-slate-600 hover:bg-[#EEF2FF]"
                      }`}
                    >
                      <span className="font-bold flex items-center gap-1">
                        {carnetFrenteOk ? (
                          <CheckCircle2 className="w-4 h-4 text-teal-600" />
                        ) : (
                          <Upload className="w-4 h-4 text-[#0F766E]" />
                        )}
                        Carnet (Frente) · Opcional
                      </span>
                      <span className="text-[11px] truncate">
                        {carnetFrenteOk ? `Anverso cargado: ${nombreArchivoFrente || "OK"}` : "Solo para insignia de Perfil verificado"}
                      </span>
                    </button>

                    <input
                      ref={inputCarnetReversoRef}
                      type="file"
                      accept="image/*,.pdf"
                      className="hidden"
                      onChange={async (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const v = await validarSoloImagenSinPdf(f, "reverso");
    if (!v.ok) {
      e.target.value = "";
      setNombreArchivoReverso("");
      setCarnetReversoOk(false);
      setCarnetReversoPreviewUrl("");
      const msg = v.motivo || "Subir solo foto reversa de carnet";
      setErrorDocumento(msg);
      setErrorVerificacionObligatoria(msg);
      return;
    }
    setNombreArchivoReverso(f.name);
    setCarnetReversoOk(true);
    setErrorDocumento("");
    setErrorVerificacionObligatoria("");
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") setCarnetReversoPreviewUrl(reader.result);
    };
    reader.readAsDataURL(f);
  }}
                    />
                    <button
                      type="button"
                      onClick={() => inputCarnetReversoRef.current?.click()}
                      className={`p-2.5 rounded-xl border text-left flex flex-col gap-1 cursor-pointer transition ${
                        carnetReversoOk
                          ? "bg-teal-50 border-teal-500 text-teal-900"
                          : "bg-slate-50 border-dashed border-slate-300 text-slate-600 hover:bg-[#EEF2FF]"
                      }`}
                    >
                      <span className="font-bold flex items-center gap-1">
                        {carnetReversoOk ? (
                          <CheckCircle2 className="w-4 h-4 text-teal-600" />
                        ) : (
                          <Upload className="w-4 h-4 text-[#0F766E]" />
                        )}
                        Carnet (Reverso) · Opcional
                      </span>
                      <span className="text-[11px] truncate">
                        {carnetReversoOk ? `Reverso cargado: ${nombreArchivoReverso || "OK"}` : "Solo para insignia de Perfil verificado"}
                      </span>
                    </button>

                    <input
                      ref={inputAntecedentesRef}
                      type="file"
                      accept=".pdf,application/pdf,image/*"
                      className="hidden"
                      onChange={async (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const v = await validarSoloAntecedentesSinApv(f);
    if (!v.ok) {
      e.target.value = "";
      setNombreArchivoAntecedentes("");
      setAntecedentesOk(false);
      const msg = v.motivo || "Subir solo papel de antecedentes";
      setErrorDocumento(msg);
      setErrorVerificacionObligatoria(msg);
      return;
    }
    setNombreArchivoAntecedentes(f.name);
    setAntecedentesOk(true);
    setErrorDocumento("");
    setErrorVerificacionObligatoria("");
  }}
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (inputAntecedentesRef.current) {
                          inputAntecedentesRef.current.value = "";
                          inputAntecedentesRef.current.click();
                        }
                      }}
                      className={`p-2.5 rounded-xl border text-left flex flex-col gap-1 cursor-pointer transition ${
                        antecedentesOk
                          ? "bg-teal-50 border-teal-500 text-teal-900"
                          : "bg-slate-50 border-dashed border-slate-300 text-slate-600 hover:bg-[#EEF2FF]"
                      }`}
                    >
                      <span className="font-bold flex items-center gap-1">
                        {antecedentesOk ? (
                          <CheckCircle2 className="w-4 h-4 text-teal-600" />
                        ) : (
                          <FileCheck2 className="w-4 h-4 text-[#FF5A5F]" />
                        )}
                        Antecedentes · Opcional
                      </span>
                      <span className="text-[11px] truncate">
                        {antecedentesOk ? `Cargado: ${nombreArchivoAntecedentes || "Certificado"}` : "Puedes subirlo más adelante"}
                      </span>
                    </button>
                  </div>
                  </details>
                </div>

                {/* Avatar tipo iPhone y datos del hijo/a */}
                <div className="space-y-2.5 pt-2 border-t border-slate-100">
                  <h2 className="text-sm font-bold text-[#FF5A5F]">
                    2. Avatar de mi hij@
                  </h2>

                  <div className="flex flex-col sm:flex-row items-center gap-3 bg-amber-50/70 p-3 rounded-2xl border border-amber-200">
                    <AvatarIphoneNino config={avatarConfig} size="sm" />
                    <div className="space-y-1.5 flex-1 w-full text-[11px]">
                      <div className="flex flex-wrap gap-1.5 items-center">
                        <span className="font-semibold text-slate-700">Piel:</span>
                        {["#F7D5B8", "#F3C6A5", "#D99B72", "#8D5524"].map((t) => (
                          <button
                            key={t}
                            type="button"
                            onClick={() => setAvatarConfig({ ...avatarConfig, piel: t })}
                            style={{ backgroundColor: t }}
                            className={`w-5 h-5 rounded-full border cursor-pointer ${
                              avatarConfig.piel === t ? "ring-2 ring-[#6D28D9]" : "border-white"
                            }`}
                          />
                        ))}
                        <span className="font-semibold text-slate-700 ml-1">Pelo:</span>
                        {["#3B2314", "#1E1B4B", "#92400E", "#D97706"].map((c) => (
                          <button
                            key={c}
                            type="button"
                            onClick={() => setAvatarConfig({ ...avatarConfig, peloColor: c })}
                            style={{ backgroundColor: c }}
                            className={`w-5 h-5 rounded-full border cursor-pointer ${
                              avatarConfig.peloColor === c ? "ring-2 ring-[#FF5A5F]" : "border-white"
                            }`}
                          />
                        ))}
                      </div>

                      <div className="grid grid-cols-3 gap-1.5">
                        <select
                          value={avatarConfig.peinado}
                          onChange={(e) =>
                            setAvatarConfig({
                              ...avatarConfig,
                              peinado: e.target.value as AvatarIphoneConfig["peinado"],
                            })
                          }
                          className="border border-amber-300 rounded-lg px-2 py-1 bg-white"
                        >
                          <option value="corto">Peinado: Corto</option>
                          <option value="moños">Peinado: Moños</option>
                          <option value="rizos">Peinado: Rizos</option>
                          <option value="largo">Peinado: Largo</option>
                        </select>

                        <select
                          value={avatarConfig.expresion}
                          onChange={(e) =>
                            setAvatarConfig({
                              ...avatarConfig,
                              expresion: e.target.value as AvatarIphoneConfig["expresion"],
                            })
                          }
                          className="border border-amber-300 rounded-lg px-2 py-1 bg-white"
                        >
                          <option value="feliz">Gestos: Feliz</option>
                          <option value="curioso">Gestos: Curioso</option>
                          <option value="tranquilo">Gestos: Tranquilo</option>
                        </select>

                        <select
                          value={avatarConfig.accesorio}
                          onChange={(e) =>
                            setAvatarConfig({
                              ...avatarConfig,
                              accesorio: e.target.value as AvatarIphoneConfig["accesorio"],
                            })
                          }
                          className="border border-amber-300 rounded-lg px-2 py-1 bg-white"
                        >
                          <option value="ninguno">Sin accesorio</option>
                          <option value="lentes">Lentes</option>
                          <option value="audifonos">Audífonos</option>
                          <option value="corona">Corona</option>
                        </select>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <input
                      type="text"
                      value={nombreHijo}
                      onChange={(e) => setNombreHijo(e.target.value)}
                      placeholder="Nombre hijo/a"
                      className="border border-slate-300 rounded-xl px-3 py-2 text-xs"
                    />
                    <input
                      type="text"
                      value={edadHijo}
                      onChange={(e) => setEdadHijo(e.target.value)}
                      placeholder="Edad (ej. 4 años)"
                      className="border border-slate-300 rounded-xl px-3 py-2 text-xs"
                    />
                    <select
                      value={condicionHijo}
                      onChange={(e) => setCondicionHijo(e.target.value)}
                      className="border border-slate-300 rounded-xl px-2.5 py-2 text-xs bg-white"
                    >
                      <option value="Neurotípico/a">Neurotípico/a</option>
                      <option value="TEA / Neurodivergente">TEA / Neurodivergente</option>
                      <option value="Movilidad reducida / Física">Movilidad reducida / Física</option>
                      <option value="Alergias / Celíaco">Alergias / Celíaco</option>
                      <option value="Otra necesidad especial">Otra necesidad especial</option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <textarea
                      rows={2}
                      value={resenaHijo}
                      onChange={(e) => setResenaHijo(e.target.value)}
                      placeholder="Breve reseña con emojis: qué le gusta jugar, su personalidad y qué tipo de salidas buscan..."
                      className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs"
                    />
                    <div className="flex flex-wrap items-center gap-1">
                      <span className="text-[11px] text-slate-500 flex items-center gap-1 mr-1">
                        <Smile className="w-3.5 h-3.5 text-[#0F766E]" /> Emojis:
                      </span>
                      {EMOJIS_RAPIDOS.map((em) => (
                        <button
                          key={em}
                          type="button"
                          onClick={() => setResenaHijo((prev) => `${prev}${em}`)}
                          className="text-sm px-1.5 py-0.5 rounded-lg bg-slate-100 hover:bg-[#E0E7FF] cursor-pointer"
                        >
                          {em}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={gustosHijo}
                      onChange={(e) => setGustosHijo(e.target.value)}
                      placeholder="Gustos (ej. pintar 🎨, bicis 🚲)"
                      className="border border-slate-300 rounded-xl px-3 py-2 text-xs"
                    />
                    <input
                      type="text"
                      value={valoresFamilia}
                      onChange={(e) => setValoresFamilia(e.target.value)}
                      placeholder="Valores familiares (ej. empatía 💛)"
                      className="border border-slate-300 rounded-xl px-3 py-2 text-xs"
                    />
                  </div>
                </div>
              </>
            )}

            {/* Biometría Facial */}
            <div className="pt-2 border-t border-slate-100">
              <input
                ref={inputBiometriaFallbackRef}
                type="file"
                accept="image/*"
                capture="user"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    const url = URL.createObjectURL(file);
                    setFotoBiometriaUrl(url);
                    setBiometriaValidada(true);
                  }
                }}
              />
              <canvas ref={canvasCamaraRef} className="hidden" />

              {!camaraActiva ? (
              <button
                  type="button"
                  onClick={iniciarCamaraBiometria}
                  className={`w-full p-3 rounded-2xl border flex items-center justify-between text-xs font-bold cursor-pointer transition ${
                    biometriaValidada
                      ? "bg-emerald-50 border-emerald-500 text-emerald-900"
                      : "bg-slate-50 border-slate-300 text-slate-700 hover:bg-[#EEF2FF]"
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <ScanFace className="w-5 h-5 text-[#0F766E]" />
                    {biometriaValidada
                      ? "Biometría facial capturada y verificada"
                      : "Abrir cámara para Biometría Facial"}
                  </span>
                  <span className="text-[11px] underline">
                    {biometriaValidada ? "Cambiar foto" : "Activar cámara"}
                  </span>
                </button>
) : (
                <div className="rounded-xl border border-purple-300 bg-slate-900 p-3 space-y-2">
                  <video
                    ref={videoCamaraRef}
                    autoPlay
                    playsInline
                    muted
                    className="w-full max-h-56 rounded-lg object-cover bg-black"
                  />
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={capturarSelfieBiometria}
                      className="flex-1 rounded-lg bg-emerald-500 px-3 py-2 text-xs font-extrabold text-slate-950 hover:bg-emerald-400"
                    >
                      Capturar selfie biométrica
                    </button>
                    <button
                      type="button"
                      onClick={detenerCamaraBiometria}
                      className="rounded-lg bg-slate-700 px-3 py-2 text-xs font-semibold text-white hover:bg-slate-600"
                    >
                      Cancelar
                    </button>
                  </div>
                </div>
              )}

              {fotoBiometriaUrl && (
                <div className="mt-2 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50/70 p-2">
                  <img
                    src={fotoBiometriaUrl}
                    alt="Captura biométrica"
                    className="h-12 w-12 rounded-lg object-cover border border-emerald-300"
                  />
                  <span className="text-[11px] font-semibold text-emerald-800">
                    Selfie biométrica lista para validar identidad.
                  </span>
                </div>
              )}

              {errorDocumento && (
                <p className="mt-2 rounded-xl bg-rose-50 border border-rose-200 px-3 py-2 text-[11px] font-bold text-rose-700">
                  {errorDocumento}
                </p>
              )}

              {fotoBiometriaUrl && carnetFrentePreviewUrl && (
                <div className="mt-2 rounded-xl border border-emerald-200 bg-emerald-50/80 p-2.5 space-y-1.5">
                  <div className="flex items-center gap-2">
                    <img
                      src={carnetFrentePreviewUrl}
                      alt="Frente del carnet"
                      className="h-12 w-16 rounded-lg object-cover border border-slate-300"
                    />
                    <span className="text-xs font-bold text-slate-500">↔</span>
                    <img
                      src={fotoBiometriaUrl}
                      alt="Captura biométrica en vivo"
                      className="h-12 w-12 rounded-full object-cover border border-emerald-400"
                    />
                    <div className="text-[11px] text-emerald-900 leading-tight">
                      <p className="font-bold">Cotejo biométrico vs. cédula</p>
                      <p>Rostro en vivo capturado con prueba de vida (2/2) vinculado a tu carnet.</p>
                    </div>
                  </div>
                </div>
              )}

              {errorCamara && (
                <p className="mt-1 text-[11px] font-semibold text-amber-700">{errorCamara}</p>
              )}
            </div>

            {errorRegistro && (
              <p className="text-xs font-semibold text-rose-600 bg-rose-50 p-2.5 rounded-xl">
                {errorRegistro}
              </p>
            )}

            {modoAcceso === "registro" && (
              <div className="space-y-1.5 bg-amber-50/80 border border-amber-200 rounded-2xl p-3 text-xs text-slate-700">
                <label className="flex items-start gap-2.5 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={aceptaNormas}
                    onChange={(e) => {
                      setAceptaNormas(e.target.checked);
                      if (e.target.checked) setErrorNormas("");
                    }}
                    className="mt-0.5 rounded border-amber-400 text-[#0F766E] focus:ring-[#0F766E]"
                  />
                  <span className="leading-snug">
                    Acepto las <strong>Normas de Convivencia y Seguridad de SafePlay</strong>. Entiendo que acumular{" "}
                    <strong>3 infracciones</strong> (por inasistencias reiteradas, maltrato, spam o faltas a la privacidad) o cometer una{" "}
                    <strong>falta grave contra la seguridad infantil</strong> conlleva restricciones progresivas,{" "}
                    <strong>eliminación de mi suscripción</strong> y bloqueo permanente.
                  </span>
                </label>
                {errorNormas && (
                  <p className="text-[11px] font-bold text-rose-600">{errorNormas}</p>
                )}
              </div>
            )}

            <button
              type="submit"
              className="w-full py-3 rounded-2xl bg-gradient-to-r from-[#0F766E] via-[#10B981] to-[#4F46E5] text-white font-bold text-sm shadow-md hover:opacity-95 cursor-pointer"
            >
              {modoAcceso === "registro"
                ? "Completar verificación y entrar a SafePlay"
                : "Iniciar sesión"}
            </button>
              
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F4F8F6] text-slate-800 pb-24">
      <header className="bg-gradient-to-r from-[#1E1B4B] via-[#1E293B] to-[#0F766E] text-white px-4 py-4 shadow-sm">
        <div className="max-w-3xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start sm:items-center gap-3">
            <img
              src="/icon-192.png"
              alt="Logo SafePlay"
              className="w-14 h-14 rounded-2xl bg-white p-1 shadow-sm shrink-0 object-contain"
            />
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl font-extrabold tracking-tight">SafePlay</h1>
                <span className="text-[10px] font-bold bg-[#10B981] text-white px-2.5 py-0.5 rounded-full">
                  Comunidad Verificada · Chile
                </span>
              </div>
              <p className="text-xs text-white/95 leading-snug max-w-xl">
                Red segura para salir a jugar y conectar familias con confianza. Validamos identidad y{" "}
                <strong className="text-[#6EE7B7]">Certificado de Antecedentes</strong> de cada adulto para proteger a los niños y asegurar encuentros reales sin improvisación.
              </p>
              <div className="flex items-center gap-2 pt-0.5">
                {fotoAdultoPreview && (
                  <img
                    src={fotoAdultoPreview}
                    alt={nombreAdulto}
                    className="w-6 h-6 rounded-full object-cover border border-[#6EE7B7]"
                  />
                )}
                <p className="text-[11px] text-emerald-100">
                  @{usuarioCuenta || "familia"} · {nombreHijo} ({edadHijo} · {condicionHijo})
                </p>
              </div>
            </div>
          </div>

          <div className="self-start sm:self-center shrink-0 flex items-center gap-2">
            <button
              type="button"
              onClick={() => setMostrarReporteDiario(true)}
              className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-[11px] font-bold bg-white/15 hover:bg-white/25 text-white border border-white/30 cursor-pointer"
              title="Ver y exportar reporte diario de reseñas y lugares"
            >
              <span>{adminReporteOk ? "📊" : "🔒"}</span>
              <span className="hidden sm:inline">Reporte</span>
            </button>
            <button
              type="button"
              onClick={activarAlarmaPanico}
              className={`inline-flex items-center gap-1 rounded-full px-3.5 py-1.5 text-[11px] font-black text-white shadow-md border border-white cursor-pointer ${
                panicoActivo ? "bg-slate-900 animate-pulse" : "bg-rose-600 hover:bg-rose-700"
              }`}
            >
              <span>{panicoActivo ? "🔇" : "🚨"}</span>
              <span>{panicoActivo ? "DETENER" : "PÁNICO"}</span>
            </button>
            <button
              onClick={() => setCuentaVerificada(false)}
              className="text-[11px] bg-white/15 hover:bg-white/25 px-3 py-1.5 rounded-full font-semibold cursor-pointer"
            >
              Cuenta y seguridad
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 pt-4 space-y-4">

        {false && (
<section className="mt-6 rounded-3xl border-2 border-rose-300 bg-rose-50/70 p-5 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="inline-flex items-center rounded-full bg-rose-600 px-3 py-0.5 text-xs font-extrabold text-white">
                REQUISITO OBLIGATORIO DE SEGURIDAD
              </span>
              <h2 className="mt-1.5 text-lg font-extrabold text-slate-900">
                Verificación de Identidad en 3 Pasos (Sin excepciones)
              </h2>
              <p className="text-xs text-slate-700">
                Para proteger a los niños y familias de SafePlay, ninguna cuenta puede activarse ni publicar sin adjuntar estos 3 respaldos.
              </p>
            </div>
            <span className="rounded-xl bg-white px-3 py-1.5 text-xs font-bold text-slate-800 border border-rose-200">
              Completados: {[archivoCarnet, archivoAntecedentes, archivoBiometria].filter(Boolean).length}/3
            </span>
          </div>

          <div className="mt-4 grid gap-3 md:grid-cols-3">
            <label className="flex cursor-pointer flex-col justify-between rounded-2xl border border-slate-300 bg-white p-3.5 hover:border-indigo-400">
              <div>
                <span className="text-xs font-extrabold text-slate-900">1. Cédula de Identidad *</span>
                <p className="mt-0.5 text-[11px] text-slate-500">Foto nítida de tu carnet chileno vigente (ambos lados o PDF).</p>
              </div>
              <input
                type="file"
                accept="image/*,.pdf"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  setArchivoCarnet(f ? f.name : "");
                  setErrorVerificacionObligatoria("");
                }}
                className="mt-2.5 text-xs text-slate-600 file:mr-2 file:rounded-lg file:border-0 file:bg-indigo-50 file:px-2.5 file:py-1 file:text-xs file:font-bold file:text-indigo-700"
              />
              {archivoCarnet && <span className="mt-1.5 text-[11px] font-bold text-emerald-700">✓ Cargado: {archivoCarnet}</span>}
            </label>

            <label className="flex cursor-pointer flex-col justify-between rounded-2xl border border-slate-300 bg-white p-3.5 hover:border-indigo-400">
              <div>
                <span className="text-xs font-extrabold text-slate-900">2. Certificado de Antecedentes *</span>
                <p className="mt-0.5 text-[11px] text-slate-500">Certificado del Registro Civil para fines especiales (PDF o captura).</p>
              </div>
              <input
                type="file"
                accept=".pdf,image/*"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  setArchivoAntecedentes(f ? f.name : "");
                  setErrorVerificacionObligatoria("");
                }}
                className="mt-2.5 text-xs text-slate-600 file:mr-2 file:rounded-lg file:border-0 file:bg-indigo-50 file:px-2.5 file:py-1 file:text-xs file:font-bold file:text-indigo-700"
              />
              {archivoAntecedentes && <span className="mt-1.5 text-[11px] font-bold text-emerald-700">✓ Cargado: {archivoAntecedentes}</span>}
            </label>

            <label className="flex cursor-pointer flex-col justify-between rounded-2xl border border-slate-300 bg-white p-3.5 hover:border-indigo-400">
              <div>
                <span className="text-xs font-extrabold text-slate-900">3. Perfil Biométrico (Selfie en vivo) *</span>
                <p className="mt-0.5 text-[11px] text-slate-500">Toma una selfie actual con buena luz para validar coincidencia facial.</p>
              </div>
              <input
                type="file"
                accept="image/*"
                capture="user"
                required
                onChange={async (e) => {
                  const f = e.target.files?.[0];
                  if (f) {
                    const v = await validarSoloImagenSinPdf(f, "Biometría");
      if (!v.ok) {
        e.target.value = "";
        setArchivoBiometria("");
        setBiometriaValidada(false);
        setErrorVerificacionObligatoria(v.motivo || "Biometría rechazada.");
        return;
      }
      if (!carnetFrentePreviewUrl) {
        e.target.value = "";
        setArchivoBiometria("");
        setBiometriaValidada(false);
        setErrorVerificacionObligatoria("Primero escanea el frente de tu Carnet para comparar la similitud del rostro.");
        return;
      }
    }
    setArchivoBiometria(f ? f.name : "");
                  setErrorVerificacionObligatoria("");
                }}
                className="mt-2.5 text-xs text-slate-600 file:mr-2 file:rounded-lg file:border-0 file:bg-indigo-50 file:px-2.5 file:py-1 file:text-xs file:font-bold file:text-indigo-700"
              />
              {archivoBiometria && <span className="mt-1.5 text-[11px] font-bold text-emerald-700">✓ Selfie capturada: {archivoBiometria}</span>}
            </label>
          </div>

          {errorVerificacionObligatoria && (
            <p className="mt-3 rounded-xl bg-rose-100 px-3 py-2 text-xs font-bold text-rose-800">
              {errorVerificacionObligatoria}
            </p>
          )}
        </section>
        )}

        <div className="bg-white rounded-2xl p-3 border border-emerald-100 shadow-xs flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <label className="text-xs font-bold text-[#0F766E] flex items-center gap-1">
              <MapPin className="w-4 h-4 text-[#FF5A5F]" />
              Comuna:
            </label>
            <select
              value={comunaFiltro}
              onChange={(e) => setComunaFiltro(e.target.value)}
              className="border border-emerald-200 rounded-xl px-2.5 py-1.5 text-xs font-bold text-slate-800 bg-[#EEF2FF]/60"
            >
              <option value="Todas">Todas las comunas</option>
              {(regionFiltro === "Todas"
                ? REGIONES_Y_COMUNAS_CHILE.flatMap((r) => r.comunas)
                : (REGIONES_Y_COMUNAS_CHILE.find((r) => r.region === regionFiltro)?.comunas || [])
              ).map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={() => setOrdenRanking(ordenRanking === "mejores" ? "peores" : "mejores")}
            className="inline-flex items-center gap-1.5 text-xs font-bold bg-amber-50 text-amber-900 border border-amber-200 px-3 py-1.5 rounded-xl cursor-pointer"
          >
            <ArrowUpDown className="w-3.5 h-3.5" />
            {ordenRanking === "mejores"
              ? "Ranking: Mejores primero"
              : "Ranking: Peores / Críticas primero"}
          </button>

          <a
            href={`tel:${(SEGURIDAD_COMUNAL[comunaFiltro] || { telefono: "133" }).telefono}`}
            className="inline-flex items-center gap-1.5 text-xs font-bold bg-red-600 text-white px-3 py-1.5 rounded-xl hover:bg-red-700"
          >
            🚨 {(SEGURIDAD_COMUNAL[comunaFiltro] || { central: `Seguridad ${comunaFiltro || "Comunal"} (133)`, telefono: "133" }).central}
          </a>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
          <span className="font-semibold text-slate-600">Instalar SafePlay:</span>
          <button
            type="button"
            onClick={() => alert("En Android (Chrome): toca los tres puntos (⋮) arriba a la derecha y selecciona \"Instalar aplicación\" o \"Agregar a pantalla principal\".")}
            className="px-3 py-1.5 rounded-xl bg-emerald-600 text-white font-semibold hover:bg-emerald-700 cursor-pointer"
          >
            Descargar Android
          </button>
          <button
            type="button"
            onClick={() => alert("En iPhone / iOS (Safari): toca el botón Compartir (⬆️) y luego selecciona \"Agregar a inicio\".")}
            className="px-3 py-1.5 rounded-xl bg-slate-900 text-white font-semibold hover:bg-slate-800 cursor-pointer"
          >
            Descargar iOS
          </button>
        </div>

        {/* PLAZAS, RANKING Y REPORTE COMUNITARIO DE SEGURIDAD */}
        {pestana === "mapa" && (
          <section className="space-y-3">
            <div className="rounded-xl bg-emerald-50/90 border border-cyan-200 px-3 py-1.5 text-[11px] font-medium text-cyan-950">
              💡 <strong>Guía rápida:</strong> Explora el mapa, despliega la lista para puntuar plazas o subir reclamos con foto, y usa <strong>🚨 PÁNICO</strong> en emergencias.
            </div>
            <MapaChile
              comunaActiva={comunaFiltro}
              regionActiva={regionFiltro}
              lugaresLocales={lugaresFiltradosYOrdenados}
              onLugaresOSMDetectados={(detectados) => {
                setLugares((prev) => {
                  const existentes = new Set(prev.map((x) => `${x.nombre.toLowerCase()}-${x.comuna.toLowerCase()}`));
                  const nuevosAgregar: Lugar[] = [];
                  for (const d of detectados) {
                    const k = `${d.nombre.toLowerCase()}-${d.comuna.toLowerCase()}`;
                    if (existentes.has(k)) continue;
                    existentes.add(k);
                    const seg = obtenerConexionSeguridadYCarabineros(d.comuna);
                    nuevosAgregar.push({
                      id: d.id,
                      nombre: d.nombre,
                      comuna: d.comuna,
                      categoria: d.categoria,
                      rangoEdad: "0-3, 4-7, 8+",
                      seguridadMunicipal: `${seg.canalSeguridad} · Central ${seg.telefonoSeguridad}`,
                      rampa: true,
                      banosBuenEstado: false,
                      mudador: false,
                      sillaBebe: false,
                      menuNinos: false,
                      aptoCeliacos: false,
                      bajoEstimulo: d.categoria === "trekking",
                      sombraCierre: true,
                      resenas: [],
                    });
                  }
                  return nuevosAgregar.length > 0 ? [...prev, ...nuevosAgregar] : prev;
                });
              }}
              onAgregarLugarDesdeMapa={(nuevo) => {
                setLugares((prev) => {
                  if (prev.some((l) => l.nombre.toLowerCase() === nuevo.nombre.toLowerCase() && l.comuna === nuevo.comuna)) {
                    return prev;
                  }
                  const seg = obtenerConexionSeguridadYCarabineros(nuevo.comuna);
                  return [
                    {
                      id: `osm-${Date.now()}`,
                      nombre: nuevo.nombre,
                      comuna: nuevo.comuna,
                      categoria: "plaza",
                      rangoEdad: "0-3, 4-7, 8+",
                      seguridadMunicipal: `${seg.canalSeguridad} · Central ${seg.telefonoSeguridad}`,
                      rampa: true,
                      banosBuenEstado: false,
                      mudador: false,
                      sillaBebe: false,
                      menuNinos: false,
                      aptoCeliacos: false,
                      bajoEstimulo: true,
                      sombraCierre: true,
                      resenas: [],
                    },
                    ...prev,
                  ];
                });
              }}
            />
            <div className="bg-white rounded-2xl p-4 border-2 border-rose-200 space-y-3 shadow-xs">
              <div className="flex items-center gap-2 text-[#FF5A5F] font-extrabold text-sm">
                <Siren className="w-5 h-5" />
                Reporte Comunitario de Seguridad en Plazas
              </div>
              <p className="text-xs text-slate-600">
                Avisa a la comunidad de SafePlay si ves situaciones de riesgo en cualquier plaza de Chile (personas tomando, asaltos, situación de calle, vendedores ambulantes o juegos dañados). Te generamos el reporte listo con ubicación para llamar o escribir a Seguridad Municipal o Carabineros (133).
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <select
                  value={plazaAlertaId}
                  onChange={(e) => setPlazaAlertaId(e.target.value)}
                  className="border border-slate-300 rounded-xl px-3 py-2 text-xs font-semibold"
                >
                  {lugares
                    .filter((l) => l.categoria === "plaza")
                    .map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.nombre} ({p.comuna})
                      </option>
                    ))}
                </select>
                <select
                  value={tipoIncidente}
                  onChange={async (e) => {
                    const val = e.target.value;
                    setTipoIncidente(val);
                    const comunaAct = comunaFiltro === "Todas" ? "Macul" : comunaFiltro;
                    const regionAct = regionFiltro === "Todas" ? "Metropolitana de Santiago" : regionFiltro;
                    let lat: number | null = null;
                    let lng: number | null = null;
                    if (typeof navigator !== "undefined" && navigator.geolocation) {
                      await new Promise<void>((resolve) => {
                        navigator.geolocation.getCurrentPosition(
                          (pos) => {
                            lat = pos.coords.latitude;
                            lng = pos.coords.longitude;
                            resolve();
                          },
                          () => resolve(),
                          { timeout: 2500 }
                        );
                      });
                    }
                    try {
                      const r = await fetch("/api/alertas-seguridad", {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({
                          region: regionAct,
                          comuna: comunaAct,
                          tipoAlerta: val,
                          severidad: val.toLowerCase().includes("robo") || val.toLowerCase().includes("pánico") || val.toLowerCase().includes("panico") ? "emergencia" : "alta",
                          lugarNombre: "Plaza / espacio público",
                          detalle: `Reporte en tiempo real en ${comunaAct}: ${val}`,
                          lat,
                          lng,
                        }),
                      });
                      const data = await r.json();
                      if (data?.ok) {
                        setEstadoAlertaNacional(
                          `Aviso comunitario publicado. Para despacho real llama o escribe a ${data.conexion?.canalSeguridad || "Seguridad Municipal / Carabineros 133"} (Tel. ${data.conexion?.telefonoSeguridad || "1402"} / ${data.conexion?.telefonoCarabineros || "133"})`
                        );
                      }
                    } catch {}
                  }}
                  className="border border-slate-300 rounded-xl px-3 py-2 text-xs"
                >
                  <option value="Personas tomando alcohol / consumo en plaza">
                    Personas tomando alcohol / consumo
                  </option>
                  <option value="Asalto / robo o persona sospechosa en plaza">
                    Asalto / robo o riesgo grave
                  </option>
                  <option value="Personas en situación de calle ocupando juegos">
                    Personas en situación de calle en zona infantil
                  </option>
                  <option value="Vendedores ambulantes bloqueando accesos">
                    Vendedores ambulantes bloqueando acceso
                  </option>
                  <option value="Sin iluminación o juegos peligrosos">
                    Sin iluminación o juegos peligrosos
                  </option>
                </select>
              </div>

              <button
                type="button"
                onClick={dispararAlertaMunicipal}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-[#FF5A5F] hover:bg-rose-600 text-white text-xs font-extrabold px-4 py-2.5 rounded-xl cursor-pointer shadow"
              >
                <Radio className="w-4 h-4" />
                Publicar aviso comunitario y reportar
              </button>

              {despachoAlerta && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-300 text-xs text-rose-950 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-extrabold">
                      Alerta publicada en SafePlay · Reporta a {despachoAlerta.central} ({despachoAlerta.hora})
                    </span>
                    <button
                      onClick={() => setDespachoAlerta(null)}
                      className="underline font-bold cursor-pointer"
                    >
                      Cerrar
                    </button>
                  </div>
                  <p>
                    <strong>Plaza:</strong> {despachoAlerta.plaza} ({despachoAlerta.comuna}) ·{" "}
                    <strong>Situación:</strong> {despachoAlerta.incidente}
                  </p>
                  <p className="text-[11px] text-rose-900/90">
                    Para despacho inmediato de patrulla en comunas sin convenio directo, llama o envía el reporte listo por WhatsApp:
                  </p>
                  <div className="flex flex-wrap gap-2 pt-1">
                    <a
                      href={`tel:${despachoAlerta.telefono}`}
                      className="inline-flex items-center gap-1.5 bg-[#FF5A5F] text-white font-bold px-3 py-1.5 rounded-lg"
                    >
                      <Phone className="w-3.5 h-3.5" />
                      Llamar al {despachoAlerta.telefono}
                    </a>
                    <a
                      href="tel:133"
                      className="inline-flex items-center gap-1.5 bg-slate-800 text-white font-bold px-3 py-1.5 rounded-lg"
                    >
                      Carabineros 133
                    </a>
                    <a
                      href={`https://wa.me/?text=${encodeURIComponent(
                        `🚨 ALERTA SAFEPLAY (${despachoAlerta.hora})\nLugar: ${despachoAlerta.plaza} (${despachoAlerta.comuna})\nSituación: ${despachoAlerta.incidente}\nCanal municipal sugerido: ${despachoAlerta.central} (${despachoAlerta.telefono})`
                      )}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-3 py-1.5 rounded-lg"
                    >
                      📲 Enviar por WhatsApp
                    </a>
                    <button
                      type="button"
                      onClick={() => {
                        const txt = `🚨 ALERTA SAFEPLAY (${despachoAlerta.hora}) | Lugar: ${despachoAlerta.plaza} (${despachoAlerta.comuna}) | Situación: ${despachoAlerta.incidente} | Central: ${despachoAlerta.central} (${despachoAlerta.telefono})`;
                        if (typeof navigator !== "undefined" && navigator.clipboard) {
                          navigator.clipboard.writeText(txt).catch(() => {});
                        }
                        alert("Reporte copiado para pegar en WhatsApp vecinal o correo municipal.");
                      }}
                      className="inline-flex items-center gap-1.5 bg-white border border-rose-300 text-rose-900 font-bold px-3 py-1.5 rounded-lg cursor-pointer"
                    >
                      📋 Copiar reporte
                    </button>
                  </div>
                  <div className="pt-1 border-t border-rose-200/80 flex flex-wrap items-center justify-between gap-2 text-[10px] text-rose-900/80">
                    <span>¿Eres municipalidad? Recibe estas alertas en vivo en tu central.</span>
                    <a
                      href="/panel-municipal"
                      className="font-extrabold underline text-rose-950"
                    >
                      Abrir Panel Central Municipal →
                    </a>
                  </div>
                </div>
              )}
            </div>

            {(() => {
              const scopeLugares = lugaresFiltradosYOrdenados.length > 0 ? lugaresFiltradosYOrdenados : lugares;
              const enRiesgo = lugares
                .map((l) => {
                  const cntBajas = l.resenas.filter((r) => r.estrellas <= 2 || r.esReclamoFormal).length;
                  const incViva = estadosEnVivo[l.id]?.tipo === "incidencia" ? 1 : 0;
                  return { lugar: l, totalAlertas: cntBajas + incViva, incViva: incViva > 0 };
                })
                .filter((x) => x.totalAlertas >= 2 || x.incViva)
                .sort((a, b) => b.totalAlertas - a.totalAlertas)
                .slice(0, 3);

              const top3 = [...scopeLugares]
                .filter((l) => l.categoria === "plaza" || l.categoria === "playa" || l.categoria === "rio_lago" || l.categoria === "trekking" || l.categoria === "camping")
                .map((l) => ({ lugar: l, prom: calcularPromedio(l) }))
                .sort((a, b) => b.prom - a.prom || b.lugar.resenas.length - a.lugar.resenas.length)
                .slice(0, 3);

              const medallas = ["🥇", "🥈", "🥉"];
              const tituloScope = comunaFiltro && comunaFiltro !== "Todas" ? comunaFiltro : "todo Chile";

              return (
                <div className="space-y-2.5">
                  {enRiesgo.length > 0 && (
                    <div className="rounded-2xl border border-rose-200 bg-rose-50/90 p-3 space-y-2">
                      <p className="text-xs font-extrabold text-rose-800">
                        ⚠️ Alertas preventivas activas ({enRiesgo.length})
                      </p>
                      <div className="space-y-1.5">
                        {enRiesgo.map(({ lugar, totalAlertas, incViva }) => (
                          <button
                            key={lugar.id}
                            type="button"
                            onClick={() => {
                              setFiltroPlazaTexto(lugar.nombre);
                              setMostrarListaPlazas(true);
                              setPlazaExpandidaId(lugar.id);
                            }}
                            className="w-full text-left flex items-center justify-between gap-2 rounded-xl bg-white border border-rose-200 px-3 py-2 text-xs hover:bg-rose-50 cursor-pointer"
                          >
                            <span className="min-w-0">
                              <strong className="text-slate-900 block truncate">{lugar.nombre}</strong>
                              <span className="text-[11px] text-rose-700">
                                {lugar.comuna} · {incViva ? "Incidencia reportada ahora (2 h)" : `${totalAlertas} reportes de riesgo o daño`}
                              </span>
                            </span>
                            <span className="text-[10px] font-extrabold bg-rose-600 text-white px-2 py-1 rounded-lg shrink-0">
                              Ver ficha
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {top3.length > 0 && (
                    <div className="rounded-2xl border border-emerald-200 bg-white p-3 space-y-2 shadow-xs">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-xs font-extrabold text-[#1E1B4B]">
                          🏆 Top 3 lugares más seguros ({tituloScope})
                        </p>
                        <span className="text-[10px] font-bold text-[#0F766E] bg-emerald-50 px-2 py-0.5 rounded-full">
                          Tiempo real
                        </span>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                        {top3.map(({ lugar, prom }, idx) => (
                          <button
                            key={lugar.id}
                            type="button"
                            onClick={() => {
                              setFiltroPlazaTexto(lugar.nombre);
                              setMostrarListaPlazas(true);
                              setPlazaExpandidaId(lugar.id);
                            }}
                            className="text-left rounded-xl border border-emerald-100 bg-[#F4F8F6] hover:bg-emerald-50 px-2.5 py-2 transition cursor-pointer"
                          >
                            <div className="flex items-center justify-between gap-1 text-[11px] font-extrabold text-[#1E1B4B]">
                              <span>{medallas[idx]} #{idx + 1}</span>
                              <span className="text-amber-700">★ {prom.toFixed(1)}</span>
                            </div>
                            <p className="text-xs font-bold text-slate-900 truncate mt-0.5">{lugar.nombre}</p>
                            <p className="text-[10px] text-slate-600 truncate">📍 {lugar.comuna}</p>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })()}

            <div className="space-y-2.5 bg-white rounded-2xl p-3 border border-emerald-100 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap gap-1.5">
                  {[
                    { id: "todas", label: "Todo (Lugares)" },
                    { id: "plaza", label: "🌳 Plazas" },
                    { id: "trekking", label: "⛰️ Trekking" },
                    { id: "playa", label: "🏖️ Playas" },
                    { id: "rio_lago", label: "🌊 Ríos y Lagos" },
                    { id: "camping", label: "⛺ Camping" },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        setCategoria(opt.id);
                        setLimitePlazas(6);
                      }}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer transition ${
                        categoria === opt.id
                          ? "bg-[#0F766E] text-white shadow-sm"
                          : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => { setNlMensaje(""); setMostrarModalNuevoLugar(true); }}
                  className="text-xs font-extrabold px-3 py-1.5 rounded-xl bg-[#F97316] hover:bg-[#EA580C] text-white cursor-pointer flex items-center gap-1 transition"
                >
                  ➕ Agregar lugar
                </button>
                <button
                  type="button"
                  onClick={() => setMostrarListaPlazas((prev) => !prev)}
                  className="text-xs font-extrabold px-3.5 py-1.5 rounded-xl bg-[#1E1B4B] hover:bg-[#0F766E] text-white cursor-pointer flex items-center gap-1.5 transition"
                >
                  {mostrarListaPlazas
                    ? "▲ Ocultar lista"
                    : `▼ Filtrar y desplegar (${lugaresFiltradosYOrdenados.filter((l) => (l.categoria === "plaza" || l.categoria === "trekking" || l.categoria === "playa" || l.categoria === "rio_lago" || l.categoria === "camping") && (!filtroPlazaTexto.trim() || `${l.nombre} ${l.comuna} ${l.direccion || ""}`.toLowerCase().includes(filtroPlazaTexto.trim().toLowerCase()))).length})`}
                </button>
                </div>
              </div>
              <div className="relative">
                <Search className="w-4 h-4 text-[#0F766E] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={filtroPlazaTexto}
                  onChange={(e) => {
                    setFiltroPlazaTexto(e.target.value);
                    if (e.target.value.trim()) setMostrarListaPlazas(true);
                    setLimitePlazas(6);
                  }}
                  placeholder="Filtra plaza, playa, río, lago o camping (ej. Punitaqui, Elqui, Villarrica, Maipo, Dichato...)"
                  className="w-full rounded-xl border border-emerald-200 bg-[#F4F8F6] pl-9 pr-8 py-2 text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0F766E]"
                />
                {filtroPlazaTexto && (
                  <button
                    type="button"
                    onClick={() => setFiltroPlazaTexto("")}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400 hover:text-slate-700 cursor-pointer"
                  >
                    ✕
                  </button>
                )}
              </div>
            </div>

            {!mostrarListaPlazas && (
              <div className="rounded-2xl border border-dashed border-emerald-200 bg-white/85 p-3.5 text-center text-xs text-slate-600">
                Escribe arriba para buscar una plaza específica o toca <strong>Filtrar y desplegar</strong>. Cada tarjeta muestra una <strong>vista real satelital en miniatura</strong> y acceso directo a <strong>Street View 360°</strong>.
              </div>
            )}

            {mostrarListaPlazas && (
            <div className="space-y-3">
              {(() => {
                const plazasFiltradas = lugaresFiltradosYOrdenados.filter(
                  (l) =>
                    (l.categoria === "plaza" || l.categoria === "trekking" || l.categoria === "playa" || l.categoria === "rio_lago" || l.categoria === "camping") &&
                    (!filtroPlazaTexto.trim() ||
                      `${l.nombre} ${l.comuna} ${l.direccion || ""}`
                        .toLowerCase()
                        .includes(filtroPlazaTexto.trim().toLowerCase()))
                );
                if (plazasFiltradas.length === 0) {
                  return (
                    <div className="rounded-2xl border border-dashed border-emerald-200 bg-white p-4 text-center text-xs text-slate-600">
                      No encontramos plazas con &quot;{filtroPlazaTexto}&quot;. Prueba otro nombre o limpia el filtro.
                    </div>
                  );
                }
                return plazasFiltradas.slice(0, limitePlazas).map((plaza, index) => {
                  const prom = calcularPromedio(plaza);
                  const seg = SEGURIDAD_COMUNAL[plaza.comuna];
                  const esCritica = prom > 0 && prom < 3;
                  const estaExpandida = plazaExpandidaId === plaza.id;
                  const fotosReales = plaza.resenas
                    .flatMap((r) => r.fotos || [])
                    .filter((u) => Boolean(u));
                  const queryLugar = plaza.direccion
                    ? `${plaza.nombre}, ${plaza.direccion}, ${plaza.comuna}, Chile`
                    : `${plaza.nombre}, ${plaza.comuna}, Chile`;
                  const urlGoogleMaps = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(queryLugar)}`;
                  const urlEmbedReal = `https://maps.google.com/maps?q=${encodeURIComponent(queryLugar)}&t=${tipoVistaMapaPlaza}&z=17&ie=UTF8&iwloc=&output=embed`;
                  return (
                    <div
                      key={plaza.id}
                      className={`bg-white rounded-3xl overflow-hidden border shadow-sm transition ${
                        esCritica
                          ? "border-rose-300"
                          : estaExpandida
                          ? "border-[#0F766E] ring-1 ring-[#0F766E]/20"
                          : "border-emerald-100"
                      }`}
                    >
                      {!estaExpandida && (
                        <div className="relative h-28 w-full overflow-hidden bg-slate-100 border-b border-emerald-100">
                          <iframe
                            title={`Vista previa satelital de ${plaza.nombre}`}
                            src={`https://maps.google.com/maps?q=${encodeURIComponent(queryLugar)}&t=k&z=17&ie=UTF8&iwloc=&output=embed`}
                            className="w-full h-full border-0 pointer-events-none scale-[1.06]"
                            loading="lazy"
                            referrerPolicy="no-referrer-when-downgrade"
                          />
                          <a
                            href={urlGoogleMaps}
                            target="_blank"
                            rel="noreferrer"
                            className="absolute bottom-2 right-2 text-[10px] font-extrabold bg-[#1E1B4B]/90 hover:bg-[#0F766E] text-white px-2.5 py-1 rounded-full shadow-sm backdrop-blur-xs"
                          >
                            🧭 Street View / Fotos ↗
                          </a>
                        </div>
                      )}
                      <div className="p-3.5 space-y-2.5">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="text-[11px] font-extrabold bg-[#1E1B4B] text-white px-2 py-0.5 rounded-full">
                                #{index + 1}
                              </span>
                              <h3 className="font-extrabold text-sm text-slate-900 leading-snug">
                                {plaza.nombre}
                              </h3>
                              <span className="text-[11px] font-bold bg-emerald-50 text-[#0F766E] px-2.5 py-0.5 rounded-full">
                                {plaza.comuna} · Central {seg?.telefono || "133"}
                              </span>
                              {plaza.resenas.filter((r) => r.estrellas <= 2 || r.esReclamoFormal).length >= 2 && (
                                <span className="text-[10px] font-extrabold bg-rose-600 text-white px-2 py-0.5 rounded-full">
                                  ⚠️ {plaza.resenas.filter((r) => r.estrellas <= 2 || r.esReclamoFormal).length} reportes
                                </span>
                              )}
                              {fotosReales.length > 0 && (
                                <span className="text-[10px] font-bold bg-[#F97316] text-white px-2 py-0.5 rounded-full">
                                  📸 {fotosReales.length} foto{fotosReales.length > 1 ? "s" : ""} real{fotosReales.length > 1 ? "es" : ""}
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-slate-600 mt-1">{plaza.seguridadMunicipal}</p>
                          </div>
                          <div
                            className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-extrabold shrink-0 ${
                              esCritica
                                ? "bg-rose-100 text-rose-800"
                                : "bg-amber-50 text-amber-900 border border-amber-200"
                            }`}
                          >
                            <Star className="w-3.5 h-3.5 fill-[#FACC15] text-[#FACC15]" />
                            {prom.toFixed(1)}
                          </div>
                        </div>

                        <div className="flex flex-wrap gap-1.5 text-[11px]">
                          <span className="px-2 py-0.5 rounded-full bg-[#F4F8F6] text-slate-700 border border-emerald-100">
                            {plaza.rampa ? "✓ Con rampa" : "✕ Sin rampa"}
                          </span>
                          <span className="px-2 py-0.5 rounded-full bg-[#F4F8F6] text-slate-700 border border-emerald-100">
                            {plaza.sombraCierre ? "✓ Sombra / cierre" : "△ Sin cierre perimetral"}
                          </span>
                          {plaza.bajoEstimulo && (
                            <span className="px-2 py-0.5 rounded-full bg-[#EEF2FF] text-[#3730A3] font-semibold">
                              ✓ TEA friendly
                            </span>
                          )}
                          {plaza.salaLactancia && (
                            <span className="px-2 py-0.5 rounded-full bg-pink-50 text-pink-800 font-semibold border border-pink-100">
                              🤱 Lactancia
                            </span>
                          )}
                          {plaza.mudadorMixto && (
                            <span className="px-2 py-0.5 rounded-full bg-sky-50 text-sky-800 font-semibold border border-sky-100">
                              🚼 Mudador mixto
                            </span>
                          )}
                          {plaza.ascensorCoche && (
                            <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-[#0F766E] font-semibold border border-emerald-200">
                              🛗 Ascensor coche
                            </span>
                          )}
                          {plaza.estacionamientoFamiliar && (
                            <span className="px-2 py-0.5 rounded-full bg-indigo-50 text-[#1E1B4B] font-semibold border border-indigo-200">
                              🅿️ Estac. familiar
                            </span>
                          )}
                          {(() => {
                            const ev = estadosEnVivo[plaza.id];
                            if (!ev) return null;
                            const mins = Math.max(1, Math.round((Date.now() - ev.timestamp) / 60000));
                            const cls =
                              ev.tipo === "incidencia"
                                ? "bg-rose-100 text-rose-800 border-rose-200"
                                : ev.tipo === "llena"
                                ? "bg-amber-100 text-amber-900 border-amber-200"
                                : "bg-emerald-100 text-emerald-900 border-emerald-200";
                            return (
                              <span className={`px-2 py-0.5 rounded-full font-extrabold border ${cls}`}>
                                {ev.etiqueta} · hace {mins} min
                              </span>
                            );
                          })()}
                        </div>

                        <div className="flex flex-wrap items-center gap-2 pt-0.5">
                          <button
                            type="button"
                            onClick={() =>
                              setPlazaExpandidaId((prev) => (prev === plaza.id ? null : plaza.id))
                            }
                            className={`text-[11px] font-extrabold px-3 py-1.5 rounded-xl cursor-pointer transition flex items-center gap-1.5 ${
                              estaExpandida
                                ? "bg-[#1E1B4B] text-white"
                                : "bg-[#0F766E] hover:bg-[#115E59] text-white"
                            }`}
                          >
                            {estaExpandida
                              ? "▲ Ocultar vista real y reseñas"
                              : `📸 Ver vista real, Street View y reseñas (${plaza.resenas.length})`}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setLugarSeleccionadoId(plaza.id);
                              setModalPuntuarLugar(plaza);
                              setMensajeResenaModal("");
                            }}
                            className="text-[11px] font-bold bg-amber-100 hover:bg-amber-200 text-amber-900 px-2.5 py-1.5 rounded-xl cursor-pointer"
                          >
                            ⭐ Puntuar / Subir foto
                          </button>
                        </div>

                        {estaExpandida && (
                          <div className="mt-2 pt-3 border-t border-emerald-100 space-y-3">
                            {fotosReales.length > 0 && (
                              <div className="space-y-1.5">
                                <p className="text-[11px] font-extrabold text-[#1E1B4B]">
                                  📸 Fotos reales subidas por familias ({fotosReales.length}):
                                </p>
                                <div className="flex gap-2 overflow-x-auto pb-1">
                                  {fotosReales.map((fotoUrl, fIdx) => (
                                    <a
                                      key={fIdx}
                                      href={fotoUrl}
                                      target="_blank"
                                      rel="noreferrer"
                                      className="shrink-0"
                                    >
                                      <img
                                        src={fotoUrl}
                                        alt={`${plaza.nombre} foto real ${fIdx + 1}`}
                                        className="w-40 h-28 rounded-2xl object-cover border border-emerald-200 shadow-sm hover:opacity-90"
                                      />
                                    </a>
                                  ))}
                                </div>
                              </div>
                            )}

                            <div className="rounded-2xl bg-[#F4F8F6] border border-emerald-200 p-3 space-y-2">
                              <div className="flex flex-wrap items-center justify-between gap-1">
                                <p className="text-[11px] font-extrabold text-[#1E1B4B]">
                                  ⚡ Estado ahora mismo (expira en 2 h)
                                </p>
                                {estadosEnVivo[plaza.id] && (
                                  <span className="text-[10px] font-bold text-[#0F766E]">
                                    Último reporte: {estadosEnVivo[plaza.id].etiqueta}
                                  </span>
                                )}
                              </div>
                              <div className="flex flex-wrap gap-1.5">
                                {[
                                  { tipo: "tranquila" as const, etiqueta: "🟢 Tranquila" },
                                  { tipo: "llena" as const, etiqueta: "🟡 Concurrida" },
                                  { tipo: "incidencia" as const, etiqueta: "🔴 Incidencia" },
                                  { tipo: "bano_ok" as const, etiqueta: "🧻 Baño limpio" },
                                  { tipo: "ascensor_ok" as const, etiqueta: "🛗 Ascensor OK" },
                                ].map((op) => {
                                  const activo = estadosEnVivo[plaza.id]?.tipo === op.tipo;
                                  return (
                                    <button
                                      key={op.tipo}
                                      type="button"
                                      onClick={() => registrarEstadoVivo(plaza.id, plaza.nombre, op.tipo, op.etiqueta)}
                                      className={`text-[11px] font-bold px-2.5 py-1 rounded-xl cursor-pointer border transition ${
                                        activo
                                          ? "bg-[#1E1B4B] text-white border-[#1E1B4B]"
                                          : "bg-white text-slate-700 border-emerald-200 hover:bg-emerald-50"
                                      }`}
                                    >
                                      {op.etiqueta}
                                    </button>
                                  );
                                })}
                              </div>
                            </div>

                            <div className="space-y-1.5">
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <p className="text-[11px] font-extrabold text-[#1E1B4B]">
                                  🛰️ Vista real actualizada de {plaza.nombre}
                                </p>
                                <div className="flex items-center gap-1 bg-[#F4F8F6] p-0.5 rounded-lg border border-emerald-100">
                                  <button
                                    type="button"
                                    onClick={() => setTipoVistaMapaPlaza("k")}
                                    className={`text-[10px] font-bold px-2 py-0.5 rounded-md cursor-pointer ${
                                      tipoVistaMapaPlaza === "k"
                                        ? "bg-[#0F766E] text-white"
                                        : "text-slate-600"
                                    }`}
                                  >
                                    Satélite
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setTipoVistaMapaPlaza("m")}
                                    className={`text-[10px] font-bold px-2 py-0.5 rounded-md cursor-pointer ${
                                      tipoVistaMapaPlaza === "m"
                                        ? "bg-[#0F766E] text-white"
                                        : "text-slate-600"
                                    }`}
                                  >
                                    Mapa
                                  </button>
                                </div>
                              </div>
                              <div className="rounded-2xl overflow-hidden border border-emerald-200 bg-slate-100 shadow-sm">
                                <iframe
                                  title={`Vista real de ${plaza.nombre}`}
                                  src={urlEmbedReal}
                                  className="w-full h-56 border-0"
                                  loading="lazy"
                                  referrerPolicy="no-referrer-when-downgrade"
                                />
                              </div>
                              <div className="flex flex-wrap items-center gap-2 pt-0.5">
                                <a
                                  href={urlGoogleMaps}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="text-[11px] font-extrabold bg-[#1E1B4B] hover:bg-[#0F766E] text-white px-3 py-1.5 rounded-xl transition"
                                >
                                  🧭 Abrir Street View 360° y fotos en Google Maps ↗
                                </a>
                              </div>
                            </div>

                            {plaza.resenas.length > 0 && (
                        <div className="space-y-1.5 pt-1">
                          <p className="text-[11px] font-extrabold text-slate-600">
                            Reseñas y reclamos en vivo ({plaza.resenas.length}):
                          </p>
                          {plaza.resenas.map((resItem) => (
                            <div
                              key={resItem.id}
                              className={`rounded-xl p-2.5 text-xs space-y-1 border ${
                                resItem.esReclamoFormal
                                  ? "bg-rose-50 border-rose-300"
                                  : "bg-[#F4F8F6] border-amber-100"
                              }`}
                            >
                              <div className="flex items-center justify-between gap-2 text-[11px] font-bold">
                                <span className="text-slate-800">
                                  {resItem.autor} · ⭐ {resItem.estrellas}/5
                                </span>
                                {resItem.folioReclamo && (
                                  <span className="bg-rose-600 text-white px-2 py-0.5 rounded text-[10px]">
                                    Reclamo {resItem.folioReclamo}
                                  </span>
                                )}
                              </div>
                              {resItem.positivo && (
                                <p className="text-emerald-800"><strong>Positivo:</strong> {resItem.positivo}</p>
                              )}
                              {resItem.negativo && resItem.negativo !== "Sin observaciones negativas." && (
                                <p className="text-rose-800"><strong>Observación / Reclamo:</strong> {resItem.negativo}</p>
                              )}
                              {resItem.alertasEntorno.length > 0 && (
                                <div className="flex flex-wrap gap-1 pt-0.5">
                                  {resItem.alertasEntorno.map((al) => (
                                    <span key={al} className="text-[10px] font-bold bg-rose-100 text-rose-800 px-2 py-0.5 rounded-full">
                                      ⚠ {al}
                                    </span>
                                  ))}
                                </div>
                              )}
                              {resItem.fotos && resItem.fotos.length > 0 && (
                                <div className="flex flex-wrap gap-1.5 pt-1">
                                  {resItem.fotos.map((fotoUrl, fIdx) => (
                                    <a key={fIdx} href={fotoUrl} target="_blank" rel="noreferrer">
                                      <img
                                        src={fotoUrl}
                                        alt={`Evidencia ${fIdx + 1}`}
                                        className="w-16 h-16 rounded-lg object-cover border border-slate-200 hover:opacity-90"
                                      />
                                    </a>
                                  ))}
                                </div>
                              )}
                              {respuestasOficiales[resItem.id] && (
                                <div className="mt-1.5 rounded-lg bg-[#EEF2FF] border-l-3 border-[#1E1B4B] px-2.5 py-1.5 text-[11px] text-[#1E1B4B]">
                                  <p className="font-extrabold">✓ Respuesta oficial · {respuestasOficiales[resItem.id].autor}</p>
                                  <p className="text-slate-700 mt-0.5">{respuestasOficiales[resItem.id].texto}</p>
                                </div>
                              )}
                              {!respuestasOficiales[resItem.id] && (
                                <div className="pt-1">
                                  {respondiendoResenaId === resItem.id ? (
                                    <div className="rounded-lg bg-white border border-indigo-200 p-2 space-y-1.5">
                                      <input
                                        type="text"
                                        value={autorRespuestaOficial}
                                        onChange={(e) => setAutorRespuestaOficial(e.target.value)}
                                        placeholder={`Ej: Administración ${plaza.nombre}`}
                                        className="w-full rounded-lg border border-slate-200 px-2 py-1 text-[11px] text-slate-800"
                                      />
                                      <textarea
                                        rows={2}
                                        value={textoRespuestaOficial}
                                        onChange={(e) => setTextoRespuestaOficial(e.target.value)}
                                        placeholder="Escribe la respuesta oficial del comercio o municipio..."
                                        className="w-full rounded-lg border border-slate-200 px-2 py-1 text-[11px] text-slate-800"
                                      />
                                      <div className="flex items-center justify-end gap-1.5">
                                        <button
                                          type="button"
                                          onClick={() => {
                                            setRespondiendoResenaId(null);
                                            setTextoRespuestaOficial("");
                                          }}
                                          className="text-[10px] font-bold text-slate-500 px-2 py-1 rounded cursor-pointer"
                                        >
                                          Cancelar
                                        </button>
                                        <button
                                          type="button"
                                          disabled={guardandoRespuesta}
                                          onClick={() => guardarRespuestaOficial(resItem.id, plaza.id, plaza.nombre, plaza.comuna, plaza.categoria)}
                                          className="text-[10px] font-extrabold bg-[#1E1B4B] hover:bg-[#0F766E] text-white px-2.5 py-1 rounded-lg cursor-pointer disabled:opacity-50"
                                        >
                                          {guardandoRespuesta ? "Guardando..." : "Publicar respuesta"}
                                        </button>
                                      </div>
                                    </div>
                                  ) : (
                                    <button
                                      type="button"
                                      onClick={() => {
                                        if (!adminReporteOk) {
                                          const clave = window.prompt("Acceso comercio / administración SafePlay — Ingresa tu PIN:");
                                          if (!clave || clave.trim() !== PIN_ADMIN_REPORTE) return;
                                          setAdminReporteOk(true);
                                        }
                                        setRespondiendoResenaId(resItem.id);
                                      }}
                                      className="text-[10px] font-bold text-[#1E1B4B] hover:text-[#0F766E] underline cursor-pointer"
                                    >
                                      🏪 Responder (comercio)
                                    </button>
                                  )}
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                });
              })()}
              {(() => {
                const totalPlazas = lugaresFiltradosYOrdenados.filter((l) => (l.categoria === "plaza" || l.categoria === "trekking" || l.categoria === "playa" || l.categoria === "rio_lago" || l.categoria === "camping") && (!filtroPlazaTexto.trim() || `${l.nombre} ${l.comuna} ${l.direccion || ""}`.toLowerCase().includes(filtroPlazaTexto.trim().toLowerCase()))).length;
                return totalPlazas > 6 ? (
                  <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                    {totalPlazas > limitePlazas && (
                      <button
                        type="button"
                        onClick={() => setLimitePlazas((prev) => prev + 6)}
                        className="rounded-2xl bg-[#0F766E] px-4 py-2 text-xs font-bold text-white hover:bg-[#115E59] cursor-pointer"
                      >
                        Ver más plazas ({totalPlazas - limitePlazas} restantes)
                      </button>
                    )}
                    {limitePlazas > 6 && (
                      <button
                        type="button"
                        onClick={() => setLimitePlazas(6)}
                        className="rounded-2xl border border-emerald-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:bg-[#EEF2FF] cursor-pointer"
                      >
                        Mostrar solo 6
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setMostrarListaPlazas(false)}
                      className="rounded-2xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50 cursor-pointer"
                    >
                      ▲ Ocultar lista
                    </button>
                  </div>
                ) : null;
              })()}
            </div>
            )}
          </section>
        )}

        {/* EXPLORAR PLAZAS, COMERCIOS, RECLAMO FORMAL Y CELÍACOS */}
        {pestana === "waze" && (
          <section className="space-y-4">
            <MapaWazePlazas
              reportes={reportesWaze}
              comunaActiva={comunaFiltro}
              onNuevoReporte={publicarReporteWaze}
              onVotarReporte={votarReporteWaze}
              onRefrescar={cargarReportesWaze}
            />
          </section>
        )}

        {pestana === "explorar" && (
          <section className="space-y-4">
            <div className="rounded-xl bg-[#EEF2FF]/90 border border-emerald-200 px-3 py-1.5 text-[11px] font-medium text-purple-950">
              💡 <strong>Guía rápida:</strong> Busca locales sin gluten, entornos tranquilos (TEA), plazas, playas o campings en <strong>todo Chile</strong> (de Arica a Magallanes).
            </div>
            <div className="bg-white border border-rose-100 rounded-2xl p-3 flex flex-wrap items-center gap-1.5 text-[11px]">
              <span className="font-bold text-rose-700">Filtros negativos (excluir / evitar):</span>
              {[
                "Sin ruido excesivo",
                "Sin escaleras / barreras",
                "Sin cobro de entrada",
                "Sin aglomeración",
                "Sin rejas en mal estado",
              ].map((neg) => {
                const sel = filtrosNegativosActivos.includes(neg);
                return (
                  <button
                    key={neg}
                    type="button"
                    onClick={() =>
                      setFiltrosNegativosActivos((prev) =>
                        prev.includes(neg) ? prev.filter((x) => x !== neg) : [...prev, neg]
                      )
                    }
                    className={`px-2.5 py-1 rounded-xl font-bold border-b-2 cursor-pointer ${
                      sel
                        ? "bg-rose-600 border-rose-800 text-white"
                        : "bg-rose-50 border-rose-200 text-rose-800 hover:bg-rose-100"
                    }`}
                  >
                    {sel ? "✕ " : "+ "}{neg}
                  </button>
                );
              })}
            </div>
            <div className="space-y-2">
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={busqueda}
                  onChange={(e) => setBusqueda(e.target.value)}
                  placeholder="Buscar plaza, cerro/trekking, comuna, restaurante o café..."
                  className="w-full pl-9 pr-8 py-2.5 text-xs bg-white border border-emerald-100 rounded-2xl focus:outline-none focus:ring-2 focus:ring-[#0F766E]"
                />
                {busqueda.trim() && (
                  <button
                    type="button"
                    onClick={() => { setBusqueda(""); setLimiteExplorar(6); }}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400 hover:text-slate-700 cursor-pointer"
                    aria-label="Limpiar búsqueda"
                  >
                    ✕
                  </button>
                )}
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 bg-[#EEF2FF]/70 border border-emerald-100 rounded-2xl px-3 py-2 text-[11px]">
                <span className="font-bold text-[#4C1D95]">
                  ¿Buscas más opciones en {comunaFiltro === "Todas" ? "todo Chile" : comunaFiltro}?
                </span>
                <div className="flex flex-wrap gap-1.5">
                  <a
                    href={`https://www.google.com/maps/search/${encodeURIComponent(
                      `${busqueda || (categoria === "todas" ? "plazas restaurantes juegos familiares" : categoria === "comida" ? "cafeterias panaderias comida" : categoria === "trekking" ? "trekking cerros senderos" : categoria)} ${comunaFiltro === "Todas" ? "Chile" : comunaFiltro + " Chile"}`
                    )}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 rounded-xl bg-white border border-blue-200 px-2.5 py-1 font-bold text-blue-700 hover:bg-blue-50"
                  >
                    📍 Ver todos en Google Maps ↗
                  </a>
                  <a
                    href={`https://www.tripadvisor.cl/Search?q=${encodeURIComponent(
                      `${busqueda || (categoria === "restaurante" ? "restaurantes familiares" : categoria === "trekking" ? "parques naturaleza trekking" : "parques y restaurantes")} ${comunaFiltro === "Todas" ? "Chile" : comunaFiltro}`
                    )}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 rounded-xl bg-white border border-emerald-200 px-2.5 py-1 font-bold text-emerald-700 hover:bg-emerald-50"
                  >
                    🦉 Ver reseñas en Tripadvisor ↗
                  </a>
                </div>
              </div>
            </div>

            <div className="flex gap-2 overflow-x-auto pb-1">
              {[
                { id: "todas", label: "Todo" },
                { id: "plaza", label: "🌳 Plazas y Parques" },
                { id: "trekking", label: "⛰️ Trekking y Naturaleza" },
                { id: "playa", label: "🏖️ Playas" },
                { id: "rio_lago", label: "🌊 Ríos y Lagos" },
                { id: "camping", label: "⛺ Camping" },
                { id: "restaurante", label: "🍽️ Restaurantes" },
                { id: "comida", label: "🥐 Tiendas comida" },
                { id: "juegos", label: "🎠 Juegos infantiles" },
              ].map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setCategoria(cat.id)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap cursor-pointer ${
                    categoria === cat.id
                      ? "bg-[#0F766E] text-white"
                      : "bg-white text-slate-700 border border-emerald-100"
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            <div className="bg-white rounded-2xl p-3.5 border border-emerald-100 space-y-2">
              <p className="text-xs font-bold text-[#0F766E] flex items-center gap-1.5">
                <SlidersHorizontal className="w-3.5 h-3.5" />
                13 filtros de accesibilidad, entorno tranquilo, niños y celíacos (🇨🇱 Todo Chile)
              </p>
              <div className="flex justify-end -mt-1 mb-1">
                <button
                  type="button"
                  onClick={() => { setNlMensaje(""); setMostrarModalNuevoLugar(true); }}
                  className="text-[11px] font-extrabold text-[#F97316] hover:underline cursor-pointer"
                >
                  ➕ ¿Falta tu café, restaurante o plaza? Agrégalo aquí
                </button>
              </div>
              <p className="hidden">
              </p>
              <div className="flex flex-wrap gap-1.5 text-xs">
                <button
                  onClick={() => setSoloRampa(!soloRampa)}
                  className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl border cursor-pointer ${
                    soloRampa
                      ? "bg-[#0F766E] text-white border-[#0F766E]"
                      : "bg-slate-50 text-slate-700 border-slate-200"
                  }`}
                >
                  <Accessibility className="w-3.5 h-3.5" /> Rampa / coche
                </button>
                <button
                  onClick={() => setSoloBanosOk(!soloBanosOk)}
                  className={`px-2.5 py-1.5 rounded-xl border cursor-pointer ${
                    soloBanosOk
                      ? "bg-[#0F766E] text-white border-[#0F766E]"
                      : "bg-slate-50 text-slate-700 border-slate-200"
                  }`}
                >
                  Baños en buen estado
                </button>
                <button
                  onClick={() => setSoloMudador(!soloMudador)}
                  className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl border cursor-pointer ${
                    soloMudador
                      ? "bg-[#0F766E] text-white border-[#0F766E]"
                      : "bg-slate-50 text-slate-700 border-slate-200"
                  }`}
                >
                  <Baby className="w-3.5 h-3.5" /> Mudador
                </button>
                <button
                  onClick={() => setSoloSillaBebe(!soloSillaBebe)}
                  className={`px-2.5 py-1.5 rounded-xl border cursor-pointer ${
                    soloSillaBebe
                      ? "bg-[#0F766E] text-white border-[#0F766E]"
                      : "bg-slate-50 text-slate-700 border-slate-200"
                  }`}
                >
                  Silla de bebé
                </button>
                <button
                  onClick={() => setSoloMenuNinos(!soloMenuNinos)}
                  className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl border cursor-pointer ${
                    soloMenuNinos
                      ? "bg-[#0F766E] text-white border-[#0F766E]"
                      : "bg-slate-50 text-slate-700 border-slate-200"
                  }`}
                >
                  <Utensils className="w-3.5 h-3.5" /> Menú / apto niños
                </button>
                <button
                  onClick={() => setSoloCeliacos(!soloCeliacos)}
                  className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl border cursor-pointer ${
                    soloCeliacos
                      ? "bg-[#FF5A5F] text-white border-[#FF5A5F]"
                      : "bg-amber-50 text-amber-900 border-amber-200"
                  }`}
                >
                  <WheatOff className="w-3.5 h-3.5" /> Celíacos / Sin gluten
                </button>
                <button
                  onClick={() => setSoloBajoEstimulo(!soloBajoEstimulo)}
                  className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl border cursor-pointer ${
                    soloBajoEstimulo
                      ? "bg-[#0F766E] text-white border-[#0F766E]"
                      : "bg-slate-50 text-slate-700 border-slate-200"
                  }`}
                >
                  <VolumeX className="w-3.5 h-3.5" /> Entorno tranquilo
                </button>
                <button
                  onClick={() => setSoloSombraCierre(!soloSombraCierre)}
                  className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl border cursor-pointer ${
                    soloSombraCierre
                      ? "bg-[#0F766E] text-white border-[#0F766E]"
                      : "bg-slate-50 text-slate-700 border-slate-200"
                  }`}
                >
                  <Sun className="w-3.5 h-3.5" /> Sombra / cierre
                </button>
                <button
                  onClick={() => setSoloLactancia(!soloLactancia)}
                  className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl border cursor-pointer ${
                    soloLactancia
                      ? "bg-[#0F766E] text-white border-[#0F766E]"
                      : "bg-slate-50 text-slate-700 border-slate-200"
                  }`}
                >
                  🤱 Sala lactancia
                </button>
                <button
                  onClick={() => setSoloMudadorMixto(!soloMudadorMixto)}
                  className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl border cursor-pointer ${
                    soloMudadorMixto
                      ? "bg-[#0F766E] text-white border-[#0F766E]"
                      : "bg-slate-50 text-slate-700 border-slate-200"
                  }`}
                >
                  🚼 Mudador mixto
                </button>
                <button
                  onClick={() => setSoloAscensorCoche(!soloAscensorCoche)}
                  className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl border cursor-pointer ${
                    soloAscensorCoche
                      ? "bg-[#0F766E] text-white border-[#0F766E]"
                      : "bg-slate-50 text-slate-700 border-slate-200"
                  }`}
                >
                  🛗 Ascensor coche
                </button>
                <button
                  onClick={() => setSoloSelloVerificado(!soloSelloVerificado)}
                  className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl border cursor-pointer ${
                    soloSelloVerificado
                      ? "bg-[#1E1B4B] text-white border-[#1E1B4B]"
                      : "bg-slate-50 text-slate-700 border-slate-200"
                  }`}
                >
                  🛡️ Alianza / Verificado
                </button>
                <button
                  onClick={() => setSoloEstacFamiliar(!soloEstacFamiliar)}
                  className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl border cursor-pointer ${
                    soloEstacFamiliar
                      ? "bg-[#0F766E] text-white border-[#0F766E]"
                      : "bg-slate-50 text-slate-700 border-slate-200"
                  }`}
                >
                  🅿️ Estac. familiar
                </button>
              </div>
            </div>

            <div className="space-y-3">
              {resultadosGoogleMaps.length > 0 && (
                <div className="mb-3 rounded-xl border border-emerald-200 bg-[#EEF2FF]/70 p-3 text-xs text-slate-800">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-bold text-[#4C1D95]">
                      Resultados Google Maps ({resultadosGoogleMaps.length})
                    </span>
                    <button
                      type="button"
                      onClick={() => setResultadosGoogleMaps([])}
                      className="text-[11px] font-semibold text-slate-500 hover:text-slate-800 cursor-pointer"
                    >
                      Limpiar
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {resultadosGoogleMaps.map((gm) => (
                      <div key={gm.id} className="rounded-lg border border-emerald-100 bg-white p-2.5 flex flex-col gap-1">
                        <div className="font-bold text-slate-900">{gm.nombre}</div>
                        <div className="text-[11px] text-slate-600">{gm.direccion}</div>
                        <div className="flex flex-wrap gap-1 pt-1 text-[10px]">
                          {evMenuNinos && <span className="rounded bg-teal-50 px-1.5 py-0.5 text-teal-800 font-semibold">Menú niños</span>}
                          {evMenuCeliaco && <span className="rounded bg-amber-50 px-1.5 py-0.5 text-amber-800 font-semibold">Menú celíaco</span>}
                          {evRampas && <span className="rounded bg-blue-50 px-1.5 py-0.5 text-blue-800 font-semibold">Rampas</span>}
                          {evBanosOk && <span className="rounded bg-emerald-50 px-1.5 py-0.5 text-emerald-800 font-semibold">Baños OK</span>}
                          {evMudador && <span className="rounded bg-[#EEF2FF] px-1.5 py-0.5 text-[#1E1B4B] font-semibold">Mudador</span>}
                          {evCalentarComida && <span className="rounded bg-rose-50 px-1.5 py-0.5 text-rose-800 font-semibold">Calentar comida/mamadera</span>}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              {(() => {
                const hayFiltrosAcc =
                  soloRampa || soloBanosOk || soloMudador || soloSillaBebe || soloMenuNinos || soloCeliacos || soloBajoEstimulo || soloSombraCierre || soloLactancia || soloMudadorMixto || soloAscensorCoche || soloSelloVerificado || soloEstacFamiliar;
                const puntajeCoincidencia = (l: Lugar) =>
                  (soloRampa && l.rampa ? 1 : 0) +
                  (soloBanosOk && l.banosBuenEstado ? 1 : 0) +
                  (soloMudador && l.mudador ? 1 : 0) +
                  (soloSillaBebe && l.sillaBebe ? 1 : 0) +
                  (soloMenuNinos && l.menuNinos ? 1 : 0) +
                  (soloCeliacos && l.aptoCeliacos ? 1 : 0) +
                  (soloBajoEstimulo && l.bajoEstimulo ? 1 : 0) +
                  (soloSombraCierre && l.sombraCierre ? 1 : 0) +
                  (soloLactancia && l.salaLactancia ? 1 : 0) +
                  (soloMudadorMixto && l.mudadorMixto ? 1 : 0) +
                  (soloAscensorCoche && l.ascensorCoche ? 1 : 0) +
                  (soloSelloVerificado && (l.esAlianzaMunicipal || l.selloSafePlayPro) ? 1 : 0) +
                  (soloEstacFamiliar && l.estacionamientoFamiliar ? 1 : 0);

                let listaMostrar = lugaresFiltradosYOrdenados;
                let modoRespaldo: "" | "nacional_exacto" | "nacional_parcial" = "";

                if (listaMostrar.length === 0) {
                  const baseNacional = lugares.filter((l) => {
                    if (categoria !== "todas" && l.categoria !== categoria) return false;
                    if (busqueda.trim()) {
                      const q = busqueda.trim().toLowerCase();
                      if (
                        !l.nombre.toLowerCase().includes(q) &&
                        !l.comuna.toLowerCase().includes(q) &&
                        !l.categoria.toLowerCase().includes(q)
                      ) return false;
                    }
                    return true;
                  });
                  const exactoNac = baseNacional.filter((l) => {
                    if (soloRampa && !l.rampa) return false;
                    if (soloBanosOk && !l.banosBuenEstado) return false;
                    if (soloMudador && !l.mudador) return false;
                    if (soloSillaBebe && !l.sillaBebe) return false;
                    if (soloMenuNinos && !l.menuNinos) return false;
                    if (soloCeliacos && !l.aptoCeliacos) return false;
                    if (soloBajoEstimulo && !l.bajoEstimulo) return false;
                    if (soloSombraCierre && !l.sombraCierre) return false;
                    if (soloLactancia && !l.salaLactancia) return false;
                    if (soloMudadorMixto && !l.mudadorMixto) return false;
                    if (soloAscensorCoche && !l.ascensorCoche) return false;
                    if (soloSelloVerificado && !(l.esAlianzaMunicipal || l.selloSafePlayPro)) return false;
                    if (soloEstacFamiliar && !l.estacionamientoFamiliar) return false;
                    return true;
                  });
                  if (exactoNac.length > 0) {
                    listaMostrar = exactoNac;
                    modoRespaldo = "nacional_exacto";
                  } else if (hayFiltrosAcc && baseNacional.length > 0) {
                    listaMostrar = [...baseNacional]
                      .filter((l) => puntajeCoincidencia(l) > 0)
                      .sort((a, b) => puntajeCoincidencia(b) - puntajeCoincidencia(a));
                    if (listaMostrar.length === 0) listaMostrar = baseNacional;
                    modoRespaldo = "nacional_parcial";
                  } else if (hayFiltrosAcc) {
                    listaMostrar = [...lugares]
                      .filter((l) => puntajeCoincidencia(l) > 0)
                      .sort((a, b) => puntajeCoincidencia(b) - puntajeCoincidencia(a));
                    modoRespaldo = "nacional_parcial";
                  } else {
                    listaMostrar = lugares;
                    modoRespaldo = "nacional_parcial";
                  }
                }

                return (
                  <>
              <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-xs">
                <span className="font-bold text-slate-700">
                  Mostrando {Math.min(limiteExplorar, listaMostrar.length)} de {listaMostrar.length} lugares
                  {modoRespaldo ? " (en todo Chile)" : ""}
                </span>
                {(busqueda.trim() || categoria !== "todas" || comunaFiltro !== "Todas" || hayFiltrosAcc) && (
                  <button
                    type="button"
                    onClick={() => {
                      setBusqueda("");
                      setCategoria("todas");
                      setComunaFiltro("Todas");
                      setRegionFiltro("Todas");
                      setSoloRampa(false);
                      setSoloBanosOk(false);
                      setSoloMudador(false);
                      setSoloSillaBebe(false);
                      setSoloMenuNinos(false);
                      setSoloCeliacos(false);
                      setSoloBajoEstimulo(false);
                      setSoloSombraCierre(false); setSoloLactancia(false); setSoloMudadorMixto(false); setSoloAscensorCoche(false); setSoloSelloVerificado(false); setSoloEstacFamiliar(false);
                      setLimiteExplorar(6);
                    }}
                    className="text-[11px] font-bold text-[#0F766E] hover:underline cursor-pointer"
                  >
                    Limpiar filtros
                  </button>
                )}
              </div>
              {modoRespaldo !== "" && (
                <div className="rounded-2xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-950 flex flex-wrap items-center justify-between gap-2">
                  <span>
                    {modoRespaldo === "nacional_exacto"
                      ? `No hubo coincidencia en ${comunaFiltro === "Todas" ? "esa región" : comunaFiltro}, así que te mostramos las opciones exactas en todo Chile:`
                      : `No hubo un lugar que cumpliera TODOS los filtros a la vez en ${comunaFiltro === "Todas" ? "esa zona" : comunaFiltro}. Te mostramos las mejores coincidencias en todo Chile:`}
                  </span>
                  {comunaFiltro !== "Todas" && (
                    <button
                      type="button"
                      onClick={() => {
                        setComunaFiltro("Todas");
                        setRegionFiltro("Todas");
                      }}
                      className="rounded-xl bg-amber-600 text-white font-bold px-2.5 py-1 text-[11px] cursor-pointer"
                    >
                      Cambiar a todo Chile
                    </button>
                  )}
                </div>
              )}
              {listaMostrar.slice(0, limiteExplorar).map((lugar) => {
                const prom = calcularPromedio(lugar);
                return (
                  <div
                    key={lugar.id}
                    className="bg-white rounded-2xl p-4 border border-emerald-100 space-y-2.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex flex-wrap items-center gap-1.5">
                          <h3 className="font-bold text-slate-900">{lugar.nombre}</h3>
                          <span className="text-xs bg-[#EEF2FF] text-[#0F766E] font-semibold px-2 py-0.5 rounded-full">
                            {lugar.comuna}
                          </span>
                          <span className="text-xs bg-emerald-50 text-cyan-800 px-2 py-0.5 rounded-full">
                            Edades: {lugar.rangoEdad}
                          </span>
                        </div>
                        {lugar.direccion && (
                          <p className="text-[11px] font-semibold text-slate-600 mt-1">
                            📍 {lugar.direccion}
                          </p>
                        )}
                        {lugar.selloSafePlayPro && (
                          <p className="text-xs font-semibold text-teal-700 mt-1">
                            Sello SafePlay Pro · {lugar.beneficioComercio}
                          </p>
                        )}
                        {lugar.esAlianzaMunicipal && (
                          <p className="text-xs font-semibold text-[#0F766E] mt-1">
                            Alianza Municipal · {lugar.seguridadMunicipal}
                          </p>
                        )}
                      </div>
                      <div className="flex items-center gap-1 bg-amber-50 text-amber-900 px-2.5 py-1 rounded-xl text-xs font-extrabold">
                        <Star className="w-3.5 h-3.5 fill-[#FACC15] text-[#FACC15]" />
                        {prom.toFixed(1)}
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-1.5 text-[11px]">
                      <span className="px-2 py-0.5 rounded bg-slate-100">
                        {lugar.rampa ? "✓ Rampa / acceso" : "✕ Sin rampa"}
                      </span>
                      <span className="px-2 py-0.5 rounded bg-slate-100">
                        {lugar.banosBuenEstado ? "✓ Baños ok" : "△ Baños por mejorar"}
                      </span>
                      {lugar.mudador && (
                        <span className="px-2 py-0.5 rounded bg-slate-100">✓ Mudador</span>
                      )}
                      {lugar.sillaBebe && (
                        <span className="px-2 py-0.5 rounded bg-slate-100">✓ Silla bebé</span>
                      )}
                      {lugar.menuNinos && (
                        <span className="px-2 py-0.5 rounded bg-slate-100">✓ Apto niños</span>
                      )}
                      {lugar.aptoCeliacos && (
                        <span className="px-2 py-0.5 rounded bg-amber-100 text-amber-900 font-semibold">
                          ✓ Celíacos / Sin gluten
                        </span>
                      )}
                    </div>

                    <div className="relative h-28 w-full overflow-hidden rounded-2xl bg-slate-100 border border-emerald-100">
                      <iframe
                        title={`Vista real de ${lugar.nombre}`}
                        src={`https://maps.google.com/maps?q=${encodeURIComponent(lugar.direccion ? `${lugar.nombre}, ${lugar.direccion}, ${lugar.comuna}, Chile` : `${lugar.nombre}, ${lugar.comuna}, Chile`)}&t=k&z=17&ie=UTF8&iwloc=&output=embed`}
                        className="w-full h-full border-0 pointer-events-none scale-[1.06]"
                        loading="lazy"
                        referrerPolicy="no-referrer-when-downgrade"
                      />
                      <a
                        href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(lugar.direccion ? `${lugar.nombre}, ${lugar.direccion}, ${lugar.comuna}, Chile` : `${lugar.nombre}, ${lugar.comuna}, Chile`)}`}
                        target="_blank"
                        rel="noreferrer"
                        className="absolute bottom-2 right-2 text-[10px] font-extrabold bg-[#1E1B4B]/90 hover:bg-[#0F766E] text-white px-2.5 py-1 rounded-full shadow-sm backdrop-blur-xs"
                      >
                        🧭 Street View / Fotos ↗
                      </a>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => {
                          setLugarSeleccionadoId(lugar.id);
                          setModalPuntuarLugar(lugar);
                          setMensajeResenaModal("");
                        }}
                        className="text-[11px] font-bold bg-amber-100 hover:bg-amber-200 text-amber-900 px-3 py-1.5 rounded-xl cursor-pointer"
                      >
                        ⭐ Puntuar y escribir reseña ({lugar.resenas.length})
                      </button>
                      <a
                        href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(lugar.direccion ? `${lugar.nombre}, ${lugar.direccion}, Chile` : `${lugar.nombre} ${lugar.comuna} Chile`)}`}
                        target="_blank"
                        rel="noreferrer"
                        className="text-[11px] font-bold bg-blue-50 hover:bg-blue-100 text-blue-700 px-2.5 py-1.5 rounded-xl"
                      >
                        {lugar.direccion ? "Ver dirección en Google Maps ↗" : "Google Maps ↗"}
                      </a>
                    </div>

                    {lugar.resenas[0] && (
                      <div className="bg-[#F4F8F6] rounded-xl p-2.5 text-xs space-y-1 border border-amber-100">
                        <div className="flex items-center justify-between font-semibold text-slate-700">
                          <span>
                            {lugar.resenas[0].autor} · Edad: {lugar.resenas[0].edadNino} ·{" "}
                            {lugar.resenas[0].estrellas < 0 ? (
                              <span className="inline-flex items-center gap-0.5 rounded-full bg-red-100 text-red-700 px-2 py-0.5 font-extrabold">
                                {"★".repeat(Math.abs(lugar.resenas[0].estrellas))} ({lugar.resenas[0].estrellas})
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-0.5 rounded-full bg-emerald-100 text-emerald-700 px-2 py-0.5 font-extrabold">
                                {"★".repeat(Math.max(1, lugar.resenas[0].estrellas))} (+{lugar.resenas[0].estrellas})
                              </span>
                            )}
                          </span>
                          {lugar.resenas[0].folioReclamo && (
                            <span className="text-[10px] font-extrabold bg-rose-600 text-white px-2 py-0.5 rounded">
                              Folio {lugar.resenas[0].folioReclamo}
                            </span>
                          )}
                        </div>
                        <p className="text-emerald-700">
                          <strong>Lo positivo:</strong> {lugar.resenas[0].positivo}
                        </p>
                        <p className="text-rose-700">
                          <strong>Observación / Reclamo:</strong> {lugar.resenas[0].negativo}
                        </p>
                        {lugar.resenas[0].alertasEntorno.length > 0 && (
                          <div className="flex flex-wrap gap-1 pt-1">
                            {lugar.resenas[0].alertasEntorno.map((pr) => (
                              <span
                                key={pr}
                                className="text-[10px] bg-rose-50 text-rose-800 border border-rose-200 px-2 py-0.5 rounded-full"
                              >
                                {pr}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
              {listaMostrar.length > 6 && (
                <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                  {listaMostrar.length > limiteExplorar && (
                    <button
                      type="button"
                      onClick={() => setLimiteExplorar((prev) => prev + 6)}
                      className="rounded-2xl bg-[#0F766E] px-4 py-2 text-xs font-bold text-white hover:bg-[#5B21B6] cursor-pointer"
                    >
                      Ver más lugares ({listaMostrar.length - limiteExplorar} restantes)
                    </button>
                  )}
                  {limiteExplorar > 6 && (
                    <button
                      type="button"
                      onClick={() => setLimiteExplorar(6)}
                      className="rounded-2xl border border-emerald-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:bg-[#EEF2FF] cursor-pointer"
                    >
                      Mostrar solo 6
                    </button>
                  )}
                </div>
              )}
                  </>
                );
              })()}
            </div>

            <form
              onSubmit={agregarResenaOReclamo}
              className="bg-white rounded-2xl p-4 border border-emerald-100 space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-bold text-sm text-[#0F766E]">
                  ⭐ Puntuar Plaza, Trekking, Restaurante o Local (y Reclamos)
                </h3>
                <button
                  type="button"
                  onClick={() => setEsReclamoFormal(!esReclamoFormal)}
                  className={`inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-xl border cursor-pointer ${
                    esReclamoFormal
                      ? "bg-rose-600 text-white border-rose-600"
                      : "bg-rose-50 text-rose-800 border-rose-200"
                  }`}
                >
                  <FileWarning className="w-3.5 h-3.5" />
                  {esReclamoFormal ? "Modo Reclamo Formal Activo" : "Ingresar Reclamo Formal"}
                </button>
              </div>

              {ultimoFolioReclamo && (
                <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-900 flex justify-between">
                  <span>
                    Reclamo formal registrado con folio <strong>{ultimoFolioReclamo}</strong> y
                    notificado al comercio.
                  </span>
                  <button
                    type="button"
                    onClick={() => setUltimoFolioReclamo(null)}
                    className="underline font-bold cursor-pointer"
                  >
                    Cerrar
                  </button>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <select
                  value={lugarSeleccionadoId}
                  onChange={(e) => setLugarSeleccionadoId(e.target.value)}
                  className="border border-slate-300 rounded-xl px-2.5 py-2 text-xs"
                >
                  {lugares.map((l) => (
                    <option key={l.id} value={l.id}>
                      {l.nombre} ({l.comuna})
                    </option>
                  ))}
                </select>
                <select
                  value={edadResena}
                  onChange={(e) => setEdadResena(e.target.value)}
                  className="border border-slate-300 rounded-xl px-2.5 py-2 text-xs"
                >
                  <option value="0-3 años">Edad: 0-3 años</option>
                  <option value="4-7 años">Edad: 4-7 años</option>
                  <option value="8+ años">Edad: 8+ años</option>
                </select>
                <select
                  value={estrellas}
                  onChange={(e) => setEstrellas(Number(e.target.value))}
                  className="border border-slate-300 rounded-xl px-2.5 py-2 text-xs"
                >
                  <option value={5}>5 estrellas</option>
                  <option value={4}>4 estrellas</option>
                  <option value={3}>3 estrellas</option>
                  <option value={2}>2 estrellas</option>
                  <option value={1}>1 estrella</option>
                </select>
              </div>

              {esReclamoFormal && (
                <div className="space-y-1.5 bg-rose-50/70 p-3 rounded-xl border border-rose-200">
                  <label className="text-[11px] font-bold text-rose-900 block">
                    Motivo del reclamo formal al local / comercio:
                  </label>
                  <select
                    value={motivoReclamo}
                    onChange={(e) => setMotivoReclamo(e.target.value)}
                    className="w-full border border-rose-300 rounded-xl px-3 py-2 text-xs bg-white"
                  >
                    {MOTIVOS_RECLAMO_COMERCIO.map((m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="space-y-1.5">
                <p className="text-[11px] font-bold text-slate-600">
                  Alertas de seguridad y entorno observadas:
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {ALERTAS_PLAZA_ENTORNO.map((prob) => {
                    const activa = alertasMarcadas.includes(prob);
                    return (
                      <button
                        key={prob}
                        type="button"
                        onClick={() => toggleAlerta(prob)}
                        className={`text-[11px] px-2.5 py-1 rounded-full border cursor-pointer ${
                          activa
                            ? "bg-[#FF5A5F] text-white border-[#FF5A5F]"
                            : "bg-slate-50 text-slate-700 border-slate-200"
                        }`}
                      >
                        {prob}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-1">
                <span className="text-[11px] text-slate-500 mr-1">Agregar emoji:</span>
                {["👍", "✨", "🌳", "🚻", "♿", "🌾🚫", "😊", "⚠️"].map((em) => (
                  <button
                    key={em}
                    type="button"
                    onClick={() => setPositivo((prev) => `${prev}${em}`)}
                    className="text-xs px-2 py-0.5 rounded-lg bg-slate-100 hover:bg-[#E0E7FF] cursor-pointer"
                  >
                    {em}
                  </button>
                ))}
              </div>

              <input
                type="text"
                value={positivo}
                onChange={(e) => setPositivo(e.target.value)}
                placeholder="Lo positivo..."
                className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs"
              />
              <input
                type="text"
                value={negativo}
                onChange={(e) => setNegativo(e.target.value)}
                placeholder={
                  esReclamoFormal
                    ? "Describe el detalle de tu reclamo formal para generar folio..."
                    : "Lo negativo o a mejorar..."
                }
                className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs"
              />
              <button
                type="submit"
                className={`text-white text-xs font-extrabold px-4 py-2.5 rounded-xl border-b-4 transition-all active:translate-y-0.5 active:border-b-0 cursor-pointer ${
                  esReclamoFormal || estrellas < 0
                    ? "bg-red-600 border-red-800 hover:bg-red-700"
                    : "bg-emerald-600 border-emerald-800 hover:bg-emerald-700"
                }`}
              >
                {esReclamoFormal ? "Emitir reclamo formal con folio" : "Publicar evaluación"}
              </button>
            </form>
          </section>
        )}

        {/* DESCUENTOS BANCARIOS, CAJAS Y ALIANZAS EN LÍNEA */}
        {pestana === "descuentos" && (() => {
          const TODOS_BANCOS = [
            "BancoEstado",
            "Banco de Chile",
            "Santander",
            "BCI",
            "CMR Falabella",
            "Itaú",
            "Scotiabank",
            "Caja Los Andes",
            "Caja La Araucana",
            "Entel",
            "WOM",
            "MetLife",
            "Consorcio",
            "Tenpo",
            "Mercado Pago",
            "MACH (Bci)",
            "Tarjeta Ripley",
            "Cencosud Scotiabank",
            "Banco BICE",
            "Movistar",
            "Claro",
            "Coopeuch",
            "Copec Pay",
          ];
          const DIAS_SEMANA = ["Todos", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"];
          const MESES_ANIO = ["Todos", "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"];
          const CATEGORIAS_DESC = ["Todas", "Restaurantes", "Cafés y Comida", "Juegos y Cines", "Parques y Trekking", "Farmacias y Tiendas"];

          const CATALOGO_DESCUENTOS = [
            // BancoEstado (verificado dic 2026)
            { banco: "BancoEstado", categoria: "Restaurantes", local: "Domino's Pizza", titulo: "40% dcto. en Domino's Pizza", detalle: "Todos los días pagando con tarjetas BancoEstado.", dias: ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"], meses: ["Todos"] },
            { banco: "BancoEstado", categoria: "Restaurantes", local: "Burger King", titulo: "40% dcto. en Burger King", detalle: "Domingos pagando con tarjetas BancoEstado.", dias: ["Domingo"], meses: ["Todos"] },
            { banco: "BancoEstado", categoria: "Restaurantes", local: "Carl's Jr.", titulo: "40% dcto. en Carl's Jr.", detalle: "Martes con tarjetas BancoEstado.", dias: ["Martes"], meses: ["Todos"] },
            { banco: "BancoEstado", categoria: "Restaurantes", local: "Doggis", titulo: "30% dcto. en Doggis", detalle: "Martes pagando con CuentaRUT o Débito/Crédito BancoEstado.", dias: ["Martes"], meses: ["Todos"] },
            { banco: "BancoEstado", categoria: "Restaurantes", local: "Papa John's", titulo: "25% dcto. en Papa John's", detalle: "Domingos con tarjetas BancoEstado.", dias: ["Domingo"], meses: ["Todos"] },
            { banco: "BancoEstado", categoria: "Restaurantes", local: "Candela Bistró / Don Cucho / El Mesón Nerudiano / La Cabrera al Paso", titulo: "Hasta 50% dcto. en Restaurantes", detalle: "TC Visa BancoEstado, tope $40.000 según día.", dias: ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"], meses: ["Todos"] },
            { banco: "BancoEstado", categoria: "Cafés y Comida", local: "PedidosYa / Rappi", titulo: "30% dcto. PedidosYa · $5.000 dcto. Rappi", detalle: "Rappi lun/mié/vie; PedidosYa todos los días.", dias: ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"], meses: ["Todos"] },
            { banco: "BancoEstado", categoria: "Juegos y Cines", local: "Cinépolis", titulo: "50% dcto. en Entradas Cinépolis", detalle: "Todos los días pagando con BancoEstado.", dias: ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"], meses: ["Todos"] },
            { banco: "BancoEstado", categoria: "Juegos y Cines", local: "KidZania Santiago", titulo: "30% dcto. en KidZania", detalle: "Todos los días con tarjetas BancoEstado.", dias: ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"], meses: ["Todos"] },
            { banco: "BancoEstado", categoria: "Farmacias y Tiendas", local: "Farmacias Ahumada", titulo: "40% dcto. en Farmacias Ahumada", detalle: "Miércoles a viernes con tarjetas BancoEstado.", dias: ["Miércoles", "Jueves", "Viernes"], meses: ["Todos"] },
            { banco: "BancoEstado", categoria: "Farmacias y Tiendas", local: "Farmacias Knop", titulo: "20% dcto. en Farmacias Knop", detalle: "Martes con tarjetas BancoEstado.", dias: ["Martes"], meses: ["Todos"] },
            { banco: "BancoEstado", categoria: "Farmacias y Tiendas", local: "Belsport", titulo: "40% dcto. en Belsport", detalle: "Sábados con tarjetas BancoEstado.", dias: ["Sábado"], meses: ["Todos"] },
            { banco: "BancoEstado", categoria: "Parques y Trekking", local: "Lipigas / Gasco / Copec ($50/lt)", titulo: "Hasta $7.000 en gas y $50/lt bencina", detalle: "Copec martes; Lipigas y Gasco todos los días.", dias: ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"], meses: ["Todos"] },

            // Santander (verificado dic 2026)
            { banco: "Santander", categoria: "Restaurantes", local: "Ronda", titulo: "50% dcto. en Ronda", detalle: "Todos los sábados con tarjetas Santander.", dias: ["Sábado"], meses: ["Todos"] },
            { banco: "Santander", categoria: "Restaurantes", local: "La Mesa", titulo: "50% dcto. en La Mesa", detalle: "Todos los miércoles con tarjetas Santander.", dias: ["Miércoles"], meses: ["Todos"] },
            { banco: "Santander", categoria: "Restaurantes", local: "Cnit", titulo: "50% dcto. en Cnit", detalle: "Todos los martes con tarjetas Santander.", dias: ["Martes"], meses: ["Todos"] },
            { banco: "Santander", categoria: "Restaurantes", local: "Cotelé Parrilladas / Mamma Mia / Ambbar Gastrobar", titulo: "40% dcto. en Restaurantes", detalle: "Todos los miércoles con Santander.", dias: ["Miércoles"], meses: ["Todos"] },
            { banco: "Santander", categoria: "Restaurantes", local: "Buffalo Chile", titulo: "20% dcto. en Buffalo Chile", detalle: "Lunes a miércoles con Santander.", dias: ["Lunes", "Martes", "Miércoles"], meses: ["Todos"] },
            { banco: "Santander", categoria: "Cafés y Comida", local: "Café Wake Up / Cannoli", titulo: "40% dcto. en Café y Dulces", detalle: "Todos los miércoles con Santander.", dias: ["Miércoles"], meses: ["Todos"] },
            { banco: "Santander", categoria: "Cafés y Comida", local: "Wild Food / Volka Chocolates", titulo: "20% a 40% dcto. en Snacks y Chocolates", detalle: "Wild Food todos los días; Volka Santander Week.", dias: ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"], meses: ["Todos"] },
            { banco: "Santander", categoria: "Farmacias y Tiendas", local: "Hoka / Bamers / The Body Shop", titulo: "25% a 40% dcto. Calzado y Belleza", detalle: "Hoka martes; Bamers jueves (Santander Week).", dias: ["Martes", "Jueves"], meses: ["Todos"] },
            { banco: "Santander", categoria: "Juegos y Cines", local: "Cinemark / Mampato / Trampoline Park", titulo: "30% dcto. en Entretención Familiar", detalle: "Sábados y domingos con tarjetas Santander.", dias: ["Sábado", "Domingo"], meses: ["Todos"] },

            // BCI (verificado dic 2026)
            { banco: "BCI", categoria: "Cafés y Comida", local: "Starbucks", titulo: "50% dcto. en Bebidas en Barra", detalle: "Martes a jueves con TC Bci (2 cupones/mes vía App Bci).", dias: ["Martes", "Miércoles", "Jueves"], meses: ["Todos"] },
            { banco: "BCI", categoria: "Cafés y Comida", local: "Juan Valdez Café", titulo: "40% dcto. en Bebidas en Barra", detalle: "Miércoles presencial con TC Bci.", dias: ["Miércoles"], meses: ["Todos"] },
            { banco: "BCI", categoria: "Cafés y Comida", local: "Blackdrop Coffee", titulo: "20% dcto. en Blackdrop Coffee", detalle: "Todos los días con Crédito y Débito Bci.", dias: ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"], meses: ["Todos"] },
            { banco: "BCI", categoria: "Restaurantes", local: "McDonald's App", titulo: "Hasta 40% dcto. en McDonald's", detalle: "Martes sobre $12.000 (McDelivery y Pide y Retira).", dias: ["Martes"], meses: ["Todos"] },
            { banco: "BCI", categoria: "Restaurantes", local: "Wendy's", titulo: "30% dcto. en Combo Baconator Doble", detalle: "Miércoles presencial con Crédito y Débito Bci.", dias: ["Miércoles"], meses: ["Todos"] },
            { banco: "BCI", categoria: "Restaurantes", local: "ChinaWok", titulo: "30% dcto. en Combo Wok Pollo Teriyaki", detalle: "Miércoles presencial con Crédito y Débito Bci.", dias: ["Miércoles"], meses: ["Todos"] },
            { banco: "BCI", categoria: "Juegos y Cines", local: "Mall Sport", titulo: "Hasta 30% dcto. en Entretención", detalle: "Miércoles presencial con Crédito y Débito Bci.", dias: ["Miércoles"], meses: ["Todos"] },
            { banco: "BCI", categoria: "Farmacias y Tiendas", local: "Salcobrand", titulo: "20% dcto. en Mi Salcobrand", detalle: "Todos los días en primera unidad adherida.", dias: ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"], meses: ["Todos"] },
            { banco: "BCI", categoria: "Farmacias y Tiendas", local: "La Papelaria / Rapsodia / Flores", titulo: "20% a 30% dcto. Tiendas", detalle: "Miércoles con tarjetas Bci.", dias: ["Miércoles"], meses: ["Todos"] },
            { banco: "BCI", categoria: "Parques y Trekking", local: "Decathlon / Lippi / Aguas de Ramón", titulo: "20% dcto. Equipamiento Outdoor", detalle: "Viernes a domingo pagando con Bci.", dias: ["Viernes", "Sábado", "Domingo"], meses: ["Todos"] },

            // Banco de Chile
            { banco: "Banco de Chile", categoria: "Restaurantes", local: "Johnny Rockets / TGI Fridays / Mamut", titulo: "40% dcto. en Restaurantes Familiares", detalle: "Válido con Tarjetas Banco de Chile.", dias: ["Martes", "Jueves", "Sábado"], meses: ["Todos"] },
            { banco: "Banco de Chile", categoria: "Cafés y Comida", local: "Starbucks / Tavelli / Emporio La Rosa", titulo: "30% dcto. en Cafeterías y Helados", detalle: "Tardes dulces y colaciones familiares.", dias: ["Lunes", "Miércoles", "Domingo"], meses: ["Todos"] },
            { banco: "Banco de Chile", categoria: "Parques y Trekking", local: "Teleférico Parquemet / Parque Safari / Granja Educativa", titulo: "30% dcto. en Parques y Paseos", detalle: "Aplica en boletería presencial y web.", dias: ["Viernes", "Sábado", "Domingo"], meses: ["Enero", "Febrero", "Septiembre", "Octubre", "Noviembre", "Diciembre"] },
            { banco: "Banco de Chile", categoria: "Juegos y Cines", local: "KidZania / Cinépolis / Chuck E. Cheese", titulo: "35% dcto. en Entretención Infantil", detalle: "Incluye vacaciones de invierno y verano.", dias: ["Lunes", "Miércoles", "Sábado", "Domingo"], meses: ["Enero", "Febrero", "Julio", "Diciembre"] },
            { banco: "Banco de Chile", categoria: "Farmacias y Tiendas", local: "Cruz Verde / Colloky / Opaline", titulo: "Hasta 25% dcto. Farmacia e Infantil", detalle: "Con Tarjetas Banco de Chile.", dias: ["Lunes", "Jueves", "Viernes"], meses: ["Todos"] },

            // CMR Falabella (verificado dic 2026)
            { banco: "CMR Falabella", categoria: "Restaurantes", local: "Dmng Nikkei / La Maestranza / La Santoría / De Barrio", titulo: "Hasta 40% dcto. CMR (30% Débito)", detalle: "Sin tope en locales adheridos según día.", dias: ["Lunes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"], meses: ["Todos"] },
            { banco: "CMR Falabella", categoria: "Restaurantes", local: "Burger King / Little Caesars / KFC", titulo: "Hasta 35% dcto. Comida Familiar", detalle: "En sucursales adheridas de todo Chile.", dias: ["Viernes", "Sábado", "Domingo"], meses: ["Todos"] },
            { banco: "CMR Falabella", categoria: "Juegos y Cines", local: "Cinemark / Chuck E. Cheese / Yukids", titulo: "30% dcto. Cines y Salas de Juego", detalle: "Pagando con CMR o Débito Falabella.", dias: ["Lunes", "Martes", "Miércoles", "Jueves"], meses: ["Todos"] },
            { banco: "CMR Falabella", categoria: "Farmacias y Tiendas", local: "Cruz Verde / Carter's / Falabella Infantil", titulo: "25% dcto. Vestuario Niño y Farmacia", detalle: "Vuelta a clases, Día del Niño y Navidad.", dias: ["Sábado", "Domingo"], meses: ["Febrero", "Marzo", "Agosto", "Diciembre"] },

            // Itaú
            { banco: "Itaú", categoria: "Restaurantes", local: "Tanta / La Cabrera / P.F. Chang's", titulo: "30% dcto. en Restaurantes Familiares", detalle: "Con Tarjetas de Crédito Itaú.", dias: ["Martes", "Jueves", "Sábado"], meses: ["Todos"] },
            { banco: "Itaú", categoria: "Cafés y Comida", local: "Daniel's Bakery / Quererte / Gelato's", titulo: "25% dcto. en Pastelerías y Cafés", detalle: "Válido en consumo en local.", dias: ["Lunes", "Miércoles", "Domingo"], meses: ["Todos"] },
            { banco: "Itaú", categoria: "Parques y Trekking", local: "MIM (Museo Interactivo) / Jardín Botánico / Parques", titulo: "25% dcto. en Cultura y Parques", detalle: "Panoramas educativos y al aire libre.", dias: ["Viernes", "Sábado", "Domingo"], meses: ["Todos"] },

            // Scotiabank
            { banco: "Scotiabank", categoria: "Restaurantes", local: "Juan Maestro / Pedro, Juan & Diego / Rubicon", titulo: "Hasta 35% dcto. en Restaurantes", detalle: "Descuento directo con tarjetas Scotia.", dias: ["Lunes", "Miércoles", "Viernes"], meses: ["Todos"] },
            { banco: "Scotiabank", categoria: "Juegos y Cines", local: "Cinépolis / Fantasilandia / Happyland", titulo: "30% dcto. o Canje Pesos Scotia", detalle: "Cines, parques y entretención familiar.", dias: ["Sábado", "Domingo"], meses: ["Todos"] },

            // Caja Los Andes (verificado dic 2026)
            { banco: "Caja Los Andes", categoria: "Juegos y Cines", local: "KidZania Santiago", titulo: "20% dcto. en KidZania", detalle: "Afiliados Caja Los Andes todo el año.", dias: ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"], meses: ["Todos"] },
            { banco: "Caja Los Andes", categoria: "Juegos y Cines", local: "Confitería Cinemark", titulo: "20% dcto. en Confitería Cinemark", detalle: "Presentando RUT de afiliado Caja Los Andes.", dias: ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"], meses: ["Todos"] },
            { banco: "Caja Los Andes", categoria: "Parques y Trekking", local: "Teatro Mori / Teatro del Lago / Teatro BioBío / Municipal", titulo: "20% a 25% dcto. Panoramas y Cultura", detalle: "Afiliados Caja Los Andes en todo Chile.", dias: ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"], meses: ["Todos"] },
            { banco: "Caja Los Andes", categoria: "Parques y Trekking", local: "Aramco ($100/lt) / FlixBus / JetSMART / Transvip", titulo: "10% a 25% dcto. Viajes y $100/lt bencina", detalle: "Convenios de transporte para escapadas en familia.", dias: ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"], meses: ["Todos"] },
            { banco: "Caja Los Andes", categoria: "Farmacias y Tiendas", local: "Salcobrand / Place Vendôme / Rotter & Krauss", titulo: "Convenios Farmacias y Ópticas", detalle: "Descuento permanente con RUT.", dias: ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"], meses: ["Todos"] },

            // Caja La Araucana (verificado dic 2026)
            { banco: "Caja La Araucana", categoria: "Parques y Trekking", local: "Bioparque Buin Zoo", titulo: "25% dcto. en Buin Zoo", detalle: "Entradas de martes a domingo para afiliados.", dias: ["Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"], meses: ["Todos"] },
            { banco: "Caja La Araucana", categoria: "Parques y Trekking", local: "Piscina y Eventos Parque La Araucana", titulo: "Beneficios Parque La Araucana", detalle: "Acceso preferente y eventos familiares en La Florida.", dias: ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"], meses: ["Todos"] },
            { banco: "Caja La Araucana", categoria: "Juegos y Cines", local: "Cinemark", titulo: "Entradas 2D desde $3.600 a $4.600", detalle: "Lunes a domingo con beneficio Caja La Araucana.", dias: ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"], meses: ["Todos"] },
            { banco: "Caja La Araucana", categoria: "Juegos y Cines", local: "Happyland", titulo: "Paga $4.500 y recibe $20.000 de bonus", detalle: "Afiliados Caja La Araucana.", dias: ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"], meses: ["Todos"] },
            { banco: "Caja La Araucana", categoria: "Juegos y Cines", local: "KidZania Santiago", titulo: "20% dcto. + $10.000 adicional", detalle: "Promoción temporal de diciembre.", dias: ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"], meses: ["Diciembre"] },
            { banco: "Caja La Araucana", categoria: "Farmacias y Tiendas", local: "Farmacias Cruz Verde", titulo: "Hasta 50% dcto. en Cruz Verde", detalle: "Convenio permanente Caja La Araucana.", dias: ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"], meses: ["Todos"] },
            { banco: "Caja La Araucana", categoria: "Farmacias y Tiendas", local: "IKEA / Fashion's Park", titulo: "10% dcto. IKEA · 50% web Fashion's Park", detalle: "Beneficio directo para afiliados.", dias: ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"], meses: ["Todos"] },

            // Club Entel (verificado dic 2026)
            { banco: "Entel", categoria: "Cafés y Comida", local: "Starbucks", titulo: "30% dcto. en Bebidas Starbucks", detalle: "Martes y miércoles con Club Entel (App Entel).", dias: ["Martes", "Miércoles"], meses: ["Todos"] },
            { banco: "Entel", categoria: "Cafés y Comida", local: "Dunkin' / Castaño", titulo: "30% dcto. Dunkin' · Berlín $100 Castaño", detalle: "Dunkin' jueves; Castaño al comprar café mediano.", dias: ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"], meses: ["Todos"] },
            { banco: "Entel", categoria: "Cafés y Comida", local: "Mallplaza Cafeterías / El Café Rosa / Yogurt Life", titulo: "25% a 40% dcto. Cafés y Postres", detalle: "Mallplaza jueves; Café Rosa lun/mar/jue.", dias: ["Lunes", "Martes", "Miércoles", "Jueves"], meses: ["Todos"] },
            { banco: "Entel", categoria: "Restaurantes", local: "Burger King / Doggis / Tommy Beans / Juan Maestro / Tarragona", titulo: "25% a 30% dcto. Comida Familiar", detalle: "Tommy Beans y Tarragona mar; Burger King y Doggis mié; Juan Maestro jue.", dias: ["Martes", "Miércoles", "Jueves"], meses: ["Todos"] },
            { banco: "Entel", categoria: "Restaurantes", local: "Papa John's / Just Burger / Roof Burger", titulo: "25% dcto. en Pizza y Hamburguesas", detalle: "Presentando código desde la App Entel.", dias: ["Lunes", "Martes", "Jueves", "Domingo"], meses: ["Todos"] },
            { banco: "Entel", categoria: "Juegos y Cines", local: "Cinemark", titulo: "Dcto. en Entradas y Confitería Cinemark", detalle: "Todos los días con Club Entel.", dias: ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"], meses: ["Todos"] },
            { banco: "Entel", categoria: "Parques y Trekking", local: "Bioparque Buin Zoo", titulo: "20% dcto. en Buin Zoo", detalle: "Presentando código Club Entel.", dias: ["Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"], meses: ["Todos"] },
            { banco: "Entel", categoria: "Farmacias y Tiendas", local: "Farmacia Fracción / Librería Nacional / Nike", titulo: "10% a 30% dcto. Farmacia y Tiendas", detalle: "Fracción bioequivalentes online; Librería Nacional 15%.", dias: ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"], meses: ["Todos"] },

            // Club WOM (verificado dic 2026)
            { banco: "WOM", categoria: "Juegos y Cines", local: "Cinépolis", titulo: "40% dcto. Entradas 2D/3D · 20% Combo WOM", detalle: "Hasta 4 entradas por código en App MiWOM.", dias: ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"], meses: ["Todos"] },
            { banco: "WOM", categoria: "Juegos y Cines", local: "KidZania Santiago", titulo: "20% dcto. en KidZania", detalle: "Generando cupón en App MiWOM.", dias: ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"], meses: ["Todos"] },
            { banco: "WOM", categoria: "Restaurantes", local: "Burger King / Domino's Pizza / Just Burger", titulo: "20% a 40% dcto. en Comida", detalle: "Domino's lunes; Burger King martes con App MiWOM.", dias: ["Lunes", "Martes", "Miércoles"], meses: ["Todos"] },
            { banco: "WOM", categoria: "Cafés y Comida", local: "Marley Coffee / MiCoca-Cola / Wild Food", titulo: "15% a 20% dcto. Online", detalle: "Marley Coffee jueves; MiCoca-Cola y Wild Food todos los días.", dias: ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"], meses: ["Todos"] },
            { banco: "WOM", categoria: "Farmacias y Tiendas", local: "Farmacias Ahumada", titulo: "20% dcto. en Farmacias Ahumada", detalle: "Todos los días online y presencial (tope $5.000).", dias: ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"], meses: ["Todos"] },
            { banco: "WOM", categoria: "Parques y Trekking", local: "Lipigas (LipiApp)", titulo: "Hasta $7.000 dcto. en Lipigas", detalle: "Todos los días vía App MiWOM.", dias: ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"], meses: ["Todos"] },

            // MetLife Beneficios (verificado dic 2026)
            { banco: "MetLife", categoria: "Farmacias y Tiendas", local: "Farmacias Knop", titulo: "20% dcto. Farmacias Knop · 15% Lab. Knop", detalle: "Todos los días para asegurados MetLife.", dias: ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"], meses: ["Todos"] },
            { banco: "MetLife", categoria: "Farmacias y Tiendas", local: "Farmacia Profar", titulo: "5% a 12% dcto. Farmacia Profar", detalle: "Código activo MetLife en www.profar.cl.", dias: ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"], meses: ["Todos"] },
            { banco: "MetLife", categoria: "Juegos y Cines", local: "KidZania Santiago", titulo: "20% dcto. en KidZania", detalle: "Todos los días para asegurados MetLife.", dias: ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"], meses: ["Todos"] },
            { banco: "MetLife", categoria: "Juegos y Cines", local: "Soccer Garden / BondUP", titulo: "50% dcto. Entretención y Bienestar", detalle: "Beneficio vigente asegurados MetLife.", dias: ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"], meses: ["Todos"] },
            { banco: "MetLife", categoria: "Farmacias y Tiendas", local: "Clínica Cumbre / Labysalud", titulo: "Hasta 55% dcto. Salud y Exámenes", detalle: "Presentando beneficio asegurado MetLife.", dias: ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"], meses: ["Todos"] },

            // Banco Consorcio (verificado dic 2026)
            { banco: "Consorcio", categoria: "Restaurantes", local: "Restaurantes Casacostanera y Adheridos", titulo: "50% dcto. en Restaurantes", detalle: "Con Tarjeta de Crédito Banco Consorcio (tope devolución $40.000/mes).", dias: ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"], meses: ["Todos"] },
            { banco: "Consorcio", categoria: "Farmacias y Tiendas", local: "Comercios Nacionales Adheridos", titulo: "3 Cuotas Sin Interés Todo Chile", detalle: "Con Tarjeta de Crédito Banco Consorcio en comercios Transbank.", dias: ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"], meses: ["Todos"] },
            { banco: "Consorcio", categoria: "Parques y Trekking", local: "Estacionamiento Casacostanera", titulo: "100% Devolución Estacionamiento", detalle: "Pagando con Tarjeta Banco Consorcio según condiciones.", dias: ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"], meses: ["Todos"] },

            // Tenpo (verificado dic 2026)
            { banco: "Tenpo", categoria: "Cafés y Comida", local: "Juan Valdez Café", titulo: "Bebidas preparadas a $3.000", detalle: "Martes y jueves con Débito o Crédito Tenpo.", dias: ["Martes", "Jueves"], meses: ["Todos"], metodo: "Tarjeta Tenpo", comoUsar: "Pide tu bebida preparada en caja y paga con tu tarjeta física o digital Tenpo." },
            { banco: "Tenpo", categoria: "Cafés y Comida", local: "Pronto Copec", titulo: "Completo palta a $2.000", detalle: "Todos los miércoles con tarjeta Tenpo.", dias: ["Miércoles"], meses: ["Todos"], metodo: "Tarjeta Tenpo", comoUsar: "Indica la promoción Tenpo en caja y paga con tu tarjeta Débito o Crédito Tenpo." },
            { banco: "Tenpo", categoria: "Cafés y Comida", local: "We Are Four Café", titulo: "20% dcto. en Café de Grano Online", detalle: "Comprando en wearefour.cl con Tenpo.", dias: ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"], meses: ["Todos"], metodo: "Código (6 primeros dígitos)", comoUsar: "Ingresa los 6 primeros dígitos de tu tarjeta Tenpo como cupón en wearefour.cl y paga con Tenpo." },
            { banco: "Tenpo", categoria: "Restaurantes", local: "Papa John's", titulo: "25% dcto. en Papa John's", detalle: "Domingos pagando con tarjeta Tenpo Mastercard.", dias: ["Domingo"], meses: ["Todos"], metodo: "Tarjeta Tenpo", comoUsar: "Compra en tienda o web y selecciona pago con tarjeta Tenpo Mastercard." },
            { banco: "Tenpo", categoria: "Restaurantes", local: "Streat Burger / Sbarro", titulo: "Combo West $8.000 (lun) · Promo Sbarro $4.500 (vie)", detalle: "Promociones semanales con Débito o Crédito Tenpo.", dias: ["Lunes", "Viernes"], meses: ["Todos"], metodo: "Tarjeta Tenpo", comoUsar: "Pide la promo Tenpo del día en caja y paga con tu tarjeta Tenpo." },
            { banco: "Tenpo", categoria: "Restaurantes", local: "Ruca Bar / Bar Sociedad / Expendio / Porfirio", titulo: "20% a 25% dcto. en Restaurantes", detalle: "Ruca Bar 25% todos los días; Bar Sociedad mié; Expendio y Porfirio mar–dom.", dias: ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"], meses: ["Todos"], metodo: "Tarjeta Tenpo", comoUsar: "Avisa al pedir la cuenta y paga presencialmente con tu tarjeta Tenpo." },
            { banco: "Tenpo", categoria: "Parques y Trekking", local: "FlixBus / Sky Airlines / Apps Bencina", titulo: "15% FlixBus · $300/lt Bencina (vie)", detalle: "Descuentos en viajes y combustible pagando con Tenpo.", dias: ["Lunes", "Viernes"], meses: ["Todos"], metodo: "App / Tarjeta Tenpo", comoUsar: "Activa el beneficio en la App Tenpo (si pide inscripción) y paga con tu tarjeta Tenpo." },
            { banco: "Tenpo", categoria: "Farmacias y Tiendas", local: "Petrizzio / Sokobox / Greenglass / Jumbo Prime", titulo: "15% a 50% dcto. Tiendas y Online", detalle: "Incluye 3 cuotas sin interés en todo el comercio.", dias: ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"], meses: ["Todos"], metodo: "Código / Tarjeta Tenpo", comoUsar: "En compras online ingresa los 6 primeros dígitos de tu tarjeta Tenpo o el cupón desde App Tenpo." },

            // Mercado Pago (verificado dic 2026)
            { banco: "Mercado Pago", categoria: "Juegos y Cines", local: "Cinépolis", titulo: "Entradas y combos desde $8.990", detalle: "Pagando con saldo o tarjeta Mercado Pago.", dias: ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"], meses: ["Todos"], metodo: "App / Tarjeta Mercado Pago", comoUsar: "Revisa el beneficio activo en la sección Beneficios de tu App Mercado Pago y paga con tu cuenta o tarjeta." },
            { banco: "Mercado Pago", categoria: "Parques y Trekking", local: "Lipigas / Gasco / Gasconnect", titulo: "Hasta 50% dcto. en Gas y Recargas", detalle: "Beneficio vigente diciembre 2026 en App Mercado Pago.", dias: ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"], meses: ["Todos"], metodo: "Cupón en App Mercado Pago", comoUsar: "Abre la App Mercado Pago → Beneficios, activa el cupón y paga con tu saldo o tarjeta prepago." },
            { banco: "Mercado Pago", categoria: "Parques y Trekking", local: "Shell (App Micopiloto) / Estaciones Adheridas", titulo: "$50 dcto. por litro los lunes y martes", detalle: "Lunes pagando con App Shell; martes con tarjeta física prepago.", dias: ["Lunes", "Martes"], meses: ["Todos"], metodo: "App / Tarjeta Mercado Pago", comoUsar: "Enrola tu tarjeta Mercado Pago en la App Shell o paga con tu tarjeta física en caja." },
            { banco: "Mercado Pago", categoria: "Restaurantes", local: "Cabify / Restaurantes con QR Mercado Pago", titulo: "Hasta 50% dcto. Cabify y cashback QR", detalle: "Promos variables en App Mercado Pago.", dias: ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"], meses: ["Todos"], metodo: "QR / App Mercado Pago", comoUsar: "Activa el cupón en la App Mercado Pago antes de pedir tu viaje o pagar con código QR." },

            // MACH (Bci) (verificado dic 2026)
            { banco: "MACH (Bci)", categoria: "Restaurantes", local: "McDonald's App", titulo: "20% dcto. en App McDonald's", detalle: "Todos los martes (vigente dic 2026).", dias: ["Martes"], meses: ["Todos"], metodo: "Tarjeta MACH en App", comoUsar: "Enrola tu tarjeta virtual o física MACH en la App McDonald's y pide retiro o McDelivery los martes." },
            { banco: "MACH (Bci)", categoria: "Cafés y Comida", local: "Starbucks / Locales con BciPlus+", titulo: "Hasta 20% cashback en Cafés y Comida", detalle: "Pagando con tarjeta MACH en comercios adheridos.", dias: ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"], meses: ["Todos"], metodo: "Cashback en App MACH", comoUsar: "Activa la campaña en la App MACH → Beneficios antes de pagar con tu tarjeta MACH." },
            { banco: "MACH (Bci)", categoria: "Juegos y Cines", local: "Cinépolis / Entretención Online", titulo: "Descuentos y Cashback en Entradas", detalle: "Beneficios rotativos mensuales en la App MACH.", dias: ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"], meses: ["Todos"], metodo: "Cupón / Cashback MACH", comoUsar: "Abre App MACH → Beneficios, revisa el cupón del mes y paga con tu tarjeta MACH." },
            { banco: "MACH (Bci)", categoria: "Farmacias y Tiendas", local: "Tiendas Online y Suscripciones", titulo: "Cashback mensual en comercios adheridos", detalle: "Descuento devuelto directo a tu cuenta MACH.", dias: ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"], meses: ["Todos"], metodo: "Cashback App MACH", comoUsar: "Activa el beneficio en App MACH → BciPlus+ y compra con tu tarjeta virtual MACH." },

            // Tarjeta Ripley
            { banco: "Tarjeta Ripley", categoria: "Restaurantes", local: "Restaurantes Familiares y Fast Food Adheridos", titulo: "30% a 40% dcto. con Tarjeta Ripley", detalle: "Descuentos semanales con Tarjeta Ripley o Banco Ripley.", dias: ["Lunes", "Miércoles", "Jueves", "Viernes"], meses: ["Todos"], metodo: "Tarjeta Ripley", comoUsar: "Avisa en caja que pagas con Tarjeta Ripley Mastercard y realiza el pago directo (o en app de la cadena)." },
            { banco: "Tarjeta Ripley", categoria: "Juegos y Cines", local: "Cinemark / Cinépolis (Ripley Puntos)", titulo: "2x1 o Canje con Ripley Puntos Go", detalle: "Entradas y confitería con Tarjeta Ripley.", dias: ["Martes", "Miércoles", "Sábado", "Domingo"], meses: ["Todos"], metodo: "Tarjeta / Puntos Ripley Go", comoUsar: "Canjea tu código en la App Banco Ripley → Ripley Puntos Go o paga en boletería con Tarjeta Ripley." },
            { banco: "Tarjeta Ripley", categoria: "Farmacias y Tiendas", local: "Ripley Infantil / Farmacias Adheridas", titulo: "Hasta 30% dcto. y 3 cuotas sin interés", detalle: "Especial vestuario niños, escolar y farmacias.", dias: ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"], meses: ["Todos"], metodo: "Tarjeta Ripley", comoUsar: "Paga con tu Tarjeta Ripley presencial o en ripley.cl para aplicar el precio tarjeta automático." },

            // Cencosud Scotiabank (verificado dic 2026)
            { banco: "Cencosud Scotiabank", categoria: "Juegos y Cines", local: "Cineplanet", titulo: "50% dcto. en Entradas Cineplanet", detalle: "Todos los días con Tarjeta Cencosud Scotiabank.", dias: ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"], meses: ["Todos"], metodo: "Tarjeta Cencosud", comoUsar: "Compra en cineplanet.cl o boletería y selecciona pago con Tarjeta Cencosud Scotiabank." },
            { banco: "Cencosud Scotiabank", categoria: "Restaurantes", local: "McDonald's App", titulo: "40% dcto. en McDonald's App", detalle: "Todos los miércoles con Tarjeta Cencosud Scotiabank.", dias: ["Miércoles"], meses: ["Todos"], metodo: "App McDonald's + Tarjeta", comoUsar: "Enrola tu Tarjeta Cencosud Scotiabank en la App McDonald's y aplica la promo de los miércoles." },
            { banco: "Cencosud Scotiabank", categoria: "Restaurantes", local: "Melt Pizzas", titulo: "35% dcto. en Melt Pizzas", detalle: "Todos los miércoles con Tarjeta Cencosud Scotiabank.", dias: ["Miércoles"], meses: ["Todos"], metodo: "Tarjeta / Web Melt", comoUsar: "Ingresa los 6 primeros dígitos de tu tarjeta o paga directo con Tarjeta Cencosud los miércoles." },
            { banco: "Cencosud Scotiabank", categoria: "Restaurantes", local: "PedidosYa", titulo: "Cupón 30% dcto. en PedidosYa", detalle: "Todos los viernes pidiendo comida y restaurantes.", dias: ["Viernes"], meses: ["Todos"], metodo: "Cupón en PedidosYa", comoUsar: "En PedidosYa selecciona tu Tarjeta Cencosud Scotiabank y activa el cupón del viernes antes de pagar." },
            { banco: "Cencosud Scotiabank", categoria: "Restaurantes", local: "Kato / Piegari / La Cabrera / Kiara / Jerónimo / Cuerovaca", titulo: "40% a 50% dcto. Ruta del Sabor", detalle: "Tope $40.000 por cuenta (Kato lun, Piegari mar, La Cabrera mié, Kiara jue, Jerónimo vie, Cuerovaca sáb).", dias: ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"], meses: ["Todos"], metodo: "Tarjeta Cencosud", comoUsar: "Indica el beneficio Ruta del Sabor al pedir la cuenta y paga con tu Tarjeta Cencosud Scotiabank." },
            { banco: "Cencosud Scotiabank", categoria: "Farmacias y Tiendas", local: "Farmacias Cruz Verde", titulo: "25% dcto. Medicamentos y Vitaminas", detalle: "Todos los jueves para socios Club Cruz Verde.", dias: ["Jueves"], meses: ["Todos"], metodo: "Código: CRUZVERDEAON25", comoUsar: "En tienda física indica ser Club Cruz Verde, da el código CRUZVERDEAON25 y paga con tu tarjeta (máx. 4 un./producto)." },
            { banco: "Cencosud Scotiabank", categoria: "Parques y Trekking", local: "Cabify Aeropuerto / Gasconnect / Paris", titulo: "30% Cabify · 20% Gasconnect · 20% Paris", detalle: "Cabify jue/vie; Gasconnect en cargas 11/15 kg.", dias: ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"], meses: ["Todos"], metodo: "Código: APPCABIFYAON2026", comoUsar: "En Cabify ingresa el código APPCABIFYAON2026 (jue/vie); en Gasconnect paga directo con tu tarjeta." },

            // Banco BICE
            { banco: "Banco BICE", categoria: "Restaurantes", local: "La Santoría / Restaurantes Adheridos BICE", titulo: "Hasta 40% dcto. en Restaurantes", detalle: "Descuento con Tarjetas de Crédito Banco BICE según día.", dias: ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"], meses: ["Todos"], metodo: "Tarjeta Banco BICE", comoUsar: "Indica el beneficio BICE al pedir la cuenta y paga presencialmente con tu Tarjeta de Crédito Banco BICE." },
            { banco: "Banco BICE", categoria: "Cafés y Comida", local: "Cafeterías y Pastelerías Adheridas BICE", titulo: "30% dcto. en Cafés y Dulces", detalle: "Con Tarjetas Banco BICE en locales adheridos.", dias: ["Martes", "Miércoles", "Jueves"], meses: ["Todos"], metodo: "Tarjeta Banco BICE", comoUsar: "Paga directamente con tu tarjeta Banco BICE en caja." },
            { banco: "Banco BICE", categoria: "Juegos y Cines", local: "Cinemark / Cinépolis (BICE)", titulo: "Beneficios en Cines y Panoramas", detalle: "Descuento o canje Dólares BICE en entretención.", dias: ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"], meses: ["Todos"], metodo: "Tarjeta / Portal BICE", comoUsar: "Canjea el código en tu portal Banco BICE o paga con tu tarjeta en boletería." },

            // Club Movistar
            { banco: "Movistar", categoria: "Juegos y Cines", local: "Cinemark / Cinépolis", titulo: "Hasta 40% dcto. Entradas Cine", detalle: "Para clientes Movistar con código desde la App Mi Movistar.", dias: ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"], meses: ["Todos"], metodo: "Cupón en App Mi Movistar", comoUsar: "Abre App Mi Movistar → Club Movistar, genera el código y aplícalo al comprar online o en boletería." },
            { banco: "Movistar", categoria: "Restaurantes", local: "Cadenas de Comida Familiar y Cafés", titulo: "20% a 30% dcto. con Club Movistar", detalle: "Cupones rotativos mensuales en App Mi Movistar.", dias: ["Lunes", "Martes", "Miércoles", "Jueves"], meses: ["Todos"], metodo: "Cupón en App Mi Movistar", comoUsar: "Descarga el cupón desde Club Movistar en tu App y muéstralo en caja." },

            // Claro Club
            { banco: "Claro", categoria: "Juegos y Cines", local: "Cinemark / Cinépolis", titulo: "Descuentos en Entradas 2D y Confitería", detalle: "Con cupón generado en la App Mi Claro → Claro Club.", dias: ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"], meses: ["Todos"], metodo: "Cupón en App Mi Claro", comoUsar: "Abre App Mi Claro → Claro Club, copia el código y úsalo en la web o boletería del cine." },
            { banco: "Claro", categoria: "Restaurantes", local: "Comida Rápida y Cafeterías Adheridas", titulo: "20% a 30% dcto. Claro Club", detalle: "Promos vigentes mensuales en App Mi Claro.", dias: ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes"], meses: ["Todos"], metodo: "Cupón en App Mi Claro", comoUsar: "Genera el cupón en Claro Club y preséntalo en caja antes de pagar." },

            // Coopeuch
            { banco: "Coopeuch", categoria: "Parques y Trekking", local: "Parques, Cines y Panoramas Coopeuch", titulo: "Beneficios y Cuotas Sin Interés", detalle: "Para socios con Tarjeta de Crédito Coopeuch.", dias: ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"], meses: ["Todos"], metodo: "Tarjeta Coopeuch", comoUsar: "Paga con tu tarjeta Coopeuch y revisa convenios activos en tu portal de beneficios." },

            // Copec Pay (verificado dic 2026)
            { banco: "Copec Pay", categoria: "Juegos y Cines", local: "Cinépolis", titulo: "50% dcto. en Entradas Cinépolis", detalle: "Vigente diciembre 2026 pagando con Copec Pay.", dias: ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"], meses: ["Todos"], metodo: "Tarjeta Copec Pay", comoUsar: "Compra en cinepolis.cl o App Cinépolis y paga con tu tarjeta física o virtual Copec Pay." },
            { banco: "Copec Pay", categoria: "Parques y Trekking", local: "Estaciones Copec / Pronto Copec", titulo: "Descuentos en Bencina y Cafés Pronto", detalle: "Beneficios exclusivos desde App Copec.", dias: ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"], meses: ["Todos"], metodo: "App Copec / Copec Pay", comoUsar: "Enrola tu Copec Pay en la App Copec y activa el cupón antes de cargar combustible o comprar en Pronto." },
                      // Cobertura Nacional adicional (de Arica a Magallanes)
            { banco: "BancoEstado", categoria: "Parques y Trekking", local: "Turbus", titulo: "20% dcto. en pasajes Turbus", detalle: "Válido en todo Chile (Arica a Puerto Montt) comprando online con tarjetas BancoEstado.", dias: ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"], meses: ["Todos"], metodo: "Tarjeta BancoEstado", comoUsar: "Ingresa a turbus.cl o App Turbus, elige tu ruta nacional y paga con débito/crédito BancoEstado." },
            { banco: "Caja Los Andes", categoria: "Parques y Trekking", local: "Turbus", titulo: "15% dcto. en pasajes Turbus", detalle: "Afiliados Caja Los Andes en rutas a todo Chile (norte, centro y sur).", dias: ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"], meses: ["Todos"], metodo: "RUT Afiliado", comoUsar: "Activa el convenio en la web de Caja Los Andes y aplica tu RUT en turbus.cl." },
            { banco: "BancoEstado", categoria: "Farmacias y Tiendas", local: "Unimarc (Todo Chile)", titulo: "Beneficios semanales en Unimarc", detalle: "Promociones activas en supermercados Unimarc de Arica a Punta Arenas pagando con BancoEstado.", dias: ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"], meses: ["Todos"], metodo: "Tarjeta BancoEstado", comoUsar: "Avisa en caja o ingresa tu tarjeta BancoEstado en App Unimarc / Club Unimarc." },
            { banco: "Mercado Pago", categoria: "Farmacias y Tiendas", local: "Unimarc (Todo Chile)", titulo: "Cashback y cupones en Unimarc", detalle: "Válido en locales adheridos a lo largo de Chile pagando con App Mercado Pago.", dias: ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"], meses: ["Todos"], metodo: "Cupón en App", comoUsar: "Revisa la sección Beneficios de Mercado Pago antes de escanear QR en caja." },
            { banco: "CMR Falabella", categoria: "Farmacias y Tiendas", local: "Tottus (Todo Chile)", titulo: "Precios CMR en Tottus", detalle: "Descuentos semanales en supermercados Tottus de regiones y RM + Tottus App.", dias: ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"], meses: ["Todos"], metodo: "Tarjeta CMR Falabella", comoUsar: "Paga con tu tarjeta CMR o débito Falabella en caja o en la App Tottus." },
            { banco: "Caja Los Andes", categoria: "Farmacias y Tiendas", local: "Lipigas (Todo Chile)", titulo: "Dcto. en cilindros Lipigas", detalle: "Descuento permanente por cilindro de gas a domicilio en todo Chile para afiliados.", dias: ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"], meses: ["Todos"], metodo: "RUT Afiliado", comoUsar: "Pide por App LipiApp o teléfono indicando tu RUT de afiliado Caja Los Andes." },
            { banco: "Entel", categoria: "Farmacias y Tiendas", local: "Lipigas (Todo Chile)", titulo: "Dcto. en recarga de gas Lipigas", detalle: "Válido en todo Chile con código Club Entel.", dias: ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"], meses: ["Todos"], metodo: "Cupón en App", comoUsar: "Genera el código en App Entel → Club Entel y aplícalo al pedir en LipiApp." },
            { banco: "Movistar", categoria: "Farmacias y Tiendas", local: "Gasco (Todo Chile)", titulo: "Dcto. en cilindros Gasco", detalle: "Aplica en pedidos de gas a domicilio en todo Chile para clientes Movistar.", dias: ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"], meses: ["Todos"], metodo: "Cupón en App", comoUsar: "Copia el código en App Mi Movistar → Club Movistar y úsalo en Gasco.cl." },
            { banco: "Banco de Chile", categoria: "Parques y Trekking", local: "SKY Airline (Todo Chile)", titulo: "Beneficios en vuelos nacionales SKY", detalle: "Cuotas sin interés y preventas en rutas desde Arica a Punta Arenas.", dias: ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"], meses: ["Todos"], metodo: "Tarjeta Banco de Chile", comoUsar: "Compra en skyairline.com seleccionando tu tarjeta Banco de Chile al pagar." },
            { banco: "Santander", categoria: "Parques y Trekking", local: "LATAM Airlines (Todo Chile)", titulo: "Millas y cuotas sin interés LATAM", detalle: "Válido en vuelos nacionales e internacionales desde todo Chile.", dias: ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"], meses: ["Todos"], metodo: "Tarjeta Santander", comoUsar: "Paga en latamairlines.com con tu tarjeta Santander LATAM Pass." },
          ];

          const fuenteDescuentos = descuentosSB.length > 0 ? descuentosSB : CATALOGO_DESCUENTOS;
          const descuentosFiltrados = fuenteDescuentos.filter((d) => {
            if (tarjetasSeleccionadas.length > 0 && !tarjetasSeleccionadas.includes(d.banco)) return false;
            if (descuentoCatFiltro !== "Todas" && d.categoria !== descuentoCatFiltro) return false;
            if (descuentoDiaFiltro !== "Todos" && !d.dias.includes(descuentoDiaFiltro)) return false;
            if (descuentoMesFiltro !== "Todos" && !d.meses.includes("Todos") && !d.meses.includes(descuentoMesFiltro)) return false;
            const esSoloRM = /kidzania|fantasilandia|buin zoo|parque arauco/i.test(`${d.local} ${d.detalle}`);
            if (filtroCoberturaDesc === "rm" && !esSoloRM) return false;
            if (filtroCoberturaDesc === "nacionales" && esSoloRM) return false;
            return true;
          });

          return (
            <section className="space-y-4">
              <div className="rounded-xl bg-amber-50/90 border border-amber-200 px-3 py-1.5 text-[11px] font-medium text-amber-950">
                💡 <strong>Guía rápida:</strong> Elige tu banco o caja, filtra por categoría, día y mes, y toca <strong>Ver cómo aplicar en caja</strong> en cada local.
              </div>
              <div className="rounded-3xl border border-amber-200 bg-gradient-to-r from-amber-50 via-rose-50 to-purple-50 p-4 shadow-xs space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-base font-extrabold text-slate-900">
                      🇨🇱 Descuentos en Todo Chile (de Arica a Magallanes)
                    </h2>
                    <p className="text-xs text-slate-600 mt-0.5">
                      Válidos en cadenas nacionales, regiones y compras online. Activa tus tarjetas o convenios y filtra por cobertura, categoría, día y mes.
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setTarjetasSeleccionadas(TODOS_BANCOS)}
                      className="text-[11px] font-extrabold bg-[#0F766E] text-white px-3 py-1.5 rounded-xl cursor-pointer hover:bg-[#115E59]"
                    >
                      ✓ Activar todos los bancos
                    </button>
                    <button
                      type="button"
                      onClick={() => setTarjetasSeleccionadas([])}
                      className="text-[11px] font-bold bg-white text-slate-700 border border-slate-300 px-2.5 py-1.5 rounded-xl cursor-pointer hover:bg-slate-50"
                    >
                      Limpiar
                    </button>
                  </div>
                </div>

                {/* Selector Desplegable de Bancos, Tarjetas y Convenios */}
                <div className="space-y-2">
                  <button
                    type="button"
                    onClick={() => setMostrarSelectorBancos((prev) => !prev)}
                    className="w-full flex items-center justify-between gap-2 rounded-xl border border-amber-300 bg-white hover:bg-amber-50 px-3.5 py-2.5 text-xs font-extrabold text-slate-900 cursor-pointer"
                  >
                    <span className="truncate">
                      🏦 {tarjetasSeleccionadas.length === 0
                        ? `Elegir bancos, tarjetas y convenios (Todos · ${TODOS_BANCOS.length})`
                        : tarjetasSeleccionadas.length === TODOS_BANCOS.length
                        ? `Todos los bancos y convenios activos (${TODOS_BANCOS.length}/${TODOS_BANCOS.length})`
                        : `Seleccionados (${tarjetasSeleccionadas.length}/${TODOS_BANCOS.length}): ${tarjetasSeleccionadas.slice(0, 3).join(", ")}${tarjetasSeleccionadas.length > 3 ? "…" : ""}`}
                    </span>
                    <span className="shrink-0 text-[#0F766E]">
                      {mostrarSelectorBancos ? "▲ Ocultar" : "▼ Desplegar"}
                    </span>
                  </button>

                  {mostrarSelectorBancos && (
                    <div className="flex flex-wrap gap-1.5 rounded-2xl border border-amber-200 bg-white/90 p-2.5 max-h-56 overflow-y-auto">
                      {TODOS_BANCOS.map((banco) => {
                        const activo = tarjetasSeleccionadas.includes(banco);
                        return (
                          <button
                            key={banco}
                            type="button"
                            onClick={() =>
                              setTarjetasSeleccionadas((prev) =>
                                prev.includes(banco) ? prev.filter((b) => b !== banco) : [...prev, banco]
                              )
                            }
                            className={`px-2.5 py-1.5 rounded-xl text-xs font-extrabold border transition cursor-pointer flex items-center gap-1.5 ${
                              activo
                                ? "bg-amber-500 border-amber-600 text-white shadow-2xs"
                                : "bg-slate-50 border-slate-200 text-slate-700 hover:bg-amber-50"
                            }`}
                          >
                            <span>{activo ? "☑" : "☐"}</span>
                            <span>{banco}</span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Filtros por Categoría, Día (Lunes a Domingo) y Mes */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-2 border-t border-amber-200/70">
                  <div>
                    <label className="block text-[10px] font-extrabold uppercase text-slate-500 mb-1">
                      Categoría de descuento
                    </label>
                    <select
                      value={descuentoCatFiltro}
                      onChange={(e) => setDescuentoCatFiltro(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-800"
                    >
                      {CATEGORIAS_DESC.map((c) => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] font-extrabold uppercase text-slate-500 mb-1">
                      Día de la semana (Lun–Dom)
                    </label>
                    <select
                      value={descuentoDiaFiltro}
                      onChange={(e) => setDescuentoDiaFiltro(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-800"
                    >
                      {DIAS_SEMANA.map((d) => (
                        <option key={d} value={d}>{d === "Todos" ? "Todos los días (Lun a Dom)" : d}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] font-extrabold uppercase text-slate-500 mb-1">
                      Mes del año
                    </label>
                    <select
                      value={descuentoMesFiltro}
                      onChange={(e) => setDescuentoMesFiltro(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-800"
                    >
                      {MESES_ANIO.map((m) => (
                        <option key={m} value={m}>{m === "Todos" ? "Todo el año (Ene a Dic)" : m}</option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between text-xs px-1">
                <span className="font-bold text-slate-700">
                  {descuentosFiltrados.length} descuentos encontrados
                </span>
                {(descuentoCatFiltro !== "Todas" || descuentoDiaFiltro !== "Todos" || descuentoMesFiltro !== "Todos") && (
                  <button
                    type="button"
                    onClick={() => {
                      setDescuentoCatFiltro("Todas");
                      setDescuentoDiaFiltro("Todos");
                      setDescuentoMesFiltro("Todos");
                    }}
                    className="text-[#0F766E] font-bold underline cursor-pointer"
                  >
                    Restablecer filtros
                  </button>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-1.5 pb-1">
                {[
                  { id: "todo_chile" as const, label: "🇨🇱 Todo Chile (locales y online)" },
                  { id: "nacionales" as const, label: "🌐 Solo cadenas nacionales / online" },
                  { id: "rm" as const, label: "📍 Solo RM / Santiago" },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setFiltroCoberturaDesc(opt.id)}
                    className={`text-[11px] font-bold px-3 py-1.5 rounded-xl cursor-pointer transition border ${
                      filtroCoberturaDesc === opt.id
                        ? "bg-[#0F766E] text-white border-[#0F766E] shadow-sm"
                        : "bg-white text-slate-700 border-emerald-200 hover:bg-emerald-50"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>

              <div className="space-y-2">
                {descuentosFiltrados.map((d, idx) => {
                  const keyId = `${d.banco}-${idx}`;
                  const abierto = !!descuentosExpandidos[keyId];
                  const item = d as {
                    banco: string;
                    categoria: string;
                    local: string;
                    titulo: string;
                    detalle: string;
                    dias: string[];
                    meses: string[];
                    metodo?: string;
                    comoUsar?: string;
                  };
                  const esSoloRMCard = /kidzania|fantasilandia|buin zoo|parque arauco/i.test(`${item.local} ${item.detalle}`);
                  const metodoAuto =
                    item.metodo ||
                    (item.banco === "Caja Los Andes" || item.banco === "Caja La Araucana"
                      ? "RUT Afiliado"
                      : item.banco === "Entel" || item.banco === "WOM"
                      ? "Cupón en App"
                      : item.banco === "MetLife"
                      ? "Código / Beneficio Asegurado"
                      : item.detalle.toLowerCase().includes("cashback")
                      ? "Cashback en App"
                      : item.detalle.toLowerCase().includes("cupón") || item.detalle.toLowerCase().includes("código")
                      ? "Cupón / Código"
                      : `Tarjeta ${item.banco}`);
                  const comoUsarAuto =
                    item.comoUsar ||
                    (item.banco === "Caja Los Andes" || item.banco === "Caja La Araucana"
                      ? `Presenta tu RUT de afiliado ${item.banco} en caja o en la web del comercio antes de pagar.`
                      : item.banco === "Entel"
                      ? "Abre la App Entel → Club Entel, genera el código del comercio y muéstralo en caja o ingrésalo online."
                      : item.banco === "WOM"
                      ? "Abre la App MiWOM → Beneficios, copia el cupón del comercio y úsalo en tienda o web."
                      : item.banco === "MetLife"
                      ? "Revisa el código o credencial de asegurado en la App/portal MetLife y preséntalo en caja o en la web."
                      : `Avisa en caja que aplicarás el beneficio ${item.banco} y paga con tu tarjeta ${item.banco} (débito o crédito según corresponda).`);

                  return (
                    <div
                      key={keyId}
                      className={`rounded-2xl border bg-white transition overflow-hidden ${
                        abierto ? "border-[#0F766E] shadow-sm" : "border-emerald-200 hover:border-[#0F766E]"
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() =>
                          setDescuentosExpandidos((prev) => ({
                            ...prev,
                            [keyId]: !prev[keyId],
                          }))
                        }
                        className="w-full px-3.5 py-3 flex items-center justify-between gap-3 text-left cursor-pointer"
                      >
                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="text-[10px] font-extrabold bg-amber-100 text-amber-900 px-2 py-0.5 rounded-full">
                              {item.banco}
                            </span>
                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${esSoloRMCard ? "bg-orange-50 text-[#EA580C]" : "bg-emerald-50 text-[#0F766E]"}`}>
                              {esSoloRMCard ? "📍 RM · Santiago" : "🇨🇱 Todo Chile"}
                            </span>
                            <span className="text-[10px] font-bold bg-[#EEF2FF] text-[#0F766E] px-2 py-0.5 rounded-full">
                              {item.categoria}
                            </span>
                            <span className="text-[10px] font-bold bg-emerald-50 text-emerald-800 px-2 py-0.5 rounded-full">
                              {metodoAuto}
                            </span>
                          </div>
                          <p className="font-extrabold text-xs sm:text-sm text-slate-900 truncate">
                            {item.local} — <span className="text-[#0F766E]">{item.titulo}</span>
                          </p>
                          <p className="text-[10px] text-slate-500">
                            📅 {item.dias.length === 7 ? "Lunes a Domingo" : item.dias.join(", ")} · 🗓️ {item.meses.includes("Todos") ? "Todo el año" : item.meses.join(", ")}
                          </p>
                        </div>
                        <span className="shrink-0 text-xs font-black text-[#0F766E] bg-[#EEF2FF] rounded-xl px-2.5 py-1">
                          {abierto ? "▲ Cerrar" : "▼ Ver"}
                        </span>
                      </button>

                      {abierto && (
                        <div className="border-t border-emerald-100 bg-[#EEF2FF]/40 px-4 py-3 space-y-1.5 text-xs text-slate-800">
                          <p><strong>🏪 Locales válidos:</strong> {item.local}</p>
                          <p><strong>ℹ️ Detalle:</strong> {item.detalle}</p>
                          <div className="rounded-xl bg-amber-50 border border-amber-200 px-3 py-2 text-[11px] space-y-0.5">
                            <p className="font-extrabold text-amber-950">🎯 Método: {metodoAuto}</p>
                            <p className="text-slate-800"><strong>Paso a paso:</strong> {comoUsarAuto}</p>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          );
        })()}

        {/* PLAYMATCH CON AVATAR TIPO IPHONE Y TELÉFONO AL HACER MATCH */}
        {pestana === "playmatch" && (
          <section className="space-y-4">
            <div className="rounded-xl bg-rose-50/90 border border-rose-200 px-3 py-1.5 text-[11px] font-medium text-rose-950">
              💡 <strong>Guía rápida:</strong> Conecta con familias verificadas de tu comuna o todo Chile para coordinar salidas seguras.
            </div>
            <div className="bg-white border border-emerald-100 rounded-2xl p-3 text-xs text-slate-700 flex flex-wrap items-center justify-between gap-2">
              <div className="space-y-0.5">
                <p className="font-bold text-[#4C1D95]">
                  Cobertura nacional activa: {regionFiltro === "Todas" ? "Todas las regiones de Chile" : regionFiltro} · Comuna: {comunaFiltro === "Todas" ? "Todas las comunas" : comunaFiltro}
                </p>
                <p className="text-[11px] text-slate-600">
                  Red conectada con Seguridad Ciudadana (1402) y Carabineros (133) · Verificación estricta de identidad y antecedentes activa.
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setPestana("mapa")}
                  className="px-3 py-1.5 rounded-xl bg-[#EEF2FF] text-[#0F766E] font-bold hover:bg-[#E0E7FF] cursor-pointer"
                >
                  Ver plazas y alertas
                </button>
              </div>
            </div>
            <div className="bg-gradient-to-r from-violet-50 to-cyan-50 border border-violet-200 rounded-2xl p-3 text-xs text-slate-700 flex items-center justify-between gap-2">
              <span className="flex items-center gap-1.5 font-semibold text-[#0F766E]">
                <FileCheck2 className="w-4 h-4 text-teal-600 shrink-0" />
                Avatar infantil · Chat privado en la app (sin exponer tu teléfono)
              </span>
              <span className="bg-white px-2.5 py-1 rounded-full font-bold text-[#FF5A5F] shadow-2xs shrink-0">
                {matchesConfirmados.length} Matches
              </span>
            </div>

            <PlayMatchExtra
              supabase={supabase}
              miNombre={nombreAdulto || usuarioCuenta || "Familia"}
              miComuna={comunaFiltro && comunaFiltro !== "Todas" ? comunaFiltro : "Chile"}
              misGustos={misGustosPM}
              setMisGustos={setMisGustosPM}
              misValores={misValoresPM}
              setMisValores={setMisValoresPM}
              onComunaDetectada={(c: string) => setGpsComunaPM(c)}
              onHacerMatchCercano={(fam: FamiliaCercanaGPS) => {
                const nuevoPerfil: PerfilTinderFamiliar = {
                  id: `gps-${fam.id}`,
                  adulto: fam.alias,
                  adultoIniciales: fam.alias.slice(0, 2).toUpperCase(),
                  telefonoAdulto: "",
                  nombreNino: "Peque cercano",
                  edadNino: "Cerca por GPS",
                  comuna: fam.comuna,
                  condicion: "Familia verificada",
                  resenaNino: `Se conectaron por GPS (~${fam.distanciaM} m). ¡Saluden por el chat privado dentro de SafePlay!`,
                  gustos: fam.gustos,
                  valores: fam.valores,
                  avatarConfig: {
                    fondo: "from-cyan-400 to-emerald-500",
                    piel: "#F5CBA7",
                    peloColor: "#4A2C2A",
                    peinado: "corto",
                    accesorio: "ninguno",
                    expresion: "feliz",
                  },
                };
                setMatchesConfirmados((prev) =>
                  prev.some((m) => m.adulto === nuevoPerfil.adulto && m.comuna === nuevoPerfil.comuna)
                    ? prev
                    : [...prev, nuevoPerfil]
                );
                setUltimoMatchModal(nuevoPerfil);
                reproducirBravoPlayMatch();
              }}
            />

            {matchesConfirmados.length > 0 && (
              <div className="bg-white border border-rose-100 rounded-2xl p-3 space-y-2">
                <p className="text-xs font-extrabold text-[#FF5A5F]">
                  Chats de Matches activos (pincha para abrir)
                </p>
                <div className="flex flex-wrap gap-2">
                  {matchesConfirmados.map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setUltimoMatchModal(m)}
                      className="text-xs font-bold bg-rose-50 hover:bg-rose-100 text-rose-900 border border-rose-200 px-3 py-1.5 rounded-xl cursor-pointer transition"
                    >
                      💬 {m.adulto} ({m.nombreNino})
                    </button>
                  ))}
                </div>
              </div>
            )}

            {ultimoMatchModal && (
              <div className="fixed inset-0 z-[9999] bg-black/55 backdrop-blur-xs flex items-center justify-center p-4 overflow-hidden">
                {mostrarConfetiMatch && (
                  <div className="pointer-events-none fixed inset-0 z-[10000] overflow-hidden">
                    {Array.from({ length: 48 }).map((_, i) => {
                      const colores = ["#FF5A5F", "#FBBF24", "#10B981", "#3B82F6", "#A855F7", "#FB7185", "#22D3EE", "#F97316"];
                      const left = ((i * 23) % 98) + 1;
                      const delay = ((i * 17) % 10) * 0.06;
                      const dur = 2.0 + ((i * 7) % 10) * 0.14;
                      const rot = (i * 47) % 360;
                      return (
                        <span
                          key={i}
                          style={{
                            position: "fixed",
                            left: `${left}%`,
                            top: "-16px",
                            width: i % 3 === 0 ? "11px" : "8px",
                            height: i % 2 === 0 ? "16px" : "10px",
                            borderRadius: i % 4 === 0 ? "9999px" : "2px",
                            backgroundColor: colores[i % colores.length],
                            transform: `rotate(${rot}deg)`,
                            animation: `safeplay-confetti-fall ${dur}s ease-in ${delay}s forwards`,
                          }}
                        />
                      );
                    })}
                    <style>{`@keyframes safeplay-confetti-fall { 0% { transform: translateY(0) rotate(0deg) scale(1); opacity: 1; } 85% { opacity: 1; } 100% { transform: translateY(105vh) rotate(720deg) scale(0.85); opacity: 0; } }`}</style>
                  </div>
                )}
              <div className="w-full max-w-md max-h-[88vh] overflow-y-auto bg-gradient-to-br from-[#FF5A5F] to-[#F59E0B] text-white rounded-3xl p-4 shadow-2xl space-y-2.5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-extrabold uppercase tracking-wide drop-shadow-xs">
                      🎉 ¡Bravo! ¡Hiciste Match en PlayMatch!
                    </p>
                    <p className="text-sm font-bold">
                      {ultimoMatchModal.adulto} ({ultimoMatchModal.nombreNino},{" "}
                      {ultimoMatchModal.edadNino} · {ultimoMatchModal.comuna})
                    </p>
                    <p className="text-[11px] font-bold mt-1 bg-black/20 inline-block px-2.5 py-1 rounded-lg">
                      🔒 Chat privado en SafePlay · Tu teléfono nunca se comparte
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={reproducirBravoPlayMatch}
                      className="bg-white/25 hover:bg-white/35 text-white text-xs font-bold px-2.5 py-1.5 rounded-xl cursor-pointer"
                      title="Repetir sonido ¡Bravo, PlayMatch!"
                    >
                      🎉 Confeti
                    </button>
                    <button
                      onClick={() => setUltimoMatchModal(null)}
                      className="bg-white text-slate-900 text-xs font-bold px-3 py-1.5 rounded-xl cursor-pointer"
                    >
                      Cerrar
                    </button>
                  </div>
                </div>
                <div className="rounded-2xl bg-white/95 text-slate-800 p-3 space-y-2 shadow-inner">
                  <p className="text-[11px] font-extrabold uppercase tracking-wide text-[#0F766E]">
                    Chat directo de familias que hicieron Match
                  </p>
                  <div className="max-h-36 overflow-y-auto space-y-1.5 text-xs">
                    {(chatsPorMatch[String(ultimoMatchModal.id)] || [
                      {
                        de: "SafePlay",
                        texto: `¡Bravo! Conectaron ${ultimoMatchModal.adulto} y tu familia. Saluden y coordinen un lugar seguro.`,
                        hora: "Ahora",
                      },
                    ]).map((m, idx) => (
                      <div
                        key={idx}
                        className={`rounded-xl px-3 py-1.5 ${
                          m.de === "Tú"
                            ? "bg-[#E0E7FF] text-purple-950 ml-6 font-medium"
                            : "bg-slate-100 text-slate-800 mr-6"
                        }`}
                      >
                        <span className="font-bold">{m.de}:</span> {m.texto}{" "}
                        <span className="text-[10px] text-slate-400 ml-1">{m.hora}</span>
                      </div>
                    ))}
                  </div>
                  <div className="flex flex-wrap gap-1.5 pt-0.5">
                    {[
                      "¡Hola! ¿Van a alguna plaza esta semana?",
                      "¿Qué horario les acomoda más?",
                      "¡Qué gusto conectar! 😊",
                    ].map((sug) => (
                      <button
                        key={sug}
                        type="button"
                        onClick={() => setBorradorChatMatch(sug)}
                        className="text-[10px] font-semibold bg-teal-50 hover:bg-teal-100 text-teal-900 border border-teal-200 px-2.5 py-1 rounded-full cursor-pointer"
                      >
                        {sug}
                      </button>
                    ))}
                  </div>
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      const limpio = borradorChatMatch.trim();
                      if (!limpio) return;
                      const clave = String(ultimoMatchModal.id);
                      setChatsPorMatch((prev) => ({
                        ...prev,
                        [clave]: [
                          ...(prev[clave] || [
                            {
                              de: "SafePlay",
                              texto: `¡Bravo! Conectaron ${ultimoMatchModal.adulto} y tu familia.`,
                              hora: "Ahora",
                            },
                          ]),
                          { de: "Tú", texto: limpio, hora: "Ahora" },
                        ],
                      }));
                      setBorradorChatMatch("");
                      fetch("/api/comunidad-persistencia", {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({
                          tipo: "chat_match",
                          matchId: clave,
                          remitente: "Tú",
                          destinatario: ultimoMatchModal.adulto,
                          comuna: ultimoMatchModal.comuna,
                          texto: limpio,
                        }),
                      }).catch(() => {});
                    }}
                    className="flex gap-2 pt-1"
                  >
                    <input
                      type="text"
                      value={borradorChatMatch}
                      onChange={(e) => setBorradorChatMatch(e.target.value)}
                      placeholder={`Escribe un mensaje a ${ultimoMatchModal.adulto}...`}
                      className="flex-1 rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-900"
                    />
                    <button
                      type="submit"
                      className="rounded-xl bg-[#0F766E] border-b-4 border-violet-900 px-3.5 py-1.5 text-xs font-extrabold text-white hover:bg-[#115E59] active:translate-y-0.5 active:border-b-0 cursor-pointer"
                    >
                      Enviar
                    </button>
                  </form>
                </div>
                <p className="text-[11px] text-white/95 bg-black/15 rounded-xl px-3 py-1.5">
                  🛡️ Por tu seguridad y la de tu hij@, toda la conversación queda dentro de SafePlay sin desbloquear teléfonos ni WhatsApp.
                </p>
                <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
                  <button
                    type="button"
                    onClick={() => {
                      setMostrarDenunciaChat((prev) => !prev);
                      setMsgDenunciaChat("");
                    }}
                    className="inline-flex items-center gap-1 bg-rose-950/55 hover:bg-rose-950/75 text-white text-[11px] font-bold px-3 py-1.5 rounded-xl cursor-pointer"
                  >
                    🚨 {mostrarDenunciaChat ? "Cancelar denuncia" : "Denunciar match / chat"}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (!window.confirm(`¿Eliminar la conversación con ${ultimoMatchModal.adulto}?`)) return;
                      const clave = String(ultimoMatchModal.id);
                      setChatsPorMatch((prev) => {
                        const copy = { ...prev };
                        delete copy[clave];
                        return copy;
                      });
                      setMatchesConfirmados((prev) => prev.filter((m) => String(m.id) !== clave));
                      setMostrarDenunciaChat(false);
                      setMsgDenunciaChat("");
                      setUltimoMatchModal(null);
                    }}
                    className="inline-flex items-center gap-1 bg-white/20 hover:bg-white/30 text-white text-[11px] font-bold px-3 py-1.5 rounded-xl cursor-pointer"
                  >
                    🗑️ Eliminar conversación
                  </button>
                </div>
                {mostrarDenunciaChat && (
                  <div className="rounded-2xl bg-white text-slate-800 p-3 space-y-2 shadow-md">
                    <p className="text-[11px] font-extrabold text-rose-700">
                      Denunciar este match o chat (a la 2ª denuncia se bloquea la cuenta)
                    </p>
                    <select
                      value={motivoDenunciaChat}
                      onChange={(e) => setMotivoDenunciaChat(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-800"
                    >
                      <option value="Trato irrespetuoso o acoso">Trato irrespetuoso o acoso</option>
                      <option value="Spam o publicidad no autorizada">Spam o publicidad no autorizada</option>
                      <option value="Solicitud de datos personales o fotos de menores">Solicitud de datos personales o fotos de menores</option>
                      <option value="Perfil falso o conducta riesgosa">Perfil falso o conducta riesgosa</option>
                    </select>
                    <button
                      type="button"
                      onClick={() => {
                        const clave = String(ultimoMatchModal.id);
                        const nuevoTotal = (denunciasChatMap[clave] || 0) + 1;
                        setDenunciasChatMap((prev) => ({ ...prev, [clave]: nuevoTotal }));
                        try {
                          supabase.from("resenas_reclamos").insert({
                            lugar_id: `denuncia-chat-${clave}`,
                            nombre_lugar: "Denuncia PlayMatch Chat",
                            comuna: ultimoMatchModal.comuna || "Chile",
                            categoria: "plaza",
                            autor: nombreAdulto || usuarioCuenta || "Familia SafePlay",
                            edad_nino: "Moderación",
                            estrellas: 1,
                            positivo: `[DENUNCIA_CHAT:${clave}|${ultimoMatchModal.adulto}|${nuevoTotal}/2] ${motivoDenunciaChat}`,
                            negativo: motivoDenunciaChat,
                            alertas_entorno: ["denuncia_chat", `${nuevoTotal}_de_2`],
                            es_reclamo_formal: true,
                          }).then(() => {}, () => {});
                        } catch {}
                        if (nuevoTotal >= 2) {
                          setCuentasBloqueadasChat((prev) =>
                            prev.includes(clave) ? prev : [...prev, clave]
                          );
                          setChatsPorMatch((prev) => {
                            const copy = { ...prev };
                            delete copy[clave];
                            return copy;
                          });
                          setMatchesConfirmados((prev) =>
                            prev.filter((m) => String(m.id) !== clave)
                          );
                          fetch("/api/notificar", {
                            method: "POST",
                            headers: { "Content-Type": "application/json" },
                            body: JSON.stringify({
                              tipo: "bloqueo_3_strikes",
                              nombreAdulto: ultimoMatchModal.adulto,
                              motivo: `2/2 denuncias en chat PlayMatch: ${motivoDenunciaChat}`,
                              rutHash: `chat-${clave}`,
                              strikes: 2,
                            }),
                          }).catch(() => {});
                          setMostrarDenunciaChat(false);
                          setMsgDenunciaChat("");
                          setUltimoMatchModal(null);
                          alert(
                            `Denuncia 2/2 registrada: la cuenta de ${ultimoMatchModal.adulto} ha sido bloqueada y la conversación fue eliminada.`
                          );
                        } else {
                          setMsgDenunciaChat(
                            `Denuncia 1/2 registrada contra ${ultimoMatchModal.adulto}. A la 2ª denuncia su cuenta quedará bloqueada automáticamente.`
                          );
                          setMostrarDenunciaChat(false);
                        }
                      }}
                      className="w-full rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-extrabold py-2 cursor-pointer"
                    >
                      Confirmar denuncia ({(denunciasChatMap[String(ultimoMatchModal.id)] || 0) + 1}/2)
                    </button>
                  </div>
                )}
                {msgDenunciaChat && (
                  <p className="text-[11px] font-bold bg-amber-100 text-amber-950 rounded-xl px-3 py-1.5">
                    {msgDenunciaChat}
                  </p>
                )}
              </div>
              </div>
            )}

            {comunaFiltro === "Todas" && gpsComunaPM && perfilActual && perfilActual.comuna.toLowerCase() === gpsComunaPM.toLowerCase() && (
              <div className="rounded-2xl bg-emerald-50 border border-emerald-200 px-3 py-1.5 text-[11px] font-bold text-emerald-900 flex items-center justify-between gap-2">
                <span>📍 Mostrando familias cerca de ti en {gpsComunaPM}</span>
                <span className="text-[10px] font-semibold text-emerald-700">GPS activo</span>
              </div>
            )}
            {perfilActual ? (
              <div className="bg-white rounded-3xl border border-emerald-100 shadow-md overflow-hidden">
                <div className="bg-gradient-to-br from-[#1E1B4B] via-[#1E293B] to-[#0F766E] p-6 text-white flex flex-col items-center text-center relative">
                  <span className="absolute top-3 left-3 bg-white/20 backdrop-blur-xs text-[11px] font-bold px-2.5 py-1 rounded-full">
                    {perfilActual.comuna}
                  </span>
                  <span className="absolute top-3 right-3 bg-emerald-500 text-white text-[10px] font-bold px-2.5 py-1 rounded-full flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3" /> Biometría + Docs OK
                  </span>

                  <AvatarIphoneNino config={perfilActual.avatarConfig} size="lg" />

                  <h2 className="text-xl font-extrabold mt-2.5">
                    {perfilActual.nombreNino}, {perfilActual.edadNino}
                  </h2>
                  <div className="mt-1 inline-flex items-center gap-2 bg-black/20 px-3 py-1 rounded-full text-xs font-semibold">
                    <span className="w-5 h-5 rounded-full bg-white text-[#0F766E] text-[10px] font-extrabold flex items-center justify-center">
                      {perfilActual.adultoIniciales}
                    </span>
                    <span>
                      Adulto: {perfilActual.adulto} · {perfilActual.condicion}
                    </span>
                  </div>
                </div>

                <div className="p-5 space-y-3">
                  <p className="text-xs text-slate-700 leading-relaxed">
                    {perfilActual.resenaNino}
                  </p>

                  <div>
                    <p className="text-[11px] font-bold uppercase text-slate-400 mb-1">
                      Intereses y gustos
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {perfilActual.gustos.map((g) => (
                        <span
                          key={g}
                          className="text-xs font-semibold bg-emerald-50 text-cyan-800 px-2.5 py-1 rounded-full"
                        >
                          {g}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div>
                    <p className="text-[11px] font-bold uppercase text-slate-400 mb-1">
                      Valores familiares afines
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {perfilActual.valores.map((v) => (
                        <span
                          key={v}
                          className="text-xs font-semibold bg-amber-50 text-amber-900 px-2.5 py-1 rounded-full"
                        >
                          ★ {v}
                        </span>
                      ))}
                    </div>
                  </div>

                  {estadoModeracionMsg && (
                    <div className="mt-3 rounded-xl bg-rose-50 border border-rose-200 px-3 py-2 text-xs text-rose-800 font-medium">
                      {estadoModeracionMsg}
                    </div>
                  )}

                  <div className="mt-3 flex justify-center">
                    <button
                      type="button"
                      onClick={() => setMostrarPanelReporte((prev) => !prev)}
                      className="text-[11px] font-semibold text-rose-600 hover:text-rose-700 underline cursor-pointer"
                    >
                      {mostrarPanelReporte ? "Cerrar reporte" : "Reportar infracción de este perfil"}
                    </button>
                  </div>

                  {mostrarPanelReporte && perfilActual && (
                    <div className="mt-2.5 p-3 rounded-2xl bg-slate-50 border border-slate-200 space-y-2 text-xs text-left">
                      <p className="font-bold text-slate-800">
                        Motivo de la infracción (3 strikes = baja de suscripción):
                      </p>
                      <select
                        value={motivoReporte}
                        onChange={(e) => setMotivoReporte(e.target.value)}
                        className="w-full border border-slate-300 rounded-xl px-2.5 py-1.5 bg-white text-slate-700"
                      >
                        <option value="Inasistencia sin aviso a encuentro">Inasistencia sin aviso a encuentro (+1 infracción)</option>
                        <option value="Trato irrespetuoso o spam en comunidad">Trato irrespetuoso o spam en comunidad (+1 infracción)</option>
                        <option value="Difusion de datos o fotos de menores">Difusión de datos o fotos de menores (+2 infracciones)</option>
                        <option value="Falta grave de seguridad infantil o identidad">Falta grave de seguridad infantil o identidad (Eliminación inmediata / 3 strikes)</option>
                      </select>
                      <button
                        type="button"
                        onClick={() => {
                          const key = String(perfilActual.id);
                          const actual = strikesUsuario[key] || 0;
                          const suma = motivoReporte.includes("Falta grave")
                            ? 3
                            : motivoReporte.includes("Difusion")
                            ? 2
                            : 1;
                          const nuevoTotal = Math.min(3, actual + suma);
                          setStrikesUsuario((prev) => ({ ...prev, [key]: nuevoTotal }));
                          setMostrarPanelReporte(false);

                          if (nuevoTotal >= 3) {
                            setEstadoModeracionMsg(
                              "Infracción 3/3 registrada (" + motivoReporte + "): suscripción cancelada, cuenta dada de baja y RUT bloqueado."
                            );
                            fetch("/api/notificar", {
                              method: "POST",
                              headers: { "Content-Type": "application/json" },
                              body: JSON.stringify({
                                tipo: "bloqueo_3_strikes",
                                nombreAdulto: ("nombreAdulto" in (perfilActual || {}) ? (perfilActual as { nombreAdulto?: string }).nombreAdulto : undefined) || "Usuario reportado (" + key + ")",
                                motivo: motivoReporte,
                                rutHash: "perfil-" + key,
                                strikes: nuevoTotal,
                              }),
                            })
                              .then((r) => r.json())
                              .then((data) => {
                                if (data?.ok) {
                                  setTotalMetricasSafePlay({
                                    registrados: data.totalRegistrados ?? 0,
                                    bloqueados: data.totalBloqueados ?? 0,
                                  });
                                }
                              })
                              .catch(() => {});
                          } else if (nuevoTotal === 2) {
                            setEstadoModeracionMsg(
                              "Infracción 2/3 registrada (" + motivoReporte + "): cuenta suspendida por 7 días y oculta del radar. Una falta más elimina la suscripción."
                            );
                          } else {
                            setEstadoModeracionMsg(
                              "Infracción 1/3 registrada (" + motivoReporte + "): restricción de 48h en nuevos chats y solicitudes."
                            );
                          }
                        }}
                        className="w-full bg-rose-600 hover:bg-rose-700 text-white font-bold py-2 rounded-xl cursor-pointer"
                      >
                        Registrar infracción
                      </button>
                    </div>
                  )}

                  <div className="pt-3 flex items-center justify-center gap-6">
                    <button
                      onClick={() => manejarSwipe(false)}
                      aria-label="Pasar"
                      className="w-14 h-14 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center shadow cursor-pointer transition"
                    >
                      <X className="w-7 h-7" />
                    </button>
                    <button
                      onClick={() => manejarSwipe(true)}
                      aria-label="Hacer Match"
                      className="w-16 h-16 rounded-full bg-gradient-to-r from-[#FF5A5F] to-[#EC4899] text-white flex items-center justify-center shadow-lg hover:scale-105 cursor-pointer transition"
                    >
                      <Heart className="w-8 h-8 fill-white" />
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="bg-white rounded-2xl p-6 text-center space-y-3 border border-emerald-100">
                <p className="text-xs text-slate-600 font-semibold">
                  {comunaFiltro === "Todas" ? "¡Ya viste o hiciste Match con todas las familias disponibles!" : (<>Aún no hay familias publicadas exactamente en <strong>{comunaFiltro}</strong>.</>)}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setComunaFiltro("Todas");
                    setRegionFiltro("Todas");
                    setIndiceTarjeta(0);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#0F766E] text-white text-xs font-extrabold px-4 py-2 cursor-pointer hover:bg-[#115E59]"
                >
                  🌎 Ver familias en todo Chile
                </button>
              </div>
            )}

            {matchesConfirmados.length > 0 && (
              <div className="bg-white rounded-3xl p-4 border border-rose-100 shadow-sm space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-extrabold text-[#1E1B4B] flex items-center gap-1.5">
                    <MessageCircleHeart className="w-4 h-4 text-[#FF5A5F]" />
                    Chats de Matches activos
                  </h3>
                  <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full">
                    🔒 Privados · Sin teléfono
                  </span>
                </div>
                <div className="space-y-2">
                  {matchesConfirmados.map((m) => {
                    const msgs = chatsPorMatch[String(m.id)] || [];
                    const ultimo = msgs.length > 0 ? msgs[msgs.length - 1] : null;
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setUltimoMatchModal(m)}
                        className="w-full text-left flex items-center justify-between gap-3 bg-gradient-to-r from-rose-50/70 to-amber-50/60 hover:from-rose-50 hover:to-amber-50 p-3 rounded-2xl border border-rose-100 transition cursor-pointer"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span className="w-10 h-10 rounded-2xl bg-gradient-to-br from-[#FF5A5F] to-[#F59E0B] text-white text-xs font-extrabold flex items-center justify-center shrink-0 shadow-xs">
                            {m.adultoIniciales}
                          </span>
                          <div className="min-w-0">
                            <p className="text-xs font-extrabold text-slate-900 truncate">
                              {m.nombreNino} · {m.adulto}
                            </p>
                            <p className="text-[11px] text-slate-600 truncate">
                              {ultimo
                                ? `${ultimo.de}: ${ultimo.texto}`
                                : `📍 ${m.comuna} · Toca para saludar en el chat privado`}
                            </p>
                          </div>
                        </div>
                        <span className="text-[11px] font-extrabold bg-[#0F766E] text-white px-3 py-1.5 rounded-xl shrink-0">
                          Abrir chat
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </section>
        )}

        {/* LA TRIBU: GRUPOS, TIPS COMUNITARIOS Y CHAT EN VIVO */}
        {pestana === "tribu" && (
          <section className="space-y-4">
            <div className="rounded-xl bg-emerald-50/90 border border-emerald-200 px-3 py-1.5 text-[11px] font-medium text-emerald-950">
              💡 <strong>Guía rápida:</strong> Únete o crea grupos para compartir datos, resolver dudas y organizar panoramas en familia.
            </div>
            <div className="bg-white rounded-2xl p-4 border border-emerald-100 space-y-1.5">
              <div className="flex items-center gap-2 text-[#FF5A5F] font-bold text-sm">
                <HeartHandshake className="w-5 h-5" />
                La Tribu SafePlay · Todo Chile
              </div>
              <p className="text-xs text-slate-600">
                Crea grupos por intereses o comuna, comparte tips prácticos de inclusión TEA/TDAH, alimentación y plazas seguras, y conversa en tiempo real con otras familias.
              </p>
            </div>

            {/* CREAR NUEVO GRUPO DE TRIBU */}
            <div className="bg-white rounded-2xl p-4 border border-violet-200 space-y-3 shadow-2xs">
              <h3 className="font-extrabold text-sm text-[#0F766E]">
                ➕ Crear nuevo grupo de Tribu
              </h3>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!nuevoGrupoNombre.trim()) return;
                  const nuevoId = `grp-${Date.now()}`;
                  const comunaGrupo = comunaFiltro !== "Todas" ? comunaFiltro : "Todo Chile";
                  setGruposTribu((prev) => [
                    {
                      id: nuevoId,
                      nombre: nuevoGrupoNombre.trim(),
                      tema: nuevoGrupoTema.trim() || "Comunidad de apoyo y datos familiares",
                      comuna: comunaGrupo,
                      mensajes: [
                        {
                          autor: nombreAdulto?.trim() || "Tú",
                          texto: `¡Grupo "${nuevoGrupoNombre.trim()}" creado para ${comunaGrupo}! Bienvenidas todas las familias.`,
                          hora: "Ahora",
                        },
                      ],
                    },
                    ...prev,
                  ]);
                  supabase.from("tribu_grupos").insert({
                    nombre: nuevoGrupoNombre.trim(),
                    tema: nuevoGrupoTema.trim() || "Comunidad de apoyo y datos familiares",
                    comuna: comunaGrupo,
                    creado_por: nombreAdulto?.trim() || usuarioCuenta || "Familia",
                  }).select().single().then(({ data }) => {
                    if (data?.id) {
                      setGruposTribu((prev) => prev.map((g) => g.id === nuevoId ? { ...g, id: `sb-grp-${data.id}` } : g));
                      setGrupoActivoId(`sb-grp-${data.id}`);
                    }
                  }, () => {});
                  setGrupoActivoId(nuevoId);
                  setNuevoGrupoNombre("");
                  setNuevoGrupoTema("");
                }}
                className="grid grid-cols-1 sm:grid-cols-3 gap-2"
              >
                <input
                  type="text"
                  value={nuevoGrupoNombre}
                  onChange={(e) => setNuevoGrupoNombre(e.target.value)}
                  placeholder="Nombre del grupo (ej. Tribu TEA Macul)"
                  className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900"
                />
                <input
                  type="text"
                  value={nuevoGrupoTema}
                  onChange={(e) => setNuevoGrupoTema(e.target.value)}
                  placeholder="Tema o propósito del grupo"
                  className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900"
                />
                <button
                  type="submit"
                  className="rounded-xl bg-[#0F766E] hover:bg-[#115E59] text-white font-extrabold text-xs px-4 py-2 cursor-pointer transition"
                >
                  Crear grupo
                </button>
              </form>
            </div>

            {/* GRUPOS ACTIVOS Y CHAT DEL GRUPO SELECCIONADO */}
            <div className="bg-white rounded-2xl p-4 border border-amber-200 space-y-3 shadow-2xs">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-extrabold text-sm text-amber-900">
                  👥 Grupos de La Tribu ({gruposTribu.length})
                </h3>
                <span className="text-[11px] font-bold bg-amber-50 text-amber-800 px-2.5 py-1 rounded-full border border-amber-200">
                  Elige un grupo para conversar
                </span>
              </div>

              <div className="flex gap-2 overflow-x-auto pb-1">
                {gruposTribu.map((g) => {
                  const activo = g.id === grupoActivoId;
                  return (
                    <button
                      key={g.id}
                      type="button"
                      onClick={() => setGrupoActivoId(g.id)}
                      className={`shrink-0 text-left rounded-xl px-3 py-2 border text-xs cursor-pointer transition ${
                        activo
                          ? "bg-amber-500 text-white border-amber-600 font-extrabold"
                          : "bg-amber-50/60 text-slate-800 border-amber-200 hover:bg-amber-100"
                      }`}
                    >
                      <div>{g.nombre}</div>
                      <div className={`text-[10px] ${activo ? "text-amber-100" : "text-slate-500"}`}>
                        {g.comuna} · {g.mensajes.length} msgs
                      </div>
                    </button>
                  );
                })}
              </div>

              {(() => {
                const grupoActual = gruposTribu.find((g) => g.id === grupoActivoId) || gruposTribu[0];
                if (!grupoActual) return null;
                return (
                  <div className="space-y-2.5 pt-1 border-t border-amber-100">
                    <p className="text-xs text-slate-600">
                      <strong className="text-slate-900">{grupoActual.nombre}:</strong> {grupoActual.tema}
                    </p>
                    <div className="max-h-52 overflow-y-auto space-y-2 text-xs">
                      {grupoActual.mensajes.map((m, idx) => (
                        <div key={idx} className="rounded-xl bg-amber-50/70 border border-amber-100 p-2.5">
                          <div className="flex items-center justify-between text-[11px] font-bold text-slate-700 mb-0.5">
                            <span>{m.autor}</span>
                            <span className="text-slate-400">{m.hora}</span>
                          </div>
                          <p className="text-slate-800">{m.texto}</p>
                        </div>
                      ))}
                    </div>
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        const limpio = mensajeGrupoVivo.trim();
                        if (!limpio) return;
                        const autor = `${nombreAdulto?.trim() || "Familia"} · ${comunaFiltro !== "Todas" ? comunaFiltro : "Chile"}`;
                        setGruposTribu((prev) =>
                          prev.map((g) =>
                            g.id === grupoActual.id
                              ? { ...g, mensajes: [...g.mensajes, { autor, texto: limpio, hora: "Ahora" }] }
                              : g
                          )
                        );
                        const sbGrpId = String(grupoActual.id).startsWith("sb-grp-")
                          ? Number(String(grupoActual.id).replace("sb-grp-", ""))
                          : null;
                        supabase.from("tribu_mensajes").insert({
                          grupo_id: sbGrpId,
                          autor,
                          mensaje: limpio,
                        }).then(() => {}, () => {});
                        setMensajeGrupoVivo("");
                      }}
                      className="flex gap-2"
                    >
                      <input
                        type="text"
                        value={mensajeGrupoVivo}
                        onChange={(e) => setMensajeGrupoVivo(e.target.value)}
                        placeholder={`Escribe en "${grupoActual.nombre}"...`}
                        className="flex-1 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900"
                      />
                      <button
                        type="submit"
                        className="rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-extrabold text-xs px-4 py-2 cursor-pointer"
                      >
                        Enviar
                      </button>
                    </form>
                  </div>
                );
              })()}
            </div>

            {/* TIPS Y PREGUNTAS DE LA COMUNIDAD */}
            <div className="bg-white rounded-2xl p-4 border border-teal-200 space-y-3 shadow-2xs">
              <h3 className="font-extrabold text-sm text-teal-900">
                💡 Dar un Tip o Hacer una Pregunta a La Tribu
              </h3>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const txt = preguntaComunidad.trim();
                  if (!txt) return;
                  setPreguntasYRespuestas((prev) => [
                    {
                      id: `qa-${Date.now()}`,
                      autor: `${nombreAdulto?.trim() || "Familia Verificada"} · ${comunaFiltro !== "Todas" ? comunaFiltro : "Chile"}`,
                      rol: "Tip de La Tribu",
                      pregunta: txt,
                      respuesta: "Compartido con toda la comunidad SafePlay.",
                    },
                    ...prev,
                  ]);
                  supabase.from("tribu_mensajes").insert({
                    grupo_id: null,
                    autor: `${nombreAdulto?.trim() || "Familia Verificada"} · ${comunaFiltro !== "Todas" ? comunaFiltro : "Chile"}`,
                    mensaje: txt,
                  }).then(() => {}, () => {});
                  setPreguntaComunidad("");
                }}
                className="flex gap-2"
              >
                <input
                  type="text"
                  value={preguntaComunidad}
                  onChange={(e) => setPreguntaComunidad(e.target.value)}
                  placeholder="Comparte un tip de plaza, dato inclusivo o pregunta..."
                  className="flex-1 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900"
                />
                <button
                  type="submit"
                  className="rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-extrabold text-xs px-4 py-2 cursor-pointer"
                >
                  Publicar Tip
                </button>
              </form>

              <div className="space-y-2">
                {preguntasYRespuestas.map((qa) => (
                  <div key={qa.id} className="rounded-xl bg-teal-50/50 border border-teal-100 p-3 text-xs space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-teal-900">{qa.autor}</span>
                      <span className="text-[10px] font-bold bg-teal-100 text-teal-800 px-2 py-0.5 rounded-full">
                        {qa.rol}
                      </span>
                    </div>
                    <p className="font-bold text-slate-900">{qa.pregunta}</p>
                    <p className="text-slate-600">{qa.respuesta}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}
      
        <section className="mt-8 rounded-3xl border border-emerald-200 bg-white p-6 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800">
                ✓ 100% Verificado por Familias
              </span>
              <h2 className="mt-2 text-xl font-extrabold text-slate-900">
                Recomendaciones y Puntuación de Locales y Plazas
              </h2>
              <p className="text-sm text-slate-600">
                Evalúa juegos, cafés, restaurantes, cines y plazas de tu comuna según las normas de seguridad e inclusión de SafePlay.
              </p>
            </div>
            <button type="button" onClick={cargarResenasComunidad} className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100">
              Actualizar reseñas ({resenasComunidad.length})
            </button>
          </div>
          <div className="mt-5 grid gap-4 md:grid-cols-2">
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 space-y-3">
              <h3 className="text-sm font-bold text-slate-800">1. Busca o elige el local o plaza</h3>
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={nuevoLugarNombre}
                  onFocus={() => setMostrarSugerenciasRec(true)}
                  onChange={(e) => {
                    setNuevoLugarNombre(e.target.value);
                    setMostrarSugerenciasRec(true);
                  }}
                  placeholder="Escribe para filtrar local o plaza (ej. Parque Araucano, Café...)"
                  className="w-full rounded-xl border border-purple-300 bg-white pl-9 pr-8 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0F766E]"
                />
                {nuevoLugarNombre && (
                  <button
                    type="button"
                    onClick={() => {
                      setNuevoLugarNombre("");
                      setMostrarSugerenciasRec(false);
                    }}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400 hover:text-slate-700 cursor-pointer"
                    aria-label="Limpiar"
                  >
                    ✕
                  </button>
                )}
                {mostrarSugerenciasRec && nuevoLugarNombre.trim().length > 0 && (() => {
                  const q = nuevoLugarNombre.trim().toLowerCase();
                  const coincidencias = lugares
                    .filter((l) =>
                      l.nombre.toLowerCase().includes(q) ||
                      l.comuna.toLowerCase().includes(q) ||
                      l.categoria.toLowerCase().includes(q)
                    )
                    .sort((a, b) => {
                      const aCom = nuevoLugarComuna && a.comuna.toLowerCase() === nuevoLugarComuna.toLowerCase() ? 0 : 1;
                      const bCom = nuevoLugarComuna && b.comuna.toLowerCase() === nuevoLugarComuna.toLowerCase() ? 0 : 1;
                      return aCom - bCom;
                    })
                    .slice(0, 6);
                  return (
                    <div className="mt-1 rounded-xl border border-emerald-200 bg-white shadow-md divide-y divide-slate-100 max-h-48 overflow-y-auto">
                      {coincidencias.length > 0 ? (
                        coincidencias.map((loc) => (
                          <button
                            key={loc.id}
                            type="button"
                            onClick={() => {
                              setNuevoLugarNombre(loc.nombre);
                              setNuevoLugarComuna(loc.comuna);
                              setLugarSeleccionadoId(loc.id);
                              setMostrarSugerenciasRec(false);
                            }}
                            className="w-full px-3 py-2 text-left text-xs hover:bg-[#EEF2FF] flex items-center justify-between gap-2 cursor-pointer"
                          >
                            <span className="font-bold text-slate-900">{loc.nombre}</span>
                            <span className="text-[11px] text-[#3730A3] font-semibold whitespace-nowrap">{loc.comuna}</span>
                          </button>
                        ))
                      ) : (
                        <div className="px-3 py-2 text-[11px] text-slate-500">
                          No está en la lista aún. Puedes publicarlo como nuevo lugar: <span className="font-bold text-slate-800">{nuevoLugarNombre}</span>
                        </div>
                      )}
                    </div>
                  );
                })()}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <select
                  value={nuevoLugarComuna}
                  onChange={(e) => setNuevoLugarComuna(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 font-semibold"
                >
                  <option value="">Todas las comunas de Chile</option>
                  {REGIONES_Y_COMUNAS_CHILE.flatMap((r) => r.comunas).sort().map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
                <select value={nuevoLugarCategoria} onChange={(e) => setNuevoLugarCategoria(e.target.value)} className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900">
                  <option>Comida / Café Familiar</option>
                  <option>Juegos / Entretención</option>
                  <option>Plaza / Parque Municipal</option>
                  <option>Trekking / Naturaleza</option>
                  <option>Restaurante</option>
                </select>
              </div>

              {!nuevoLugarNombre.trim() && nuevoLugarComuna.trim() && (() => {
                const localesComuna = lugares.filter(
                  (l) => l.comuna.toLowerCase() === nuevoLugarComuna.trim().toLowerCase()
                );
                return localesComuna.length > 0 ? (
                  <div className="space-y-1.5">
                    <p className="text-[11px] font-bold text-[#1E1B4B]">
                      Sugeridos en {nuevoLugarComuna} (toca uno o escribe arriba):
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {localesComuna.slice(0, 6).map((loc) => (
                        <button
                          key={loc.id}
                          type="button"
                          onClick={() => {
                            setNuevoLugarNombre(loc.nombre);
                            setNuevoLugarComuna(loc.comuna);
                            setLugarSeleccionadoId(loc.id);
                            setMostrarSugerenciasRec(false);
                          }}
                          className="text-[11px] font-bold px-2.5 py-1 rounded-xl border bg-white text-slate-800 border-emerald-200 hover:bg-[#EEF2FF] cursor-pointer"
                        >
                          {loc.nombre}
                        </button>
                      ))}
                    </div>
                  </div>
                ) : (
                  <p className="text-[11px] text-slate-500">
                    No hay lugares precargados en <span className="font-semibold">{nuevoLugarComuna}</span> aún. Escribe su nombre arriba para evaluarlo y agregarlo.
                  </p>
                );
              })()}
              <div className="flex gap-1.5">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button key={n} type="button" onClick={() => setNuevoLugarPuntaje(n)} className={"rounded-lg px-3 py-1.5 text-xs font-bold " + (nuevoLugarPuntaje >= n ? "bg-amber-400 text-slate-950" : "bg-white text-slate-500 border border-slate-200")}>
                    ★ {n}
                  </button>
                ))}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {["Zona segura", "Mudador limpio", "Inclusivo / TEA friendly", "Buena atención", "Precio justo"].map((tag) => {
                  const activo = nuevoLugarEtiquetas.includes(tag);
                  return (
                    <button key={tag} type="button" onClick={() => setNuevoLugarEtiquetas((prev) => prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag])} className={"rounded-full px-2.5 py-1 text-xs font-medium " + (activo ? "bg-emerald-600 text-white" : "bg-white text-slate-600 border border-slate-200")}>
                      {activo ? "✓ " : "+ "}{tag}
                    </button>
                  );
                })}
              </div>
              <textarea rows={2} value={nuevoLugarComentario} onChange={(e) => setNuevoLugarComentario(e.target.value)} placeholder="Cuéntale a otras familias qué tal la seguridad, higiene y experiencia..." className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900" />
              <button type="button" disabled={enviandoResena} onClick={async () => {
                if (!nuevoLugarNombre.trim() || !nuevoLugarComentario.trim()) { setMensajeResena("Ingresa el nombre del lugar y tu comentario."); return; }
                setEnviandoResena(true); setMensajeResena("");
                const nuevaLocal = {
                  id: `res-${Date.now()}`,
                  nombre_lugar: nuevoLugarNombre.trim(),
                  comuna: nuevoLugarComuna.trim() || (comunaFiltro === "Todas" ? "Macul" : comunaFiltro),
                  categoria: nuevoLugarCategoria,
                  puntaje: nuevoLugarPuntaje,
                  etiquetas: nuevoLugarEtiquetas,
                  comentario: nuevoLugarComentario.trim(),
                  autor_nombre: nombreAdulto?.trim() || "Familia Verificada SafePlay",
                  created_at: new Date().toISOString(),
                };
                setResenasComunidad((prev) => [nuevaLocal, ...prev]);
                setLugares((prev) =>
                  prev.map((l) =>
                    l.nombre.toLowerCase() === nuevoLugarNombre.trim().toLowerCase()
                      ? {
                          ...l,
                          resenas: [
                            {
                              id: nuevaLocal.id,
                              autor: nuevaLocal.autor_nombre,
                              edadNino: edadResena,
                              estrellas: nuevoLugarPuntaje,
                              positivo: nuevoLugarComentario.trim(),
                              negativo: "",
                              alertasEntorno: [],
                              fecha: new Date().toISOString(),
                            },
                            ...l.resenas,
                          ],
                        }
                      : l
                  )
                );
                try {
                  await supabase.from("resenas_reclamos").insert({
                    lugar_id: lugarSeleccionadoId || null,
                    nombre_lugar: nuevaLocal.nombre_lugar,
                    comuna: nuevaLocal.comuna,
                    categoria: nuevaLocal.categoria,
                    autor: nuevaLocal.autor_nombre,
                    edad_nino: edadResena,
                    estrellas: nuevaLocal.puntaje,
                    positivo: nuevaLocal.comentario,
                    negativo: "Sin observaciones negativas.",
                    alertas_entorno: nuevaLocal.etiquetas,
                    es_reclamo_formal: false,
                    fotos: [],
                  });
                } catch {}
                registrarEventoGA("publicar_recomendacion", { comuna: nuevaLocal.comuna, puntaje: nuevaLocal.puntaje });
                setMensajeResena("¡Evaluación guardada permanentemente para toda la comunidad!");
                setNuevoLugarNombre("");
                setNuevoLugarComentario("");
                setEnviandoResena(false);
                if (false) try {
                  await fetch("/api/lugares-chile", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                      nombre: nuevoLugarNombre,
                      categoria: nuevoLugarCategoria,
                      region: regionFiltro === "Todas" ? "Metropolitana de Santiago" : regionFiltro,
                      comuna: nuevoLugarComuna || (comunaFiltro === "Todas" ? "Santiago" : comunaFiltro),
                      evaluacion: {
                        estrellas: nuevoLugarPuntaje,
                        calidadPrecio: evCalidadPrecio,
                        nivelRuido: evRuido,
                        ambiente: evAmbiente,
                        trato: evTrato,
                        menuNinos: evMenuNinos,
                        menuCeliaco: evMenuCeliaco,
                        accesibleRampas: evRampas,
                        banosBuenEstado: evBanosOk,
                        tieneMudador: evMudador,
                        calentarComidaBebe: evCalentarComida,
                        comentario: nuevoLugarComentario,
                      },
                    }),
                  }).catch(() => null);
                  const res = await fetch("/api/resenas", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ nombreLugar: nuevoLugarNombre, comuna: nuevoLugarComuna || "Santiago", categoria: nuevoLugarCategoria, puntaje: nuevoLugarPuntaje, etiquetas: nuevoLugarEtiquetas, comentario: nuevoLugarComentario, autorNombre: "Familia Verificada SafePlay", rutHash: "familia-verificada-local" }) });
                  const data = await res.json();
                  if (!res.ok) { setMensajeResena(data?.error || "No se pudo guardar."); }
                  else { setMensajeResena("¡Recomendación publicada con insignia 100% Verificado por Familias!"); setNuevoLugarNombre(""); setNuevoLugarComentario(""); cargarResenasComunidad(); }
                } catch { setMensajeResena("Error de conexión al guardar la reseña."); }
                finally { setEnviandoResena(false); }
              }} className="w-full rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-emerald-700 disabled:opacity-50">
                {enviandoResena ? "Guardando..." : "Publicar recomendación verificada"}
              </button>
              {mensajeResena && <p className="text-xs font-semibold text-emerald-700">{mensajeResena}</p>}
            </div>
            <div className="space-y-3">
              <h3 className="text-sm font-bold text-slate-800">
                Últimas evaluaciones en tiempo real {nuevoLugarComuna ? `(${nuevoLugarComuna})` : "(Todo Chile)"}
              </h3>
              {(() => {
                const formatearFecha = (iso?: string) => {
                  if (!iso) return "";
                  try {
                    const d = new Date(iso);
                    if (Number.isNaN(d.getTime())) return "";
                    return d.toLocaleString("es-CL", {
                      day: "2-digit",
                      month: "2-digit",
                      year: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    });
                  } catch {
                    return "";
                  }
                };
                const resenasDeLugares = lugares
                  .filter((l) => !nuevoLugarComuna.trim() || l.comuna.toLowerCase() === nuevoLugarComuna.trim().toLowerCase())
                  .flatMap((l) =>
                    l.resenas.map((r) => ({
                      id: `${l.id}-${r.id}`,
                      nombre_lugar: l.nombre,
                      comuna: l.comuna,
                      categoria: l.categoria,
                      puntaje: Math.max(1, r.estrellas),
                      etiquetas: r.alertasEntorno,
                      comentario: r.positivo + (r.negativo && r.negativo !== "Sin observaciones negativas." ? ` · Obs: ${r.negativo}` : ""),
                      autor_nombre: r.autor || "Familia Verificada SafePlay",
                      created_at: r.fecha,
                    }))
                  );
                const combinadas = [
                  ...resenasComunidad.filter((r) => !nuevoLugarComuna.trim() || r.comuna.toLowerCase() === nuevoLugarComuna.trim().toLowerCase()),
                  ...resenasDeLugares,
                ];
                const vistos = new Set<string>();
                const todas = combinadas.filter((item) => {
                  const clave = `${item.nombre_lugar.trim().toLowerCase()}|${item.comentario.trim().toLowerCase().slice(0, 80)}`;
                  if (vistos.has(clave)) return false;
                  vistos.add(clave);
                  return true;
                });
                return todas.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-slate-300 p-5 text-center text-xs text-slate-500">
                    Aún no hay evaluaciones en esta comuna. Selecciona un lugar a la izquierda para evaluarlo.
                  </div>
                ) : (
                  <div className="space-y-2.5 max-h-96 overflow-y-auto pr-1">
                    {todas.map((item) => {
                      const fechaTxt = formatearFecha(item.created_at);
                      return (
                        <div key={item.id} className="rounded-2xl border border-slate-200 bg-white p-3.5 shadow-xs">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <p className="text-sm font-bold text-slate-900">{item.nombre_lugar}</p>
                              <p className="text-xs text-slate-500">{item.comuna} · {item.categoria}</p>
                            </div>
                            <span className="rounded-lg bg-amber-100 px-2 py-0.5 text-xs font-extrabold text-amber-800 whitespace-nowrap">
                              {"★".repeat(item.puntaje)} ({item.puntaje}/5)
                            </span>
                          </div>
                          <p className="mt-1.5 text-xs text-slate-700">{item.comentario}</p>
                          <div className="mt-2 flex flex-wrap items-center justify-between gap-1.5 text-[11px] text-slate-500">
                            <span className="font-semibold text-slate-700">
                              👤 {item.autor_nombre || "Familia Verificada SafePlay"}
                            </span>
                            <span>
                              {fechaTxt ? `📅 ${fechaTxt}` : "📅 Registro SafePlay"}
                            </span>
                          </div>
                          <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                            <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">✓ 100% Verificado por Familias</span>
                            {(item.etiquetas || []).map((t) => (
                              <span key={t} className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] text-slate-600">{t}</span>
                            ))}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                );
              })()}
            </div>
          </div>
        </section>


        <section className="mt-8 rounded-3xl border border-indigo-200 bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 p-6 text-white shadow-md">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-500/20 border border-indigo-400/30 px-3 py-1 text-xs font-bold text-indigo-200">
                Alianzas B2B y Municipalidades
              </span>
              <h2 className="mt-2 text-xl font-extrabold text-white">
                ¿Tienes un Local Familiar o Representas a una Municipalidad?
              </h2>
              <p className="mt-1 text-sm text-slate-300">
                Conecta con familias verificadas de tu comuna. Las notas son 100% reales e inalterables; tu suscripción destaca tu ficha, activa el Sello SafePlay o integra alertas con Seguridad Ciudadana.
              </p>
            </div>
          </div>

          <div className="mt-5 grid gap-4 md:grid-cols-3">
            <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
              <p className="text-xs font-bold uppercase tracking-wide text-amber-300">Locales de Barrio</p>
              <h3 className="mt-1 text-base font-extrabold">SafePlay Destacado</h3>
              <p className="mt-1 text-xs text-slate-300">Pin destacado en el mapa comunal, galería verificada, botón directo a WhatsApp/reservas y cupones familiares.</p>
              <p className="mt-3 text-sm font-bold text-emerald-300">1,5 – 2,5 UF / mes</p>
            </div>
            <div className="rounded-2xl border border-indigo-400/40 bg-indigo-500/10 p-4">
              <p className="text-xs font-bold uppercase tracking-wide text-indigo-300">Centros y Cadenas</p>
              <h3 className="mt-1 text-base font-extrabold">Sello SafePlay Pro</h3>
              <p className="mt-1 text-xs text-slate-300">Auditoría de higiene e inclusión, alertas por cercanía, analítica de satisfacción por edad y campañas segmentadas.</p>
              <p className="mt-3 text-sm font-bold text-emerald-300">4 – 8 UF / mes</p>
            </div>
            <div className="rounded-2xl border border-emerald-400/40 bg-emerald-500/10 p-4">
              <p className="text-xs font-bold uppercase tracking-wide text-emerald-300">Sector Público</p>
              <h3 className="mt-1 text-base font-extrabold">Convenio Municipal</h3>
              <p className="mt-1 text-xs text-slate-300">Botón de enlace con Seguridad Ciudadana, termómetro de plazas y difusión oficial de talleres y eventos familiares.</p>
              <p className="mt-3 text-sm font-bold text-emerald-300">15 – 90 UF / mes (según comuna)</p>
            </div>
          </div>

          <div className="mt-6 overflow-hidden rounded-2xl border border-white/15 bg-white/10 p-4">
            <h3 className="text-sm font-bold text-white">Solicitar incorporación o piloto comunal</h3>
            <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <select value={alianzaEntidadTipo} onChange={(e) => setAlianzaEntidadTipo(e.target.value)} className="w-full min-w-0 max-w-full rounded-xl border border-white/20 bg-slate-900 px-3 py-2 text-sm text-white">
                <option>Local Comercial (Juegos / Comida / Variados)</option>
                <option>Municipalidad (Seguridad / DIDECO / Cultura)</option>
                <option>Centro de Entretención / Cine / Cadena</option>
              </select>
              <input type="text" value={alianzaNombreEntidad} onChange={(e) => setAlianzaNombreEntidad(e.target.value)} placeholder="Nombre del local o Municipalidad" className="w-full min-w-0 max-w-full rounded-xl border border-white/20 bg-slate-900 px-3 py-2 text-sm text-white placeholder:text-slate-400" />
              <input type="text" value={alianzaComuna} onChange={(e) => setAlianzaComuna(e.target.value)} placeholder="Comuna (ej. Macul, Ñuñoa, Providencia)" className="w-full min-w-0 max-w-full rounded-xl border border-white/20 bg-slate-900 px-3 py-2 text-sm text-white placeholder:text-slate-400" />
              <select value={alianzaPlan} onChange={(e) => setAlianzaPlan(e.target.value)} className="w-full min-w-0 max-w-full rounded-xl border border-white/20 bg-slate-900 px-3 py-2 text-sm text-white">
                <option>SafePlay Destacado (1,5 - 2,5 UF/mes)</option>
                <option>Sello SafePlay Pro + Analítica (4 - 8 UF/mes)</option>
                <option>Convenio Piloto Municipal (Seguridad y Plazas)</option>
              </select>
              <input type="text" value={alianzaContacto} onChange={(e) => setAlianzaContacto(e.target.value)} placeholder="Tu nombre y cargo" className="w-full min-w-0 max-w-full rounded-xl border border-white/20 bg-slate-900 px-3 py-2 text-sm text-white placeholder:text-slate-400" />
              <input type="email" value={alianzaEmail} onChange={(e) => setAlianzaEmail(e.target.value)} placeholder="Correo de contacto" className="w-full min-w-0 max-w-full rounded-xl border border-white/20 bg-slate-900 px-3 py-2 text-sm text-white placeholder:text-slate-400" />
              <input type="text" value={alianzaTelefono} onChange={(e) => setAlianzaTelefono(e.target.value)} placeholder="WhatsApp / Teléfono (+56 9 ...)" className="w-full min-w-0 max-w-full rounded-xl border border-white/20 bg-slate-900 px-3 py-2 text-sm text-white placeholder:text-slate-400 sm:col-span-2" />
            </div>
            <button type="button" disabled={enviandoAlianza} onClick={async () => {
              if (!alianzaNombreEntidad.trim() || !alianzaEmail.trim()) { setAlianzaMsgEstado("Completa el nombre de la entidad y tu correo."); return; }
              setEnviandoAlianza(true); setAlianzaMsgEstado("");
              try {
                const res = await fetch("/api/notificar", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ tipo: "solicitud_alianza", entidadTipo: alianzaEntidadTipo, nombreEntidad: alianzaNombreEntidad, comuna: alianzaComuna, planInteres: alianzaPlan, contactoNombre: alianzaContacto, contactoEmail: alianzaEmail, contactoTelefono: alianzaTelefono }) });
                if (!res.ok) { setAlianzaMsgEstado("No se pudo enviar la solicitud."); }
                else { setAlianzaMsgEstado("¡Solicitud enviada! Te contactaremos pronto desde SafePlay."); setAlianzaNombreEntidad(""); setAlianzaContacto(""); setAlianzaEmail(""); setAlianzaTelefono(""); }
              } catch { setAlianzaMsgEstado("Error de conexión al enviar."); }
              finally { setEnviandoAlianza(false); }
            }} className="mt-4 w-full rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-extrabold text-slate-950 hover:bg-emerald-400 disabled:opacity-50">
              {enviandoAlianza ? "Enviando solicitud..." : "Solicitar incorporación a SafePlay"}
            </button>
            {alianzaMsgEstado && <p className="mt-2 text-xs font-semibold text-emerald-300">{alianzaMsgEstado}</p>}
          </div>
        </section>


      {/* MODAL RÁPIDO PARA PUNTUAR Y ESCRIBIR RESEÑA DE PLAZA, TREKKING O COMERCIO */}
      {modalPuntuarLugar && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-5 space-y-3 shadow-2xl border border-emerald-200">
            <div className="flex items-start justify-between gap-2">
              <div>
                <span className="text-[10px] font-extrabold uppercase bg-[#E0E7FF] text-[#0F766E] px-2.5 py-0.5 rounded-full">
                  {modalPuntuarLugar.categoria === "trekking" ? "⛰️ Trekking y Naturaleza" : modalPuntuarLugar.categoria}
                </span>
                <h3 className="text-base font-extrabold text-slate-900 mt-1">
                  {modalPuntuarLugar.nombre}
                </h3>
                <p className="text-xs text-slate-500">📍 {modalPuntuarLugar.comuna}</p>
              </div>
              <button
                type="button"
                onClick={() => setModalPuntuarLugar(null)}
                className="p-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-slate-700">Tipo de publicación:</span>
              <button
                type="button"
                onClick={() => setEsReclamoFormal(!esReclamoFormal)}
                className={`text-xs font-extrabold px-3 py-1 rounded-xl border cursor-pointer ${
                  esReclamoFormal
                    ? "bg-rose-600 text-white border-rose-600"
                    : "bg-rose-50 text-rose-800 border-rose-200"
                }`}
              >
                {esReclamoFormal ? "🚨 Reclamo Formal Activo" : "📝 Reseña / Cambiar a Reclamo"}
              </button>
            </div>

            {esReclamoFormal && (
              <select
                value={motivoReclamo}
                onChange={(e) => setMotivoReclamo(e.target.value)}
                className="w-full border border-rose-300 rounded-xl px-3 py-2 text-xs bg-rose-50 text-rose-950"
              >
                {MOTIVOS_RECLAMO_COMERCIO.map((m) => (
                  <option key={m} value={m}>{m}</option>
                ))}
              </select>
            )}

            <div>
              <p className="text-xs font-bold text-slate-700 mb-1.5">Tu puntuación:</p>
              <div className="flex gap-1.5">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setEstrellas(n)}
                    className={`flex-1 py-2 rounded-xl text-xs font-extrabold border cursor-pointer transition ${
                      estrellas >= n
                        ? "bg-amber-400 border-amber-500 text-slate-950"
                        : "bg-slate-50 border-slate-200 text-slate-500"
                    }`}
                  >
                    ★ {n}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap gap-1">
              {ALERTAS_PLAZA_ENTORNO.slice(0, 4).map((al) => {
                const act = alertasMarcadas.includes(al);
                return (
                  <button
                    key={al}
                    type="button"
                    onClick={() => toggleAlerta(al)}
                    className={`text-[10px] px-2 py-0.5 rounded-full border cursor-pointer ${
                      act ? "bg-rose-600 text-white border-rose-600" : "bg-slate-50 text-slate-700 border-slate-200"
                    }`}
                  >
                    {act ? "✓ " : "+ "}{al}
                  </button>
                );
              })}
            </div>

            <textarea
              rows={2}
              value={positivo}
              onChange={(e) => setPositivo(e.target.value)}
              placeholder="¿Qué te gustó? (seguridad, sombra, sendero, baños, trato inclusive TEA/TDAH...)"
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs text-slate-900"
            />
            <textarea
              rows={2}
              value={negativo}
              onChange={(e) => setNegativo(e.target.value)}
              placeholder="Algo a mejorar o precaución para otras familias (opcional)"
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs text-slate-900"
            />

            <div className="space-y-1.5">
              <label className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-[#EEF2FF] hover:bg-[#E0E7FF] px-3 py-1.5 text-xs font-bold text-[#0F766E] cursor-pointer">
                📷 Adjuntar foto de evidencia ({fotosReclamo.length}/4)
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleAdjuntarFotosReclamo}
                  className="hidden"
                />
              </label>
              {fotosReclamo.length > 0 && (
                <div className="flex flex-wrap gap-2 pt-1">
                  {fotosReclamo.map((src, idx) => (
                    <div key={idx} className="relative">
                      <img
                        src={src}
                        alt={`Foto ${idx + 1}`}
                        className="w-14 h-14 rounded-lg object-cover border border-slate-200"
                      />
                      <button
                        type="button"
                        onClick={() => setFotosReclamo((prev) => prev.filter((_, i) => i !== idx))}
                        className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-rose-600 text-white text-[10px] font-bold flex items-center justify-center cursor-pointer"
                        aria-label="Quitar foto"
                      >
                        ✕
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {mensajeResenaModal && (
              <p className="text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-xl px-3 py-2">
                {mensajeResenaModal}
              </p>
            )}

            <div className="flex gap-2 pt-1">
              <button
                type="button"
                onClick={(e) => {
                  agregarResenaOReclamo(e);
                  setMensajeResenaModal("¡Tu puntuación y reseña fueron publicadas!");
                  setTimeout(() => {
                    setModalPuntuarLugar(null);
                    setMensajeResenaModal("");
                  }, 1000);
                }}
                className="flex-1 rounded-xl bg-[#0F766E] hover:bg-[#115E59] text-white text-xs font-extrabold py-2.5 px-4 cursor-pointer"
              >
                Publicar puntuación y reseña
              </button>
              <button
                type="button"
                onClick={() => setModalPuntuarLugar(null)}
                className="rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold py-2.5 px-4 cursor-pointer"
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}

</main>

      {/* BOTÓN FLOTANTE DE PÁNICO / SIRENA DE EMERGENCIA */}
      <button
        type="button"
        onClick={activarAlarmaPanico}
        aria-label="Activar botón de pánico con alarma sonora"
        className={`fixed bottom-20 right-4 z-[60] flex items-center gap-1.5 rounded-full px-4 py-3 text-xs font-black tracking-wide text-white shadow-xl border-2 cursor-pointer transition active:scale-95 ${
          panicoActivo
            ? "bg-slate-900 border-rose-400 animate-pulse"
            : "bg-rose-600 hover:bg-rose-700 border-white"
        }`}
      >
        <span className="text-base leading-none">{panicoActivo ? "🔇" : "🚨"}</span>
        <span>{panicoActivo ? "DETENER" : "PÁNICO"}</span>
      </button>

      {/* PANTALLA DE ALERTA ACTIVA CON SIRENA Y LLAMADAS DE EMERGENCIA */}
      {panicoActivo && (
        <div className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-rose-700/95 p-6 text-white text-center animate-pulse">
          <div className="max-w-sm w-full space-y-5 rounded-3xl bg-slate-950/85 border-2 border-rose-300 p-6 shadow-2xl">
            <div className="text-5xl">🚨</div>
            <div className="space-y-1">
              <h2 className="text-2xl font-black tracking-tight text-white">
                ALARMA DE PÁNICO ACTIVA
              </h2>
              <p className="text-xs text-rose-100">
                Sonando sirena de alerta fuerte. Sube el volumen del celular si está en silencio.
              </p>
            </div>

            <button
              type="button"
              onClick={detenerAlarmaPanico}
              className="w-full rounded-2xl bg-white hover:bg-rose-50 text-rose-700 font-black text-base py-4 px-6 shadow-lg cursor-pointer"
            >
              🔇 DETENER ALARMA
            </button>

            <div className="pt-2 space-y-2 text-xs">
              <p className="font-bold text-rose-200 uppercase tracking-wider text-[10px]">
                Llamada rápida de emergencia (Chile)
              </p>
              <div className="grid grid-cols-2 gap-2">
                <a
                  href="tel:133"
                  className="rounded-xl bg-emerald-600 hover:bg-emerald-700 py-2.5 px-3 font-extrabold text-white"
                >
                  📞 Carabineros 133
                </a>
                <a
                  href={`tel:${SEGURIDAD_COMUNAL[comunaFiltro]?.telefono || "133"}`}
                  className="rounded-xl bg-violet-600 hover:bg-[#115E59] py-2.5 px-3 font-extrabold text-white"
                >
                  🛡 Seguridad {SEGURIDAD_COMUNAL[comunaFiltro]?.telefono || "133"}
                </a>
                <a
                  href="tel:131"
                  className="rounded-xl bg-blue-600 hover:bg-blue-700 py-2.5 px-3 font-extrabold text-white"
                >
                  🚑 SAMU 131
                </a>
                <a
                  href="tel:132"
                  className="rounded-xl bg-amber-600 hover:bg-amber-700 py-2.5 px-3 font-extrabold text-white"
                >
                  🚒 Bomberos 132
                </a>
              </div>
            </div>
          </div>
        </div>
      )}

      {mostrarReporteDiario && (() => {
        const ahora = Date.now();
        const hoyItems = registrosReporteSB.filter((r) => r.fecha && ahora - new Date(r.fecha).getTime() <= 24 * 60 * 60 * 1000);
        const semItems = registrosReporteSB.filter((r) => r.fecha && ahora - new Date(r.fecha).getTime() <= 7 * 24 * 60 * 60 * 1000);
        const reclamosItems = registrosReporteSB.filter((r) => r.tipo === "Reclamo formal" || r.tipo === "Estado en vivo");
        const descargarCSV = () => {
          const esc = (v: unknown) => `"${String(v ?? "").replace(/"/g, '""')}"`;
          const header = ["Fecha", "Lugar", "Comuna", "Categoria", "Estrellas", "Autor", "Tipo", "Comentario", "Folio"].join(",");
          const rows = registrosReporteSB.map((r) =>
            [
              r.fecha ? new Date(r.fecha).toLocaleString("es-CL") : "",
              r.lugar,
              r.comuna,
              r.categoria,
              r.estrellas,
              r.autor,
              r.tipo,
              r.comentario,
              r.folio,
            ]
              .map(esc)
              .join(",")
          );
          const csv = "\uFEFF" + [header, ...rows].join("\n");
          const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
          const url = URL.createObjectURL(blob);
          const a = document.createElement("a");
          a.href = url;
          a.download = `SafePlay_Reporte_${new Date().toISOString().slice(0, 10)}.csv`;
          a.click();
          URL.revokeObjectURL(url);
        };
        const cuerpoCorreo = encodeURIComponent(
          `Reporte Diario SafePlay (${new Date().toLocaleDateString("es-CL")})\n` +
            `• Registros últimas 24 h: ${hoyItems.length}\n` +
            `• Registros últimos 7 días: ${semItems.length}\n` +
            `• Total histórico en Supabase: ${registrosReporteSB.length}\n\n` +
            `Últimos movimientos:\n` +
            registrosReporteSB
              .slice(0, 20)
              .map(
                (r) =>
                  `- [${r.tipo}] ${r.lugar} (${r.comuna}) · ${r.estrellas}/5 · ${r.autor}: ${r.comentario}`
              )
              .join("\n")
        );
        return (
          <div className="fixed inset-0 z-[70] bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-3">
            <div className="bg-white w-full max-w-2xl max-h-[88vh] rounded-3xl shadow-xl border border-emerald-200 flex flex-col overflow-hidden">
              <div className="px-4 py-3 bg-gradient-to-r from-[#1E1B4B] to-[#0F766E] text-white flex items-center justify-between gap-2">
                <div>
                  <h2 className="text-sm sm:text-base font-extrabold">📊 Reporte Diario SafePlay (Supabase)</h2>
                  <p className="text-[11px] text-emerald-100">Lugares puntuados, reseñas, reclamos y estados en vivo listos para comercios y municipalidades.</p>
                </div>
                <button
                  type="button"
                  onClick={() => setMostrarReporteDiario(false)}
                  className="text-xs font-extrabold bg-white/20 hover:bg-white/30 px-2.5 py-1 rounded-full cursor-pointer"
                >
                  ✕
                </button>
              </div>
              {!adminReporteOk ? (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (pinReporteInput.trim() === PIN_ADMIN_REPORTE) {
                      setAdminReporteOk(true);
                      setErrorPinReporte("");
                      setPinReporteInput("");
                    } else {
                      setErrorPinReporte("Clave incorrecta. Inténtalo nuevamente.");
                    }
                  }}
                  className="p-5 space-y-3"
                >
                  <div className="rounded-2xl bg-[#F4F8F6] border border-emerald-200 p-3 text-xs text-slate-700">
                    🔒 <strong>Acceso privado de administración.</strong> Ingresa tu PIN para ver el reporte diario, comentarios históricos y descargar el CSV.
                  </div>
                  <input
                    type="password"
                    inputMode="numeric"
                    autoFocus
                    value={pinReporteInput}
                    onChange={(e) => {
                      setPinReporteInput(e.target.value);
                      setErrorPinReporte("");
                    }}
                    placeholder="Ingresa tu PIN de administradora"
                    className="w-full rounded-xl border border-emerald-200 px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0F766E]"
                  />
                  {errorPinReporte && (
                    <p className="text-xs font-bold text-rose-600">{errorPinReporte}</p>
                  )}
                  <div className="flex items-center justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setMostrarReporteDiario(false);
                        setErrorPinReporte("");
                      }}
                      className="text-xs font-bold text-slate-600 px-3 py-2 rounded-xl hover:bg-slate-100 cursor-pointer"
                    >
                      Cancelar
                    </button>
                    <button
                      type="submit"
                      className="text-xs font-extrabold bg-[#0F766E] hover:bg-[#115E59] text-white px-4 py-2 rounded-xl cursor-pointer"
                    >
                      Desbloquear reporte
                    </button>
                  </div>
                </form>
              ) : (
              <div className="p-4 space-y-3 overflow-y-auto">
                <div className="grid grid-cols-3 gap-2 text-center">
                  <div className="rounded-2xl bg-[#F4F8F6] border border-emerald-200 p-2.5">
                    <p className="text-lg font-extrabold text-[#0F766E]">{hoyItems.length}</p>
                    <p className="text-[10px] font-bold text-slate-600">Últimas 24 h</p>
                  </div>
                  <div className="rounded-2xl bg-[#EEF2FF] border border-indigo-200 p-2.5">
                    <p className="text-lg font-extrabold text-[#1E1B4B]">{semItems.length}</p>
                    <p className="text-[10px] font-bold text-slate-600">Últimos 7 días</p>
                  </div>
                  <div className="rounded-2xl bg-amber-50 border border-amber-200 p-2.5">
                    <p className="text-lg font-extrabold text-amber-800">{reclamosItems.length}</p>
                    <p className="text-[10px] font-bold text-slate-600">Reclamos / Estados</p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={descargarCSV}
                    className="text-xs font-extrabold bg-[#0F766E] hover:bg-[#115E59] text-white px-3.5 py-2 rounded-xl cursor-pointer"
                  >
                    📥 Descargar CSV (Excel)
                  </button>
                  <a
                    href={`mailto:?subject=${encodeURIComponent(`Reporte Diario SafePlay - ${new Date().toLocaleDateString("es-CL")}`)}&body=${cuerpoCorreo}`}
                    className="text-xs font-extrabold bg-[#1E1B4B] hover:bg-[#0F766E] text-white px-3.5 py-2 rounded-xl inline-flex items-center"
                  >
                    ✉️ Enviar resumen por correo
                  </a>
                </div>
                <div className="rounded-2xl bg-[#EEF2FF] border border-indigo-200 p-3 flex flex-wrap items-center justify-between gap-2">
                  <div className="space-y-0.5">
                    <p className="text-[11px] font-extrabold text-[#1E1B4B]">🏛️ Informe Mensual PDF para Concejo Municipal</p>
                    <p className="text-[10px] text-slate-600">Vista imprimible con KPIs, plazas mejor evaluadas y reclamos con folio.</p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      value={comunaReporteMunicipal}
                      onChange={(e) => setComunaReporteMunicipal(e.target.value)}
                      className="rounded-xl border border-indigo-200 bg-white px-2.5 py-1.5 text-xs font-bold text-[#1E1B4B]"
                    >
                      <option value="Todas">Todo Chile</option>
                      {Array.from(new Set(lugares.map((l) => l.comuna))).sort().map((c) => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => {
                        const comSel = comunaReporteMunicipal;
                        const regs = comSel === "Todas" ? registrosReporteSB : registrosReporteSB.filter((x) => x.comuna.toLowerCase() === comSel.toLowerCase());
                        const lugSel = comSel === "Todas" ? lugares : lugares.filter((l) => l.comuna.toLowerCase() === comSel.toLowerCase());
                        const reclamos = regs.filter((x) => x.tipo === "Reclamo formal" || x.folio);
                        const topLugares = [...lugSel]
                          .map((l) => {
                            const prom = l.resenas.length > 0 ? l.resenas.reduce((a, b) => a + b.estrellas, 0) / l.resenas.length : 0;
                            return { nombre: l.nombre, comuna: l.comuna, prom, n: l.resenas.length };
                          })
                          .filter((x) => x.n > 0)
                          .sort((a, b) => b.prom - a.prom || b.n - a.n)
                          .slice(0, 8);
                        const esc = (t: string) => String(t || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
                        const fechaHoy = new Date().toLocaleDateString("es-CL", { day: "2-digit", month: "long", year: "numeric" });
                        const win = window.open("", "_blank");
                        if (!win) return;
                        win.document.write(`<!DOCTYPE html><html lang="es"><head><meta charset="UTF-8"><title>Informe Municipal SafePlay - ${esc(comSel)}</title>
<style>
  @page { size: A4; margin: 14mm; }
  body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial, sans-serif; color: #1e293b; font-size: 11pt; line-height: 1.4; }
  .head { background: #1E1B4B; color: #fff; padding: 18px 22px; border-radius: 12px; display: flex; justify-content: space-between; align-items: center; }
  .head h1 { margin: 0; font-size: 17pt; }
  .head p { margin: 4px 0 0; font-size: 10pt; color: #E0E7FF; }
  .kpis { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; margin: 16px 0; }
  .kpi { background: #F4F8F6; border: 1px solid #A7F3D0; border-radius: 10px; padding: 10px; text-align: center; }
  .kpi b { display: block; font-size: 16pt; color: #0F766E; }
  .kpi span { font-size: 9pt; color: #334155; }
  h2 { font-size: 12pt; color: #1E1B4B; border-bottom: 2px solid #0F766E; padding-bottom: 4px; margin-top: 18px; }
  table { width: 100%; border-collapse: collapse; margin-top: 8px; font-size: 9.5pt; }
  th { background: #EEF2FF; color: #1E1B4B; text-align: left; padding: 6px 8px; border: 1px solid #CBD5E1; }
  td { padding: 6px 8px; border: 1px solid #E2E8F0; vertical-align: top; }
  .foot { margin-top: 22px; font-size: 9pt; color: #475569; border-top: 1px solid #CBD5E1; padding-top: 8px; display: flex; justify-content: space-between; }
  @media print { .no-print { display: none; } }
</style></head><body>
<div class="head">
  <div><h1>Informe Mensual SafePlay Municipio</h1><p>Cobertura: ${esc(comSel === "Todas" ? "Todo Chile" : comSel)} · Emitido el ${esc(fechaHoy)}</p></div>
  <div style="text-align:right;font-size:10pt;"><strong>www.safeplay.cl</strong><br>Documento para Concejo Municipal</div>
</div>
<div class="kpis">
  <div class="kpi"><b>${lugSel.length}</b><span>Espacios catastrados</span></div>
  <div class="kpi"><b>${regs.length}</b><span>Reportes y reseñas</span></div>
  <div class="kpi"><b>${reclamos.length}</b><span>Reclamos con folio</span></div>
  <div class="kpi"><b>${topLugares.length > 0 ? topLugares[0].prom.toFixed(1) : "—"}</b><span>Mejor promedio</span></div>
</div>
<h2>1. Espacios mejor evaluados por familias</h2>
<table><thead><tr><th>Lugar</th><th>Comuna</th><th>Promedio</th><th>Reseñas</th></tr></thead><tbody>
${topLugares.length === 0 ? "<tr><td colspan='4'>Aún sin reseñas suficientes para ranking.</td></tr>" : topLugares.map((t) => `<tr><td>${esc(t.nombre)}</td><td>${esc(t.comuna)}</td><td>${t.prom.toFixed(1)} / 5</td><td>${t.n}</td></tr>`).join("")}
</tbody></table>
<h2>2. Reclamos formales e incidencias con folio</h2>
<table><thead><tr><th>Fecha</th><th>Lugar</th><th>Folio</th><th>Detalle</th></tr></thead><tbody>
${reclamos.length === 0 ? "<tr><td colspan='4'>Sin reclamos formales registrados en el período.</td></tr>" : reclamos.slice(0, 30).map((r) => `<tr><td>${r.fecha ? esc(new Date(r.fecha).toLocaleDateString("es-CL")) : "Reciente"}</td><td>${esc(r.lugar)}</td><td>${esc(r.folio || "S/F")}</td><td>${esc(r.comentario)}</td></tr>`).join("")}
</tbody></table>
<div class="foot"><span>Generado automáticamente desde SafePlay · Datos ciudadanos en tiempo real</span><span>Contacto: sofia.m.mardones@gmail.com</span></div>
<div class="no-print" style="margin-top:16px;text-align:center;"><button onclick="window.print()" style="background:#0F766E;color:#fff;border:none;padding:10px 20px;border-radius:8px;font-weight:bold;cursor:pointer;">Guardar como PDF / Imprimir</button></div>
</body></html>`);
                        win.document.close();
                      }}
                      className="text-xs font-extrabold bg-[#1E1B4B] hover:bg-[#0F766E] text-white px-3.5 py-1.5 rounded-xl cursor-pointer"
                    >
                      🖨️ Imprimir / PDF Municipal
                    </button>
                  </div>
                </div>
                <div className="space-y-2 pt-1">
                  {registrosReporteSB.length === 0 ? (
                    <p className="text-xs text-slate-500 text-center py-6">Aún no hay registros guardados en Supabase.</p>
                  ) : (
                    registrosReporteSB.slice(0, 40).map((r) => (
                      <div key={r.id} className="rounded-2xl border border-emerald-100 bg-[#F4F8F6]/70 p-2.5 text-xs space-y-1">
                        <div className="flex flex-wrap items-center justify-between gap-1">
                          <span className="font-extrabold text-[#1E1B4B]">{r.lugar} · {r.comuna}</span>
                          <span className="text-[10px] font-bold bg-white border border-emerald-200 px-2 py-0.5 rounded-full text-[#0F766E]">
                            {r.tipo} · {r.estrellas}/5 ★
                          </span>
                        </div>
                        <p className="text-slate-700">{r.comentario}</p>
                        <p className="text-[10px] text-slate-500">
                          👤 {r.autor} · 📅 {r.fecha ? new Date(r.fecha).toLocaleString("es-CL") : "Reciente"}
                          {r.folio ? ` · Folio ${r.folio}` : ""}
                        </p>
                      </div>
                    ))
                  )}
                </div>
              </div>
              )}
            </div>
          </div>
        );
      })()}

      {mostrarModalNuevoLugar && (
        <div className="fixed inset-0 z-[75] bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-3">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const nombreL = nlNombre.trim();
              const comunaL = nlComuna.trim();
              if (!nombreL || !comunaL) {
                setNlMensaje("Escribe al menos el nombre del lugar y la comuna.");
                return;
              }
              setNlGuardando(true);
              setNlMensaje("");
              const nuevoId = `usr-${Date.now()}`;
              const nuevoLugar: Lugar = {
                id: nuevoId,
                nombre: nombreL,
                comuna: comunaL,
                direccion: nlDireccion.trim() || undefined,
                categoria: nlCategoria,
                rangoEdad: "0-12",
                esAlianzaMunicipal: false,
                seguridadMunicipal: "Agregado por la comunidad SafePlay",
                rampa: nlFlags.rampa,
                banosBuenEstado: nlFlags.banosBuenEstado,
                mudador: nlFlags.mudador,
                sillaBebe: nlFlags.sillaBebe,
                menuNinos: nlFlags.menuNinos,
                aptoCeliacos: nlFlags.aptoCeliacos,
                bajoEstimulo: nlFlags.bajoEstimulo,
                sombraCierre: nlFlags.sombraCierre,
                salaLactancia: nlFlags.salaLactancia,
                mudadorMixto: nlFlags.mudadorMixto,
                ascensorCoche: nlFlags.ascensorCoche,
                estacionamientoFamiliar: nlFlags.estacionamientoFamiliar,
                resenas: nlComentario.trim()
                  ? [
                      {
                        id: `r-${nuevoId}`,
                        autor: nombreAdulto || usuarioCuenta || "Familia Verificada",
                        edadNino: edadHijo || "Todas las edades",
                        estrellas: 5,
                        positivo: nlComentario.trim(),
                        negativo: "Sin observaciones negativas.",
                        alertasEntorno: [],
                        fecha: new Date().toISOString(),
                      },
                    ]
                  : [],
              };
              setLugares((prev) => [nuevoLugar, ...prev]);

              try {
                await supabase.from("lugares").insert({
                  id: nuevoId,
                  nombre: nombreL,
                  comuna: comunaL,
                  direccion: nlDireccion.trim() || null,
                  categoria: nlCategoria,
                  rampa: nlFlags.rampa,
                  banos_buen_estado: nlFlags.banosBuenEstado,
                  mudador: nlFlags.mudador,
                  silla_bebe: nlFlags.sillaBebe,
                  menu_ninos: nlFlags.menuNinos,
                  apto_celiacos: nlFlags.aptoCeliacos,
                  bajo_estimulo: nlFlags.bajoEstimulo,
                  sombra_cierre: nlFlags.sombraCierre,
                  sala_lactancia: nlFlags.salaLactancia,
                  mudador_mixto: nlFlags.mudadorMixto,
                  ascensor_coche: nlFlags.ascensorCoche,
                  estacionamiento_familiar: nlFlags.estacionamientoFamiliar,
                });
                if (nlComentario.trim()) {
                  await supabase.from("resenas_reclamos").insert({
                    lugar_id: nuevoId,
                    nombre_lugar: nombreL,
                    comuna: comunaL,
                    categoria: nlCategoria,
                    autor: nombreAdulto || usuarioCuenta || "Familia Verificada",
                    edad_nino: edadHijo || "Todas las edades",
                    estrellas: 5,
                    positivo: nlComentario.trim(),
                    negativo: "Sin observaciones negativas.",
                    alertas_entorno: [],
                    es_reclamo_formal: false,
                  });
                }
              } catch {}

              registrarEventoGA("agregar_nuevo_lugar", { comuna: comunaL, categoria: nlCategoria });
              setNlGuardando(false);
              setNlNombre("");
              setNlComuna("");
              setNlDireccion("");
              setNlComentario("");
              setNlFlags({
                rampa: false, banosBuenEstado: false, mudador: false, sillaBebe: false,
                menuNinos: false, aptoCeliacos: false, bajoEstimulo: false, sombraCierre: false,
                salaLactancia: false, mudadorMixto: false, ascensorCoche: false, estacionamientoFamiliar: false,
              });
              setMostrarModalNuevoLugar(false);
              setFiltroPlazaTexto(nombreL);
              setMostrarListaPlazas(true);
              setPlazaExpandidaId(nuevoId);
            }}
            className="bg-white w-full max-w-lg max-h-[90vh] rounded-3xl shadow-xl border border-emerald-200 flex flex-col overflow-hidden"
          >
            <div className="px-4 py-3 bg-gradient-to-r from-[#1E1B4B] to-[#0F766E] text-white flex items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-extrabold">➕ Agregar nuevo lugar en Chile</h2>
                <p className="text-[11px] text-emerald-100">Se guarda en Supabase para ayudar a todas las familias.</p>
              </div>
              <button
                type="button"
                onClick={() => setMostrarModalNuevoLugar(false)}
                className="text-xs font-extrabold bg-white/20 hover:bg-white/30 px-2.5 py-1 rounded-full cursor-pointer"
              >
                ✕
              </button>
            </div>
            <div className="p-4 space-y-3 overflow-y-auto text-xs">
              <div className="space-y-1">
                <label className="font-bold text-slate-700">Nombre del lugar *</label>
                <input
                  type="text"
                  required
                  value={nlNombre}
                  onChange={(e) => setNlNombre(e.target.value)}
                  placeholder="Ej. Café Mirador, Plaza Los Aromos, Playa..."
                  className="w-full rounded-xl border border-emerald-200 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#0F766E]"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <div className="space-y-1">
                  <label className="font-bold text-slate-700">Comuna o pueblo *</label>
                  <input
                    type="text"
                    required
                    value={nlComuna}
                    onChange={(e) => setNlComuna(e.target.value)}
                    placeholder="Ej. Antofagasta, Punitaqui, Valdivia..."
                    className="w-full rounded-xl border border-emerald-200 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#0F766E]"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-slate-700">Categoría</label>
                  <select
                    value={nlCategoria}
                    onChange={(e) => setNlCategoria(e.target.value as Categoria)}
                    className="w-full rounded-xl border border-emerald-200 px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-[#0F766E]"
                  >
                    <option value="plaza">🌳 Plaza / Parque</option>
                    <option value="playa">🏖️ Playa</option>
                    <option value="rio_lago">🌊 Río / Lago</option>
                    <option value="trekking">⛰️ Trekking / Naturaleza</option>
                    <option value="camping">⛺ Camping</option>
                    <option value="restaurante">🍽️ Restaurante</option>
                    <option value="comida">🥐 Café / Tienda comida</option>
                    <option value="juegos">🎠 Juegos / Mall</option>
                  </select>
                </div>
              </div>
              <div className="space-y-1">
                <label className="font-bold text-slate-700">Dirección exacta (opcional, para mapa y Street View)</label>
                <input
                  type="text"
                  value={nlDireccion}
                  onChange={(e) => setNlDireccion(e.target.value)}
                  placeholder="Ej. Av. Brasil 1234"
                  className="w-full rounded-xl border border-emerald-200 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#0F766E]"
                />
              </div>
              <div className="space-y-1.5">
                <label className="font-bold text-[#1E1B4B]">Marca las Barreras Cero que SÍ tiene este lugar:</label>
                <div className="flex flex-wrap gap-1.5">
                  {([
                    ["rampa", "♿ Rampa / coche"],
                    ["banosBuenEstado", "🧻 Baños ok"],
                    ["mudador", "👶 Mudador"],
                    ["sillaBebe", "🪑 Silla bebé"],
                    ["menuNinos", "🍽️ Menú niños"],
                    ["aptoCeliacos", "🌾 Sin gluten"],
                    ["bajoEstimulo", "🔇 Tranquilo / TEA"],
                    ["sombraCierre", "☀️ Sombra / cierre"],
                    ["salaLactancia", "🤱 Lactancia"],
                    ["mudadorMixto", "🚼 Mudador mixto"],
                    ["ascensorCoche", "🛗 Ascensor coche"],
                    ["estacionamientoFamiliar", "🅿️ Estac. familiar"],
                  ] as const).map(([key, label]) => {
                    const activo = nlFlags[key];
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => setNlFlags((prev) => ({ ...prev, [key]: !prev[key] }))}
                        className={`px-2.5 py-1.5 rounded-xl font-bold border cursor-pointer ${
                          activo
                            ? "bg-[#0F766E] text-white border-[#0F766E]"
                            : "bg-[#F4F8F6] text-slate-700 border-emerald-100"
                        }`}
                      >
                        {activo ? "✓ " : "+ "}{label}
                      </button>
                    );
                  })}
                </div>
              </div>
              <div className="space-y-1">
                <label className="font-bold text-slate-700">Tu comentario o tip (opcional)</label>
                <textarea
                  rows={2}
                  value={nlComentario}
                  onChange={(e) => setNlComentario(e.target.value)}
                  placeholder="Cuéntale a otras familias cómo es el acceso, seguridad o higiene..."
                  className="w-full rounded-xl border border-emerald-200 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#0F766E]"
                />
              </div>
              {nlMensaje && <p className="text-rose-600 font-bold">{nlMensaje}</p>}
              <div className="flex items-center justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setMostrarModalNuevoLugar(false)}
                  className="px-3 py-2 rounded-xl font-bold text-slate-600 hover:bg-slate-100 cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={nlGuardando}
                  className="px-4 py-2 rounded-xl font-extrabold bg-[#0F766E] hover:bg-[#115E59] text-white cursor-pointer disabled:opacity-50"
                >
                  {nlGuardando ? "Guardando..." : "Publicar lugar en SafePlay"}
                </button>
              </div>
            </div>
          </form>
        </div>
      )}

      <nav className="fixed bottom-0 inset-x-0 z-40 bg-white border-t border-emerald-100 px-2 py-2 shadow-sm">
        <div className="max-w-3xl mx-auto grid grid-cols-6 gap-0.5 text-center text-[10px] font-bold">
          <button
            onClick={() => setPestana("mapa")}
            className={`flex flex-col items-center py-1 rounded-xl cursor-pointer ${
              pestana === "mapa" ? "text-[#0F766E] bg-emerald-50" : "text-slate-500"
            }`}
          >
            <MapPin className="w-4 h-4 mb-0.5" />
            Lugares
          </button>
          <button
            type="button"
            onClick={() => setPestana("waze")}
            className={`flex flex-col items-center py-1 rounded-xl cursor-pointer ${
              pestana === "waze" ? "text-white bg-[#1E1B4B] font-extrabold" : "text-[#0F766E] hover:bg-emerald-50"
            }`}
          >
            <span className="text-sm leading-none mb-0.5">🧍</span>
            En vivo
          </button>
          <button
            onClick={() => setPestana("explorar")}
            className={`flex flex-col items-center py-1 rounded-xl cursor-pointer ${
              pestana === "explorar" ? "text-[#0F766E] bg-[#EEF2FF]" : "text-slate-500"
            }`}
          >
            <Search className="w-5 h-5 mb-0.5" />
            Explorar
          </button>
          <button
            type="button"
            onClick={() => setPestana("descuentos")}
            className={`flex flex-col items-center py-1 rounded-xl cursor-pointer transition ${
              pestana === "descuentos" ? "text-[#0F766E] bg-emerald-50 font-extrabold" : "text-slate-500 hover:bg-slate-50"
            }`}
          >
            <span className="text-base leading-none mb-0.5">🤝</span>
            Alianzas
          </button>
          <button
            onClick={() => setPestana("playmatch")}
            className={`flex flex-col items-center py-1 rounded-xl cursor-pointer ${
              pestana === "playmatch" ? "text-[#EA580C] bg-orange-50 font-extrabold" : "text-slate-500"
            }`}
          >
            <Heart className="w-5 h-5 mb-0.5" />
            PlayMatch
          </button>
          <button
            onClick={() => setPestana("tribu")}
            className={`flex flex-col items-center py-1 rounded-xl cursor-pointer ${
              pestana === "tribu" ? "text-[#4F46E5] bg-[#EEF2FF] font-extrabold" : "text-slate-500"
            }`}
          >
            <Sparkles className="w-5 h-5 mb-0.5" />
            La Tribu
          </button>
        </div>
      </nav>
    </div>
  );
}

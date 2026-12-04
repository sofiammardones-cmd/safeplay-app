export interface ComunaSeguridadConfig {
  comuna: string;
  provincia?: string;
  telefonoSeguridad: string;
  telefonoCarabineros: string;
  correoSeguridad: string;
  canalSeguridad: string;
}

export interface RegionChileConfig {
  region: string;
  zona: "Norte" | "Centro" | "Metropolitana" | "Sur y Austral";
  comunas: string[];
}

export const REGIONES_Y_COMUNAS_CHILE: RegionChileConfig[] = [
  {
    region: "Metropolitana de Santiago",
    zona: "Metropolitana",
    comunas: [
      // 32 comunas Provincia de Santiago
      "Cerrillos", "Cerro Navia", "Conchalí", "El Bosque", "Estación Central",
      "Huechuraba", "Independencia", "La Cisterna", "La Florida", "La Granja",
      "La Pintana", "La Reina", "Las Condes", "Lo Barnechea", "Lo Espejo",
      "Lo Prado", "Macul", "Maipú", "Ñuñoa", "Pedro Aguirre Cerda",
      "Peñalolén", "Providencia", "Pudahuel", "Quilicura", "Quinta Normal",
      "Recoleta", "Renca", "San Joaquín", "San Miguel", "San Ramón",
      "Santiago", "Vitacura",
      // 20 comunas otras provincias RM (Cordillera, Maipo, Talagante, Chacabuco, Melipilla)
      "Pirque", "Puente Alto", "San José de Maipo",
      "Buin", "Calera de Tango", "Paine", "San Bernardo",
      "El Monte", "Isla de Maipo", "Padre Hurtado", "Peñaflor", "Talagante",
      "Colina", "Lampa", "Til Til",
      "Alhué", "Curacaví", "María Pinto", "Melipilla", "San Pedro"
    ],
  },
  {
    region: "Arica y Parinacota",
    zona: "Norte",
    comunas: ["Arica", "Putre", "Codpa", "Visviri", "Camarones"],
  },
  {
    region: "Tarapacá",
    zona: "Norte",
    comunas: ["Iquique", "Alto Hospicio", "Pozo Almonte", "Pica", "Huara", "La Tirana", "Mamiña", "Camiña", "Colchane"],
  },
  {
    region: "Antofagasta",
    zona: "Norte",
    comunas: ["Antofagasta", "Calama", "Tocopilla", "Mejillones", "Taltal", "San Pedro de Atacama", "María Elena", "Baquedano", "Sierra Gorda", "Ollagüe"],
  },
  {
    region: "Atacama",
    zona: "Norte",
    comunas: ["Copiapó", "Vallenar", "Caldera", "Chañaral", "Diego de Almagro", "Huasco", "Freirina", "Alto del Carmen", "Tierra Amarilla", "El Salvador", "Bahía Inglesa", "Los Loros"],
  },
  {
    region: "Coquimbo",
    zona: "Norte",
    comunas: ["La Serena", "Coquimbo", "Ovalle", "Illapel", "Vicuña", "Salamanca", "Los Vilos", "Punitaqui", "Combarbalá", "Monte Patria", "Paihuano", "Canela Baja", "La Higuera", "Pichidangui", "Tongoy", "Guanaqueros"],
  },
  {
    region: "Valparaíso",
    zona: "Centro",
    comunas: ["Valparaíso", "Viña del Mar", "Quilpué", "Villa Alemana", "San Antonio", "Quillota", "Los Andes", "San Felipe", "La Calera", "Limache", "Petorca", "Papudo", "Zapallar", "Puchuncaví", "Olmué", "Catemu", "Panquehue", "Rinconada", "Santo Domingo", "El Tabo", "Isla Negra"],
  },
  {
    region: "O'Higgins",
    zona: "Centro",
    comunas: ["Rancagua", "San Fernando", "Rengo", "Machalí", "San Vicente de Tagua Tagua", "Santa Cruz", "Pichilemu", "Marchigüe", "Navidad", "Litueche", "Paredones", "Lolol", "Peralillo", "Palmilla", "Doñihue", "Codegua", "Pelequén"],
  },
  {
    region: "Maule",
    zona: "Centro",
    comunas: ["Talca", "Curicó", "Linares", "Constitución", "Cauquenes", "Parral", "Molina", "San Javier", "Vichuquén", "Licantén", "Curepto", "Pelarco", "Empedrado", "Chanco", "Pelluhue", "Colbún", "Yerbas Buenas", "Villa Alegre"],
  },
  {
    region: "Ñuble",
    zona: "Centro",
    comunas: ["Chillán", "Chillán Viejo", "San Carlos", "Bulnes", "Yungay", "Coelemu", "Cobquecura", "Quirihue", "Ninhue", "Portezuelo", "Quillón", "Pemuco", "El Carmen", "Pinto", "San Fabián de Alico"],
  },
  {
    region: "Biobío",
    zona: "Sur y Austral",
    comunas: ["Concepción", "Talcahuano", "Los Ángeles", "Coronel", "San Pedro de la Paz", "Chiguayante", "Lota", "Tomé", "Lebu", "Cañete", "Antuco", "Quilleco", "Santa Bárbara", "Quilaco", "Alto Biobío", "Contulmo", "Tirúa", "Florida", "San Rosendo", "Yumbel"],
  },
  {
    region: "La Araucanía",
    zona: "Sur y Austral",
    comunas: ["Temuco", "Padre Las Casas", "Villarrica", "Angol", "Pucón", "Victoria", "Lautaro", "Nueva Imperial", "Melipeuco", "Curarrehue", "Lonquimay", "Galvarino", "Lumaco", "Purén", "Los Sauces", "Teodoro Schmidt", "Toltén"],
  },
  {
    region: "Los Ríos",
    zona: "Sur y Austral",
    comunas: ["Valdivia", "La Unión", "Río Bueno", "Panguipulli", "Paillaco", "Corral", "Máfil", "Futrono", "Lago Ranco", "Mehuín", "Niebla", "Coñaripe", "Neltume"],
  },
  {
    region: "Los Lagos",
    zona: "Sur y Austral",
    comunas: ["Puerto Montt", "Osorno", "Castro", "Puerto Varas", "Ancud", "Quellón", "Calbuco", "Frutillar", "Cochamó", "Maullín", "Los Muermos", "Puerto Octay", "Entre Lagos", "Dalcahue", "Chonchi", "Queilen", "Curaco de Vélez", "Chaitén", "Futaleufú"],
  },
  {
    region: "Aysén",
    zona: "Sur y Austral",
    comunas: ["Coyhaique", "Puerto Aysén", "Chile Chico", "Cochrane", "Puyuhuapi", "Puerto Cisnes", "Villa Mañihuales", "Puerto Río Tranquilo", "Villa Cerro Castillo", "Tortel", "Villa O'Higgins"],
  },
  {
    region: "Magallanes",
    zona: "Sur y Austral",
    comunas: ["Punta Arenas", "Puerto Natales", "Porvenir", "Puerto Williams", "Cerro Sombrero", "Puerto Edén", "San Gregorio", "Timaukel"],
  },
];

const CORREOS_SEGURIDAD_COMUNAL: Record<string, string> = {
  Macul: "seguridadciudadana@munimacul.cl",
  "Las Condes": "seguridad@lascondes.cl",
  Providencia: "seguridad@providencia.cl",
  "Ñuñoa": "seguridad@nunoa.cl",
  "Peñalolén": "seguridad@penalolen.cl",
  "La Florida": "seguridad@laflorida.cl",
  Santiago: "seguridad@munistgo.cl",
  Maipú: "seguridad@maipu.cl",
  "Puente Alto": "seguridad@mpuentealto.cl",
  "La Serena": "seguridadciudadana@laserena.cl",
  Coquimbo: "seguridad@municoquimbo.cl",
  Antofagasta: "seguridadciudadana@imantof.cl",
  Iquique: "seguridad@municipioiquique.cl",
  "Concepción": "seguridad@concepcion.cl",
  "Valparaíso": "seguridad@munivalpo.cl",
  "Viña del Mar": "seguridad@vinadelmar.cl",
  Temuco: "seguridad@temuco.cl",
  Valdivia: "seguridad@munivaldivia.cl",
  "Puerto Montt": "seguridad@puertomontt.cl",
  "Punta Arenas": "seguridad@e-puntaarenas.cl",
};

export function obtenerConexionSeguridadYCarabineros(comuna: string): ComunaSeguridadConfig {
  const limpia = (comuna || "Macul").trim();
  const slug = limpia
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]/g, "");

  return {
    comuna: limpia,
    telefonoSeguridad: "1402",
    telefonoCarabineros: "133",
    correoSeguridad: CORREOS_SEGURIDAD_COMUNAL[limpia] || `seguridadciudadana@muni${slug}.cl`,
    canalSeguridad: `Seguridad Ciudadana ${limpia} + Carabineros 133`,
  };
}

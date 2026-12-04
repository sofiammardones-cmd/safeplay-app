import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const nombre = String(body?.nombre || "").trim();
    const categoria = String(body?.categoria || "plaza").trim();
    const region = String(body?.region || "Metropolitana de Santiago").trim();
    const comuna = String(body?.comuna || "Macul").trim();
    const direccion = String(body?.direccion || "").trim();
    const lat = typeof body?.lat === "number" ? body.lat : -33.489;
    const lng = typeof body?.lng === "number" ? body.lng : -70.602;

    if (!nombre) {
      return NextResponse.json({ ok: false, error: "Debes indicar el nombre del lugar." }, { status: 400 });
    }

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    let lugarCreado: Record<string, unknown> | null = null;

    if (supabaseUrl && supabaseKey) {
      const respLugar = await fetch(`${supabaseUrl}/rest/v1/lugares_chile`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          apikey: supabaseKey,
          Authorization: `Bearer ${supabaseKey}`,
          Prefer: "return=representation",
        },
        body: JSON.stringify({
          nombre,
          categoria,
          region,
          comuna,
          direccion: direccion || `${comuna}, ${region}`,
          lat,
          lng,
        }),
      });

      if (respLugar.ok) {
        const rows = await respLugar.json();
        lugarCreado = Array.isArray(rows) ? rows[0] : rows;
      }

      const lugarId = lugarCreado?.id;
      if (lugarId && body?.evaluacion) {
        const ev = body.evaluacion;
        await fetch(`${supabaseUrl}/rest/v1/evaluaciones_lugares`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            apikey: supabaseKey,
            Authorization: `Bearer ${supabaseKey}`,
          },
          body: JSON.stringify({
            lugar_id: lugarId,
            estrellas: Number(ev.estrellas) || 5,
            calidad_precio: Number(ev.calidadPrecio) || 4,
            nivel_ruido: String(ev.nivelRuido || "moderado"),
            ambiente: String(ev.ambiente || "Familiar"),
            trato: String(ev.trato || "Cordial"),
            menu_ninos: Boolean(ev.menuNinos),
            menu_celiaco: Boolean(ev.menuCeliaco),
            accesible_rampas: Boolean(ev.accesibleRampas),
            banos_buen_estado: Boolean(ev.banosBuenEstado),
            tiene_mudador: Boolean(ev.tieneMudador),
            calentar_comida_bebe: Boolean(ev.calentarComidaBebe),
            es_trekking_reserva: Boolean(ev.esTrekkingReserva),
            cuidado_fauna: Boolean(ev.cuidadoFauna),
            prohibido_fuego: Boolean(ev.prohibidoFuego),
            apto_camping: Boolean(ev.aptoCamping),
            tiene_cascadas: Boolean(ev.tieneCascadas),
            tiene_rios: Boolean(ev.tieneRios),
            sendero_accesible: Boolean(ev.senderoAccesible),
            dificultad_trekking: String(ev.dificultadTrekking || "Fácil / Familiar"),
            peligrosidad_trekking: String(ev.peligrosidadTrekking || "Baja"),
            edad_minima_ninos: String(ev.edadMinimaNinos || "Desde 3 años"),
            descuento_bancario: String(ev.descuentoBancario || ""),
            comentario: String(ev.comentario || ""),
          }),
        });
      }
    }

    return NextResponse.json({
      ok: true,
      lugar: lugarCreado || {
        id: crypto.randomUUID(),
        nombre,
        categoria,
        region,
        comuna,
        direccion: direccion || `${comuna}, ${region}`,
        lat,
        lng,
      },
    });
  } catch (err) {
    console.error("Error en /api/lugares-chile:", err);
    return NextResponse.json({ ok: false, error: "No se pudo guardar el lugar." }, { status: 500 });
  }
}

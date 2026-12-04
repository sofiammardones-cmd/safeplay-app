import { NextResponse } from "next/server";
import { obtenerConexionSeguridadYCarabineros } from "@/data/chileRegionesComunas";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const region = String(body?.region || "Metropolitana de Santiago").trim();
    const comuna = String(body?.comuna || "Macul").trim();
    const tipoAlerta = String(body?.tipoAlerta || "panico").trim();
    const severidad = String(body?.severidad || "alta").trim();
    const lugarNombre = String(body?.lugarNombre || "Plaza / sector").trim();
    const detalle = String(body?.detalle || "").trim();
    const lat = typeof body?.lat === "number" ? body.lat : null;
    const lng = typeof body?.lng === "number" ? body.lng : null;

    if (!detalle) {
      return NextResponse.json({ ok: false, error: "Falta el detalle de la alerta o reporte." }, { status: 400 });
    }

    const conexion = obtenerConexionSeguridadYCarabineros(comuna);
    const linkMapa = lat !== null && lng !== null ? `https://maps.google.com/?q=${lat},${lng}` : "Ubicación por comuna seleccionada";

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    let alertaGuardada: Record<string, unknown> | null = null;

    if (supabaseUrl && supabaseKey) {
      const respDb = await fetch(`${supabaseUrl}/rest/v1/alertas_seguridad`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          apikey: supabaseKey,
          Authorization: `Bearer ${supabaseKey}`,
          Prefer: "return=representation",
        },
        body: JSON.stringify({
          tipo_alerta: tipoAlerta,
          severidad,
          region,
          comuna,
          lugar_nombre: lugarNombre,
          detalle,
          lat,
          lng,
          notificado_seguridad_ciudadana: true,
          notificado_carabineros: true,
          canal_carabineros: conexion.telefonoCarabineros,
          activa: true,
        }),
      });

      if (respDb.ok) {
        const rows = await respDb.json();
        alertaGuardada = Array.isArray(rows) ? rows[0] : rows;
      }
    }

    let correoEnviado = false;
    const resendKey = process.env.RESEND_API_KEY;
    if (resendKey && conexion.correoSeguridad) {
      try {
        const respMail = await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${resendKey}`,
          },
          body: JSON.stringify({
            from: process.env.RESEND_FROM || "alertas@safeplay.cl",
            to: [conexion.correoSeguridad],
            subject: `[SafePlay Alerta ${severidad.toUpperCase()}] ${tipoAlerta} en ${comuna} (${lugarNombre})`,
            html: `
              <h2>Alerta SafePlay en Tiempo Real</h2>
              <p><strong>Región:</strong> ${region}</p>
              <p><strong>Comuna:</strong> ${comuna}</p>
              <p><strong>Lugar / Plaza:</strong> ${lugarNombre}</p>
              <p><strong>Tipo:</strong> ${tipoAlerta} (${severidad})</p>
              <p><strong>Detalle:</strong> ${detalle}</p>
              <p><strong>Geolocalización:</strong> <a href="${linkMapa}">${linkMapa}</a></p>
              <p><strong>Canales asociados:</strong> Seguridad Ciudadana (${conexion.telefonoSeguridad}) / Carabineros (${conexion.telefonoCarabineros})</p>
            `,
          }),
        });
        correoEnviado = respMail.ok;
      } catch {
        correoEnviado = false;
      }
    }

    return NextResponse.json({
      ok: true,
      alerta: alertaGuardada || {
        tipo_alerta: tipoAlerta,
        severidad,
        region,
        comuna,
        lugar_nombre: lugarNombre,
        detalle,
        lat,
        lng,
        creado_en: new Date().toISOString(),
      },
      conexion: {
        ...conexion,
        linkMapa,
        correoEnviado,
      },
    });
  } catch (err) {
    console.error("Error en /api/alertas-seguridad:", err);
    return NextResponse.json({ ok: false, error: "No se pudo registrar la alerta." }, { status: 500 });
  }
}

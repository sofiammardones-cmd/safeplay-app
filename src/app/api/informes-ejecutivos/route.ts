import { NextResponse } from "next/server";

const OWNER_EMAIL =
  process.env.SAFEPLAY_OWNER_EMAIL ||
  process.env.RESEND_OWNER_EMAIL ||
  "contacto@safeplay.cl";

async function enviarCorreoResend(to: string[], subject: string, html: string) {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return { enviado: false, motivo: "RESEND_API_KEY no configurada" };

  const resp = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: process.env.RESEND_FROM_EMAIL || "SafePlay Chile <notificaciones@safeplay.cl>",
      to,
      subject,
      html,
    }),
  });

  return { enviado: resp.ok, status: resp.status };
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const accion = String(body.accion || "");

    // A) Informe detallado para Local Comercial suscrito + copia a la dueña
    if (accion === "informe_local") {
      const {
        nombreLocal,
        rubro,
        comuna,
        emailLocal,
        suscripcionActiva,
        promedioEstrellas,
        totalResenas,
        fortalezas = [],
        oportunidadesMejora = [],
      } = body;

      if (!suscripcionActiva) {
        return NextResponse.json(
          {
            ok: false,
            requiereSuscripcion: true,
            error:
              "Este informe detallado de experiencia familiar y plan de mejora requiere una suscripción B2B activa de SafePlay.",
          },
          { status: 402 }
        );
      }

      const resumenHtml = `
        <div style="font-family:sans-serif;max-width:640px;margin:auto;border:1px solid #e2e8f0;border-radius:16px;padding:24px;">
          <h2 style="color:#4C1D95;margin-top:0;">Informe Ejecutivo SafePlay · ${nombreLocal}</h2>
          <p><strong>Rubro:</strong> ${rubro || "Comercio Familiar"} · <strong>Comuna:</strong> ${comuna}</p>
          <p><strong>Valoración de familias verificadas:</strong> ${promedioEstrellas}★ (${totalResenas} evaluaciones)</p>
          <h3 style="color:#047857;">Lo que más valoran las familias</h3>
          <ul>${(fortalezas.length ? fortalezas : ["Ambiente familiar", "Atención cordial"]).map((f: string) => `<li>${f}</li>`).join("")}</ul>
          <h3 style="color:#B91C1C;">Dónde poner atención y cómo mejorar</h3>
          <ul>${(oportunidadesMejora.length ? oportunidadesMejora : ["Reforzar señalética de mudador/baños y tiempos de atención en hora punta"]).map((o: string) => `<li>${o}</li>`).join("")}</ul>
          <hr style="border:none;border-top:1px solid #e2e8f0;margin:20px 0;" />
          <p style="font-size:12px;color:#64748b;">SafePlay Chile · Gratis para las familias, inteligencia real para comercios.</p>
        </div>
      `;

      const destinatarios = [OWNER_EMAIL];
      if (emailLocal && String(emailLocal).includes("@")) {
        destinatarios.push(String(emailLocal));
      }

      const envio = await enviarCorreoResend(
        destinatarios,
        `[SafePlay Informe Local] ${nombreLocal} (${comuna}) · Resumen y plan de mejora`,
        resumenHtml
      );

      return NextResponse.json({
        ok: true,
        envio,
        informe: {
          nombreLocal,
          comuna,
          promedioEstrellas,
          totalResenas,
          fortalezas,
          oportunidadesMejora,
        },
      });
    }

    // B) Informe de Seguridad e Inclusión para Municipalidad suscrita ("ojos en las plazas") + copia a la dueña
    if (accion === "informe_municipal") {
      const {
        municipalidad,
        comuna,
        emailMunicipal,
        suscripcionActiva,
        totalAlertas = 0,
        puntosCriticos = [],
        recomendacionPatrullaje = "Focalizar rondas preventivas en horarios de salida escolar y tardes en plazas con alertas activas.",
      } = body;

      if (!suscripcionActiva) {
        return NextResponse.json(
          {
            ok: false,
            requiereSuscripcion: true,
            error:
              "Los reportes territoriales de plazas y alertas ciudadanas requieren convenio/suscripción municipal activa.",
          },
          { status: 402 }
        );
      }

      const muniHtml = `
        <div style="font-family:sans-serif;max-width:640px;margin:auto;border:1px solid #e2e8f0;border-radius:16px;padding:24px;">
          <h2 style="color:#1E3A8A;margin-top:0;">Reporte Municipal SafePlay · Ojos en las Plazas (${comuna})</h2>
          <p><strong>Entidad:</strong> ${municipalidad || `Municipalidad de ${comuna}`}</p>
          <p><strong>Alertas y reportes vecinales consolidados:</strong> ${totalAlertas}</p>
          <p><strong>Optimización de rondas:</strong> ${recomendacionPatrullaje}</p>
          <h3 style="color:#B91C1C;">Puntos y plazas que requieren atención</h3>
          <ul>${(puntosCriticos.length ? puntosCriticos : ["Revisión de luminarias, cierre perimetral y juegos infantiles"]).map((pt: string) => `<li>${pt}</li>`).join("")}</ul>
          <hr style="border:none;border-top:1px solid #e2e8f0;margin:20px 0;" />
          <p style="font-size:12px;color:#64748b;">Reporte enviado a la municipalidad suscrita y en copia ejecutiva a la dirección de SafePlay.</p>
        </div>
      `;

      const destinatarios = [OWNER_EMAIL];
      if (emailMunicipal && String(emailMunicipal).includes("@")) {
        destinatarios.push(String(emailMunicipal));
      }

      const envio = await enviarCorreoResend(
        destinatarios,
        `[SafePlay Reporte Municipal] ${comuna} · Alertas de plazas y optimización de rondas`,
        muniHtml
      );

      return NextResponse.json({ ok: true, envio });
    }

    // C) Reporte directo a la dueña de SafePlay: suscripciones, problemas de usuarios, mejoras de la app y conteo
    if (accion === "reporte_duena") {
      const {
        categoriaReporte = "mejora_app",
        usuarioNombre = "Usuario SafePlay",
        usuarioEmail = "",
        comuna = "Chile",
        mensaje = "",
        totalUsuariosRegistrados = 0,
        totalSuscripcionesActivas = 0,
      } = body;

      const ownerHtml = `
        <div style="font-family:sans-serif;max-width:640px;margin:auto;border:1px solid #ddd6fe;border-radius:16px;padding:24px;">
          <h2 style="color:#6D28D9;margin-top:0;">Panel Dueña SafePlay · Nueva Notificación (${categoriaReporte})</h2>
          <p><strong>Usuarios registrados en comunidad:</strong> ${totalUsuariosRegistrados} · <strong>Suscripciones B2B/B2G:</strong> ${totalSuscripcionesActivas}</p>
          <p><strong>Remitente:</strong> ${usuarioNombre} (${usuarioEmail || "sin correo"}) · <strong>Comuna:</strong> ${comuna}</p>
          <div style="background:#f8fafc;border-radius:12px;padding:14px;margin-top:12px;">
            <strong>Detalle / Comentario:</strong>
            <p style="margin-bottom:0;">${mensaje}</p>
          </div>
        </div>
      `;

      const envio = await enviarCorreoResend(
        [OWNER_EMAIL],
        `[SafePlay Dueña] ${categoriaReporte.toUpperCase()} · ${usuarioNombre} (${comuna})`,
        ownerHtml
      );

      return NextResponse.json({ ok: true, envio });
    }

    return NextResponse.json({ ok: false, error: "Acción no válida." }, { status: 400 });
  } catch (err) {
    console.error("Error en /api/informes-ejecutivos:", err);
    return NextResponse.json({ ok: false, error: "No se pudo procesar el informe." }, { status: 500 });
  }
}

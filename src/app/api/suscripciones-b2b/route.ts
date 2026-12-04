import { NextResponse } from "next/server";

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SUPABASE_KEY =
  process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const OWNER_EMAIL =
  process.env.SAFEPLAY_OWNER_EMAIL ||
  process.env.RESEND_OWNER_EMAIL ||
  "contacto@safeplay.cl";

export async function GET() {
  try {
    if (!SUPABASE_URL || !SUPABASE_KEY) {
      return NextResponse.json({ ok: true, suscripciones: [] });
    }
    const resp = await fetch(
      `${SUPABASE_URL}/rest/v1/suscripciones_safeplay?order=created_at.desc&limit=50`,
      {
        headers: {
          apikey: SUPABASE_KEY,
          Authorization: `Bearer ${SUPABASE_KEY}`,
        },
        cache: "no-store",
      }
    );
    const data = resp.ok ? await resp.json() : [];
    return NextResponse.json({ ok: true, suscripciones: Array.isArray(data) ? data : [] });
  } catch {
    return NextResponse.json({ ok: false, suscripciones: [] }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const registro = {
      tipo_entidad:
        body.tipoEntidad === "municipalidad" ? "municipalidad" : "local_comercial",
      nombre_entidad: String(body.nombreEntidad || "").trim(),
      comuna: String(body.comuna || "Macul").trim(),
      region: String(body.region || "Metropolitana de Santiago").trim(),
      rubro: String(body.rubro || "Cafetería / Comida / Juegos").trim(),
      plan: String(body.plan || "Plan Ejecutivo Mensual").trim(),
      estado_pago: body.estadoPago === "pendiente_pago" ? "pendiente_pago" : "activo",
      contacto_nombre: String(body.contactoNombre || "Encargado").trim(),
      contacto_email: String(body.contactoEmail || "").trim(),
      contacto_telefono: String(body.contactoTelefono || "").trim(),
    };

    if (!registro.nombre_entidad || !registro.contacto_email) {
      return NextResponse.json(
        { ok: false, error: "Ingresa el nombre de la entidad o local y un correo de contacto." },
        { status: 400 }
      );
    }

    let guardado = null;
    if (SUPABASE_URL && SUPABASE_KEY) {
      const resp = await fetch(`${SUPABASE_URL}/rest/v1/suscripciones_safeplay`, {
        method: "POST",
        headers: {
          apikey: SUPABASE_KEY,
          Authorization: `Bearer ${SUPABASE_KEY}`,
          "Content-Type": "application/json",
          Prefer: "return=representation",
        },
        body: JSON.stringify(registro),
      });
      if (resp.ok) {
        const rows = await resp.json();
        guardado = Array.isArray(rows) ? rows[0] : rows;
      }
    }

    if (process.env.RESEND_API_KEY) {
      await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: process.env.RESEND_FROM_EMAIL || "SafePlay Chile <notificaciones@safeplay.cl>",
          to: [OWNER_EMAIL, registro.contacto_email],
          subject: `[SafePlay Suscripción ${registro.tipo_entidad === "municipalidad" ? "Municipal B2G" : "Comercio B2B"}] ${registro.nombre_entidad} (${registro.comuna})`,
          html: `
            <div style="font-family:sans-serif;max-width:600px;margin:auto;padding:20px;border:1px solid #ddd6fe;border-radius:16px;">
              <h2 style="color:#4C1D95;">Nueva Suscripción SafePlay Registrada</h2>
              <p><strong>Entidad:</strong> ${registro.nombre_entidad} (${registro.tipo_entidad})</p>
              <p><strong>Comuna / Región:</strong> ${registro.comuna}, ${registro.region}</p>
              <p><strong>Plan:</strong> ${registro.plan} · <strong>Estado:</strong> ${registro.estado_pago}</p>
              <p><strong>Contacto:</strong> ${registro.contacto_nombre} · ${registro.contacto_email} · ${registro.contacto_telefono}</p>
            </div>
          `,
        }),
      }).catch(() => {});
    }

    return NextResponse.json({ ok: true, suscripcion: guardado || registro });
  } catch (err) {
    console.error("Error POST /api/suscripciones-b2b:", err);
    return NextResponse.json({ ok: false, error: "No se pudo registrar la suscripción." }, { status: 500 });
  }
}

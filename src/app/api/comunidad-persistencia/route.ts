import { NextResponse } from "next/server";

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SUPABASE_KEY =
  process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

function headersSupabase() {
  return {
    apikey: SUPABASE_KEY || "",
    Authorization: `Bearer ${SUPABASE_KEY || ""}`,
    "Content-Type": "application/json",
    Prefer: "return=representation",
  };
}

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const tipo = searchParams.get("tipo") || "preguntas";
    const matchId = searchParams.get("matchId") || "";

    if (!SUPABASE_URL || !SUPABASE_KEY) {
      return NextResponse.json({ ok: true, sinSupabase: true, items: [] });
    }

    if (tipo === "chat_match" && matchId) {
      const resp = await fetch(
        `${SUPABASE_URL}/rest/v1/mensajes_playmatch?match_id=eq.${encodeURIComponent(matchId)}&order=created_at.asc&limit=60`,
        { headers: headersSupabase(), cache: "no-store" }
      );
      const data = resp.ok ? await resp.json() : [];
      return NextResponse.json({ ok: true, items: Array.isArray(data) ? data : [] });
    }

    const resp = await fetch(
      `${SUPABASE_URL}/rest/v1/preguntas_tribu?order=created_at.desc&limit=40`,
      { headers: headersSupabase(), cache: "no-store" }
    );
    const data = resp.ok ? await resp.json() : [];
    return NextResponse.json({ ok: true, items: Array.isArray(data) ? data : [] });
  } catch (err) {
    console.error("Error GET /api/comunidad-persistencia:", err);
    return NextResponse.json({ ok: false, items: [] }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const tipo = String(body.tipo || "");

    if (!SUPABASE_URL || !SUPABASE_KEY) {
      return NextResponse.json({ ok: true, sinSupabase: true });
    }

    if (tipo === "chat_match") {
      const resp = await fetch(`${SUPABASE_URL}/rest/v1/mensajes_playmatch`, {
        method: "POST",
        headers: headersSupabase(),
        body: JSON.stringify({
          match_id: String(body.matchId || ""),
          remitente: String(body.remitente || "Tú"),
          destinatario: String(body.destinatario || "Familia SafePlay"),
          comuna: String(body.comuna || "Chile"),
          texto: String(body.texto || "").trim(),
        }),
      });
      const data = resp.ok ? await resp.json() : [];
      return NextResponse.json({ ok: resp.ok, item: Array.isArray(data) ? data[0] : null });
    }

    if (tipo === "pregunta_tribu") {
      const resp = await fetch(`${SUPABASE_URL}/rest/v1/preguntas_tribu`, {
        method: "POST",
        headers: headersSupabase(),
        body: JSON.stringify({
          autor: String(body.autor || "Mamá / Papá SafePlay"),
          rol: String(body.rol || "Mamá / Papá"),
          comuna: String(body.comuna || "Chile"),
          pregunta: String(body.pregunta || "").trim(),
          respuesta:
            String(body.respuesta || "").trim() ||
            "Pregunta publicada en La Tribu. Familias verificadas y el equipo de SafePlay responderán pronto.",
        }),
      });
      const data = resp.ok ? await resp.json() : [];
      return NextResponse.json({ ok: resp.ok, item: Array.isArray(data) ? data[0] : null });
    }

    return NextResponse.json({ ok: false, error: "Tipo no soportado" }, { status: 400 });
  } catch (err) {
    console.error("Error POST /api/comunidad-persistencia:", err);
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}

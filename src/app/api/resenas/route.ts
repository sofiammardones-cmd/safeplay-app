import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || "";

const supabase =
  supabaseUrl && supabaseKey ? createClient(supabaseUrl, supabaseKey) : null;

export async function GET() {
  if (!supabase) {
    return NextResponse.json({ resenas: [] });
  }

  const { data, error } = await supabase
    .from("resenas_safeplay")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(100);

  if (error) {
    return NextResponse.json({ resenas: [], error: error.message }, { status: 500 });
  }

  return NextResponse.json({ resenas: data || [] });
}

export async function POST(req: Request) {
  try {
    if (!supabase) {
      return NextResponse.json(
        { error: "Base de datos no configurada." },
        { status: 500 }
      );
    }

    const body = await req.json();
    const {
      nombreLugar,
      comuna,
      categoria,
      puntaje,
      etiquetas,
      comentario,
      autorNombre,
      rutHash,
    } = body;

    if (!nombreLugar || !comuna || !categoria || !puntaje || !comentario || !rutHash) {
      return NextResponse.json(
        { error: "Completa todos los campos obligatorios." },
        { status: 400 }
      );
    }

    const { data: bloqueado } = await supabase
      .from("lista_negra_ruts")
      .select("rut_hash")
      .eq("rut_hash", rutHash)
      .maybeSingle();

    if (bloqueado) {
      return NextResponse.json(
        { error: "Tu cuenta está bloqueada por incumplir las normas de SafePlay." },
        { status: 403 }
      );
    }

    const { data, error } = await supabase
      .from("resenas_safeplay")
      .upsert(
        {
          nombre_lugar: String(nombreLugar).trim(),
          comuna: String(comuna).trim(),
          categoria: String(categoria).trim(),
          puntaje: Math.min(5, Math.max(1, Number(puntaje))),
          etiquetas: Array.isArray(etiquetas) ? etiquetas : [],
          comentario: String(comentario).trim(),
          autor_nombre: String(autorNombre || "Familia Verificada").trim(),
          rut_hash: String(rutHash).trim(),
        },
        { onConflict: "rut_hash,nombre_lugar" }
      )
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ ok: true, resena: data });
  } catch {
    return NextResponse.json(
      { error: "No se pudo guardar la recomendación." },
      { status: 500 }
    );
  }
}

import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { Resend } from "resend";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || "";
const resendKey = process.env.RESEND_API_KEY || "";
const adminEmail = process.env.ADMIN_EMAIL || "sofia.m.mardones@gmail.com";

const supabase =
  supabaseUrl && supabaseKey ? createClient(supabaseUrl, supabaseKey) : null;
const resend = resendKey ? new Resend(resendKey) : null;

export async function POST(req: Request) {
  try {
    const bodyClone = await req.clone().json().catch(() => null);
    if (bodyClone && bodyClone.tipo === "registro") {
      if (!bodyClone.carnetSubido || !bodyClone.antecedentesSubido || !bodyClone.biometriaVerificada) {
        return Response.json(
          {
            ok: false,
            error: "Verificación incompleta: se requiere escaneo de carnet por ambos lados, certificado de antecedentes y coincidencia biométrica.",
          },
          { status: 400 }
        );
      }
    }
  } catch {}
  try {
    const body = await req.json();
    const { tipo, nombreAdulto, email, comuna, rutHash, motivo, strikes } = body;

    if (!supabase) {
      return NextResponse.json(
        { error: "Faltan variables de entorno de Supabase." },
        { status: 500 }
      );
    }

    if (tipo === "nuevo_registro") {
      if (!rutHash) {
        return NextResponse.json({ error: "Falta rutHash." }, { status: 400 });
      }

      const { data: bloqueado } = await supabase
        .from("lista_negra_ruts")
        .select("rut_hash, motivo")
        .eq("rut_hash", rutHash)
        .maybeSingle();

      if (bloqueado) {
        return NextResponse.json(
          {
            bloqueado: true,
            mensaje:
              "Este RUT está bloqueado permanentemente en SafePlay por infracciones previas a las normas.",
          },
          { status: 403 }
        );
      }

      const { error: insertError } = await supabase
        .from("usuarios_safeplay")
        .upsert(
          {
            nombre_adulto: nombreAdulto || "Usuario SafePlay",
            email: email || "sin-correo@safeplay.cl",
            comuna: comuna || "Sin comuna",
            rut_hash: rutHash,
            strikes: strikes ?? 0,
            bloqueado_permanente: false,
          },
          { onConflict: "rut_hash" }
        );

      if (insertError) {
        return NextResponse.json(
          { error: insertError.message },
          { status: 500 }
        );
      }

      try {
        await supabase.from("eventos_app").insert({
          tipo: "cuenta_creada",
          dispositivo_id: rutHash,
        });
      } catch {}

      const { count: totalRegistrados } = await supabase
        .from("usuarios_safeplay")
        .select("*", { count: "exact", head: true });

      const { count: totalBloqueados } = await supabase
        .from("lista_negra_ruts")
        .select("*", { count: "exact", head: true });

      if (resend) {
        await resend.emails.send({
          from: "SafePlay <onboarding@resend.dev>",
          to: adminEmail,
          subject: `Nuevo registro en SafePlay (Total registrados: ${totalRegistrados ?? 1})`,
          html: `
            <h2>Nuevo registro verificado en SafePlay</h2>
            <p><strong>Adulto:</strong> ${nombreAdulto || "No indicado"}</p>
            <p><strong>Correo:</strong> ${email || "No indicado"}</p>
            <p><strong>Comuna:</strong> ${comuna || "No indicada"}</p>
            <hr />
            <p><strong>Total usuarios registrados:</strong> ${totalRegistrados ?? 1}</p>
            <p><strong>Total bloqueados (sin poder volver a suscribirse):</strong> ${totalBloqueados ?? 0}</p>
          `,
        });
      }

      return NextResponse.json({
        ok: true,
        totalRegistrados: totalRegistrados ?? 1,
        totalBloqueados: totalBloqueados ?? 0,
      });
    }

    if (tipo === "bloqueo_3_strikes") {
      if (!rutHash) {
        return NextResponse.json({ error: "Falta rutHash." }, { status: 400 });
      }

      const motivoFinal =
        motivo || "Acumulación de 3 infracciones o falta grave de seguridad";

      await supabase.from("lista_negra_ruts").upsert(
        {
          rut_hash: rutHash,
          motivo: motivoFinal,
        },
        { onConflict: "rut_hash" }
      );

      await supabase
        .from("usuarios_safeplay")
        .update({
          strikes: strikes ?? 3,
          bloqueado_permanente: true,
        })
        .eq("rut_hash", rutHash);

      const { count: totalRegistrados } = await supabase
        .from("usuarios_safeplay")
        .select("*", { count: "exact", head: true });

      const { count: totalBloqueados } = await supabase
        .from("lista_negra_ruts")
        .select("*", { count: "exact", head: true });

      if (resend) {
        await resend.emails.send({
          from: "SafePlay <onboarding@resend.dev>",
          to: adminEmail,
          subject: `ALERTA SafePlay: Usuario bloqueado por 3 infracciones (Total bloqueados: ${totalBloqueados ?? 1})`,
          html: `
            <h2>Suscripción cancelada y bloqueo permanente en SafePlay</h2>
            <p><strong>Usuario / Perfil:</strong> ${nombreAdulto || "No indicado"}</p>
            <p><strong>Motivo:</strong> ${motivoFinal}</p>
            <p><strong>Strikes registrados:</strong> ${strikes ?? 3} / 3</p>
            <hr />
            <p><strong>Total usuarios registrados:</strong> ${totalRegistrados ?? 0}</p>
            <p><strong>Total bloqueados (sin poder volver a suscribirse):</strong> ${totalBloqueados ?? 1}</p>
          `,
        });
      }

      return NextResponse.json({
        ok: true,
        bloqueado: true,
        totalRegistrados: totalRegistrados ?? 0,
        totalBloqueados: totalBloqueados ?? 1,
      });
    }

    if (tipo === "solicitud_alianza") {
      const { entidadTipo, nombreEntidad, contactoNombre, contactoEmail, contactoTelefono, planInteres, mensaje } = body;
      if (!nombreEntidad || !contactoEmail) {
        return NextResponse.json({ error: "Ingresa el nombre del local o municipalidad y un correo." }, { status: 400 });
      }
      if (resend) {
        await resend.emails.send({
          from: "SafePlay Alianzas <onboarding@resend.dev>",
          to: adminEmail,
          subject: `Nueva solicitud de alianza SafePlay (${entidadTipo || "Local"}): ${nombreEntidad}`,
          html: `
            <h2>Nueva solicitud comercial en SafePlay</h2>
            <p><strong>Tipo de aliado:</strong> ${entidadTipo || "Local comercial"}</p>
            <p><strong>Local / Municipalidad:</strong> ${nombreEntidad}</p>
            <p><strong>Comuna:</strong> ${comuna || "No indicada"}</p>
            <p><strong>Plan de interés:</strong> ${planInteres || "Por definir"}</p>
            <hr />
            <p><strong>Contacto:</strong> ${contactoNombre || "No indicado"}</p>
            <p><strong>Correo:</strong> ${contactoEmail}</p>
            <p><strong>Teléfono / WhatsApp:</strong> ${contactoTelefono || "No indicado"}</p>
            <p><strong>Mensaje:</strong> ${mensaje || "Sin comentarios adicionales"}</p>
          `,
        });
      }
      return NextResponse.json({ ok: true });
    }

    return NextResponse.json({ error: "Tipo de evento no válido." }, { status: 400 });
  } catch (err) {
    console.error(err);
    return NextResponse.json(
      { error: "Error procesando notificación." },
      { status: 500 }
    );
  }
}

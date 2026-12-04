import { NextResponse } from "next/server";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const comuna = (searchParams.get("comuna") || "Macul").trim();
    const region = (searchParams.get("region") || "Metropolitana de Santiago").trim();
    const categoria = (searchParams.get("categoria") || "plaza").trim();
    const consulta = (searchParams.get("q") || "").trim();

    const apiKey = process.env.GOOGLE_MAPS_API_KEY || process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
    const textoBusqueda = consulta
      ? `${consulta} ${comuna} ${region} Chile`
      : `${categoria} familiar ${comuna} ${region} Chile`;

    if (!apiKey) {
      return NextResponse.json({
        ok: true,
        modoDemo: true,
        lugares: [
          {
            id: `gmap-${Date.now()}-1`,
            nombre: `${categoria === "plaza" ? "Plaza" : "Espacio"} ${comuna} Familiar`,
            categoria,
            comuna,
            region,
            direccion: `${comuna}, ${region}, Chile`,
            lat: -33.489,
            lng: -70.602,
          },
        ],
      });
    }

    const resp = await fetch("https://places.googleapis.com/v1/places:searchText", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Goog-Api-Key": apiKey,
        "X-Goog-FieldMask": "places.id,places.displayName,places.formattedAddress,places.location",
      },
      body: JSON.stringify({
        textQuery: textoBusqueda,
        languageCode: "es",
        maxResultCount: 8,
      }),
    });

    if (!resp.ok) {
      return NextResponse.json({ ok: false, error: "No se pudo consultar Google Places." }, { status: 502 });
    }

    const data = await resp.json();
    const lugares = Array.isArray(data?.places)
      ? data.places.map((p: { id?: string; displayName?: { text?: string }; formattedAddress?: string; location?: { latitude?: number; longitude?: number } }) => ({
          id: p.id || crypto.randomUUID(),
          nombre: p.displayName?.text || "Lugar en Chile",
          categoria,
          comuna,
          region,
          direccion: p.formattedAddress || `${comuna}, ${region}`,
          lat: p.location?.latitude ?? -33.489,
          lng: p.location?.longitude ?? -70.602,
        }))
      : [];

    return NextResponse.json({ ok: true, lugares });
  } catch (err) {
    console.error("Error en /api/google-places-chile:", err);
    return NextResponse.json({ ok: false, error: "Error buscando en Google Maps." }, { status: 500 });
  }
}

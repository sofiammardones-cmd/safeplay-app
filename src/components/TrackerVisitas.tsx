"use client";

import { useEffect } from "react";
import { supabase } from "@/lib/supabase";

const KEY_DIA = "safeplay_visita_dia_v1";
const KEY_DEV = "safeplay_dispositivo_id_v1";

export default function TrackerVisitas() {
  useEffect(() => {
    try {
      const hoy = new Date().toISOString().slice(0, 10);
      if (localStorage.getItem(KEY_DIA) === hoy) return;

      let devId = localStorage.getItem(KEY_DEV);
      if (!devId) {
        devId = `dev-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
        localStorage.setItem(KEY_DEV, devId);
      }
      localStorage.setItem(KEY_DIA, hoy);

      supabase
        .from("eventos_app")
        .insert({
          tipo: "visita",
          dispositivo_id: devId,
        })
        .then(() => {}, () => {});
    } catch {}
  }, []);

  return null;
}

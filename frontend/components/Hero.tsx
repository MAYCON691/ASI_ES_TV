"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { ChevronDown, ArrowRight, Play } from "lucide-react";
import { API_URL } from "@/lib/api";

interface Programa {
  id: number;
  hora_inicio: string;
  hora_fin: string;
  nombre_programa: string;
}

const aMin = (h: string) => {
  const [a, b] = h.split(":").map(Number);
  return a * 60 + b;
};

function estado(p: Programa, ahora: number) {
  const ini = aMin(p.hora_inicio);
  let fin = aMin(p.hora_fin);
  if (fin <= ini) fin += 1440;
  let act = ahora;
  if (act < ini && fin > 1440) act += 1440;
  return {
    enVivo: act >= ini && act < fin,
    progreso: Math.min(1, Math.max(0, (act - ini) / (fin - ini))),
  };
}

const entrada = (delay: number) => ({
  initial: { opacity: 0, y: 24 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] as const },
});

export default function Hero() {
  const [programas, setProgramas] = useState<Programa[]>([]);
  const [minutos, setMinutos] = useState<number | null>(null);

  useEffect(() => {
    fetch(`${API_URL}/api/programacion.php`)
      .then((r) => r.json())
      .then((d) => setProgramas(Array.isArray(d) ? d : []))
      .catch(() => {});

    const actualizar = () => {
      const n = new Date();
      setMinutos(n.getHours() * 60 + n.getMinutes());
    };
    actualizar();
    const t = setInterval(actualizar, 30000);
    return () => clearInterval(t);
  }, []);

  let actual: Programa | null = null;
  let progreso = 0;
  if (minutos !== null) {
    for (const p of programas) {
      const e = estado(p, minutos);
      if (e.enVivo) {
        actual = p;
        progreso = e.progreso;
        break;
      }
    }
  }

  return (
    <section className="hero">
      <div className="hero-media">
        <Image
          src="/fondo_estudio.jpg"
          alt="Estudio Así Es TV"
          fill
          priority
          className="object-cover"
        />
        <div className="hero-overlay" />
        <div className="hero-tint" />
      </div>

      <div className="hero-inner">
        <motion.div {...entrada(0)}>
          <Image
            src="/logo_asi_es_tv.png"
            alt="Así Es TV"
            width={120}
            height={120}
            className="hero-logo"
            priority
          />
        </motion.div>

        <motion.span {...entrada(0.1)} className="hero-pill">
          <span className="hero-dot" />
          EN VIVO · 24/7
        </motion.span>

        <motion.h1 {...entrada(0.2)}>
          Informar, conectar y{" "}
          <span className="bg-gradient-to-r from-brand-pink via-brand-orange to-brand-red bg-clip-text text-transparent">
            entretener
          </span>
        </motion.h1>

        <motion.p {...entrada(0.3)} className="hero-sub">
          Noticias, programación y entretenimiento para toda Bolivia, a cualquier hora.
        </motion.p>

        <motion.div {...entrada(0.4)} className="hero-actions">
          <Link href="/en-vivo" className="hero-btn hero-btn--live">
            <span className="hero-dot" />
            Ver en vivo
            <Play size={16} fill="currentColor" />
          </Link>
          <Link href="/noticias" className="hero-btn hero-btn--glass">
            Últimas noticias
            <ArrowRight size={16} />
          </Link>
        </motion.div>

        {actual && (
          <motion.div {...entrada(0.5)} style={{ width: "100%", display: "flex", justifyContent: "center" }}>
            <Link href="/en-vivo" className="hero-now">
              <span className="hero-now-label">
                <span className="hero-dot" /> AHORA AL AIRE
              </span>
              <b>{actual.nombre_programa}</b>
              <small>
                {actual.hora_inicio.slice(0, 5)} – {actual.hora_fin.slice(0, 5)}
              </small>
              <div className="hero-bar">
                <span style={{ width: `${Math.round(progreso * 100)}%` }} />
              </div>
            </Link>
          </motion.div>
        )}
      </div>

      <div className="hero-scroll hidden sm:block">
        <ChevronDown size={28} />
      </div>
    </section>
  );
}
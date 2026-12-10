"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Radio,
  Volume2,
  VolumeX,
  Maximize,
  Share2,
  Tv,
  Clock,
  WifiOff,
} from "lucide-react";
import Navbar from "@/components/Navbar";
import AdBanner from "@/components/AdBanner";
import { API_URL } from "@/lib/api";

interface Programa {
  id: number;
  hora_inicio: string;
  hora_fin: string;
  nombre_programa: string;
  descripcion: string | null;
}

const EMOJIS = ["🔥", "👏", "❤️", "😮"];

const aMin = (h: string) => {
  const [a, b] = h.split(":").map(Number);
  return a * 60 + b;
};

function calcular(p: Programa, ahora: number) {
  const ini = aMin(p.hora_inicio);
  let fin = aMin(p.hora_fin);
  if (fin <= ini) fin += 1440;
  let act = ahora;
  if (act < ini && fin > 1440) act += 1440;
  return {
    enVivo: act >= ini && act < fin,
    pasado: act >= fin,
    progreso: Math.min(1, Math.max(0, (act - ini) / (fin - ini))),
  };
}

function extraerId(valor?: string) {
  if (!valor) return "";
  const v = valor.trim();
  if (/^[a-zA-Z0-9_-]{11}$/.test(v)) return v;
  const m = v.match(/(?:youtu\.be\/|v=|embed\/|live\/)([a-zA-Z0-9_-]{11})/);
  return m ? m[1] : "";
}

export default function EnVivoPage() {
  const [videoId, setVideoId] = useState("");
  const [activo, setActivo] = useState(true);
  const [listo, setListo] = useState(false);
  const [programas, setProgramas] = useState<Programa[]>([]);
  const [ahora, setAhora] = useState<Date | null>(null);
  const [silenciado, setSilenciado] = useState(true);
  const [teatro, setTeatro] = useState(false);
  const [aviso, setAviso] = useState("");
  const [reacciones, setReacciones] = useState<{ id: number; emoji: string; dx: number }[]>([]);

  const frameRef = useRef<HTMLDivElement>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const listaRef = useRef<HTMLDivElement>(null);

  // Datos
  useEffect(() => {
    fetch(`${API_URL}/api/configuracion.php`)
      .then((r) => r.json())
      .then((c) => {
        setVideoId(extraerId(c.en_vivo_youtube_id));
        setActivo(c.en_vivo_activo !== "0");
      })
      .catch(() => {})
      .finally(() => setListo(true));

    fetch(`${API_URL}/api/programacion.php`)
      .then((r) => r.json())
      .then((d) => setProgramas(Array.isArray(d) ? d : []))
      .catch(() => {});
  }, []);

  // Reloj
  useEffect(() => {
    setAhora(new Date());
    const t = setInterval(() => setAhora(new Date()), 15000);
    return () => clearInterval(t);
  }, []);

  const minutos = ahora ? ahora.getHours() * 60 + ahora.getMinutes() : 0;

  const { actual, siguiente, progreso, estados } = useMemo(() => {
    const estados = programas.map((p) => calcular(p, minutos));
    const idx = ahora ? estados.findIndex((e) => e.enVivo) : -1;
    return {
      actual: idx >= 0 ? programas[idx] : null,
      siguiente: idx >= 0 && programas.length > 1 ? programas[(idx + 1) % programas.length] : null,
      progreso: idx >= 0 ? estados[idx].progreso : 0,
      estados,
    };
  }, [programas, minutos, ahora]);

  // Lleva la guía al programa actual
  useEffect(() => {
    const cont = listaRef.current;
    const fila = cont?.querySelector<HTMLElement>("[data-now='true']");
    if (cont && fila) cont.scrollTop = Math.max(0, fila.offsetTop - 70);
  }, [actual?.id]);

  const avisar = useCallback((texto: string) => {
    setAviso(texto);
    setTimeout(() => setAviso(""), 2200);
  }, []);

  const comando = (func: string) =>
    iframeRef.current?.contentWindow?.postMessage(
      JSON.stringify({ event: "command", func, args: [] }),
      "*"
    );

  const alternarSonido = () => {
    if (silenciado) {
      comando("unMute");
      comando("setVolume");
      comando("playVideo");
    } else {
      comando("mute");
    }
    setSilenciado(!silenciado);
  };

  const pantallaCompleta = () => {
    frameRef.current?.requestFullscreen?.().catch(() => {});
  };

  const compartir = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({ title: "Así Es TV en vivo", url });
        return;
      }
      await navigator.clipboard.writeText(url);
      avisar("Enlace copiado");
    } catch {
      /* cancelado */
    }
  };

  const reaccionar = (emoji: string) => {
    const id = Date.now() + Math.random();
    setReacciones((r) => [...r, { id, emoji, dx: (Math.random() - 0.5) * 70 }]);
    setTimeout(() => setReacciones((r) => r.filter((x) => x.id !== id)), 2200);
  };

  const enLinea = !!videoId && activo;
  const hora = ahora
    ? ahora.toLocaleTimeString("es-BO", { hour: "2-digit", minute: "2-digit" })
    : "--:--";

  return (
    <main className="min-h-screen">
      <Navbar />

      <section className="live-page">
        {/* ---------- Cabecera ---------- */}
        <div className="live-head">
          <div className="live-title">
            <h1 className="flex items-center gap-3">
              <Radio className="text-[var(--brand-pink)]" size={30} />
              En <span className="text-gradient-brand">Vivo</span>
            </h1>
            <span className={`live-badge ${enLinea ? "" : "live-badge--off"}`}>
              <i />
              {enLinea ? "EN VIVO" : "SIN SEÑAL"}
            </span>
          </div>
          <div className="glass live-clock">
            <Clock size={15} />
            {hora}
          </div>
        </div>

        <div className={`live-layout ${teatro ? "live-layout--theater" : ""}`}>
          {/* ---------- Reproductor ---------- */}
          <div>
            <div className="live-stage">
              {enLinea && <div className="live-glow" />}

              {!listo ? (
                <div className="live-frame skeleton" />
              ) : enLinea ? (
                <div className="live-frame" ref={frameRef}>
                  <iframe
                    ref={iframeRef}
                    src={`https://www.youtube.com/embed/${videoId}?autoplay=1&mute=1&rel=0&modestbranding=1&playsinline=1&enablejsapi=1`}
                    title="Así Es TV en vivo"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
                    allowFullScreen
                  />

                  <AnimatePresence>
                    {silenciado && (
                      <motion.button
                        initial={{ opacity: 0, y: -8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        onClick={alternarSonido}
                        className="live-sound"
                        type="button"
                      >
                        <VolumeX size={16} /> Activar sonido
                      </motion.button>
                    )}
                  </AnimatePresence>

                  <div className="live-reactions">
                    {reacciones.map((r) => (
                      <motion.span
                        key={r.id}
                        initial={{ y: 0, x: 0, opacity: 1, scale: 0.6 }}
                        animate={{ y: -230, x: r.dx, opacity: 0, scale: 1.4 }}
                        transition={{ duration: 2.1, ease: "easeOut" }}
                      >
                        {r.emoji}
                      </motion.span>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="glass live-offline">
                  <WifiOff size={38} className="opacity-60" />
                  <h2>Estamos fuera del aire</h2>
                  <p>La transmisión no está activa en este momento. Vuelve pronto o mira la programación del día.</p>
                </div>
              )}
            </div>

            {/* ---------- Controles ---------- */}
            <div className="glass live-controls">
              {EMOJIS.map((e) => (
                <button
                  key={e}
                  type="button"
                  onClick={() => reaccionar(e)}
                  disabled={!enLinea}
                  className="live-btn live-btn--emoji"
                  aria-label={`Reaccionar ${e}`}
                >
                  {e}
                </button>
              ))}

              <span className="live-spacer" />

              <button
                type="button"
                onClick={alternarSonido}
                disabled={!enLinea}
                className={`live-btn ${!silenciado ? "live-btn--on" : ""}`}
              >
                {silenciado ? <VolumeX size={16} /> : <Volume2 size={16} />}
                <span className="live-btn-text">{silenciado ? "Sin sonido" : "Con sonido"}</span>
              </button>

              <button
                type="button"
                onClick={() => setTeatro(!teatro)}
                className={`live-btn ${teatro ? "live-btn--on" : ""}`}
              >
                <Tv size={16} />
                <span className="live-btn-text">Modo cine</span>
              </button>

              <button type="button" onClick={pantallaCompleta} disabled={!enLinea} className="live-btn">
                <Maximize size={16} />
                <span className="live-btn-text">Pantalla completa</span>
              </button>

              <button type="button" onClick={compartir} className="live-btn">
                <Share2 size={16} />
                <span className="live-btn-text">Compartir</span>
              </button>
            </div>
          </div>

          {/* ---------- Lateral ---------- */}
          <aside className="live-side">
            <div className="glass live-now">
              <div className="live-now-label">
                <span className="live-badge" style={{ padding: "3px 8px", fontSize: "0.6rem" }}>
                  <i /> AHORA
                </span>
                AL AIRE
              </div>

              {actual ? (
                <>
                  <h2 className="live-now-name">{actual.nombre_programa}</h2>
                  <p className="live-now-time">
                    {actual.hora_inicio.slice(0, 5)} – {actual.hora_fin.slice(0, 5)}
                    {actual.descripcion ? ` · ${actual.descripcion}` : ""}
                  </p>
                  <div className="live-progress">
                    <span style={{ width: `${Math.round(progreso * 100)}%` }} />
                  </div>
                  {siguiente && (
                    <div className="live-next">
                      <small>A continuación · {siguiente.hora_inicio.slice(0, 5)}</small>
                      <b>{siguiente.nombre_programa}</b>
                    </div>
                  )}
                </>
              ) : (
                <p className="live-now-time" style={{ marginTop: 12 }}>
                  {programas.length ? "Sin programa en este horario." : "Cargando programación..."}
                </p>
              )}
            </div>

            <div className="live-ad">
              <AdBanner ubicacion="en_vivo_lateral" orientacion="vertical" />
            </div>
          </aside>
        </div>

        {/* ---------- Guía de programación ---------- */}
        {programas.length > 0 && (
          <div className="glass live-guide">
            <div className="guide-head">
              <h2>
                <Tv size={20} className="text-[var(--brand-pink)]" /> Guía de hoy
              </h2>
              <small>{programas.length} programas</small>
            </div>
            <div className="guide-list" ref={listaRef}>
              {programas.map((p, i) => {
                const e = estados[i];
                return (
                  <div
                    key={p.id}
                    data-now={e?.enVivo ? "true" : "false"}
                    className={`guide-row ${e?.enVivo ? "guide-row--now" : ""} ${e?.pasado ? "guide-row--past" : ""}`}
                  >
                    <span className="guide-time">{p.hora_inicio.slice(0, 5)}</span>
                    <span className="guide-name">
                      <b>{p.nombre_programa}</b>
                      {p.descripcion && <small>{p.descripcion}</small>}
                    </span>
                    {e?.enVivo && <span className="guide-tag">AL AIRE</span>}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </section>

      <AnimatePresence>
        {aviso && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="glass live-toast"
          >
            {aviso}
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
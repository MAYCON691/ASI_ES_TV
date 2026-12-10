"use client";

import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence, PanInfo } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { InstagramIcon, FacebookIcon } from "./SocialIcons";
import TikTokIcon from "./TikTokIcon";
import { API_URL } from "@/lib/api";

export interface Persona {
  id: number;
  nombre: string;
  foto: string | null;
  rol: string | null;
  programa: string | null;
  instagram: string | null;
  facebook: string | null;
  tiktok: string | null;
  orden: number;
}

// Cuántas tarjetas a cada lado del centro se muestran (el resto se oculta
// para no recargar el DOM ni la memoria con imágenes fuera de pantalla).
const RANGO_VISIBLE = 3;

export default function RostrosCarousel({ personas }: { personas: Persona[] }) {
  const [index, setIndex] = useState(0);
  const total = personas.length;
  const wheelLock = useRef(false);

  function goTo(i: number) {
    setIndex(Math.max(0, Math.min(total - 1, i)));
  }
  const next = () => goTo(index + 1);
  const prev = () => goTo(index - 1);

  // Navegación por teclado (flechas izquierda/derecha)
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "ArrowRight") next();
      else if (e.key === "ArrowLeft") prev();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index, total]);

  function onWheel(e: React.WheelEvent) {
    if (wheelLock.current) return;
    const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    if (Math.abs(delta) < 12) return;
    wheelLock.current = true;
    if (delta > 0) next();
    else prev();
    setTimeout(() => {
      wheelLock.current = false;
    }, 350);
  }

  function onDragEnd(_: any, info: PanInfo) {
    const UMBRAL = 70;
    if (info.offset.x < -UMBRAL || info.velocity.x < -450) next();
    else if (info.offset.x > UMBRAL || info.velocity.x > 450) prev();
  }

  if (total === 0) return null;

  return (
    <div className="w-full select-none">
      <div
        className="relative mx-auto h-[340px] overflow-hidden sm:h-[420px] md:h-[460px]"
        style={{ perspective: 1200 }}
      >
        <motion.div
          drag="x"
          dragElastic={0.15}
          dragMomentum={false}
          dragConstraints={{ left: 0, right: 0 }}
          onDragEnd={onDragEnd}
          onWheel={onWheel}
          style={{ touchAction: "pan-y" }}
          className="absolute inset-0 cursor-grab active:cursor-grabbing"
        >
          {personas.map((p, i) => {
            const offset = i - index;
            if (Math.abs(offset) > RANGO_VISIBLE) return null;
            const activa = offset === 0;
            const absOffset = Math.abs(offset);

            return (
              <motion.div
                key={p.id}
                onClick={() => !activa && goTo(i)}
                initial={false}
                animate={{
                  x: `calc(-50% + ${offset * 66}%)`,
                  scale: activa ? 1 : Math.max(0.72, 1 - absOffset * 0.14),
                  rotateY: offset * -8,
                  opacity: absOffset > 2 ? 0 : 1,
                  zIndex: 20 - absOffset,
                  filter: activa ? "grayscale(0)" : "grayscale(1) brightness(0.85)",
                }}
                transition={{ type: "spring", stiffness: 260, damping: 30 }}
                className={`absolute left-1/2 top-0 h-full w-[64%] max-w-[300px] overflow-hidden border border-surface-border shadow-2xl sm:w-[48%] md:w-[300px] ${
                  activa ? "cursor-default" : "cursor-pointer"
                }`}
              >
                {p.foto ? (
                  <img
                    src={`${API_URL}${p.foto}`}
                    alt={p.nombre}
                    draggable={false}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-surface text-5xl font-bold opacity-20">
                    {p.nombre.charAt(0)}
                  </div>
                )}

                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/10 to-transparent" />

                <div className="absolute bottom-0 left-0 right-0 p-4">
                  <p className="text-lg font-bold leading-tight text-white sm:text-xl">
                    {p.nombre}
                  </p>
                  {p.rol && (
                    <p className="text-xs italic text-white/80 sm:text-sm">{p.rol}</p>
                  )}

                  <AnimatePresence>
                    {activa && (
                      <motion.div
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 8 }}
                        transition={{ delay: 0.1 }}
                        className="mt-2 flex flex-wrap items-center gap-2"
                      >
                        {p.programa && (
                          <span className="gradient-brand px-2 py-0.5 text-[10px] font-semibold uppercase text-white">
                            {p.programa}
                          </span>
                        )}
                        {p.instagram && (
                          <a
                            href={p.instagram}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            aria-label="Instagram"
                            className="flex h-7 w-7 items-center justify-center border border-white/30 bg-white/10 text-white transition hover:scale-105 hover:bg-white/20"
                          >
                            <InstagramIcon size={13} />
                          </a>
                        )}
                        {p.facebook && (
                          <a
                            href={p.facebook}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            aria-label="Facebook"
                            className="flex h-7 w-7 items-center justify-center border border-white/30 bg-white/10 text-white transition hover:scale-105 hover:bg-white/20"
                          >
                            <FacebookIcon size={13} />
                          </a>
                        )}
                        {p.tiktok && (
                          <a
                            href={p.tiktok}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            aria-label="TikTok"
                            className="flex h-7 w-7 items-center justify-center border border-white/30 bg-white/10 text-white transition hover:scale-105 hover:bg-white/20"
                          >
                            <TikTokIcon size={12} />
                          </a>
                        )}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </motion.div>
            );
          })}
        </motion.div>
      </div>

      {/* Controles */}
      <div className="mt-6 flex items-center justify-center gap-4">
        <button
          onClick={prev}
          disabled={index === 0}
          aria-label="Anterior"
          className="glass flex h-10 w-10 items-center justify-center transition hover:scale-105 disabled:cursor-not-allowed disabled:opacity-30"
        >
          <ChevronLeft size={18} />
        </button>

        <div className="flex items-center gap-1.5">
          {personas.map((p, i) => (
            <button
              key={p.id}
              onClick={() => goTo(i)}
              aria-label={`Ir a ${p.nombre}`}
              className={`h-1.5 transition-all ${
                i === index ? "w-6 gradient-brand-warm" : "w-2 bg-surface-border"
              }`}
            />
          ))}
        </div>

        <button
          onClick={next}
          disabled={index === total - 1}
          aria-label="Siguiente"
          className="glass flex h-10 w-10 items-center justify-center transition hover:scale-105 disabled:cursor-not-allowed disabled:opacity-30"
        >
          <ChevronRight size={18} />
        </button>
      </div>

      <div className="mt-3 flex flex-col items-center gap-1 text-center">
        <p className="text-xs font-semibold tracking-widest opacity-60">
          {String(index + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
        </p>
        <p className="text-[10px] uppercase tracking-widest opacity-40">
          Arrastra · Desliza · Flechas
        </p>
      </div>
    </div>
  );
}

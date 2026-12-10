"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { API_URL } from "@/lib/api";

interface Anuncio {
  id: number;
  nombre_empresa: string;
  imagen: string;
  link_externo: string | null;
}

interface AdBannerProps {
  ubicacion: string;
  orientacion?: "horizontal" | "vertical";
  className?: string;
}

export default function AdBanner({
  ubicacion,
  orientacion = "horizontal",
  className = "",
}: AdBannerProps) {
  const [anuncios, setAnuncios] = useState<Anuncio[]>([]);
  const [indice, setIndice] = useState(0);

  // Carga los anuncios activos de este espacio
  useEffect(() => {
    let cancelado = false;
    fetch(`${API_URL}/api/publicidad.php?ubicacion=${encodeURIComponent(ubicacion)}`)
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => {
        if (!cancelado) {
          setAnuncios(Array.isArray(data) ? data : []);
          setIndice(0);
        }
      })
      .catch(() => {
        if (!cancelado) setAnuncios([]);
      });
    return () => {
      cancelado = true;
    };
  }, [ubicacion]);

  // Rota entre anuncios cada 8 segundos
  useEffect(() => {
    if (anuncios.length <= 1) return;
    const t = setInterval(() => {
      setIndice((i) => (i + 1) % anuncios.length);
    }, 8000);
    return () => clearInterval(t);
  }, [anuncios.length]);

  if (anuncios.length === 0) return null;

  const anuncio = anuncios[indice] ?? anuncios[0];

  const dimensiones =
    orientacion === "vertical"
      ? "w-full max-w-[300px] h-[600px]"
      : "w-full h-40 md:h-56";

  const contenido = (
    <div
      className={`relative ${dimensiones} overflow-hidden border border-[var(--surface-border)]`}
    >
      <AnimatePresence mode="wait">
        <motion.div
          key={anuncio.id}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.5 }}
          className="absolute inset-0"
        >
          {/* <img> normal: funciona con GIF animados y con el backend en otro dominio */}
          <img
            src={`${API_URL}${anuncio.imagen}`}
            alt={anuncio.nombre_empresa}
            draggable={false}
            className="h-full w-full object-cover"
          />
        </motion.div>
      </AnimatePresence>

      <span className="absolute left-1 top-1 bg-black/50 px-1.5 py-0.5 text-[9px] uppercase tracking-wider text-white">
        Publicidad
      </span>

      {anuncios.length > 1 && (
        <div className="absolute bottom-2 left-1/2 flex -translate-x-1/2 gap-1">
          {anuncios.map((a, i) => (
            <span
              key={a.id}
              className={`h-1 transition-all ${
                i === indice ? "w-4 bg-white" : "w-1.5 bg-white/50"
              }`}
            />
          ))}
        </div>
      )}
    </div>
  );

  return (
    <div className={className}>
      {anuncio.link_externo ? (
        <a href={anuncio.link_externo} target="_blank" rel="noopener noreferrer">
          {contenido}
        </a>
      ) : (
        contenido
      )}
    </div>
  );
}
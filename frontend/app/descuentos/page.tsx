"use client";

import { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Percent,
  ExternalLink,
  Search,
  ChevronLeft,
  ChevronRight,
  X,
  Sparkles,
  Store,
  ArrowRight,
} from "lucide-react";
import Navbar from "@/components/Navbar";
import { API_URL, apiFetch } from "@/lib/api";

interface Descuento {
  id: number;
  nombre_empresa: string;
  descuento: string;
  categoria: string | null;
  descripcion: string | null;
  imagen: string;
  link_externo: string | null;
}

export default function DescuentosPage() {
  const [descuentos, setDescuentos] = useState<Descuento[]>([]);
  const [categoriaActiva, setCategoriaActiva] = useState<string | null>(null);
  const [busqueda, setBusqueda] = useState("");
  const [loading, setLoading] = useState(true);
  const [spotIdx, setSpotIdx] = useState(0);
  const [pausado, setPausado] = useState(false);
  const [abierto, setAbierto] = useState<Descuento | null>(null);

  useEffect(() => {
    apiFetch("/api/descuentos.php")
      .then((d) => setDescuentos(Array.isArray(d) ? d : []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const categorias = useMemo(() => {
    const mapa = new Map<string, number>();
    descuentos.forEach((d) => {
      if (d.categoria) mapa.set(d.categoria, (mapa.get(d.categoria) || 0) + 1);
    });
    return Array.from(mapa.entries());
  }, [descuentos]);

  const empresas = useMemo(
    () => new Set(descuentos.map((d) => d.nombre_empresa)).size,
    [descuentos]
  );

  const filtrados = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    return descuentos.filter((d) => {
      if (categoriaActiva && d.categoria !== categoriaActiva) return false;
      if (!q) return true;
      return [d.nombre_empresa, d.descripcion, d.descuento, d.categoria]
        .filter(Boolean)
        .some((t) => String(t).toLowerCase().includes(q));
    });
  }, [descuentos, categoriaActiva, busqueda]);

  const destacados = useMemo(() => descuentos.slice(0, 6), [descuentos]);
  const actual = destacados.length ? destacados[spotIdx % destacados.length] : null;

  // Rotación automática del destacado
  useEffect(() => {
    if (destacados.length <= 1 || pausado) return;
    const t = setInterval(() => setSpotIdx((i) => (i + 1) % destacados.length), 6500);
    return () => clearInterval(t);
  }, [destacados.length, pausado]);

  // Esc cierra y se bloquea el scroll mientras está abierto el detalle
  useEffect(() => {
    if (!abierto) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setAbierto(null);
    window.addEventListener("keydown", onKey);
    const previo = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = previo;
    };
  }, [abierto]);

  const siguiente = () => setSpotIdx((i) => (i + 1) % destacados.length);
  const anterior = () => setSpotIdx((i) => (i - 1 + destacados.length) % destacados.length);

  return (
    <main>
      <Navbar isLive={false} />

      {/* ================= HERO ================= */}
      <section className="ahorro-hero">
        <div className="ahorro-orb ahorro-orb--1" />
        <div className="ahorro-orb ahorro-orb--2" />
        <div className="ahorro-orb ahorro-orb--3" />

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="ahorro-hero-inner"
        >
          <span className="glass ahorro-kicker">
            <Sparkles size={14} /> Beneficios exclusivos
          </span>
          <h1>
            Así es <span className="text-gradient-warm">Ahorro</span>
          </h1>
          <p>
            Promociones y descuentos de los negocios aliados de Así Es TV. Elige, muestra y ahorra.
          </p>

          <label className="glass ahorro-search">
            <Search size={18} className="opacity-60" />
            <input
              type="text"
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              placeholder="Busca un negocio, categoría u oferta..."
              aria-label="Buscar descuentos"
            />
          </label>

          {descuentos.length > 0 && (
            <div className="ahorro-stats">
              <div>
                <b>{descuentos.length}</b>
                <small>Ofertas</small>
              </div>
              <div>
                <b>{empresas}</b>
                <small>Aliados</small>
              </div>
              <div>
                <b>{categorias.length}</b>
                <small>Categorías</small>
              </div>
            </div>
          )}
        </motion.div>
      </section>

      {/* ================= DESTACADO ================= */}
      {actual && (
        <section
          className="ahorro-spot"
          onMouseEnter={() => setPausado(true)}
          onMouseLeave={() => setPausado(false)}
        >
          <div className="glass ahorro-spot-card">
            <AnimatePresence mode="wait">
              <motion.div
                key={actual.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.4 }}
                className="ahorro-spot-slide"
              >
                <img className="ahorro-spot-bg" src={`${API_URL}${actual.imagen}`} alt="" aria-hidden />
                <div className="ahorro-spot-veil" />

                <div className="ahorro-spot-img">
                  <img src={`${API_URL}${actual.imagen}`} alt={actual.nombre_empresa} />
                </div>

                <div className="ahorro-spot-info">
                  {actual.categoria && <span className="ahorro-spot-cat">{actual.categoria}</span>}
                  <div className="ahorro-big text-gradient-warm">{actual.descuento}</div>
                  <h2>{actual.nombre_empresa}</h2>
                  {actual.descripcion && <p>{actual.descripcion}</p>}
                  <button type="button" onClick={() => setAbierto(actual)} className="ahorro-cta">
                    Ver oferta <ArrowRight size={16} />
                  </button>
                </div>
              </motion.div>
            </AnimatePresence>

            {destacados.length > 1 && (
              <div className="ahorro-spot-nav">
                <div className="ahorro-dots">
                  {destacados.map((d, i) => (
                    <button
                      key={d.id}
                      type="button"
                      data-on={i === spotIdx % destacados.length}
                      onClick={() => setSpotIdx(i)}
                      aria-label={`Ir a ${d.nombre_empresa}`}
                    />
                  ))}
                </div>
                <button type="button" onClick={anterior} className="ahorro-arrow" aria-label="Anterior">
                  <ChevronLeft size={18} />
                </button>
                <button type="button" onClick={siguiente} className="ahorro-arrow" aria-label="Siguiente">
                  <ChevronRight size={18} />
                </button>
              </div>
            )}
          </div>
        </section>
      )}

      {/* ================= TODAS LAS OFERTAS ================= */}
      <section className="ahorro-section">
        <div className="ahorro-section-head">
          <h2>Todas las ofertas</h2>
          <p>{filtrados.length} {filtrados.length === 1 ? "descuento disponible" : "descuentos disponibles"}</p>
        </div>

        {categorias.length > 0 && (
          <div className="ahorro-chips">
            <button
              type="button"
              onClick={() => setCategoriaActiva(null)}
              className={`ahorro-chip ${categoriaActiva === null ? "ahorro-chip--on" : ""}`}
            >
              Todas <small>{descuentos.length}</small>
            </button>
            {categorias.map(([c, n]) => (
              <button
                key={c}
                type="button"
                onClick={() => setCategoriaActiva(c)}
                className={`ahorro-chip ${categoriaActiva === c ? "ahorro-chip--on" : ""}`}
              >
                {c} <small>{n}</small>
              </button>
            ))}
          </div>
        )}

        {loading ? (
          <div className="ahorro-grid">
            {[0, 1, 2].map((i) => (
              <div key={i} className="skeleton" style={{ height: 320, borderRadius: 20 }} />
            ))}
          </div>
        ) : filtrados.length === 0 ? (
          <div className="glass ahorro-empty">
            <Store size={38} />
            <p>
              {descuentos.length === 0
                ? "Pronto tendremos nuevas ofertas de nuestros aliados."
                : "No encontramos descuentos con ese filtro."}
            </p>
          </div>
        ) : (
          <div className="ahorro-grid">
            {filtrados.map((d, i) => (
              <motion.div
                key={d.id}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{ duration: 0.45, delay: (i % 6) * 0.05 }}
                role="button"
                tabIndex={0}
                onClick={() => setAbierto(d)}
                onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && setAbierto(d)}
                className="glass ahorro-card"
              >
                <div className="ahorro-card-media">
                  <img src={`${API_URL}${d.imagen}`} alt={d.nombre_empresa} />
                  <span className="ahorro-badge">{d.descuento}</span>
                  {d.categoria && <span className="ahorro-tag">{d.categoria}</span>}
                </div>
                <div className="ahorro-card-body">
                  <h3>{d.nombre_empresa}</h3>
                  {d.descripcion && <p>{d.descripcion}</p>}
                  <span className="ahorro-more">
                    Ver detalle <ArrowRight size={14} />
                  </span>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </section>

      {/* ================= DETALLE ================= */}
      <AnimatePresence>
        {abierto && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="ahorro-overlay"
            onClick={() => setAbierto(null)}
          >
            <motion.div
              initial={{ opacity: 0, y: 30, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.97 }}
              transition={{ type: "spring", stiffness: 300, damping: 28 }}
              className="glass ahorro-modal"
              onClick={(e) => e.stopPropagation()}
              role="dialog"
              aria-modal="true"
              aria-label={abierto.nombre_empresa}
            >
              <button
                type="button"
                onClick={() => setAbierto(null)}
                className="ahorro-modal-close"
                aria-label="Cerrar"
              >
                <X size={18} />
              </button>

              <div style={{ position: "relative" }}>
                <img
                  className="ahorro-modal-img"
                  src={`${API_URL}${abierto.imagen}`}
                  alt={abierto.nombre_empresa}
                />
                <span className="ahorro-badge" style={{ fontSize: "1.1rem" }}>
                  {abierto.descuento}
                </span>
              </div>

              <div className="ahorro-modal-body">
                {abierto.categoria && (
                  <span className="ahorro-spot-cat">{abierto.categoria}</span>
                )}
                <h2>{abierto.nombre_empresa}</h2>
                {abierto.descripcion && <p>{abierto.descripcion}</p>}
                {abierto.link_externo ? (
                  <a
                    href={abierto.link_externo}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="ahorro-cta"
                  >
                    Ir a la oferta <ExternalLink size={16} />
                  </a>
                ) : (
                  <p style={{ fontSize: "0.8rem", opacity: 0.6 }}>
                    <Percent size={13} style={{ display: "inline", marginRight: 4 }} />
                    Muestra este descuento en el local del aliado.
                  </p>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
"use client";

import { useEffect, useState } from "react";
import Navbar from "@/components/Navbar";
import NoticiaCard from "@/components/NoticiaCard";
import CotizacionDolar from "@/components/CotizacionDolar";
import { apiFetch } from "@/lib/api";

export default function NoticiasPage() {
  const [noticias, setNoticias] = useState<any[]>([]);
  const [categorias, setCategorias] = useState<any[]>([]);
  const [categoriaActiva, setCategoriaActiva] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch("/api/categorias.php").then(setCategorias).catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    const query = categoriaActiva ? `?categoria=${categoriaActiva}` : "";
    apiFetch(`/api/noticias.php${query}`)
      .then(setNoticias)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [categoriaActiva]);

  const destacada = noticias.find((n) => n.destacada == 1) || noticias[0];
  const resto = noticias.filter((n) => n.id !== destacada?.id);

  return (
    <main>
      <Navbar isLive={false} />

      <section className="mx-auto max-w-6xl px-6 py-10">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <h1 className="text-3xl font-extrabold">Noticias</h1>
          <CotizacionDolar />
        </div>

        <div className="mb-8 flex flex-wrap gap-2">
          <button
            onClick={() => setCategoriaActiva(null)}
            className={`px-4 py-2 text-sm font-medium transition ${
              categoriaActiva === null ? "gradient-brand text-white" : "glass"
            }`}
          >
            Todas
          </button>
          {categorias.map((c) => (
            <button
              key={c.id}
              onClick={() => setCategoriaActiva(c.slug)}
              className={`px-4 py-2 text-sm font-medium transition ${
                categoriaActiva === c.slug ? "gradient-brand text-white" : "glass"
              }`}
            >
              {c.nombre}
            </button>
          ))}
        </div>

        {loading ? (
          <p className="opacity-60">Cargando noticias...</p>
        ) : noticias.length === 0 ? (
          <div className="glass p-10 text-center opacity-60">
            No hay noticias en esta categoría todavía.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {destacada && <NoticiaCard noticia={destacada} destacada />}
            {resto.map((n) => (
              <NoticiaCard key={n.id} noticia={n} />
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
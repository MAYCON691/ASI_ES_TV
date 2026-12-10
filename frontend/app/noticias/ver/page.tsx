"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import Navbar from "@/components/Navbar";
import { apiFetch, API_URL } from "@/lib/api";

function getYoutubeEmbedUrl(url: string) {
  const match = url.match(/(?:youtu\.be\/|v=|embed\/)([a-zA-Z0-9_-]{11})/);
  return match ? `https://www.youtube.com/embed/${match[1]}` : null;
}

function NoticiaDetalle() {
  const id = useSearchParams().get("id");
  const [noticia, setNoticia] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) {
      setLoading(false);
      return;
    }
    apiFetch(`/api/noticias.php?id=${id}`)
      .then(setNoticia)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [id]);

  return (
    <main>
      <Navbar isLive={false} />

      <article className="mx-auto max-w-3xl px-6 py-10">
        <Link href="/noticias" className="glass mb-6 inline-flex items-center gap-2 px-4 py-2 text-sm font-medium">
          <ArrowLeft size={16} />
          Volver a Noticias
        </Link>

        {loading ? (
          <p className="opacity-60">Cargando...</p>
        ) : !noticia ? (
          <p className="opacity-60">No se encontró la noticia.</p>
        ) : (
          <>
            {noticia.categoria_nombre && (
              <span className="gradient-brand mb-3 inline-block px-3 py-1 text-xs font-semibold uppercase text-white">
                {noticia.categoria_nombre}
              </span>
            )}
            <h1 className="text-3xl font-extrabold leading-tight sm:text-4xl">{noticia.titulo}</h1>
            <p className="mt-2 text-sm opacity-60">
              {noticia.autor ? `Por ${noticia.autor} · ` : ""}
              {new Date(noticia.fecha_publicacion).toLocaleDateString("es-BO", {
                day: "numeric",
                month: "long",
                year: "numeric",
              })}
            </p>

            {noticia.imagen_portada && (
              <img
                src={`${API_URL}${noticia.imagen_portada}`}
                alt={noticia.titulo}
                className="my-6 h-80 w-full object-cover"
              />
            )}

            {noticia.video_youtube_url && getYoutubeEmbedUrl(noticia.video_youtube_url) && (
              <div className="my-6 aspect-video w-full overflow-hidden">
                <iframe
                  src={getYoutubeEmbedUrl(noticia.video_youtube_url)!}
                  className="h-full w-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
            )}

            <div className="whitespace-pre-line text-base leading-relaxed opacity-90">
              {noticia.contenido}
            </div>
          </>
        )}
      </article>
    </main>
  );
}

export default function NoticiaDetallePage() {
  return (
    <Suspense fallback={<main><p className="p-10 opacity-60">Cargando...</p></main>}>
      <NoticiaDetalle />
    </Suspense>
  );
}
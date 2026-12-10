import Link from "next/link";
import { API_URL } from "@/lib/api";

export default function NoticiaCard({ noticia, destacada = false }: { noticia: any; destacada?: boolean }) {
  return (
    <Link
      href={`/noticias/ver/?id=${noticia.id}`}
      className={`glass group flex flex-col overflow-hidden transition hover:-translate-y-1 ${
        destacada ? "sm:col-span-2 sm:row-span-2" : ""
      }`}
    >
      {noticia.imagen_portada && (
        <div className="relative overflow-hidden">
          <img
            src={`${API_URL}${noticia.imagen_portada}`}
            alt={noticia.titulo}
            className={`w-full object-cover transition duration-300 group-hover:scale-105 ${
              destacada ? "h-64 sm:h-80" : "h-40"
            }`}
          />
          {noticia.categoria_nombre && (
            <span className="gradient-brand absolute left-3 top-3 px-3 py-1 text-xs font-semibold uppercase text-white">
              {noticia.categoria_nombre}
            </span>
          )}
        </div>
      )}
      <div className="flex flex-1 flex-col gap-2 p-4">
        <h3 className={`font-bold leading-snug ${destacada ? "text-2xl" : "text-base"}`}>
          {noticia.titulo}
        </h3>
        {noticia.resumen && (
          <p className={`opacity-70 ${destacada ? "text-sm" : "text-xs"} line-clamp-2`}>
            {noticia.resumen}
          </p>
        )}
        <p className="mt-auto text-xs opacity-50">
          {noticia.autor ? `${noticia.autor} · ` : ""}
          {new Date(noticia.fecha_publicacion).toLocaleDateString("es-BO", { day: "numeric", month: "short", year: "numeric" })}
        </p>
      </div>
    </Link>
  );
}
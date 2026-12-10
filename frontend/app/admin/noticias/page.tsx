"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Plus, Pencil, Trash2, ArrowLeft, Star } from "lucide-react";
import { apiFetch, API_URL } from "@/lib/api";

export default function AdminNoticiasPage() {
  const router = useRouter();
  const [noticias, setNoticias] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("admin_token");
    if (!token) {
      router.push("/login");
      return;
    }
    cargarNoticias();
  }, []);

  async function cargarNoticias() {
    setLoading(true);
    try {
      const data = await apiFetch("/api/noticias.php");
      setNoticias(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  async function eliminarNoticia(id: number) {
    if (!confirm("¿Seguro que quieres eliminar esta noticia?")) return;
    try {
      await apiFetch(`/api/noticias.php?id=${id}`, { method: "DELETE" });
      setNoticias((prev) => prev.filter((n) => n.id !== id));
    } catch (err: any) {
      alert(err.message);
    }
  }

  return (
    <main className="mx-auto max-w-5xl px-6 py-12">
      <div className="mb-8 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link href="/admin" className="glass flex h-9 w-9 items-center justify-center rounded-none">
            <ArrowLeft size={16} />
          </Link>
          <div>
            <h1 className="text-2xl font-bold">Noticias</h1>
            <p className="text-sm opacity-60">Publica y administra las noticias del canal</p>
          </div>
        </div>
        <Link
          href="/admin/noticias/nueva"
          className="gradient-brand flex items-center gap-2 rounded-none px-5 py-2.5 text-sm font-semibold text-white shadow-lg transition hover:scale-105"
        >
          <Plus size={16} />
          Nueva noticia
        </Link>
      </div>

      {loading ? (
        <p className="opacity-60">Cargando...</p>
      ) : noticias.length === 0 ? (
        <div className="glass rounded-nonexl p-10 text-center opacity-60">
          Todavía no hay noticias publicadas.
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {noticias.map((n, i) => (
            <motion.div
              key={n.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.03 }}
              className="glass flex items-center gap-4 rounded-nonexl p-4"
            >
              {n.imagen_portada && (
                <img
                  src={`${API_URL}${n.imagen_portada}`}
                  alt={n.titulo}
                  className="h-16 w-16 rounded-none object-cover"
                />
              )}
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <h3 className="font-semibold">{n.titulo}</h3>
                  {n.destacada == 1 && <Star size={14} className="text-brand-orange" fill="currentColor" />}
                </div>
                <p className="text-sm opacity-60">
                  {n.categoria_nombre || "Sin categoría"} · {new Date(n.fecha_publicacion).toLocaleDateString("es-BO")}
                </p>
              </div>
              <button
                onClick={() => eliminarNoticia(n.id)}
                className="glass flex h-9 w-9 items-center justify-center rounded-none text-brand-red transition hover:scale-105"
              >
                <Trash2 size={14} />
              </button>
            </motion.div>
          ))}
        </div>
      )}
    </main>
  );
}
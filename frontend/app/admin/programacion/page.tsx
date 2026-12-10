"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Plus, Trash2, ArrowLeft, Clock } from "lucide-react";
import { apiFetch } from "@/lib/api";

export default function AdminProgramacionPage() {
  const router = useRouter();
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("admin_token");
    if (!token) {
      router.push("/login");
      return;
    }
    cargar();
  }, []);

  async function cargar() {
    setLoading(true);
    try {
      const data = await apiFetch("/api/programacion.php");
      setItems(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  async function eliminar(id: number) {
    if (!confirm("¿Eliminar este bloque de la programación?")) return;
    try {
      await apiFetch(`/api/programacion.php?id=${id}`, { method: "DELETE" });
      setItems((prev) => prev.filter((p) => p.id !== id));
    } catch (err: any) {
      alert(err.message);
    }
  }

  return (
    <main className="mx-auto max-w-4xl px-6 py-12">
      <div className="mb-8 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link href="/admin" className="glass flex h-9 w-9 items-center justify-center">
            <ArrowLeft size={16} />
          </Link>
          <div>
            <h1 className="text-2xl font-bold">Programación</h1>
            <p className="text-sm opacity-60">Arma la grilla de horarios del canal</p>
          </div>
        </div>
        <Link
          href="/admin/programacion/nueva"
          className="gradient-brand flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white shadow-lg transition hover:scale-105"
        >
          <Plus size={16} />
          Nuevo bloque
        </Link>
      </div>

      {loading ? (
        <p className="opacity-60">Cargando...</p>
      ) : items.length === 0 ? (
        <div className="glass p-10 text-center opacity-60">Todavía no hay programación cargada.</div>
      ) : (
        <div className="flex flex-col gap-3">
          {items.map((p, i) => (
            <motion.div
              key={p.id}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.03 }}
              className="glass flex items-center gap-4 p-4"
            >
              <span className="gradient-brand flex h-11 w-11 shrink-0 items-center justify-center text-white">
                <Clock size={18} />
              </span>
              <div className="flex-1">
                <h3 className="font-semibold">{p.nombre_programa}</h3>
                <p className="text-sm opacity-60">
                  {p.hora_inicio.slice(0, 5)} - {p.hora_fin.slice(0, 5)}
                  {p.descripcion ? ` · ${p.descripcion}` : ""}
                </p>
              </div>
              <button
                onClick={() => eliminar(p.id)}
                className="glass flex h-9 w-9 items-center justify-center text-brand-red transition hover:scale-105"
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
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { motion } from "framer-motion";
import { Plus, Trash2, ArrowLeft, Percent } from "lucide-react";
import { API_URL, apiFetch } from "@/lib/api";

interface Descuento {
  id: number;
  nombre_empresa: string;
  descuento: string;
  categoria: string | null;
  imagen: string;
  activo: number;
}

export default function AdminDescuentosPage() {
  const router = useRouter();
  const [descuentos, setDescuentos] = useState<Descuento[]>([]);
  const [cargando, setCargando] = useState(true);

  const cargar = () => {
    setCargando(true);
    fetch(`${API_URL}/api/descuentos.php?todos=1`)
      .then((res) => res.json())
      .then((data) => setDescuentos(Array.isArray(data) ? data : []))
      .finally(() => setCargando(false));
  };

  useEffect(() => {
    const token = localStorage.getItem("admin_token");
    if (!token) {
      router.push("/login");
      return;
    }
    cargar();
  }, [router]);

  const eliminar = async (id: number) => {
    if (!confirm("¿Eliminar este descuento?")) return;
    try {
      await apiFetch(`/api/descuentos.php?id=${id}`, { method: "DELETE" });
      setDescuentos((prev) => prev.filter((d) => d.id !== id));
    } catch (err: any) {
      alert(err.message);
    }
  };

  return (
    <main className="mx-auto max-w-5xl px-6 py-12">
      <div className="mb-8 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link href="/admin" className="glass flex h-9 w-9 items-center justify-center">
            <ArrowLeft size={16} />
          </Link>
          <div>
            <h1 className="text-2xl font-bold">Descuentos</h1>
            <p className="text-sm opacity-60">Carga las promociones y descuentos de tus aliados</p>
          </div>
        </div>
        <Link
          href="/admin/descuentos/nueva"
          className="gradient-brand flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white shadow-lg transition hover:scale-105"
        >
          <Plus size={16} />
          Nuevo descuento
        </Link>
      </div>

      {cargando ? (
        <p className="opacity-60">Cargando...</p>
      ) : descuentos.length === 0 ? (
        <div className="glass p-10 text-center opacity-60">Todavía no hay descuentos cargados.</div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {descuentos.map((d, i) => (
            <motion.div
              key={d.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.03 }}
              className="glass flex items-center gap-4 p-4"
            >
              <div className="relative h-16 w-16 shrink-0 overflow-hidden border border-surface-border">
                {d.imagen ? (
                  <Image src={`${API_URL}${d.imagen}`} alt={d.nombre_empresa} fill className="object-cover" unoptimized />
                ) : (
                  <div className="flex h-full w-full items-center justify-center opacity-30">
                    <Percent size={20} />
                  </div>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs uppercase tracking-wider opacity-50">
                  {d.categoria || "General"}
                </p>
                <p className="truncate font-semibold">{d.nombre_empresa}</p>
                <div className="mt-1 flex items-center gap-2">
                  <span className="gradient-brand-warm px-2 py-0.5 text-[10px] font-bold text-white">
                    {d.descuento}
                  </span>
                  <span
                    className={`text-[10px] px-2 py-0.5 ${
                      d.activo ? "bg-green-500/20 text-green-500" : "bg-gray-500/20 text-gray-400"
                    }`}
                  >
                    {d.activo ? "Activo" : "Inactivo"}
                  </span>
                </div>
              </div>
              <button
                onClick={() => eliminar(d.id)}
                className="glass flex h-9 w-9 shrink-0 items-center justify-center text-brand-red transition hover:scale-105"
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

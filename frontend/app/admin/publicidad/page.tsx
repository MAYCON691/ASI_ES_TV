"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Plus, Trash2, ArrowLeft, Eye, EyeOff } from "lucide-react";
import { API_URL, apiFetch } from "@/lib/api";
import { SLOTS_PUBLICIDAD } from "@/lib/publicidadSlots";

interface Anuncio {
  id: number;
  nombre_empresa: string;
  ubicacion: string;
  etiqueta: string | null;
  imagen: string;
  destacada: number;
  link_externo: string | null;
  activo: number;
  orden: number;
}

export default function AdminPublicidadPage() {
  const router = useRouter();
  const [anuncios, setAnuncios] = useState<Anuncio[]>([]);
  const [cargando, setCargando] = useState(true);

  const cargar = () => {
    fetch(`${API_URL}/api/publicidad.php`)
      .then((res) => res.json())
      .then((data) => setAnuncios(Array.isArray(data) ? data : []))
      .catch(() => setAnuncios([]))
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
    if (!confirm("¿Eliminar este anuncio?")) return;
    try {
      await apiFetch(`/api/publicidad.php?id=${id}`, { method: "DELETE" });
      cargar();
    } catch {
      alert("No se pudo eliminar el anuncio");
    }
  };

  const alternarActivo = async (a: Anuncio) => {
    try {
      await apiFetch("/api/publicidad.php", {
        method: "PUT",
        body: JSON.stringify({ ...a, activo: a.activo ? 0 : 1 }),
      });
      cargar();
    } catch {
      alert("No se pudo cambiar el estado");
    }
  };

  const nombreSlot = (valor: string) =>
    SLOTS_PUBLICIDAD.find((s) => s.valor === valor)?.etiqueta || valor;

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <div className="mb-8 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link href="/admin" className="text-foreground/50 hover:text-foreground">
            <ArrowLeft className="h-5 w-5" />
          </Link>
          <h1 className="text-2xl font-bold">Publicidad</h1>
        </div>
        <Link
          href="/admin/publicidad/nueva"
          className="gradient-brand flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white"
        >
          <Plus className="h-4 w-4" /> Nueva publicidad
        </Link>
      </div>

      {cargando ? (
        <p className="text-foreground/50">Cargando...</p>
      ) : anuncios.length === 0 ? (
        <p className="text-foreground/50">Todavía no hay anuncios cargados.</p>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {anuncios.map((a) => (
            <div key={a.id} className="glass flex gap-4 p-4">
              <div className="relative h-24 w-24 shrink-0 overflow-hidden border border-[var(--surface-border)]">
                <img
                  src={`${API_URL}${a.imagen}`}
                  alt={a.nombre_empresa}
                  className="h-full w-full object-cover"
                />
              </div>

              <div className="min-w-0 flex-1">
                <p className="text-xs uppercase tracking-wider text-foreground/50">
                  {nombreSlot(a.ubicacion)}
                </p>
                <p className="truncate font-semibold">{a.nombre_empresa}</p>
                <span
                  className={`mt-1 inline-block px-2 py-0.5 text-[10px] ${
                    a.activo
                      ? "bg-green-500/20 text-green-500"
                      : "bg-gray-500/20 text-gray-400"
                  }`}
                >
                  {a.activo ? "Activo" : "Inactivo"}
                </span>
              </div>

              <div className="flex flex-col gap-2 self-start">
                <button
                  onClick={() => alternarActivo(a)}
                  aria-label={a.activo ? "Desactivar" : "Activar"}
                  title={a.activo ? "Desactivar" : "Activar"}
                  className="text-foreground/40 transition-colors hover:text-foreground"
                >
                  {a.activo ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
                </button>
                <button
                  onClick={() => eliminar(a.id)}
                  aria-label="Eliminar"
                  title="Eliminar"
                  className="text-foreground/30 transition-colors hover:text-red-500"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
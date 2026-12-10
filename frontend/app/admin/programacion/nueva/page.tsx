"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Save } from "lucide-react";
import { apiFetch } from "@/lib/api";

export default function NuevoBloquePage() {
  const router = useRouter();
  const [nombrePrograma, setNombrePrograma] = useState("");
  const [horaInicio, setHoraInicio] = useState("");
  const [horaFin, setHoraFin] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setGuardando(true);

    try {
      await apiFetch("/api/programacion.php", {
        method: "POST",
        body: JSON.stringify({
          hora_inicio: horaInicio,
          hora_fin: horaFin,
          nombre_programa: nombrePrograma,
          descripcion,
        }),
      });
      router.push("/admin/programacion");
    } catch (err: any) {
      setError(err.message);
    } finally {
      setGuardando(false);
    }
  }

  return (
    <main className="mx-auto max-w-xl px-6 py-12">
      <div className="mb-8 flex items-center gap-3">
        <Link href="/admin/programacion" className="glass flex h-9 w-9 items-center justify-center">
          <ArrowLeft size={16} />
        </Link>
        <h1 className="text-2xl font-bold">Nuevo bloque de programación</h1>
      </div>

      <form onSubmit={handleSubmit} className="glass flex flex-col gap-5 p-6">
        <div>
          <label className="mb-1 block text-sm font-medium opacity-70">Nombre del programa</label>
          <input
            type="text"
            value={nombrePrograma}
            onChange={(e) => setNombrePrograma(e.target.value)}
            required
            className="glass w-full px-4 py-2.5 text-sm outline-none"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="mb-1 block text-sm font-medium opacity-70">Hora de inicio</label>
            <input
              type="time"
              value={horaInicio}
              onChange={(e) => setHoraInicio(e.target.value)}
              required
              className="glass w-full px-4 py-2.5 text-sm outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium opacity-70">Hora de fin</label>
            <input
              type="time"
              value={horaFin}
              onChange={(e) => setHoraFin(e.target.value)}
              required
              className="glass w-full px-4 py-2.5 text-sm outline-none"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium opacity-70">Descripción (opcional)</label>
          <input
            type="text"
            value={descripcion}
            onChange={(e) => setDescripcion(e.target.value)}
            placeholder="Ej: Hora tentativa"
            className="glass w-full px-4 py-2.5 text-sm outline-none"
          />
        </div>

        {error && <p className="bg-brand-red/10 px-3 py-2 text-center text-sm text-brand-red">{error}</p>}

        <button
          type="submit"
          disabled={guardando}
          className="gradient-brand flex items-center justify-center gap-2 py-3 text-sm font-semibold text-white shadow-lg transition disabled:opacity-60"
        >
          <Save size={16} />
          {guardando ? "Guardando..." : "Guardar bloque"}
        </button>
      </form>
    </main>
  );
}
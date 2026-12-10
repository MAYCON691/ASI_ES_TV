"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Upload } from "lucide-react";
import { apiFetch, apiUpload } from "@/lib/api";
import { SLOTS_PUBLICIDAD, SlotPublicidad } from "@/lib/publicidadSlots";

export default function NuevaPublicidadPage() {
  const router = useRouter();
  const [nombreEmpresa, setNombreEmpresa] = useState("");
  const [ubicacion, setUbicacion] = useState<SlotPublicidad>(SLOTS_PUBLICIDAD[0].valor);
  const [linkExterno, setLinkExterno] = useState("");
  const [activo, setActivo] = useState(true);
  const [archivo, setArchivo] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [guardando, setGuardando] = useState(false);

  const manejarArchivo = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setArchivo(file);
    setPreview(URL.createObjectURL(file));
  };

  const guardar = async () => {
    if (!archivo || !nombreEmpresa) {
      alert("Completa el nombre y sube una imagen");
      return;
    }
    setGuardando(true);
    try {
      const formData = new FormData();
      formData.append("imagen", archivo);

      const resultadoSubida = await apiUpload("/api/upload.php", formData);
      const ruta = resultadoSubida.url;

      if (!ruta) {
        console.error("Respuesta de upload.php:", resultadoSubida);
        throw new Error("No se pudo obtener la ruta de la imagen subida");
      }

      await apiFetch("/api/publicidad.php", {
        method: "POST",
        body: JSON.stringify({
          nombre_empresa: nombreEmpresa,
          ubicacion,
          imagen: ruta,
          link_externo: linkExterno || null,
          activo: activo ? 1 : 0,
          orden: 0,
        }),
      });

      router.push("/admin/publicidad");
    } catch (err) {
      alert("Ocurrió un error al guardar");
    } finally {
      setGuardando(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-10">
      <div className="flex items-center gap-3 mb-8">
        <Link href="/admin/publicidad" className="text-foreground/50 hover:text-foreground">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <h1 className="text-2xl font-bold">Nueva publicidad</h1>
      </div>

      <div className="glass p-6 space-y-5">
        <div>
          <label className="text-sm font-semibold block mb-1">Espacio publicitario</label>
          <select
            value={ubicacion}
            onChange={(e) => setUbicacion(e.target.value as SlotPublicidad)}
            className="w-full border border-[var(--surface-border)] bg-transparent px-3 py-2"
          >
            {SLOTS_PUBLICIDAD.map((s) => (
              <option key={s.valor} value={s.valor}>
                {s.etiqueta}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="text-sm font-semibold block mb-1">Nombre del anunciante</label>
          <input
            type="text"
            value={nombreEmpresa}
            onChange={(e) => setNombreEmpresa(e.target.value)}
            className="w-full border border-[var(--surface-border)] bg-transparent px-3 py-2"
            placeholder="Ej: Farmacia Central"
          />
        </div>

        <div>
          <label className="text-sm font-semibold block mb-1">Link externo (opcional)</label>
          <input
            type="text"
            value={linkExterno}
            onChange={(e) => setLinkExterno(e.target.value)}
            className="w-full border border-[var(--surface-border)] bg-transparent px-3 py-2"
            placeholder="https://..."
          />
        </div>

        <div>
          <label className="text-sm font-semibold block mb-1">Imagen o GIF</label>
          <label className="flex items-center gap-2 border border-dashed border-[var(--surface-border)] px-3 py-4 cursor-pointer hover:bg-white/5 transition-colors">
            <Upload className="w-4 h-4" />
            <span className="text-sm text-foreground/60">
              {archivo ? archivo.name : "Seleccionar archivo"}
            </span>
            <input type="file" accept="image/*,.gif" onChange={manejarArchivo} className="hidden" />
          </label>
          {preview && (
            <img src={preview} alt="preview" className="mt-3 max-h-48 border border-[var(--surface-border)]" />
          )}
        </div>

        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={activo} onChange={(e) => setActivo(e.target.checked)} />
          Activo (visible en el sitio)
        </label>

        <button
          onClick={guardar}
          disabled={guardando}
          className="gradient-brand text-white px-6 py-2.5 font-semibold w-full disabled:opacity-50"
        >
          {guardando ? "Guardando..." : "Guardar publicidad"}
        </button>
      </div>
    </div>
  );
}

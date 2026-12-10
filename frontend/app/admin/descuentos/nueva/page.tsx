"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Upload, Save } from "lucide-react";
import { apiFetch, apiUpload } from "@/lib/api";

export default function NuevoDescuentoPage() {
  const router = useRouter();
  const [nombreEmpresa, setNombreEmpresa] = useState("");
  const [descuento, setDescuento] = useState("");
  const [categoria, setCategoria] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [linkExterno, setLinkExterno] = useState("");
  const [activo, setActivo] = useState(true);
  const [archivo, setArchivo] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState("");

  function manejarArchivo(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setArchivo(file);
    setPreview(URL.createObjectURL(file));
  }

  async function guardar(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (!archivo || !nombreEmpresa || !descuento) {
      setError("Completa al menos el nombre, el descuento y una imagen");
      return;
    }

    setGuardando(true);
    try {
      const formData = new FormData();
      formData.append("imagen", archivo);
      const resultadoSubida = await apiUpload("/api/upload.php", formData);

      await apiFetch("/api/descuentos.php", {
        method: "POST",
        body: JSON.stringify({
          nombre_empresa: nombreEmpresa,
          descuento,
          categoria: categoria || null,
          descripcion: descripcion || null,
          imagen: resultadoSubida.url,
          link_externo: linkExterno || null,
          activo: activo ? 1 : 0,
          orden: 0,
        }),
      });

      router.push("/admin/descuentos");
    } catch (err: any) {
      setError(err.message || "Ocurrió un error al guardar");
    } finally {
      setGuardando(false);
    }
  }

  return (
    <main className="mx-auto max-w-2xl px-6 py-12">
      <div className="mb-8 flex items-center gap-3">
        <Link href="/admin/descuentos" className="glass flex h-9 w-9 items-center justify-center">
          <ArrowLeft size={16} />
        </Link>
        <h1 className="text-2xl font-bold">Nuevo descuento</h1>
      </div>

      <form onSubmit={guardar} className="glass flex flex-col gap-5 p-6">
        <div>
          <label className="mb-1 block text-sm font-medium opacity-70">Nombre del negocio</label>
          <input
            type="text"
            value={nombreEmpresa}
            onChange={(e) => setNombreEmpresa(e.target.value)}
            required
            className="glass w-full px-4 py-2.5 text-sm outline-none"
            placeholder="Ej: Restaurante El Fogón"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="mb-1 block text-sm font-medium opacity-70">Descuento</label>
            <input
              type="text"
              value={descuento}
              onChange={(e) => setDescuento(e.target.value)}
              required
              className="glass w-full px-4 py-2.5 text-sm outline-none"
              placeholder="Ej: 20% OFF"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium opacity-70">Categoría</label>
            <input
              type="text"
              value={categoria}
              onChange={(e) => setCategoria(e.target.value)}
              className="glass w-full px-4 py-2.5 text-sm outline-none"
              placeholder="Ej: Comida"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium opacity-70">Descripción (opcional)</label>
          <textarea
            value={descripcion}
            onChange={(e) => setDescripcion(e.target.value)}
            rows={3}
            className="glass w-full px-4 py-2.5 text-sm outline-none"
            placeholder="Condiciones de la promoción, vigencia, etc."
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium opacity-70">Link externo (opcional)</label>
          <input
            type="text"
            value={linkExterno}
            onChange={(e) => setLinkExterno(e.target.value)}
            className="glass w-full px-4 py-2.5 text-sm outline-none"
            placeholder="https://..."
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium opacity-70">Imagen</label>
          <label className="glass flex cursor-pointer items-center justify-center gap-2 border-2 border-dashed border-surface-border px-4 py-6 text-sm opacity-70 transition hover:opacity-100">
            <Upload size={16} />
            {archivo ? archivo.name : "Elegir imagen"}
            <input type="file" accept="image/*" onChange={manejarArchivo} className="hidden" />
          </label>
          {preview && (
            <img src={preview} alt="Vista previa" className="mt-3 h-32 w-full object-cover" />
          )}
        </div>

        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={activo}
            onChange={(e) => setActivo(e.target.checked)}
            className="h-4 w-4"
          />
          Activo (visible en el sitio)
        </label>

        {error && (
          <p className="bg-brand-red/10 px-3 py-2 text-center text-sm text-brand-red">{error}</p>
        )}

        <button
          type="submit"
          disabled={guardando}
          className="gradient-brand flex items-center justify-center gap-2 py-3 text-sm font-semibold text-white shadow-lg transition disabled:opacity-60"
        >
          <Save size={16} />
          {guardando ? "Guardando..." : "Guardar descuento"}
        </button>
      </form>
    </main>
  );
}

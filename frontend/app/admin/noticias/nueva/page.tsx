"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Upload, Save, X } from "lucide-react";
import { apiFetch, apiUpload, API_URL } from "@/lib/api";

export default function NuevaNoticiaPage() {
  const router = useRouter();
  const [categorias, setCategorias] = useState<any[]>([]);
  const [titulo, setTitulo] = useState("");
  const [resumen, setResumen] = useState("");
  const [contenido, setContenido] = useState("");
  const [categoriaId, setCategoriaId] = useState("");
  const [autor, setAutor] = useState("");
  const [videoUrl, setVideoUrl] = useState("");
  const [destacada, setDestacada] = useState(false);
  const [imagenUrl, setImagenUrl] = useState("");
  const [subiendo, setSubiendo] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    apiFetch("/api/categorias.php").then(setCategorias).catch(() => {});
  }, []);

  async function handleImagen(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setSubiendo(true);
    try {
      const formData = new FormData();
      formData.append("imagen", file);
      const data = await apiUpload("/api/upload.php", formData);
      setImagenUrl(data.url);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSubiendo(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setGuardando(true);

    try {
      await apiFetch("/api/noticias.php", {
        method: "POST",
        body: JSON.stringify({
          titulo,
          resumen,
          contenido,
          categoria_id: categoriaId || null,
          autor,
          video_youtube_url: videoUrl,
          destacada,
          imagen_portada: imagenUrl,
        }),
      });
      router.push("/admin/noticias");
    } catch (err: any) {
      setError(err.message);
    } finally {
      setGuardando(false);
    }
  }

  return (
    <main className="mx-auto max-w-2xl px-6 py-12">
      <div className="mb-8 flex items-center gap-3">
        <Link href="/admin/noticias" className="glass flex h-9 w-9 items-center justify-center rounded-none">
          <ArrowLeft size={16} />
        </Link>
        <h1 className="text-2xl font-bold">Nueva noticia</h1>
      </div>

      <form onSubmit={handleSubmit} className="glass flex flex-col gap-5 rounded-nonexl p-6">
        <div>
          <label className="mb-1 block text-sm font-medium opacity-70">Título</label>
          <input
            type="text"
            value={titulo}
            onChange={(e) => setTitulo(e.target.value)}
            required
            className="glass w-full rounded-none px-4 py-2.5 text-sm outline-none"
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium opacity-70">Resumen</label>
          <input
            type="text"
            value={resumen}
            onChange={(e) => setResumen(e.target.value)}
            className="glass w-full rounded-none px-4 py-2.5 text-sm outline-none"
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium opacity-70">Contenido</label>
          <textarea
            value={contenido}
            onChange={(e) => setContenido(e.target.value)}
            required
            rows={8}
            className="glass w-full rounded-none px-4 py-2.5 text-sm outline-none"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="mb-1 block text-sm font-medium opacity-70">Categoría</label>
            <select
              value={categoriaId}
              onChange={(e) => setCategoriaId(e.target.value)}
              className="glass w-full rounded-none px-4 py-2.5 text-sm outline-none"
            >
              <option value="">Sin categoría</option>
              {categorias.map((c) => (
                <option key={c.id} value={c.id}>{c.nombre}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium opacity-70">Autor</label>
            <input
              type="text"
              value={autor}
              onChange={(e) => setAutor(e.target.value)}
              className="glass w-full rounded-none px-4 py-2.5 text-sm outline-none"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium opacity-70">Video de YouTube (opcional)</label>
          <input
            type="text"
            placeholder="https://youtube.com/watch?v=..."
            value={videoUrl}
            onChange={(e) => setVideoUrl(e.target.value)}
            className="glass w-full rounded-none px-4 py-2.5 text-sm outline-none"
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium opacity-70">Imagen de portada</label>
          <label className="glass flex cursor-pointer items-center justify-center gap-2 rounded-none border-2 border-dashed border-surface-border px-4 py-6 text-sm opacity-70 transition hover:opacity-100">
            <Upload size={16} />
            {subiendo ? "Subiendo..." : imagenUrl ? "Imagen cargada ✓" : "Elegir imagen"}
            <input type="file" accept="image/*" onChange={handleImagen} className="hidden" />
          </label>
          {imagenUrl && (
  <div className="relative mt-3">
    <img
      src={`${API_URL}${imagenUrl}`}
      alt="Vista previa"
      className="h-32 w-full object-cover"
    />
    <button
      type="button"
      onClick={() => setImagenUrl("")}
      className="glass absolute right-2 top-2 flex h-8 w-8 items-center justify-center text-brand-red"
    >
      <X size={14} />
    </button>
  </div>
)}
        </div>

        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={destacada}
            onChange={(e) => setDestacada(e.target.checked)}
            className="h-4 w-4"
          />
          Marcar como noticia destacada
        </label>

        {error && (
          <p className="rounded-none bg-brand-red/10 px-3 py-2 text-center text-sm text-brand-red">{error}</p>
        )}

        <button
          type="submit"
          disabled={guardando}
          className="gradient-brand flex items-center justify-center gap-2 rounded-none py-3 text-sm font-semibold text-white shadow-lg transition disabled:opacity-60"
        >
          <Save size={16} />
          {guardando ? "Guardando..." : "Publicar noticia"}
        </button>
      </form>
    </main>
  );
}
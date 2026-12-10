"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Save } from "lucide-react";
import { API_URL, apiFetch } from "@/lib/api";

function extraerId(valor: string) {
  const v = valor.trim();
  if (/^[a-zA-Z0-9_-]{11}$/.test(v)) return v;
  const m = v.match(/(?:youtu\.be\/|v=|embed\/|live\/)([a-zA-Z0-9_-]{11})/);
  return m ? m[1] : "";
}

export default function AdminEnVivoPage() {
  const router = useRouter();
  const [enlace, setEnlace] = useState("");
  const [activo, setActivo] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [mensaje, setMensaje] = useState("");

  useEffect(() => {
    if (!localStorage.getItem("admin_token")) {
      router.push("/login");
      return;
    }
    fetch(`${API_URL}/api/configuracion.php`)
      .then((r) => r.json())
      .then((c) => {
        setEnlace(c.en_vivo_youtube_id || "");
        setActivo(c.en_vivo_activo !== "0");
      })
      .catch(() => {});
  }, [router]);

  const id = extraerId(enlace);

  const guardar = async () => {
    if (!id) {
      setMensaje("Pega un enlace de YouTube válido (o el ID de 11 caracteres).");
      return;
    }
    setGuardando(true);
    setMensaje("");
    try {
      await apiFetch("/api/configuracion.php", {
        method: "PUT",
        body: JSON.stringify({
          en_vivo_youtube_id: id,
          en_vivo_activo: activo ? "1" : "0",
        }),
      });
      setMensaje("Guardado. Ya se ve en /en-vivo.");
    } catch {
      setMensaje("No se pudo guardar. Vuelve a iniciar sesión.");
    } finally {
      setGuardando(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <div className="mb-8 flex items-center gap-3">
        <Link href="/admin" className="text-foreground/50 hover:text-foreground">
          <ArrowLeft className="h-5 w-5" />
        </Link>
        <h1 className="text-2xl font-bold">Transmisión en vivo</h1>
      </div>

      <div className="glass space-y-5 p-6">
        <div>
          <label className="mb-1 block text-sm font-semibold">Enlace o ID del video de YouTube</label>
          <input
            type="text"
            value={enlace}
            onChange={(e) => setEnlace(e.target.value)}
            placeholder="https://www.youtube.com/watch?v=..."
            className="w-full border border-[var(--surface-border)] bg-transparent px-3 py-2"
          />
          <p className="mt-1 text-xs opacity-60">
            {id ? `ID detectado: ${id}` : "Acepta enlaces de watch, youtu.be, live o embed."}
          </p>
        </div>

        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={activo} onChange={(e) => setActivo(e.target.checked)} />
          Transmisión activa (si la desactivas, la página muestra &quot;fuera del aire&quot;)
        </label>

        {id && (
          <div className="aspect-video w-full overflow-hidden border border-[var(--surface-border)]">
            <iframe
              src={`https://www.youtube.com/embed/${id}`}
              title="Vista previa"
              className="h-full w-full"
              allowFullScreen
            />
          </div>
        )}

        {mensaje && <p className="text-sm">{mensaje}</p>}

        <button
          onClick={guardar}
          disabled={guardando}
          className="gradient-brand flex w-full items-center justify-center gap-2 px-6 py-2.5 font-semibold text-white disabled:opacity-50"
        >
          <Save size={16} />
          {guardando ? "Guardando..." : "Guardar"}
        </button>
      </div>
    </div>
  );
}
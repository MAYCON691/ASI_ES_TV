"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  Newspaper,
  Clock,
  Megaphone,
  Percent,
  Radio,
  LogOut,
  ChevronRight,
} from "lucide-react";
import { apiFetch } from "@/lib/api";

const SECCIONES = [
  {
    href: "/admin/noticias",
    icon: Newspaper,
    titulo: "Noticias",
    desc: "Publica, edita y elimina las noticias del canal.",
  },
  {
    href: "/admin/programacion",
    icon: Clock,
    titulo: "Programación",
    desc: "Arma la grilla de horarios del canal.",
  },
  {
    href: "/admin/en-vivo",
    icon: Radio,
    titulo: "En Vivo",
    desc: "Configura el enlace de YouTube de la transmisión.",
  },
  {
    href: "/admin/publicidad",
    icon: Megaphone,
    titulo: "Publicidad",
    desc: "Administra los espacios publicitarios del sitio.",
  },
  {
    href: "/admin/descuentos",
    icon: Percent,
    titulo: "Descuentos",
    desc: "Carga las promociones y descuentos de tus aliados.",
  },
];

export default function AdminHomePage() {
  const router = useRouter();
  const [usuario, setUsuario] = useState<string>("");
  const [verificando, setVerificando] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("admin_token");
    if (!token) {
      router.push("/login");
      return;
    }

    apiFetch("/api/me.php")
      .then((data) => setUsuario(data.usuario))
      .catch(() => {
        localStorage.removeItem("admin_token");
        localStorage.removeItem("admin_usuario");
        router.push("/login");
      })
      .finally(() => setVerificando(false));
  }, [router]);

  async function handleLogout() {
    try {
      await apiFetch("/api/logout.php", { method: "POST" });
    } catch {
      // aunque falle en el servidor, igual cerramos sesión localmente
    } finally {
      localStorage.removeItem("admin_token");
      localStorage.removeItem("admin_usuario");
      router.push("/login");
    }
  }

  if (verificando) {
    return (
      <main className="mx-auto flex min-h-screen max-w-5xl items-center justify-center px-6">
        <p className="opacity-60">Verificando sesión...</p>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-5xl px-6 py-12">
      <div className="mb-10 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold sm:text-3xl">Panel de Administrador</h1>
          <p className="mt-1 text-sm opacity-60">
            {usuario ? `Hola, ${usuario}. ` : ""}Elige qué sección quieres administrar.
          </p>
        </div>
        <button
          onClick={handleLogout}
          className="glass flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-brand-red transition hover:scale-105"
        >
          <LogOut size={16} />
          Cerrar sesión
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {SECCIONES.map((s, i) => (
          <motion.div
            key={s.href}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
          >
            <Link
              href={s.href}
              className="glass group flex items-center gap-4 p-6 transition hover:-translate-y-1"
            >
              <span className="gradient-brand flex h-14 w-14 shrink-0 items-center justify-center text-white">
                <s.icon size={24} />
              </span>
              <div className="flex-1">
                <h2 className="text-lg font-bold">{s.titulo}</h2>
                <p className="text-sm opacity-60">{s.desc}</p>
              </div>
              <ChevronRight
                size={20}
                className="shrink-0 opacity-30 transition group-hover:translate-x-1 group-hover:opacity-70"
              />
            </Link>
          </motion.div>
        ))}
      </div>
    </main>
  );
}
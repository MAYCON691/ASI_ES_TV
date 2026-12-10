"use client";

import { useEffect, useState } from "react";
import Navbar from "@/components/Navbar";
import ScrollReveal from "@/components/ScrollReveal";
import RostrosCarousel, { Persona } from "../../components/RostrosCarousel";
import { apiFetch } from "@/lib/api";

export default function RostrosPage() {
  const [personas, setPersonas] = useState<Persona[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch("/api/talento.php")
      .then((data) => setPersonas(Array.isArray(data) ? data : []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <main>
      <Navbar isLive={false} />

      <section className="mx-auto max-w-5xl px-6 py-12">
        <ScrollReveal>
          <div className="mb-10 text-center">
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] opacity-50">
              Así Es TV · {String(personas.length).padStart(2, "0")} personas
            </p>
            <h1 className="text-3xl font-extrabold sm:text-5xl">
              Nuestros{" "}
              <span className="bg-gradient-to-r from-brand-pink via-brand-purple to-brand-blue bg-clip-text text-transparent">
                Rostros
              </span>
            </h1>
            <p className="mt-3 text-sm opacity-60">
              Los presentadores y periodistas que le ponen cara a nuestro canal.
            </p>
          </div>
        </ScrollReveal>

        {loading ? (
          <p className="text-center opacity-60">Cargando equipo...</p>
        ) : personas.length === 0 ? (
          <div className="glass p-10 text-center opacity-60">
            Todavía no hay presentadores cargados.
          </div>
        ) : (
          <RostrosCarousel personas={personas} />
        )}
      </section>
    </main>
  );
}

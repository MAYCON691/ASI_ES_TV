"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import NoticiaCard from "./NoticiaCard";
import ScrollReveal, {
  ScrollRevealStagger,
  ScrollRevealItem,
} from "./ScrollReveal";
import { apiFetch } from "@/lib/api";

export default function LatestNews() {
  const [noticias, setNoticias] = useState<any[]>([]);

  useEffect(() => {
    apiFetch("/api/noticias.php?limite=3")
      .then(setNoticias)
      .catch(() => {});
  }, []);

  if (noticias.length === 0) return null;

  return (
    <section className="mx-auto max-w-6xl px-6 py-12">
      {/* Título */}
      <ScrollReveal>
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-3xl font-bold md:text-4xl">
            Últimas Noticias
          </h2>

          <Link
            href="/noticias"
            className="glass flex items-center gap-2 px-4 py-2 text-sm font-medium transition hover:scale-105"
          >
            Ver todas
            <ArrowRight size={16} />
          </Link>
        </div>
      </ScrollReveal>

      {/* Noticias */}
      <ScrollRevealStagger className="grid grid-cols-1 gap-6 md:grid-cols-3">
        {noticias.map((n) => (
          <ScrollRevealItem key={n.id}>
            <NoticiaCard noticia={n} />
          </ScrollRevealItem>
        ))}
      </ScrollRevealStagger>
    </section>
  );
}
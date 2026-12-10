"use client";

import { motion } from "framer-motion";
import { Target, Eye, Heart, Radio, Users, Newspaper } from "lucide-react";
import Navbar from "@/components/Navbar";
import Link from "next/link";
import ScrollReveal, { ScrollRevealStagger, ScrollRevealItem } from "@/components/ScrollReveal";
import { InstagramIcon, FacebookIcon, YoutubeIcon } from "@/components/SocialIcons";
import TikTokIcon from "@/components/TikTokIcon";

// ------------------------------------------------------------------
// Textos de ejemplo — edítalos directamente aquí cuando tengas
// el contenido definitivo del canal (historia, misión, visión, etc).
// ------------------------------------------------------------------
const HISTORIA =
  "Así Es TV nació con la idea de acercar la información a cada hogar boliviano de forma clara, honesta y entretenida. Desde nuestros inicios, apostamos por un periodismo cercano a la gente, combinado con contenido de entretenimiento para toda la familia.";

const VALORES = [
  { icon: Newspaper, titulo: "Información veraz", desc: "Contrastamos cada dato antes de publicarlo." },
  { icon: Users, titulo: "Cercanía con la gente", desc: "Contamos las historias que realmente importan a nuestra comunidad." },
  { icon: Radio, titulo: "Compromiso 24/7", desc: "Estamos en vivo y actualizados en todo momento." },
];

const SOCIALS = [
  { icon: InstagramIcon, href: "https://instagram.com/asiestv", label: "Instagram" },
  { icon: TikTokIcon, href: "https://tiktok.com/@asiestv", label: "TikTok" },
  { icon: FacebookIcon, href: "https://facebook.com/asiestv", label: "Facebook" },
  { icon: YoutubeIcon, href: "https://youtube.com/@asiestv", label: "YouTube" },
];

export default function NosotrosPage() {
  return (
    <main>
      <Navbar isLive={false} />

      {/* HERO */}
      <section className="relative overflow-hidden px-6 pb-16 pt-20 text-center">
        <div className="gradient-brand absolute inset-0 opacity-10" />
        <ScrollReveal className="relative mx-auto max-w-2xl">
          <h1 className="text-3xl font-extrabold sm:text-5xl">
            Sobre{" "}
            <span className="bg-gradient-to-r from-brand-pink via-brand-purple to-brand-blue bg-clip-text text-transparent">
              Así Es TV
            </span>
          </h1>
          <p className="mt-4 text-base opacity-70 sm:text-lg">
            Informar, conectar y entretener a Bolivia, todos los días.
          </p>
        </ScrollReveal>
      </section>

      {/* HISTORIA */}
      <section className="mx-auto max-w-4xl px-6 py-10">
        <ScrollReveal>
          <div className="glass p-8">
            <h2 className="mb-4 text-2xl font-bold">Nuestra historia</h2>
            <p className="text-base leading-relaxed opacity-80">{HISTORIA}</p>
          </div>
        </ScrollReveal>
      </section>

      {/* MISIÓN Y VISIÓN */}
      <section className="mx-auto max-w-5xl px-6 py-6">
        <ScrollRevealStagger className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          <ScrollRevealItem>
            <div className="glass h-full p-8">
              <span className="gradient-brand mb-4 flex h-12 w-12 items-center justify-center text-white">
                <Target size={22} />
              </span>
              <h3 className="mb-2 text-xl font-bold">Misión</h3>
              <p className="text-sm leading-relaxed opacity-70">
                Brindar información veraz y entretenimiento de calidad, acercando a la audiencia
                boliviana el acontecer diario a través de una señal en vivo y contenido digital.
              </p>
            </div>
          </ScrollRevealItem>
          <ScrollRevealItem>
            <div className="glass h-full p-8">
              <span className="gradient-brand-warm mb-4 flex h-12 w-12 items-center justify-center text-white">
                <Eye size={22} />
              </span>
              <h3 className="mb-2 text-xl font-bold">Visión</h3>
              <p className="text-sm leading-relaxed opacity-70">
                Ser el medio de comunicación digital de referencia en Bolivia, reconocido por
                su cercanía con la gente, su cobertura en vivo y su compromiso con la verdad.
              </p>
            </div>
          </ScrollRevealItem>
        </ScrollRevealStagger>
      </section>

      {/* VALORES */}
      <section className="mx-auto max-w-6xl px-6 py-10">
        <ScrollReveal>
          <h2 className="mb-6 text-center text-2xl font-bold">Nuestros valores</h2>
        </ScrollReveal>
        <ScrollRevealStagger className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {VALORES.map((v) => (
            <ScrollRevealItem key={v.titulo}>
              <div className="glass h-full p-6 text-center transition hover:-translate-y-1">
                <v.icon className="mx-auto mb-4 text-brand-pink" size={28} />
                <h3 className="mb-2 text-base font-bold">{v.titulo}</h3>
                <p className="text-sm opacity-60">{v.desc}</p>
              </div>
            </ScrollRevealItem>
          ))}
        </ScrollRevealStagger>
      </section>

      {/* CTA EQUIPO + REDES */}
      <section className="mx-auto max-w-4xl px-6 py-14">
        <ScrollReveal>
          <div className="gradient-brand flex flex-col items-center gap-5 p-10 text-center text-white">
            <Heart size={28} />
            <h2 className="text-2xl font-bold">Conoce a quienes están detrás de cámaras</h2>
            <p className="max-w-md text-sm opacity-90">
              Presentadores, periodistas y el equipo que hace posible Así Es TV todos los días.
            </p>
            <Link
              href="/rostros"
              className="bg-white px-6 py-3 text-sm font-semibold text-brand-purple transition hover:scale-105"
            >
              Ver Nuestros Rostros
            </Link>

            <div className="mt-4 flex items-center gap-3">
              {SOCIALS.map(({ icon: Icon, href, label }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className="flex h-10 w-10 items-center justify-center border border-white/30 bg-white/10 transition hover:scale-105 hover:bg-white/20"
                >
                  <Icon size={16} />
                </a>
              ))}
            </div>
          </div>
        </ScrollReveal>
      </section>
    </main>
  );
}

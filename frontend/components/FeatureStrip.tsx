"use client";

import { Newspaper, Radio, Megaphone } from "lucide-react";
import { ScrollRevealStagger, ScrollRevealItem } from "./ScrollReveal";

const features = [
  {
    icon: Newspaper,
    title: "Noticias al instante",
    desc: "Lo más relevante de Bolivia y el mundo, actualizado cada día.",
  },
  {
    icon: Radio,
    title: "En vivo 24/7",
    desc: "Sigue nuestra señal en vivo directamente desde YouTube.",
  },
  {
    icon: Megaphone,
    title: "Publicidad efectiva",
    desc: "Llega a miles de personas con nuestros espacios publicitarios.",
  },
];

export default function FeatureStrip() {
  return (
    <section className="max-w-6xl mx-auto px-4 py-12 md:py-20">
      <ScrollRevealStagger className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {features.map((f) => (
          <ScrollRevealItem key={f.title}>
            <div className="glass p-6 h-full hover:-translate-y-1 transition-transform duration-300">
              <f.icon className="w-8 h-8 mb-4 text-[var(--brand-pink)]" />
              <h3 className="text-lg font-bold mb-2">{f.title}</h3>
              <p className="text-sm text-foreground/60">{f.desc}</p>
            </div>
          </ScrollRevealItem>
        ))}
      </ScrollRevealStagger>
    </section>
  );
}
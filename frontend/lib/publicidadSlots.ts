export const SLOTS_PUBLICIDAD = [
  { valor: "inicio_noticias", etiqueta: "Publicidad 1 — Inicio (sobre Últimas Noticias)" },
  { valor: "en_vivo_lateral", etiqueta: "Publicidad 2 — En Vivo (lateral)" },
] as const;

export type SlotPublicidad = (typeof SLOTS_PUBLICIDAD)[number]["valor"];
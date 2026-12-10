// Fondo animado: luces grandes difuminadas + burbujas que suben.
// Es un componente de servidor (sin estado) y toda la animación es CSS.

const LUCES = [
  { color: "var(--brand-pink)",   size: 560, top: "-10%", left: "-8%",  dx: 180,  dy: 120,  dur: 26, opacity: 0.5 },
  { color: "#3b25e0",             size: 640, top: "8%",   right: "-12%", dx: -200, dy: 160,  dur: 32, opacity: 0.55 },
  { color: "var(--brand-purple)", size: 520, bottom: "-12%", left: "18%", dx: 220,  dy: -150, dur: 28, opacity: 0.5 },
  { color: "var(--brand-orange)", size: 380, top: "55%",  right: "10%", dx: -150, dy: -130, dur: 24, opacity: 0.3 },
  { color: "var(--brand-pink)",   size: 320, top: "35%",  left: "42%",  dx: 130,  dy: 110,  dur: 36, opacity: 0.28 },
] as const;

const BURBUJAS = Array.from({ length: 16 }, (_, i) => ({
  x: `${(i * 37 + 8) % 100}%`,
  size: 14 + ((i * 13) % 48),
  dur: 18 + ((i * 7) % 20),
  delay: -((i * 3.7) % 30),
  sway: (i % 2 ? 1 : -1) * (24 + ((i * 11) % 56)),
}));

export default function AnimatedBackground() {
  return (
    <div className="bg-scene" aria-hidden="true">
      {LUCES.map((l, i) => {
        const pos: Record<string, string | number> = {};
        if ("top" in l) pos.top = l.top;
        if ("bottom" in l) pos.bottom = l.bottom;
        if ("left" in l) pos.left = l.left;
        if ("right" in l) pos.right = l.right;

        return (
          <span
            key={`l${i}`}
            className="bg-blob"
            style={
              {
                ...pos,
                width: l.size,
                height: l.size,
                background: l.color,
                opacity: l.opacity,
                "--dx": `${l.dx}px`,
                "--dy": `${l.dy}px`,
                "--dur": `${l.dur}s`,
                "--delay": `${-i * 5}s`,
              } as React.CSSProperties
            }
          />
        );
      })}

      {BURBUJAS.map((b, i) => (
        <span
          key={`b${i}`}
          className="bg-bubble"
          style={
            {
              "--x": b.x,
              "--size": `${b.size}px`,
              "--dur": `${b.dur}s`,
              "--delay": `${b.delay}s`,
              "--sway": `${b.sway}px`,
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  );
}
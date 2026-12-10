"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X } from "lucide-react";

import { InstagramIcon, FacebookIcon, YoutubeIcon } from "./SocialIcons";
import TikTokIcon from "./TikTokIcon";

const NAV_LINKS = [
  { label: "Inicio", href: "/" },
  { label: "Noticias", href: "/noticias" },
  { label: "En Vivo", href: "/en-vivo" },
  { label: "Asi es Ahorro", href: "/descuentos" },
  // { label: "Nuestros Rostros", href: "/rostros" },
  { label: "Nosotros", href: "/nosotros" },
];

const SOCIALS = [
  { icon: InstagramIcon, href: "https://instagram.com/asiestv", label: "Instagram" },
  { icon: TikTokIcon, href: "https://tiktok.com/@asiestv", label: "TikTok" },
  { icon: FacebookIcon, href: "https://facebook.com/asiestv", label: "Facebook" },
  { icon: YoutubeIcon, href: "https://youtube.com/@asiestv", label: "YouTube" },
];

export default function Navbar({ isLive = false }: { isLive?: boolean }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  // Detecta la página actual sin tocar ninguna ruta
  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <header className="nav-shell">
      <div className="nav-bar">
        {/* ================= FILA PRINCIPAL ================= */}
        <div className="nav-inner">
          {/* ---------- Logo ---------- */}
          <Link href="/" className="nav-logo" aria-label="Así Es TV - Inicio">
            <Image
              src="/logo_asi_es_tv.png"
              alt="Así Es TV"
              width={84}
              height={84}
              priority
              className="h-14 w-14 object-contain sm:h-16 sm:w-16 lg:h-[68px] lg:w-[68px]"
            />
          </Link>

          {/* ---------- Enlaces desktop ---------- */}
          <nav className="nav-links" aria-label="Principal">
            {NAV_LINKS.map((link) => {
              const active = isActive(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={active ? "page" : undefined}
                  className="nav-link"
                >
                  {active && (
                    <motion.span
                      layoutId="activeNav"
                      transition={{ type: "spring", stiffness: 380, damping: 30, mass: 0.7 }}
                      className="nav-link-bg"
                    />
                  )}
                  {active && <span className="nav-dot" />}
                  <span className="nav-link-label">{link.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* ---------- Acciones ---------- */}
          <div className="nav-actions">
            {isLive && (
              <Link href="/en-vivo" className="nav-live">
                <span className="nav-live-dot" />
                EN VIVO
              </Link>
            )}

            <div className="nav-socials">
              {SOCIALS.map(({ icon: Icon, href, label }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className="nav-icon"
                >
                  <Icon size={16} />
                </a>
              ))}
            </div>

            <button
              onClick={() => setOpen(!open)}
              type="button"
              aria-label={open ? "Cerrar menú" : "Abrir menú"}
              aria-expanded={open}
              className="nav-icon nav-menu-btn"
            >
              <AnimatePresence mode="wait" initial={false}>
                {open ? (
                  <motion.span
                    key="close"
                    initial={{ rotate: -90, opacity: 0 }}
                    animate={{ rotate: 0, opacity: 1 }}
                    exit={{ rotate: 90, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    style={{ display: "flex" }}
                  >
                    <X size={18} />
                  </motion.span>
                ) : (
                  <motion.span
                    key="menu"
                    initial={{ rotate: 90, opacity: 0 }}
                    animate={{ rotate: 0, opacity: 1 }}
                    exit={{ rotate: -90, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    style={{ display: "flex" }}
                  >
                    <Menu size={18} />
                  </motion.span>
                )}
              </AnimatePresence>
            </button>
          </div>
        </div>

        {/* ================= MENÚ MOBILE ================= */}
        <AnimatePresence>
          {open && (
            <motion.nav
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
              className="nav-mobile"
              style={{ overflow: "hidden" }}
              aria-label="Menú móvil"
            >
              <div className="nav-mobile-inner">
                {NAV_LINKS.map((link, index) => {
                  const active = isActive(link.href);
                  return (
                    <motion.div
                      key={link.href}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.035 }}
                    >
                      <Link
                        href={link.href}
                        onClick={() => setOpen(false)}
                        aria-current={active ? "page" : undefined}
                        className="nav-link"
                      >
                        {active && <span className="nav-link-bg" />}
                        {active && <span className="nav-dot" />}
                        <span className="nav-link-label">{link.label}</span>
                      </Link>
                    </motion.div>
                  );
                })}

                <div className="nav-mobile-socials">
                  {SOCIALS.map(({ icon: Icon, href, label }) => (
                    <a
                      key={label}
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={label}
                      className="nav-icon"
                    >
                      <Icon size={16} />
                    </a>
                  ))}
                </div>
              </div>
            </motion.nav>
          )}
        </AnimatePresence>
      </div>
    </header>
  );
}
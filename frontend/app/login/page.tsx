"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { motion } from "framer-motion";
import { Lock, User, Eye, EyeOff, LogIn } from "lucide-react";
import { apiFetch } from "@/lib/api";

export default function LoginPage() {
  const router = useRouter();
  const [usuario, setUsuario] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const data = await apiFetch("/api/login.php", {
        method: "POST",
        body: JSON.stringify({ usuario, password }),
      });
      localStorage.setItem("admin_token", data.token);
      localStorage.setItem("admin_usuario", data.usuario);
      router.push("/admin");
    } catch (err: any) {
      setError(err.message || "No se pudo iniciar sesión");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="login-page">
      <div className="login-glow" />

      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="glass login-card"
      >
        <div className="login-header">
          <Image
            src="/logo_asi_es_tv.png"
            alt="Así Es TV"
            width={72}
            height={72}
            className="login-logo"
          />
          <h1 className="login-title">Panel de Administrador</h1>
        </div>

        <form onSubmit={handleSubmit} className="login-form">
          <div className="login-field">
            <User size={18} className="login-field-icon" />
            <input
              type="text"
              placeholder="Usuario"
              value={usuario}
              onChange={(e) => setUsuario(e.target.value)}
              required
              className="login-input"
            />
          </div>

          <div className="login-field">
            <Lock size={18} className="login-field-icon" />
            <input
              type={showPassword ? "text" : "password"}
              placeholder="Contraseña"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="login-input"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="login-toggle"
              aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>

          {error && <p className="login-error">{error}</p>}

          <motion.button
            whileTap={{ scale: 0.97 }}
            type="submit"
            disabled={loading}
            className="login-submit"
          >
            <LogIn size={18} />
            {loading ? "Ingresando..." : "Ingresar"}
          </motion.button>
        </form>
      </motion.div>
    </main>
  );
}
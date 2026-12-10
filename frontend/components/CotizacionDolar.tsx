"use client";

import { useCallback, useEffect, useState } from "react";
import { motion } from "framer-motion";
import { TrendingUp, RefreshCw, ArrowRightLeft } from "lucide-react";

interface Cotizacion {
  compra: number | null;
  venta: number | null;
  fechaActualizacion: string;
}

const FUENTES = [
  { clave: "oficial", url: "https://bo.dolarapi.com/v1/dolares/oficial", etiqueta: "Oficial", sub: "Tipo de cambio de referencia" },
  { clave: "binance", url: "https://bo.dolarapi.com/v1/dolares/binance", etiqueta: "Binance", sub: "Mercado P2P" },
] as const;

type Clave = (typeof FUENTES)[number]["clave"];

const fmt = (n: number | null | undefined) =>
  typeof n === "number" && isFinite(n) ? n.toFixed(2) : "—";

export default function CotizacionDolar() {
  const [datos, setDatos] = useState<Partial<Record<Clave, Cotizacion>>>({});
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(false);
  const [activa, setActiva] = useState<Clave>("binance");
  const [monto, setMonto] = useState("100");
  const [usdABs, setUsdABs] = useState(true);

  const cargar = useCallback(async () => {
    setCargando(true);
    const resultados = await Promise.allSettled(
      FUENTES.map(async (f) => {
        const res = await fetch(f.url);
        if (!res.ok) throw new Error("fetch failed");
        return [f.clave, (await res.json()) as Cotizacion] as const;
      })
    );

    const nuevo: Partial<Record<Clave, Cotizacion>> = {};
    resultados.forEach((r) => {
      if (r.status === "fulfilled") nuevo[r.value[0]] = r.value[1];
    });

    const hayDatos = Object.keys(nuevo).length > 0;
    if (hayDatos) setDatos(nuevo);
    setError(!hayDatos);
    setCargando(false);
  }, []);

  useEffect(() => {
    cargar();
    const intervalo = setInterval(cargar, 10 * 60 * 1000);
    return () => clearInterval(intervalo);
  }, [cargar]);

  const seleccionada = datos[activa] ?? datos.oficial ?? datos.binance;
  const tasa = seleccionada?.venta ?? null;

  const numero = parseFloat(monto.replace(",", "."));
  const resultado =
    tasa && isFinite(numero) ? (usdABs ? numero * tasa : numero / tasa) : null;

  const brecha =
    datos.binance?.venta && datos.oficial?.venta
      ? datos.binance.venta - datos.oficial.venta
      : null;

  const hora = seleccionada?.fechaActualizacion
    ? new Date(seleccionada.fechaActualizacion).toLocaleString("es-BO", {
        day: "2-digit",
        month: "short",
        hour: "2-digit",
        minute: "2-digit",
      })
    : "";

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5 }}
      className="glass dolar-card"
    >
      <div className="dolar-head">
        <div className="dolar-title">
          <TrendingUp size={16} />
          Cotización del dólar
        </div>
        <div className="dolar-meta">
          {!error && <span className="dolar-live" title="En línea" />}
          {hora && <span>{hora}</span>}
          <button onClick={cargar} className="dolar-refresh" aria-label="Actualizar cotización">
            <RefreshCw size={13} className={cargando ? "animate-spin" : ""} />
          </button>
        </div>
      </div>

      {error ? (
        <div className="dolar-error">
          No pudimos obtener la cotización en este momento.
          <br />
          <button onClick={cargar}>Reintentar</button>
        </div>
      ) : (
        <>
          <div className="dolar-rows">
            {FUENTES.map((f) => {
              const d = datos[f.clave];
              return (
                <button
                  key={f.clave}
                  type="button"
                  onClick={() => setActiva(f.clave)}
                  className={`dolar-row ${activa === f.clave ? "dolar-row--on" : ""}`}
                >
                  <span className="dolar-ico">$</span>
                  <span className="dolar-name">
                    <b>{f.etiqueta}</b>
                    <small>{f.sub}</small>
                  </span>
                  <span className="dolar-col">
                    <small>Compra</small>
                    <b>{d ? fmt(d.compra) : "…"}</b>
                  </span>
                  <span className="dolar-col">
                    <small>Venta</small>
                    <b>{d ? fmt(d.venta) : "…"}</b>
                  </span>
                </button>
              );
            })}
          </div>

          {brecha !== null && (
            <p className="dolar-gap">
              Brecha Binance / Oficial: <b>Bs. {brecha.toFixed(2)}</b>
            </p>
          )}

          <div className="dolar-conv">
            <label>
              <span>{usdABs ? "USD" : "Bs."}</span>
              <input
                inputMode="decimal"
                value={monto}
                onChange={(e) => setMonto(e.target.value)}
                aria-label="Monto a convertir"
              />
            </label>
            <button
              type="button"
              onClick={() => setUsdABs(!usdABs)}
              className="dolar-swap"
              aria-label="Invertir conversión"
            >
              <ArrowRightLeft size={15} />
            </button>
            <span className="dolar-result">
              {resultado !== null ? `${usdABs ? "Bs." : "USD"} ${resultado.toFixed(2)}` : "—"}
            </span>
          </div>
        </>
      )}
    </motion.div>
  );
}
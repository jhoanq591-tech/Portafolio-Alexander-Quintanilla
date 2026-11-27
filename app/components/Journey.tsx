"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Content } from "../../content/site";
import Hero from "./Hero";
import InterdimensionalTV from "./InterdimensionalTV";
import type { Hotspot } from "./three/GarageCanvas";

// El código 3D solo se descarga si el dispositivo lo va a usar.
const GarageCanvas = dynamic(() => import("./three/GarageCanvas"), { ssr: false });
const PortalCanvas = dynamic(() => import("./three/PortalCanvas"), { ssr: false });

const SWAP = 0.59; // punto en el que el portal cubre todo y cambia la escena

export default function Journey({ t }: { t: Content }) {
  const root = useRef<HTMLDivElement>(null);
  const progress = useRef(0);
  const [immersive, setImmersive] = useState(false);
  const [ready, setReady] = useState(false);
  const [view, setView] = useState({ moving: false, tv: false, visible: true, done: false });

  const onReady = useCallback(() => setReady(true), []);

  // Recibe el avance ya suavizado, para que el cambio de escena coincida con el portal.
  const step = useCallback((p: number) => {
    const fade = String(Math.max(0, 1 - p * 5));
    root.current?.querySelectorAll<HTMLElement>(".hero-text, .explore, .hero .pins").forEach((node) => {
      if (node.style.opacity !== fade) node.style.opacity = fade;
    });
    const next = { moving: p > 0.015, tv: p >= SWAP, done: p > 0.985 };
    setView((old) => (old.moving === next.moving && old.tv === next.tv && old.done === next.done ? old : { ...old, ...next }));
  }, []);

  // Sin WebGL o con "reducir movimiento" se usa la versión simple.
  useEffect(() => {
    const query = matchMedia("(prefers-reduced-motion: reduce)");
    const hasWebGL = Boolean(document.createElement("canvas").getContext("webgl2"));
    const update = () => setImmersive(hasWebGL && !query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  // El avance sale del scroll normal del navegador; no se bloquea la rueda.
  useEffect(() => {
    const el = root.current;
    if (!immersive || !el) return;
    const update = () => {
      const box = el.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, -box.top / Math.max(1, box.height - innerHeight)));
      progress.current = p;
      const visible = box.bottom > 0;
      // Al volver hacia arriba hay que reactivar la animación del portal.
      const wake = p < 0.985;
      setView((old) => (old.visible === visible && !(wake && old.done) ? old : { ...old, visible, done: wake ? false : old.done }));
    };
    update();
    addEventListener("scroll", update, { passive: true });
    addEventListener("resize", update);
    return () => {
      removeEventListener("scroll", update);
      removeEventListener("resize", update);
    };
  }, [immersive]);

  const labels: Record<Hotspot | "light", string> = {
    light: t.light,
    projects: t.nav.projects,
    skills: t.nav.skills,
    contact: t.nav.contact,
  };
  const pick = (id: Hotspot) => document.getElementById(id)?.scrollIntoView();

  return (
    <div ref={root} className={immersive ? "journey immersive" : "journey"}>
      <div className="stage">
        <div className="layer layer-garage" inert={immersive && view.tv}>
          <Hero
            t={t}
            ready={immersive && ready}
            loading={immersive && !ready}
            backdrop={immersive && <GarageCanvas active={view.visible && !view.moving} labels={labels} sound={t.sound} onPick={pick} onReady={onReady} />}
          />
        </div>
        <div className="layer layer-tv" inert={immersive && !view.tv}>
          <InterdimensionalTV t={t} room={immersive} active={immersive && view.tv && view.visible} />
        </div>
        {immersive && (
          <>
            <PortalCanvas progress={progress} onStep={step} active={view.visible && !view.done} />
            {!view.done && <a className="skip-trip btn" href="#about">{t.skipTrip}</a>}
          </>
        )}
      </div>
      {/* destino del enlace a la TV: el final del viaje */}
      <span id="tv" />
    </div>
  );
}

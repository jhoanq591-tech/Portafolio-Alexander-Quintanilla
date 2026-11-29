"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Content } from "../../content/site";
import Hero from "./Hero";
import InterdimensionalTV from "./InterdimensionalTV";
import type { Hotspot } from "./three/GarageCanvas";
import { startTrip, trip, type Scene } from "./three/trip";

// El código 3D solo se descarga si el dispositivo lo va a usar.
const GarageCanvas = dynamic(() => import("./three/GarageCanvas"), { ssr: false });
const PortalCanvas = dynamic(() => import("./three/PortalCanvas"), { ssr: false });

// Qué escena pide una dirección. Los paneles (#about…) no cambian de escena.
function sceneFor(hash: string): Scene | null {
  if (hash === "#tv") return "tv";
  if (hash === "" || hash === "#main") return "garage";
  return null;
}

export default function Journey({ t }: { t: Content }) {
  const [immersive, setImmersive] = useState(false);
  const [ready, setReady] = useState(false);
  const [scene, setScene] = useState<Scene>("garage");
  const [travelling, setTravelling] = useState(false);
  const current = useRef<Scene>("garage");

  const onReady = useCallback(() => setReady(true), []);

  // Sin WebGL o con "reducir movimiento" se usa la versión simple: una escena debajo de la otra.
  useEffect(() => {
    const query = matchMedia("(prefers-reduced-motion: reduce)");
    const hasWebGL = Boolean(document.createElement("canvas").getContext("webgl2"));
    const update = () => setImmersive(hasWebGL && !query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  // La dirección manda: menú, botones, la pistola y "Atrás" pasan todos por aquí.
  useEffect(() => {
    if (!immersive) return;
    // Quien entra con un enlace directo a la TV llega sin viaje.
    if (location.hash === "#tv") {
      current.current = "tv";
      setScene("tv");
    }
    const sync = () => {
      const goal = sceneFor(location.hash);
      if (!goal || trip.to || goal === current.current) return;
      scrollTo({ top: 0, behavior: "instant" });
      startTrip(goal);
      setTravelling(true);
    };
    addEventListener("hashchange", sync);
    addEventListener("popstate", sync);
    return () => {
      removeEventListener("hashchange", sync);
      removeEventListener("popstate", sync);
    };
  }, [immersive]);

  // El portal avisa cuando tapa toda la pantalla (se cambia de escena) y cuando termina.
  const onSwap = useCallback((to: Scene) => {
    current.current = to;
    setScene(to);
  }, []);
  const onArrive = useCallback(() => {
    trip.to = null;
    setTravelling(false);
    // Si durante el viaje se pidió otro destino, se atiende ahora.
    setTimeout(() => dispatchEvent(new Event("hashchange")));
  }, []);

  // El menú y la portada se adaptan a la escena y se apartan durante el viaje.
  useEffect(() => {
    document.body.dataset.scene = immersive ? scene : "garage";
    if (travelling) document.body.dataset.trip = "true";
    else delete document.body.dataset.trip;
  }, [immersive, scene, travelling]);

  const labels: Record<Hotspot | "light" | "projects", string> = {
    light: t.light,
    projects: t.nav.projects,
    about: t.nav.about,
    skills: t.nav.skills,
    contact: t.nav.contact,
  };
  // Cada objeto del garaje cambia la dirección: abre su panel o inicia el viaje.
  const pick = (id: Hotspot | "projects") => {
    location.hash = id === "projects" ? "tv" : id;
  };

  const inTV = immersive && scene === "tv";

  return (
    <div className={immersive ? "journey immersive" : "journey"}>
      <div className="stage">
        <div className="layer layer-garage" inert={inTV}>
          <Hero
            t={t}
            ready={immersive && ready}
            loading={immersive && !ready}
            backdrop={immersive && <GarageCanvas active={scene === "garage"} labels={labels} sound={t.sound} onPick={pick} onReady={onReady} />}
          />
        </div>
        <div className="layer layer-tv" inert={immersive && !inTV}>
          <InterdimensionalTV t={t} room={immersive} active={inTV} />
        </div>
        {immersive && <PortalCanvas travelling={travelling} onSwap={onSwap} onArrive={onArrive} />}
      </div>
      {/* destino del enlace a la TV */}
      <span id="tv" />
    </div>
  );
}

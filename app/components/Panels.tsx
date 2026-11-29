"use client";

import { useEffect, useRef, useState } from "react";
import type { Content, Locale } from "../../content/site";
import { About, Contact, Skills } from "./PanelContent";

// Destinos que se abren como panel. La dirección (#about, #skills, #contact) se puede compartir
// y el botón "Atrás" del navegador también cierra el panel.
const PANELS = ["about", "skills", "contact"] as const;
type PanelId = (typeof PANELS)[number];

const fromHash = (): PanelId | null => PANELS.find((id) => location.hash === `#${id}`) ?? null;

export default function Panels({ t, lang }: { t: Content; lang: Locale }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState<PanelId | null>(null);
  const closingByCode = useRef(false);

  useEffect(() => {
    const sync = () => setOpen(fromHash());
    sync();
    addEventListener("hashchange", sync);
    addEventListener("popstate", sync);
    return () => {
      removeEventListener("hashchange", sync);
      removeEventListener("popstate", sync);
    };
  }, []);

  useEffect(() => {
    const node = dialog.current;
    if (!node) return;
    if (open && !node.open) node.showModal();
    if (!open && node.open) {
      closingByCode.current = true;
      node.close();
    }
  }, [open]);

  // El garaje lee este dato para llevar la cámara hasta el objeto.
  useEffect(() => {
    if (open) document.body.dataset.panel = open;
    else delete document.body.dataset.panel;
  }, [open]);

  // Al cerrar se limpia la dirección sin mover la página: sigues donde estabas.
  // Se hace en el mismo instante: el aviso "close" del navegador puede llegar tarde.
  const close = () => {
    if (fromHash()) history.replaceState(null, "", location.pathname + location.search);
    setOpen(null);
  };

  // Pasar de un panel a otro no acumula historial: "Atrás" cierra de una vez.
  const go = (id: PanelId) => {
    history.replaceState(null, "", `#${id}`);
    setOpen(id);
  };
  const index = open ? PANELS.indexOf(open) : 0;
  const previous = PANELS[(index + PANELS.length - 1) % PANELS.length];
  const next = PANELS[(index + 1) % PANELS.length];

  return (
    <dialog
      ref={dialog}
      className="panel"
      aria-labelledby="panel-title"
      // Esc
      onCancel={(e) => { e.preventDefault(); close(); }}
      // Respaldo por si el navegador lo cierra solo. El aviso de nuestros propios cierres se ignora.
      onClose={(e) => {
        if (closingByCode.current) closingByCode.current = false;
        else if (!e.currentTarget.open) close();
      }}
      // Clic fuera del panel
      onClick={(e) => { if (e.target === e.currentTarget) close(); }}
    >
      {open && (
        <>
          <svg className="beam" aria-hidden="true">
            <defs>
              <linearGradient id="beam-light" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0" stopColor="#8cf25a" stopOpacity=".42" />
                <stop offset="1" stopColor="#8cf25a" stopOpacity=".03" />
              </linearGradient>
            </defs>
            <polygon />
            <path />
            <circle className="beam-dot" r="7" />
            <circle className="beam-pulse" r="7" />
          </svg>

          <div className="holo-stage" key={open}>
            <div className="holo">
              <div className="holo-top">
                <div>
                  <p className="holo-source">{t.panel.source[open]}</p>
                  <h2 id="panel-title">{t.nav[open]}</h2>
                </div>
                <button type="button" className="holo-close" onClick={close}>✕ {t.close}</button>
              </div>

              {open === "about" && <About t={t} lang={lang} />}
              {open === "skills" && <Skills t={t} />}
              {open === "contact" && <Contact t={t} />}

              <nav className="holo-nav" aria-label={t.menu}>
                <button type="button" onClick={() => go(previous)} aria-label={`${t.panel.previous}: ${t.nav[previous]}`}>← {t.nav[previous]}</button>
                <button type="button" onClick={() => go(next)} aria-label={`${t.panel.next}: ${t.nav[next]}`}>{t.nav[next]} →</button>
              </nav>
            </div>
          </div>
        </>
      )}
    </dialog>
  );
}

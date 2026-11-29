"use client";

import dynamic from "next/dynamic";
import { useCallback, useRef, useState } from "react";
import { projects, type Content } from "../../content/site";

const TVRoom = dynamic(() => import("./three/TVRoom"), { ssr: false });

// TV con canales: cada canal es un proyecto.
export default function InterdimensionalTV({ t, room, active }: { t: Content; room: boolean; active: boolean }) {
  // Hasta que carga la sala 3D se usa el televisor simple.
  const [loaded, setLoaded] = useState(false);
  const onReady = useCallback(() => setLoaded(true), []);
  const screen = useRef<HTMLDivElement>(null);
  const inRoom = room && loaded;
  // Cada canal es un proyecto. Para añadir uno basta con agregarlo en content/site.ts.
  const channels = projects.map((p) => ({
    id: p.id as string,
    name: p.name as string,
    section: t.nav.projects,
    text: t.projects[p.id],
    tags: [...p.tags] as string[],
    link: { href: p.repo as string, text: t.code },
    demo: p.demo as string,
  }));
  const [index, setIndex] = useState(0);
  const channel = channels[index];
  const go = (next: number) => setIndex((next + channels.length) % channels.length);
  const nextChannel = () => setIndex((old) => (old + 1) % channels.length);
  // La caja de cable salta a otra dimensión al azar, nunca a la que ya se ve.
  const randomChannel = () => setIndex((old) => (old + 1 + Math.floor(Math.random() * (channels.length - 1))) % channels.length);

  return (
    <div
      className={inRoom ? "tv in-room" : "tv"}
      role="group"
      aria-label={t.tv.title}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") go(index + 1);
        if (e.key === "ArrowLeft") go(index - 1);
      }}
    >
      {room && (
        <TVRoom
          active={active}
          screen={screen}
          labels={{ light: t.light, soundOn: t.sound.on, soundOff: t.sound.off }}
          onNext={nextChannel}
          onRandom={randomChannel}
          onReady={onReady}
        />
      )}
      <div className="tv-heading">
        <h2>{t.tv.title}</h2>
        <p className="tv-hint">{t.tv.hint}</p>
      </div>

      <div className="tv-set">
        <div className={`tv-screen dimension-${index % 4}`} ref={screen} aria-live="polite">
          <div key={channel.id} className="tv-program">
            <p className="tv-channel">{t.tv.channel} {index + 1} · {channel.section}</p>
            <h3>{channel.name}</h3>
            <p className="tv-status">{t.inProgress}</p>
            <p>{channel.text}</p>
            {channel.tags.length > 0 && <ul className="tags">{channel.tags.map((tag) => <li key={tag}>{tag}</li>)}</ul>}
            <div className="tv-links">
              {channel.demo && <a className="btn btn-solid" href={channel.demo} target="_blank" rel="noreferrer">{t.demo} ↗</a>}
              <a className="btn btn-solid" href={channel.link.href} target="_blank" rel="noreferrer">{channel.link.text} →</a>
            </div>
          </div>
          <span key={`static-${channel.id}`} className="tv-static" aria-hidden="true" />
        </div>

        <div className="tv-controls">
          <button type="button" className="btn" onClick={() => go(index - 1)} aria-label={t.tv.previous}>◀</button>
          {channels.map((c, i) => (
            <button key={c.id} type="button" className="btn tv-number" aria-pressed={i === index} aria-label={`${t.tv.channel} ${i + 1}: ${c.name}`} onClick={() => go(i)}>
              {i + 1}
            </button>
          ))}
          <button type="button" className="btn" onClick={() => go(index + 1)} aria-label={t.tv.next}>▶</button>
        </div>
      </div>
    </div>
  );
}

"use client";

import { useState } from "react";
import { github, links, projects, skillGroups, skills, timeline, type Content, type Locale } from "../../content/site";

export function About({ t, lang }: { t: Content; lang: Locale }) {
  const steps = timeline[lang];
  return (
    <ol className="thread">
      <li>
        <h3>{t.panel.goal}</h3>
        <p>{t.about}</p>
      </li>
      {steps.map((step) => (
        <li key={step.when + step.title}>
          <h3>{step.when}</h3>
          <strong>{step.title}</strong>
          <p>{step.text}</p>
        </li>
      ))}
      <li>
        <h3>{t.panel.learning}</h3>
        <ul className="words">{skills.learning.map((s) => <li key={s}>{s}</li>)}</ul>
      </li>
    </ol>
  );
}

// Símbolo de cada tecnología, como en una tabla de elementos.
const SYMBOLS: Record<string, string> = {
  HTML: "Ht", CSS: "Cs", JavaScript: "Js", Java: "Jv", JDBC: "Jd", Python: "Py", MySQL: "My",
  TypeScript: "Ts", React: "Re", "Next.js": "Nx", "Node.js": "Nd", "MySQL Server": "Ms",
};

function Element({ name, number, brewing, children }: { name: string; number: number; brewing?: boolean; children?: React.ReactNode }) {
  return (
    <li className={brewing ? "element brewing" : "element"} style={{ animationDelay: `${0.35 + number * 0.045}s` }}>
      <i aria-hidden="true">{number}</i>
      <b aria-hidden="true">{SYMBOLS[name] ?? name.slice(0, 2)}</b>
      <span>{name}</span>
      {children}
    </li>
  );
}

export function Skills({ t }: { t: Content }) {
  let number = 0;
  return (
    <>
      {skillGroups.map((group) => (
        <div key={group.id}>
          <h3>{t.panel.groups[group.id]}</h3>
          <ul className="elements">
            {group.items.map((item) => {
              const proof = projects.find((p) => p.id === item.project);
              return (
                <Element key={item.name} name={item.name} number={++number}>
                  {proof && (
                    <a href={proof.repo} target="_blank" rel="noreferrer" aria-label={`${item.name}: ${t.panel.usedIn} ${proof.name}`}>
                      {proof.name} ↗
                    </a>
                  )}
                </Element>
              );
            })}
          </ul>
        </div>
      ))}
      <h3>{t.learningTitle}</h3>
      <ul className="elements">
        {skills.learning.map((name) => <Element key={name} name={name} number={++number} brewing />)}
      </ul>
    </>
  );
}

// Dos periodos iguales de señal, para que el movimiento no tenga cortes.
const SEGMENT = [25, 21, 29, 12, 40, 18, 31, 25, 8, 44, 22, 27, 15, 36, 24, 26, 20, 30, 23, 25];
const WAVE = "M" + Array.from({ length: 61 }, (_, i) => `${i * 10},${SEGMENT[i % SEGMENT.length]}`).join(" L");
const FREQUENCIES = ["88.1", "94.7", "101.3", "107.9"];

export function Contact({ t }: { t: Content }) {
  const [copied, setCopied] = useState(false);
  const cards = [
    { label: "GitHub", detail: `@${github.split("/").pop()}`, href: links.github },
    { label: "LinkedIn", detail: t.panel.open, href: links.linkedin },
    { label: t.panel.email, detail: links.email, href: links.email && `mailto:${links.email}` },
    { label: t.resume, detail: t.panel.open, href: links.resume },
  ].filter((card) => card.href);

  const copy = async () => {
    await navigator.clipboard.writeText(links.email);
    setCopied(true);
  };

  return (
    <>
      <svg className="wave" viewBox="0 0 400 50" preserveAspectRatio="none" aria-hidden="true">
        <g>
          <path d={WAVE} />
        </g>
      </svg>
      <div className="dial" aria-hidden="true" />
      <p>{t.contactText}</p>
      <ul className="stations">
        {cards.map((card, i) => (
          <li key={card.label}>
            <a href={card.href} target="_blank" rel="noreferrer">
              <em aria-hidden="true">{FREQUENCIES[i]} FM</em>
              {card.label}
              <small>{card.detail} ↗</small>
            </a>
          </li>
        ))}
        {links.email && (
          <li>
            <button type="button" onClick={copy} aria-live="polite">
              <em aria-hidden="true">⧉</em>
              {copied ? t.panel.copied : t.panel.copy}
            </button>
          </li>
        )}
      </ul>
    </>
  );
}

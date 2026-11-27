"use client";

import Link from "next/link";
import { useState } from "react";

type Props = {
  label: string;
  items: { href: string; text: string }[];
  language: { href: string; text: string; lang: string };
};

export default function Menu({ label, items, language }: Props) {
  const [open, setOpen] = useState(false);

  return (
    <div className="menu" onKeyDown={(e) => e.key === "Escape" && setOpen(false)}>
      <button type="button" aria-expanded={open} aria-controls="menu-panel" onClick={() => setOpen(!open)}>
        {label}
        <span className="menu-lines" aria-hidden="true" />
      </button>
      {open && (
        <nav id="menu-panel" className="menu-panel">
          {items.map((item) => (
            <a key={item.href} href={item.href} onClick={() => setOpen(false)}>{item.text}</a>
          ))}
          <Link href={language.href} lang={language.lang}>{language.text}</Link>
        </nav>
      )}
    </div>
  );
}

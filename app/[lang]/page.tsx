import Journey from "../components/Journey";
import Menu from "../components/Menu";
import Panels from "../components/Panels";
import { content, name, type Locale } from "../../content/site";

export default async function Home({ params }: { params: Promise<{ lang: string }> }) {
  const lang = (await params).lang as Locale;
  const t = content[lang];
  const other = lang === "es" ? "en" : "es";

  // Orden del menú. Proyectos vive en la TV; el resto se abre en un panel.
  const menu = [
    { href: "#tv", text: t.nav.projects },
    { href: "#about", text: t.nav.about },
    { href: "#skills", text: t.nav.skills },
    { href: "#contact", text: t.nav.contact },
    { href: "#main", text: t.nav.home },
  ];

  return (
    <>
      <a className="skip" href="#main">{t.skip}</a>
      <header className="topbar">
        <a className="brand" href="#main">{name}</a>
        <Menu
          label={t.menu}
          items={menu}
          language={{ href: `/${other}`, text: t.otherLanguage, lang: other }}
        />
      </header>

      <main id="main">
        <Journey t={t} />

      </main>

      <Panels t={t} lang={lang} />

      <footer>
        <p>© {new Date().getFullYear()} {name}</p>
        <p className="credit">
          {t.credit.model}:{" "}
          <a href="https://sketchfab.com/3d-models/rick-and-morty-garage-fan-art-4e882af2241d43bc9870ad7ef13fe539">Rick and Morty Garage (Fan Art)</a>{" "}
          {t.credit.by} Mumladze28, <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>; {t.credit.changes}. {t.credit.note}
        </p>
      </footer>
    </>
  );
}

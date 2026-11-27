import Journey from "../components/Journey";
import Menu from "../components/Menu";
import { content, github, name, projects, skills, type Locale } from "../../content/site";

export default async function Home({ params }: { params: Promise<{ lang: string }> }) {
  const lang = (await params).lang as Locale;
  const t = content[lang];
  const other = lang === "es" ? "en" : "es";
  const skillGroups = [
    { title: t.usedTitle, list: skills.used },
    { title: t.learningTitle, list: skills.learning },
  ];

  return (
    <>
      <a className="skip" href="#main">{t.skip}</a>
      <header className="topbar">
        <a className="brand" href="#main">{name}</a>
        <Menu
          label={t.menu}
          items={Object.entries(t.nav).map(([id, text]) => ({ href: `#${id}`, text }))}
          language={{ href: `/${other}`, text: t.otherLanguage, lang: other }}
        />
      </header>

      <main id="main">
        <Journey t={t} />

        <section id="about">
          <h2>{t.nav.about}</h2>
          <p>{t.about}</p>
        </section>

        <section id="skills">
          <h2>{t.nav.skills}</h2>
          {skillGroups.map((group) => (
            <div key={group.title}>
              <h3>{group.title}</h3>
              <ul className="tags">{group.list.map((s) => <li key={s}>{s}</li>)}</ul>
            </div>
          ))}
        </section>

        <section id="projects">
          <h2>{t.nav.projects}</h2>
          <div className="grid">
            {projects.map((p) => (
              <article key={p.id}>
                <h3>{p.name}</h3>
                <p>{t.projects[p.id]}</p>
                <ul className="tags">{p.tags.map((s) => <li key={s}>{s}</li>)}</ul>
                <a href={p.repo} aria-label={`${t.code}: ${p.name}`}>{t.code} →</a>
              </article>
            ))}
          </div>
        </section>

        <section id="contact">
          <h2>{t.nav.contact}</h2>
          <p>{t.contactText}</p>
          <a className="button" href={github}>GitHub</a>
        </section>
      </main>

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

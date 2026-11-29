import { FaGithub, FaLinkedin, FaXTwitter } from "react-icons/fa6";
import { FiFile } from "react-icons/fi";
import { links, name, type Content } from "../../content/site";
import { asset } from "../../content/asset";

// Si todavía no hay enlace, se muestra el botón sin destino.
function MaybeLink({ href, className, label, pending, children }: {
  href: string;
  className: string;
  label: string;
  pending: string;
  children: React.ReactNode;
}) {
  return href ? (
    <a className={className} href={href} target="_blank" rel="noreferrer" aria-label={label}>{children}</a>
  ) : (
    <span className={`${className} pending`} role="link" aria-disabled="true" aria-label={`${label} (${pending})`} title={pending}>
      {children}
    </span>
  );
}

export default function Hero({ t, backdrop, ready, loading }: { t: Content; backdrop?: React.ReactNode; ready?: boolean; loading?: boolean }) {
  const [first, ...rest] = name.split(" ");
  const socials = [
    { label: "X", href: links.x, Icon: FaXTwitter },
    { label: "GitHub", href: links.github, Icon: FaGithub },
    { label: "LinkedIn", href: links.linkedin, Icon: FaLinkedin },
  ];

  return (
    <section className={ready ? "hero hero-3d" : "hero"}>
      {backdrop}
      {/* Imagen del garaje mientras carga el 3D; también es el fondo de la versión simple. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className={ready ? "poster gone" : "poster"} src={asset("/posters/garage.jpg")} alt="" fetchPriority="high" />
      {loading && (
        <p className="loader" role="status">
          <span aria-hidden="true" />
          {t.loading}
        </p>
      )}
      <div className="hero-inner">
        <div className="hero-text">
          <p className="greeting blur-in" style={{ animationDelay: ".7s" }}>{t.greeting}</p>
          <h1 className="blur-in" style={{ animationDelay: "1s" }}>
            {first} <br />
            {rest.join(" ")}
          </h1>
          <p className="role blur-in" style={{ animationDelay: "1.2s" }}>{t.title}</p>

          <div className="hero-actions rise-in">
            <MaybeLink className="btn btn-solid" href={links.resume} label={t.resume} pending={t.pending}>
              <FiFile size={22} aria-hidden="true" /> {t.resume}
            </MaybeLink>
            <div className="hero-row">
              <a className="btn" href="#contact">{t.hire}</a>
              {socials.map(({ label, href, Icon }) => (
                <MaybeLink key={label} className="btn btn-icon" href={href} label={label} pending={t.pending}>
                  <Icon size={24} aria-hidden="true" />
                </MaybeLink>
              ))}
            </div>
          </div>
        </div>
      </div>
      {ready && <p className="explore">{t.explore}</p>}
      <a className="tv-shortcut btn" href="#tv">📺 {t.seeProjects}</a>
      {!ready && <a className="scroll-cue" href="#tv" aria-label={t.tv.title}><span /></a>}
    </section>
  );
}

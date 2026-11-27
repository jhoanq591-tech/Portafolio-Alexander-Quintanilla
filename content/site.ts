// Todo el texto del portafolio vive aquí. Edita este archivo para cambiarlo.
export const locales = ["es", "en"] as const;
export type Locale = (typeof locales)[number];

export const name = "Alexander Quintanilla";
export const github = "https://github.com/jhoanq591-tech";

// Pega aquí tus enlaces. Mientras estén vacíos, el botón no lleva a ningún sitio.
export const links = { resume: "", x: "", github, linkedin: "" };

export const content = {
  es: {
    greeting: "Hola, soy",
    loading: "Abriendo el garaje…",
    light: "Luz",
    sound: { on: "Activar sonido", off: "Silenciar" },
    skipTrip: "Saltar viaje",
    explore: "Mueve el ratón para mirar alrededor, haz clic en los objetos o baja para cruzar el portal",
    credit: { model: "Modelo 3D del garaje", by: "de", changes: "convertido a GLB y adaptado para la web", note: "Fan art no oficial, sin afiliación con los creadores de la serie." },
    tv: {
      title: "TV interdimensional",
      hint: "Mira a los lados. Cambia de canal con el control remoto o la caja de cable.",
      channel: "Canal",
      previous: "Canal anterior",
      next: "Canal siguiente",
      more: "Ver sección",
      skills: "Tecnologías de mis repositorios y de mi ruta de aprendizaje.",
    },
    title: "Desarrollador Full Stack en formación",
    resume: "Currículum",
    hire: "Contrátame",
    menu: "Menú",
    pending: "Disponible pronto",
    intro: "Estoy aprendiendo a crear aplicaciones web completas, un proyecto a la vez.",
    skip: "Saltar al contenido",
    otherLanguage: "English",
    nav: { about: "Sobre mí", skills: "Habilidades", projects: "Proyectos", contact: "Contacto" },
    viewProjects: "Ver proyectos",
    about: "Mi meta es ser desarrollador full stack. Este portafolio reúne mis proyectos y crecerá junto con mi aprendizaje.",
    usedTitle: "Presentes en mis repositorios",
    learningTitle: "En mi ruta de aprendizaje",
    code: "Ver código",
    contactText: "Puedes ver mi trabajo y encontrarme en GitHub.",
    projects: {
      crediya: "Gestión de préstamos y cobros con Java, JDBC y MySQL.",
      buseta: "Proyecto web hecho con HTML, CSS y JavaScript.",
    },
  },
  en: {
    greeting: "Hi, I am",
    loading: "Opening the garage…",
    light: "Light",
    sound: { on: "Enable sound", off: "Mute" },
    skipTrip: "Skip trip",
    explore: "Move the mouse to look around, click objects or scroll to cross the portal",
    credit: { model: "Garage 3D model", by: "by", changes: "converted to GLB and adapted for the web", note: "Unofficial fan art, not affiliated with the creators of the show." },
    tv: {
      title: "Interdimensional TV",
      hint: "Look around. Change channels with the remote or the cable box.",
      channel: "Channel",
      previous: "Previous channel",
      next: "Next channel",
      more: "View section",
      skills: "Technologies from my repositories and my learning path.",
    },
    title: "Aspiring Full Stack Developer",
    resume: "Resume",
    hire: "Hire Me",
    menu: "Menu",
    pending: "Coming soon",
    intro: "I am learning to build complete web applications, one project at a time.",
    skip: "Skip to content",
    otherLanguage: "Español",
    nav: { about: "About", skills: "Skills", projects: "Projects", contact: "Contact" },
    viewProjects: "View projects",
    about: "My goal is to become a full stack developer. This portfolio collects my projects and will grow as I learn.",
    usedTitle: "Found in my repositories",
    learningTitle: "On my learning path",
    code: "View code",
    contactText: "You can see my work and find me on GitHub.",
    projects: {
      crediya: "Loan and payment collection management with Java, JDBC and MySQL.",
      buseta: "Web project built with HTML, CSS and JavaScript.",
    },
  },
};

export type Content = (typeof content)[Locale];

export const skills = {
  used: ["HTML", "CSS", "JavaScript", "Python", "Java"],
  learning: ["TypeScript", "React", "Next.js", "Node.js", "PostgreSQL"],
};

export const projects = [
  { id: "crediya", name: "CrediYa", repo: `${github}/crediya`, tags: ["Java", "JDBC", "MySQL"] },
  { id: "buseta", name: "Proyecto Buseta", repo: `${github}/Proyecto-Buseta`, tags: ["HTML", "CSS", "JavaScript"] },
] as const;

// Todo el texto del portafolio vive aquí. Edita este archivo para cambiarlo.
export const locales = ["es", "en"] as const;
export type Locale = (typeof locales)[number];

export const name = "Alexander Quintanilla";
export const github = "https://github.com/jhoanq591-tech";

// Pega aquí tus enlaces. Mientras estén vacíos, el botón no lleva a ningún sitio.
export const links = {
  resume: "https://drive.google.com/file/d/1uSxZvSJKSGB7bLSdkQEdruJZEwwIFgQn/view?usp=sharing",
  x: "https://x.com/jhoanq591",
  github,
  linkedin: "https://www.linkedin.com/in/jhoan-quintanilla-54b8643b5",
  email: "",
};

// Tu historia en pasos. Mientras esté vacía no se muestra. Ejemplo:
//   { when: "2026", title: "Qué empecé", text: "Una frase corta." }
export type Step = { when: string; title: string; text: string };
export const timeline: Record<"es" | "en", Step[]> = { es: [], en: [] };

export const content = {
  es: {
    greeting: "Hola, soy",
    loading: "Abriendo el garaje…",
    light: "Luz",
    sound: { on: "Activar sonido", off: "Silenciar" },
    explore: "Mueve el ratón y haz clic en los objetos. La pistola abre el portal a tus proyectos.",
    seeProjects: "Ver proyectos en la TV",
    panel: {
      source: { about: "Proyección · tablero", skills: "Análisis · frascos", contact: "Señal entrante · radio" },
      goal: "Perfil", learning: "Ahora estoy aprendiendo", journey: "Mi recorrido",
      groups: { frontend: "Frontend", backend: "Backend y lenguajes", data: "Bases de datos" },
      usedIn: "Usado en", repos: "En mis repositorios",
      open: "Abrir", copy: "Copiar correo", copied: "Correo copiado", email: "Correo",
      previous: "Anterior", next: "Siguiente",
    },
    credit: { model: "Modelo 3D del garaje", by: "de", changes: "convertido a GLB y adaptado para la web", note: "Fan art no oficial, sin afiliación con los creadores de la serie." },
    tv: {
      title: "TV interdimensional",
      hint: "Mira a los lados. Cambia de canal con el control remoto o la caja de cable.",
      channel: "Canal",
      previous: "Canal anterior",
      next: "Canal siguiente",
    },
    title: "Desarrollador Full Stack con IA",
    resume: "Currículum",
    hire: "Contrátame",
    menu: "Menú",
    pending: "Disponible pronto",
    intro: "Estoy aprendiendo a crear aplicaciones web completas, un proyecto a la vez.",
    skip: "Saltar al contenido",
    otherLanguage: "English",
    nav: { about: "Sobre mí", skills: "Habilidades", projects: "Proyectos", contact: "Contacto", home: "Volver al garaje" },
    close: "Cerrar",
    inProgress: "En mejora",
    about: "Soy desarrollador full stack con IA. Creo aplicaciones web apoyándome en herramientas de inteligencia artificial y sigo ampliando mis habilidades.",
    usedTitle: "Presentes en mis repositorios",
    learningTitle: "En mi ruta de aprendizaje",
    code: "Ver código",
    demo: "Ver demo",
    contactText: "Puedes ver mi trabajo y encontrarme en GitHub.",
    projects: {
      crediya: "Gestión de préstamos y cobros con Java, JDBC y MySQL.",
      uberx: "Prototipo de una app para reservar viajes espaciales ficticios, hecho con HTML, CSS y JavaScript.",
      kryze: "Tienda web de demostración con catálogo, carrito, pedidos y panel de administración.",
      catalogo: "Proyecto en equipo: catálogo de empanadas por consola en Python, con datos guardados en JSON.",
      salas: "Proyecto en equipo con Scrum: reservas de salas en una app de escritorio con Python, Tkinter y SQLite.",
    },
  },
  en: {
    greeting: "Hi, I am",
    loading: "Opening the garage…",
    light: "Light",
    sound: { on: "Enable sound", off: "Mute" },
    explore: "Move the mouse and click the objects. The gun opens the portal to the projects.",
    seeProjects: "See projects on the TV",
    panel: {
      source: { about: "Projection · corkboard", skills: "Analysis · flasks", contact: "Incoming signal · radio" },
      goal: "Profile", learning: "Currently learning", journey: "My journey",
      groups: { frontend: "Frontend", backend: "Backend and languages", data: "Databases" },
      usedIn: "Used in", repos: "In my repositories",
      open: "Open", copy: "Copy email", copied: "Email copied", email: "Email",
      previous: "Previous", next: "Next",
    },
    credit: { model: "Garage 3D model", by: "by", changes: "converted to GLB and adapted for the web", note: "Unofficial fan art, not affiliated with the creators of the show." },
    tv: {
      title: "Interdimensional TV",
      hint: "Look around. Change channels with the remote or the cable box.",
      channel: "Channel",
      previous: "Previous channel",
      next: "Next channel",
    },
    title: "AI-Assisted Full Stack Developer",
    resume: "Resume",
    hire: "Hire Me",
    menu: "Menu",
    pending: "Coming soon",
    intro: "I am learning to build complete web applications, one project at a time.",
    skip: "Skip to content",
    otherLanguage: "Español",
    nav: { about: "About", skills: "Skills", projects: "Projects", contact: "Contact", home: "Back to the garage" },
    close: "Close",
    inProgress: "Being improved",
    about: "I am an AI-assisted full stack developer. I build web applications with the help of artificial intelligence tools and keep expanding my skills.",
    usedTitle: "Found in my repositories",
    learningTitle: "On my learning path",
    code: "View code",
    demo: "Live demo",
    contactText: "You can see my work and find me on GitHub.",
    projects: {
      crediya: "Loan and payment collection management with Java, JDBC and MySQL.",
      uberx: "Prototype of a booking app for fictional space trips, built with HTML, CSS and JavaScript.",
      kryze: "Demo web store with a catalog, cart, orders and an admin panel.",
      catalogo: "Team project: a console catalog for an empanada business, written in Python with JSON storage.",
      salas: "Scrum team project: a desktop room booking app built with Python, Tkinter and SQLite.",
    },
  },
};

export type Content = (typeof content)[Locale];

export const skills = {
  used: ["HTML", "CSS", "JavaScript", "Python", "Java"],
  learning: ["TypeScript", "React", "Next.js", "Node.js", "MySQL Server"],
};

export const projects = [
  { id: "crediya", name: "CrediYa", repo: `${github}/crediya`, demo: "", tags: ["Java", "JDBC", "MySQL"] },
  { id: "uberx", name: "UberX Espacial", repo: `${github}/Proyecto-UberX`, demo: "https://jhoanq591-tech.github.io/Proyecto-UberX/", tags: ["HTML", "CSS", "JavaScript"] },
  { id: "kryze", name: "Kryze Mode", repo: `${github}/Proyecto-JavaScript`, demo: "https://jhoanq591-tech.github.io/Proyecto-JavaScript/", tags: ["HTML", "CSS", "JavaScript"] },
  { id: "catalogo", name: "La Empanadera", repo: `${github}/Gestion-Catalogo-Python`, demo: "", tags: ["Python", "JSON"] },
  { id: "salas", name: "Nexus Hub", repo: "https://github.com/SantiagoToledoSilvera/gestion-salas-salones-scrum", demo: "", tags: ["Python", "Tkinter", "SQLite", "Scrum"] },
] as const;

// Habilidades presentes en tus repositorios, por grupo. "project" enlaza la prueba.
type ProjectId = (typeof projects)[number]["id"];
export const skillGroups: { id: "frontend" | "backend" | "data"; items: { name: string; project?: ProjectId }[] }[] = [
  { id: "frontend", items: [{ name: "HTML", project: "uberx" }, { name: "CSS", project: "uberx" }, { name: "JavaScript", project: "kryze" }] },
  { id: "backend", items: [{ name: "Java", project: "crediya" }, { name: "JDBC", project: "crediya" }, { name: "Python", project: "catalogo" }] },
  { id: "data", items: [{ name: "MySQL", project: "crediya" }] },
];

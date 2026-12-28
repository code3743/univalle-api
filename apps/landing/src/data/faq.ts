import { site } from "../config/site";

export const faq: { q: string; a: string; link?: { href: string; label: string } }[] = [
  {
    q: "¿Qué es Univalle App?",
    a: "Una app móvil no oficial que reúne en una sola interfaz los servicios que la Universidad del Valle ofrece en sistemas separados: SIRA, restaurante, biblioteca, evaluación docente y noticias.",
  },
  {
    q: "¿Es una app oficial de la universidad?",
    a: "No. Es un proyecto independiente, sin afiliación, respaldo ni desarrollo por parte de la Universidad del Valle.",
  },
  {
    q: "¿Quién puede utilizarla?",
    a: "Estudiantes de la Universidad del Valle con usuario y contraseña de SIRA. Algunas funciones dependen de tu sede: el restaurante aplica para las sedes en Cali.",
  },
  {
    q: "¿Dónde puedo descargarla?",
    a: "Está en Google Play para Android. Hoy no hay versión publicada para iOS.",
    link: { href: site.links.playStore, label: "Abrir Google Play" },
  },
  {
    q: "¿Es un proyecto Open Source?",
    a: "Sí. El código de la app móvil se publica bajo la licencia MIT.",
    link: { href: "/licencia", label: "Qué permite la licencia" },
  },
  {
    q: "¿Dónde puedo consultar el código fuente?",
    a: "En GitHub, en el repositorio code3743/univalle_app.",
    link: { href: site.links.appRepo, label: "Ver repositorio" },
  },
  {
    q: "¿Cómo puedo contribuir?",
    a: "Haz un fork, crea una rama y abre un pull request con un título en formato Conventional Commits. También puedes reportar errores, proponer funciones o mejorar la documentación.",
    link: { href: site.links.contributing, label: "Guía de contribución" },
  },
  {
    q: "¿Qué información usa la aplicación?",
    a: "Tus credenciales de SIRA, que quedan guardadas en tu teléfono, y la información académica que los sistemas de la universidad devuelven para mostrarla. El proyecto no tiene un servidor que almacene tus notas ni tu contraseña. La foto de perfil se obtiene de U-Planner, que recibe tus credenciales.",
    link: { href: "/privacidad", label: "Leer la política de privacidad" },
  },
  {
    q: "¿Dónde puedo consultar la política de privacidad?",
    a: "En la página de privacidad de este sitio, la misma que está enlazada desde la ficha de Google Play.",
    link: { href: "/privacidad", label: "Ir a privacidad" },
  },
];

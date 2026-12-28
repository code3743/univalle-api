import type { ImageMetadata } from "astro";
import card from "../assets/screens/card.png";
import grades from "../assets/screens/grades.png";
import library from "../assets/screens/library.png";
import news from "../assets/screens/news.png";
import rating from "../assets/screens/rating.png";
import resolution from "../assets/screens/resolution.png";
import restaurant from "../assets/screens/restaurant.png";
import schedule from "../assets/screens/schedule.png";

export type Accent = "red" | "green" | "violet" | "amber" | "blue" | "pink";

export interface Feature {
  id: string;
  name: string;
  hook: string;
  description: string;
  icon: string;
  accent: Accent;
  size: "xl" | "wide" | "tall" | "base";
  screen?: ImageMetadata;
  badge?: string;
}

export const features: Feature[] = [
  {
    id: "notas",
    name: "Notas y promedio",
    hook: "Tu historial, semestre a semestre.",
    description:
      "Calificaciones por periodo, promedio, créditos, mérito académico y homologaciones.",
    icon: "notebook-text",
    accent: "red",
    size: "xl",
    screen: grades,
  },
  {
    id: "horario",
    name: "Horario de clases",
    hook: "¿Y ahora en qué salón es?",
    description:
      "Tus clases por día, con hora, edificio, aula, sede y docente.",
    icon: "calendar",
    accent: "violet",
    size: "tall",
    screen: schedule,
  },
  {
    id: "carne",
    name: "Carné digital",
    hook: "Siempre contigo.",
    description:
      "Tu carné estudiantil en pantalla, con código QR y código de barras.",
    icon: "id-card",
    accent: "blue",
    size: "tall",
    screen: card,
  },
  {
    id: "curriculo",
    name: "Resolución del programa",
    hook: "Mira qué desbloquea cada materia.",
    description:
      "El plan de estudios por semestre, con prerrequisitos y lo que habilita cada asignatura.",
    icon: "route",
    accent: "amber",
    size: "wide",
    screen: resolution,
  },
  {
    id: "docentes",
    name: "Calificar docentes",
    hook: "La evaluación, sin vueltas.",
    description: "Responde la evaluación docente paso a paso desde el celular.",
    icon: "star",
    accent: "blue",
    size: "base",
    screen: rating,
  },
  {
    id: "tabulado",
    name: "Tabulado",
    hook: "Guárdalo como imagen.",
    description:
      "Consulta tu tabulado de materias y guárdalo en la galería cuando lo necesites.",
    icon: "layers",
    accent: "green",
    size: "base",
  },
  {
    id: "restaurante",
    name: "Restaurante universitario",
    hook: "Tiquetes y menú de la semana.",
    description:
      "Consulta almuerzos acumulados, inicia la compra y revisa el menú. El pago se completa en el sitio oficial. Aplica para las sedes en Cali.",
    icon: "utensils",
    accent: "pink",
    size: "wide",
    screen: restaurant,
    badge: "En pruebas",
  },
  {
    id: "biblioteca",
    name: "Biblioteca",
    hook: "Que no te coja la multa.",
    description: "Préstamos, fechas de vencimiento, multas y renovación.",
    icon: "library",
    accent: "pink",
    size: "base",
    screen: library,
  },
  {
    id: "noticias",
    name: "Noticias",
    hook: "Lo que pasa en la U.",
    description: "Las publicaciones de la Agencia de Noticias Univalle.",
    icon: "newspaper",
    accent: "green",
    size: "base",
    screen: news,
  },
];

export const extras = [
  "Inicio de sesión con tu usuario de SIRA",
  "Recuperación de contraseña",
  "Perfil del estudiante con foto",
  "Anuncios del proyecto",
];

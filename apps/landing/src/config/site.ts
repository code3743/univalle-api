const APP_REPO = "https://github.com/code3743/univalle_app";
const PLATFORM_REPO = "https://github.com/code3743/univalle-api";

export const site = {
  name: "Univalle App",
  tagline: "La U cabe en tu bolsillo.",
  description:
    "App no oficial y open source para estudiantes de la Universidad del Valle: notas, horario, currículo, carné digital, restaurante y biblioteca en un solo lugar.",
  locale: "es_CO",
  contactEmail: "jotalopez.dev@gmail.com",
  author: "Jota E. López",
  links: {
    playStore:
      "https://play.google.com/store/apps/details?id=dev.jotalopez.univalle_app",
    appRepo: APP_REPO,
    platformRepo: PLATFORM_REPO,
    readme: `${APP_REPO}#readme`,
    contributing: `${APP_REPO}/blob/main/CONTRIBUTING.md`,
    codeOfConduct: `${APP_REPO}/blob/main/CODE_OF_CONDUCT.md`,
    licenseFile: `${APP_REPO}/blob/main/LICENSE`,
    issues: `${APP_REPO}/issues`,
    bug: `${APP_REPO}/issues/new?template=bug_report.md`,
    proposal: `${APP_REPO}/issues/new?template=enhancement_proposal.md`,
    question: `${APP_REPO}/issues/new?template=question.md`,
    docsIssue: `${APP_REPO}/issues/new?template=documentation.md`,
    contributors: `${APP_REPO}/graphs/contributors`,
    quality: "https://sonarcloud.io/summary/new_code?id=code3743_univalle_app",
  },
} as const;

/**
 * Legal data that is not documented in any repository. A `null` value renders
 * as a highlighted "Por completar" marker on the legal pages.
 */
export const legal: {
  updatedAt: string;
  updatedAtIso: string;
  controllerName: string;
  controllerId: string | null;
  controllerAddress: string | null;
  serverHosting: string | null;
  logRetention: string | null;
} = {
  updatedAt: "28 de diciembre de 2026",
  updatedAtIso: "2026-12-28",
  controllerName: "Jota E. López",
  controllerId: null,
  controllerAddress: null,
  serverHosting: null,
  logRetention: null,
};

export const nav = [
  { href: "/#funciones", label: "Funciones" },
  { href: "/#experiencia", label: "La app" },
  { href: "/arquitectura", label: "Arquitectura" },
  { href: "/#open-source", label: "Open Source" },
  { href: "/#faq", label: "Preguntas" },
];

export interface UniversitySystem {
  id: string;
  name: string;
  host: string;
  gives: string;
  format: "HTML" | "JSON";
  sends: string;
  thirdParty?: boolean;
}

export const systems: UniversitySystem[] = [
  { id: "sira", name: "SIRA", host: "sira.univalle.edu.co", gives: "Perfil, notas, tabulado y currículo", format: "HTML", sends: "Usuario y contraseña" },
  { id: "sira1", name: "SIRA público", host: "sira1.univalle.edu.co", gives: "Horario de clases", format: "HTML", sends: "Las materias a consultar" },
  { id: "clave", name: "Recuperar clave", host: "swebse58.univalle.edu.co", gives: "Restablecimiento de contraseña", format: "HTML", sends: "Usuario" },
  { id: "uplanner", name: "U-Planner", host: "univalle-api.u-planner.com", gives: "Foto de perfil", format: "JSON", sends: "Usuario y contraseña", thirdParty: true },
  { id: "restaurante", name: "Restaurante", host: "restauranteuniversitario.univalle.edu.co", gives: "Tiquetes de almuerzo", format: "HTML", sends: "Usuario y contraseña" },
  { id: "menu", name: "Menú semanal", host: "vicebienestar.univalle.edu.co", gives: "Menú del restaurante", format: "HTML", sends: "Nada personal" },
  { id: "opac", name: "Biblioteca OPAC", host: "opac.univalle.edu.co", gives: "Préstamos, multas y renovación", format: "HTML", sends: "Código estudiantil (sin contraseña)" },
  { id: "evaluacion", name: "Evaluación docente", host: "evaluacioncursos.univalle.edu.co", gives: "Docentes por evaluar y envío de respuestas", format: "HTML", sends: "Usuario, contraseña y tus respuestas" },
  { id: "noticias", name: "Agencia de Noticias", host: "www.univalle.edu.co", gives: "Noticias", format: "HTML", sends: "Nada personal" },
];

export const layers = [
  {
    id: "presentation",
    name: "Presentación",
    role: "Lo que ves y tocas",
    parts: ["Views / Widgets", "ViewModels (@riverpod)"],
  },
  {
    id: "domain",
    name: "Dominio",
    role: "Las reglas, sin HTTP ni HTML",
    parts: ["Use Cases", "Entities", "Repository (interfaz)"],
  },
  {
    id: "data",
    name: "Datos",
    role: "Habla con cada sistema",
    parts: ["RepositoryImpl", "RemoteDataSource (dio + html)", "Models"],
  },
];

export const requestFlow = [
  { who: "Tú", what: "Abres una pantalla" },
  { who: "ViewModel", what: "Llama al caso de uso" },
  { who: "UseCase", what: "Pide el dato al repositorio" },
  { who: "DataSource", what: "Hace la petición HTTP con tu sesión" },
  { who: "Universidad", what: "Responde, casi siempre en HTML" },
  { who: "Parser", what: "Convierte el HTML en un modelo" },
  { who: "Pantalla", what: "Muestra el dato o un error legible" },
];

export const stack = [
  { group: "Interfaz", items: ["Flutter", "google_fonts", "flutter_svg", "barcode_widget", "webview_flutter"] },
  { group: "Estado y navegación", items: ["Riverpod (codegen)", "go_router"] },
  { group: "Red y parsing", items: ["dio", "dio_cookie_manager", "cookie_jar", "html"] },
  { group: "Dispositivo", items: ["shared_preferences", "url_launcher", "gal", "package_info_plus"] },
  { group: "Configuración remota", items: ["Express", "Prisma", "PostgreSQL", "Vite + React (panel)"] },
  { group: "Calidad", items: ["flutter_test", "mocktail", "GitHub Actions", "SonarCloud"] },
];

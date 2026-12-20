/**
 * Personas DEMO. Todos los nombres, afiliaciones y ORCID son FICTICIOS.
 * Los ORCID usan el bloque 0000-0000-*, que ORCID no asigna a personas reales.
 */
export const DEMO_PASSWORD = "Demo-Humboldt-2027";

export const demoUsers = [
  { key: "chief", email: "editor.jefe@demo.humboldtiana.example", name: "Clara Montehierro (DEMO)", roles: ["EDITOR_IN_CHIEF", "EDITOR"] },
  { key: "editor", email: "editor@demo.humboldtiana.example", name: "Tomás Arribalzaga (DEMO)", roles: ["EDITOR"] },
  { key: "editor2", email: "editora.botanica@demo.humboldtiana.example", name: "Rosa Quintanilla Ferraz (DEMO)", roles: ["EDITOR", "REVIEWER"] },
  { key: "reviewer", email: "revisor@demo.humboldtiana.example", name: "Lucía Ferrandiz Olave (DEMO)", roles: ["REVIEWER"] },
  { key: "reviewer2", email: "revisor2@demo.humboldtiana.example", name: "Andrés Quillcahuasi (DEMO)", roles: ["REVIEWER", "AUTHOR"] },
  { key: "author", email: "autor@demo.humboldtiana.example", name: "Mariana Valdeoro (DEMO)", roles: ["AUTHOR"] },
] as const;

export const demoAuthors = [
  {
    key: "valdeoro", userKey: "author", givenName: "Mariana", familyName: "Valdeoro", n: 1, country: "Perú",
    affiliation: "Instituto de Biodiversidad Andina DEMO (institución ficticia), Lima, Perú",
    biography: "Perfil DEMO. Entomóloga ficticia dedicada a la sistemática de escarabajos coprófagos (Scarabaeinae) de bosques montanos y a inventarios de Lepidoptera en la Amazonía occidental.",
  },
  {
    key: "condemayta", givenName: "Nayra", familyName: "Condemaita Huarcaya", n: 2, country: "Perú",
    affiliation: "Instituto de Biodiversidad Andina DEMO (institución ficticia), Cusco, Perú",
    biography: "Perfil DEMO. Herpetóloga ficticia; estudia la ecología y la distribución altitudinal de ranas terrestres del género Pristimantis en la vertiente oriental de los Andes.",
  },
  {
    key: "sotomarin", givenName: "Elena", familyName: "Sotomarín", n: 3, country: "Colombia",
    affiliation: "Laboratorio de Micología Tropical DEMO (institución ficticia), Bogotá, Colombia",
    biography: "Perfil DEMO. Micóloga ficticia especializada en hongos entomopatógenos (Hypocreales) y en la documentación de interacciones hongo-insecto en bosques húmedos tropicales.",
  },
  {
    key: "ilaquita", givenName: "Joaquín", familyName: "Ilaquita Barreda", n: 4, country: "Ecuador",
    affiliation: "Museo Amazónico de Historia Natural DEMO (institución ficticia), Quito, Ecuador",
    biography: "Perfil DEMO. Curador ficticio de colecciones entomológicas; trabaja en digitalización de colecciones y estándares Darwin Core.",
  },
  {
    key: "achahui", givenName: "Rafael", familyName: "Achahuí Ledezma", n: 5, country: "Bolivia",
    affiliation: "Herbario Andino DEMO (institución ficticia), La Paz, Bolivia",
    biography: "Perfil DEMO. Botánico ficticio; estudia la flora de los bosques de Polylepis y la taxonomía de Fabaceae neotropicales.",
  },
  {
    key: "calderoja", givenName: "Inés", familyName: "Calderoja Vint", n: 6, country: "Chile",
    affiliation: "Centro de Biogeografía Evolutiva DEMO (institución ficticia), Santiago, Chile",
    biography: "Perfil DEMO. Biogeógrafa ficticia interesada en la diversificación de linajes andinos y en la historia de la exploración naturalista.",
  },
  {
    key: "oyarce", givenName: "Samuel", familyName: "Oyarce Lindqvist", n: 7, country: "Ecuador",
    affiliation: "Estación Biológica de Montaña DEMO (institución ficticia), Ecuador",
    biography: "Perfil DEMO. Ornitólogo ficticio; estudia la ecología de forrajeo de colibríes altoandinos y sus redes de polinización.",
  },
  {
    key: "montehierba", givenName: "Beatriz", familyName: "Montehierba Saldías", n: 8, country: "Colombia",
    affiliation: "Programa de Conservación de Ecosistemas DEMO (institución ficticia), Medellín, Colombia",
    biography: "Perfil DEMO. Ecóloga de la conservación ficticia; evalúa el estado de conservación de ecosistemas de montaña y bosques inundables.",
  },
] as const;

export const demoBoard = [
  { name: "Clara Montehierro (DEMO)", position: "Editora en jefe", affiliation: "Institución ficticia DEMO", country: "—", userKey: "chief" },
  { name: "Tomás Arribalzaga (DEMO)", position: "Editor de sección: Zoología y Entomología", affiliation: "Institución ficticia DEMO", country: "—", userKey: "editor" },
  { name: "Rosa Quintanilla Ferraz (DEMO)", position: "Editora de sección: Botánica y Micología", affiliation: "Institución ficticia DEMO", country: "—", userKey: "editor2" },
  { name: "Puesto vacante", position: "Editor/a de sección: Biogeografía y Evolución", affiliation: null, country: null, userKey: null },
  { name: "Puesto vacante", position: "Editor/a de datos y bioinformática de biodiversidad", affiliation: null, country: null, userKey: null },
  { name: "Puesto vacante", position: "Comité científico internacional (en conformación)", affiliation: null, country: null, userKey: null },
] as const;

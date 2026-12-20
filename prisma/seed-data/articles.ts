/**
 * ARTÍCULOS DE DEMOSTRACIÓN.
 * Todo el contenido (autores, afiliaciones, especies nuevas, datos, localidades, DOI) es FICTICIO.
 * Las referencias marcadas "[Referencia DEMO ficticia]" no existen. Las demás son obras reales
 * de dominio general citadas solo como contexto bibliográfico.
 */

type Sec = { id: string; title: string; content: string };
export type ArticleSeed = {
  key: string;
  slug: string;
  title: string;
  titleEn: string;
  type:
    | "ORIGINAL_ARTICLE" | "SCIENTIFIC_NOTE" | "REVIEW" | "SHORT_COMMUNICATION" | "BIODIVERSITY_INVENTORY"
    | "NEW_RECORD" | "TAXONOMIC_NOTE" | "SPECIES_DESCRIPTION" | "NATURAL_HISTORY" | "PERSPECTIVE";
  disciplines: string[];
  regions: string[];
  abstract: string;
  abstractEn: string;
  keywords: string[];
  keywordsEn: string[];
  authors: { key: string; corresponding?: boolean; credit: string[] }[];
  issue: 1 | 2;
  pages: [number, number];
  dates: { received: string; revised: string; accepted: string; published: string };
  sections: Sec[];
  figures: { label: string; caption: string; image: string; alt: string }[];
  tables: { label: string; caption: string; columns: string[]; rows: string[][]; notes?: string }[];
  references: { text: string; doi?: string }[];
  supplementary: { label: string; description: string; format: string }[];
  funding: string;
  conflicts: string;
  contributions: string;
  dataAvailability: string;
  acknowledgements?: string;
  taxa: { key: string; role: "NEW_TAXON" | "NEW_RECORD" | "STUDIED" | "MENTIONED" }[];
  localities: { key: string; name: string; kind: "SAMPLING_SITE" | "TYPE_LOCALITY" | "EXPEDITION" | "RECORD" | "STUDY_AREA"; country: string; region: string; lat: number; lon: number; elev?: number; description?: string; geometry?: unknown }[];
  records: { taxon: string; locality: string; date: string; basis?: string; count?: number; catalog?: string; recordedBy?: string }[];
};

const DEMO_CONFLICTS = "Los autores (ficticios, DEMO) declaran no tener conflictos de interés.";
const DEMO_FUNDING = "DEMO: financiación ficticia incluida solo para ilustrar el campo. No corresponde a ninguna agencia real.";

const REF = {
  humboldt1807: { text: "Humboldt, A. von & Bonpland, A. (1807). *Essai sur la géographie des plantes*. Paris: Levrault, Schoell et Compagnie." },
  myers2000: { text: "Myers, N., Mittermeier, R. A., Mittermeier, C. G., da Fonseca, G. A. B. & Kent, J. (2000). Biodiversity hotspots for conservation priorities. *Nature*, 403, 853–858.", doi: "10.1038/35002501" },
  hughes2006: { text: "Hughes, C. & Eastwood, R. (2006). Island radiation on a continental scale: exceptional rates of plant diversification after uplift of the Andes. *Proceedings of the National Academy of Sciences*, 103(27), 10334–10339.", doi: "10.1073/pnas.0601928103" },
  hoorn2010: { text: "Hoorn, C., Wesselingh, F. P., ter Steege, H., et al. (2010). Amazonia through time: Andean uplift, climate change, landscape evolution, and biodiversity. *Science*, 330, 927–931.", doi: "10.1126/science.1194585" },
  wieczorek2012: { text: "Wieczorek, J., Bloom, D., Guralnick, R., et al. (2012). Darwin Core: an evolving community-developed biodiversity data standard. *PLoS ONE*, 7(1), e29715.", doi: "10.1371/journal.pone.0029715" },
  chao2012: { text: "Chao, A. & Jost, L. (2012). Coverage-based rarefaction and extrapolation: standardizing samples by completeness rather than size. *Ecology*, 93, 2533–2547.", doi: "10.1890/11-1952.1" },
  hsieh2016: { text: "Hsieh, T. C., Ma, K. H. & Chao, A. (2016). iNEXT: an R package for rarefaction and extrapolation of species diversity (Hill numbers). *Methods in Ecology and Evolution*, 7, 1451–1456.", doi: "10.1111/2041-210X.12613" },
  nichols2008: { text: "Nichols, E., Spector, S., Louzada, J., et al. (2008). Ecological functions and ecosystem services provided by Scarabaeinae dung beetles. *Biological Conservation*, 141, 1461–1474.", doi: "10.1016/j.biocon.2008.04.011" },
  antonelli2011: { text: "Antonelli, A. & Sanmartín, I. (2011). Why are there so many plant species in the Neotropics? *Taxon*, 60, 403–414.", doi: "10.1002/tax.602010" },
  rull2011: { text: "Rull, V. (2011). Neotropical biodiversity: timing and potential drivers. *Trends in Ecology & Evolution*, 26, 508–513.", doi: "10.1016/j.tree.2011.05.011" },
  mcguire2014: { text: "McGuire, J. A., Witt, C. C., Remsen, J. V., et al. (2014). Molecular phylogenetics and the diversification of hummingbirds. *Current Biology*, 24, 910–916.", doi: "10.1016/j.cub.2014.03.016" },
  sung2007: { text: "Sung, G.-H., Hywel-Jones, N. L., Sung, J.-M., et al. (2007). Phylogenetic classification of *Cordyceps* and the clavicipitaceous fungi. *Studies in Mycology*, 57, 5–59.", doi: "10.3114/sim.2007.57.01" },
  hedges2008: { text: "Hedges, S. B., Duellman, W. E. & Heinicke, M. P. (2008). New World direct-developing frogs (Anura: Terrarana): molecular phylogeny, classification, biogeography, and conservation. *Zootaxa*, 1737, 1–182." },
  iczn1999: { text: "International Commission on Zoological Nomenclature (1999). *International Code of Zoological Nomenclature*. 4th ed. London: International Trust for Zoological Nomenclature." },
  pennington1997: { text: "Pennington, T. D. (1997). *The genus Inga: Botany*. Kew: Royal Botanic Gardens." },
  wulf2015: { text: "Wulf, A. (2015). *The Invention of Nature: Alexander von Humboldt's New World*. New York: Alfred A. Knopf." },
  darwin1859: { text: "Darwin, C. (1859). *On the Origin of Species by Means of Natural Selection*. London: John Murray." },
  wallace1876: { text: "Wallace, A. R. (1876). *The Geographical Distribution of Animals*. London: Macmillan." },
  demo1: { text: "Valdeoro, M. (2025). Escarabajos coprófagos de bosques montanos: lista preliminar. *Boletín DEMO de Entomología*, 3, 1–20. [Referencia DEMO ficticia]" },
  demo2: { text: "Condemaita Huarcaya, N. & Oyarce Lindqvist, S. (2026). Gradientes altitudinales y anfibios de desarrollo directo. *Revista DEMO de Herpetología*, 8, 44–61. [Referencia DEMO ficticia]" },
  demo3: { text: "Sotomarín, E. (2024). Hongos entomopatógenos en parcelas permanentes. *Cuadernos DEMO de Micología*, 2, 10–29. [Referencia DEMO ficticia]" },
  demo4: { text: "Achahuí Ledezma, R. (2025). Catálogo de la flora leñosa altoandina. *Serie DEMO de Botánica*, 5, 1–140. [Referencia DEMO ficticia]" },
  demo5: { text: "Calderoja Vint, I. (2026). Historia de la exploración naturalista en los Andes. *Anales DEMO de Historia de la Ciencia*, 11, 77–103. [Referencia DEMO ficticia]" },
};

const iso = (s: string) => s;

export const articles: ArticleSeed[] = [
  // =========================================================================== Vol 1, Núm 1
  {
    key: "deltochilum",
    slug: "nueva-especie-deltochilum-bosques-montanos-andes-centrales-demo",
    title: "Una nueva especie de *Deltochilum* (Coleoptera: Scarabaeidae: Scarabaeinae) de los bosques montanos de los Andes centrales [DEMO]",
    titleEn: "A new species of Deltochilum (Coleoptera: Scarabaeidae: Scarabaeinae) from montane forests of the central Andes [DEMO]",
    type: "SPECIES_DESCRIPTION",
    disciplines: ["TAXONOMY", "ENTOMOLOGY", "ZOOLOGY", "SYSTEMATICS"],
    regions: ["Andes", "Neotrópico", "Perú"],
    abstract:
      "ARTÍCULO DE DEMOSTRACIÓN. Se describe *Deltochilum exemplare* sp. DEMO, especie ficticia de escarabajo coprófago rodador recolectada en trampas de caída cebadas con excremento en un bosque montano de la vertiente oriental de los Andes centrales (2100–2450 m). La especie se distingue de sus congéneres por la combinación de un clípeo bidentado, el pronoto con puntuación doble y las protibias con cuatro dientes externos. Se proporcionan una clave ilustrada para las especies del grupo, fotografías del holotipo y datos de distribución georreferenciados en formato Darwin Core.",
    abstractEn:
      "DEMONSTRATION ARTICLE. *Deltochilum exemplare* sp. DEMO, a fictitious roller dung beetle species collected with dung-baited pitfall traps in a montane forest on the eastern slope of the central Andes (2100–2450 m), is described. It differs from congeners by the combination of a bidentate clypeus, doubly punctate pronotum and protibiae with four external teeth. An illustrated key, holotype photographs and georeferenced Darwin Core distribution data are provided.",
    keywords: ["Scarabaeinae", "taxonomía", "especie nueva", "bosque montano", "Andes", "escarabajos coprófagos"],
    keywordsEn: ["Scarabaeinae", "taxonomy", "new species", "montane forest", "Andes", "dung beetles"],
    authors: [
      { key: "valdeoro", corresponding: true, credit: ["Conceptualización", "Investigación", "Redacción – borrador original"] },
      { key: "condemayta", credit: ["Investigación", "Curación de datos", "Redacción – revisión y edición"] },
    ],
    issue: 1,
    pages: [1, 18],
    dates: { received: iso("2026-06-02"), revised: iso("2026-09-14"), accepted: iso("2026-11-20"), published: iso("2027-03-15") },
    sections: [
      { id: "introduccion", title: "Introducción", content:
        "Los escarabajos coprófagos de la subfamilia Scarabaeinae cumplen funciones ecológicas clave, como el reciclaje de nutrientes y la dispersión secundaria de semillas (Nichols et al., 2008). El género *Deltochilum* Eschscholtz, 1822 es uno de los componentes más conspicuos de los ensamblajes neotropicales, con especies de hábitos rodadores y amplia variación morfológica.\n\nLos bosques montanos de la vertiente oriental de los Andes centrales presentan altos niveles de endemismo y siguen siendo poco muestreados. En este artículo DEMO se describe una especie ficticia con el fin de ilustrar la estructura de una descripción taxonómica en HUMBOLDTIANA." },
      { id: "metodos", title: "Materiales y métodos", content:
        "El material DEMO se recolectó con 40 trampas de caída cebadas con excremento humano, dispuestas en cuatro transectos separados al menos 50 m entre sí y revisadas cada 48 h. Los especímenes se montaron en alfileres entomológicos y se examinaron bajo estereomicroscopio. La genitalia masculina se disecó tras ablandar los ejemplares en agua caliente.\n\nLa terminología morfológica sigue el uso habitual en Scarabaeinae. Los datos de ocurrencia se estructuraron siguiendo el estándar Darwin Core (Wieczorek et al., 2012). Las coordenadas se registraron con GPS (datum WGS84). Los acrónimos de colecciones son ficticios (DEMO)." },
      { id: "taxonomia", title: "Taxonomía", content:
        "*Deltochilum exemplare* **sp. DEMO** (Figuras 1–2)\n\n**Material tipo (DEMO).** Holotipo ♂: PERÚ, bosque montano DEMO, 2310 m, 10.5843° S, 75.4127° W, trampa de caída con excremento, 12–14.ii.2025, M. Valdeoro leg. (IBA-DEMO 0001). Paratipos: 6 ♂♂, 9 ♀♀, mismos datos (IBA-DEMO 0002–0016).\n\n**Diagnosis.** Clípeo con dos dientes anteriores agudos separados por una escotadura en U; pronoto con puntuación doble, puntos grandes dispersos entre microgranulación densa; protibias con cuatro dientes externos, el basal reducido; élitros con estrías finas y crenuladas.\n\n**Descripción del holotipo.** Longitud total 17,4 mm; anchura humeral 10,1 mm. Coloración negra mate, sin reflejos metálicos. Cabeza con clípeo bidentado y genas redondeadas. Pronoto transverso, 1,8 veces más ancho que largo. Edeago con parámeros asimétricos en vista lateral.\n\n**Etimología.** El epíteto ficticio *exemplare* (latín, «ejemplar, modelo») alude al carácter de demostración de esta descripción.\n\n**Distribución e historia natural.** Conocida solo de la localidad tipo DEMO, en bosque montano húmedo entre 2100 y 2450 m. Todos los ejemplares se capturaron en trampas cebadas con excremento; no se registraron en trampas con carroña." },
      { id: "discusion", title: "Discusión", content:
        "La combinación de caracteres diagnósticos sitúa a *D. exemplare* sp. DEMO dentro de un grupo de especies montanas con clípeo bidentado. La restricción altitudinal observada coincide con patrones de recambio de especies descritos para otros insectos de bosque montano en la vertiente oriental andina.\n\nLa descripción ilustra cómo HUMBOLDTIANA vincula cada nombre nuevo con su localidad tipo, sus registros georreferenciados y el árbol taxonómico navegable de la revista. En una publicación real, el nombre debería además registrarse en ZooBank conforme al Código Internacional de Nomenclatura Zoológica (ICZN, 1999)." },
    ],
    figures: [
      { label: "Figura 1", caption: "*Deltochilum exemplare* sp. DEMO, holotipo ♂ en vista dorsal. Ilustración DEMO (no corresponde a un espécimen real). Escala: 5 mm.", image: "/illustrations/plate-beetle.jpg", alt: "Ilustración científica de un escarabajo en vista dorsal" },
      { label: "Figura 2", caption: "Localidad tipo DEMO y puntos de muestreo en el bosque montano de la vertiente oriental de los Andes centrales.", image: "/demo/figures/map-andes.svg", alt: "Mapa esquemático de los Andes centrales con puntos de muestreo" },
    ],
    tables: [
      { label: "Tabla 1", caption: "Medidas morfométricas (mm) de la serie tipo DEMO de *Deltochilum exemplare* sp. DEMO.",
        columns: ["Carácter", "Machos (n = 7)", "Hembras (n = 9)"],
        rows: [["Longitud total", "16,2–17,9", "15,8–17,1"], ["Anchura humeral", "9,4–10,4", "9,2–10,0"], ["Longitud del pronoto", "5,1–5,6", "4,9–5,4"], ["Longitud del élitro", "9,8–10,9", "9,5–10,4"]],
        notes: "Datos ficticios de demostración." },
    ],
    references: [REF.nichols2008, REF.wieczorek2012, REF.iczn1999, REF.demo1, REF.demo2],
    supplementary: [
      { label: "Material suplementario S1", description: "Registros de ocurrencia DEMO en formato Darwin Core (occurrence.txt).", format: "CSV (Darwin Core)" },
      { label: "Material suplementario S2", description: "Fotografías de alta resolución de la serie tipo DEMO.", format: "ZIP (TIFF)" },
    ],
    funding: DEMO_FUNDING,
    conflicts: DEMO_CONFLICTS,
    contributions: "M. Valdeoro (DEMO): conceptualización, investigación, redacción del borrador original. N. Condemaita Huarcaya (DEMO): investigación, curación de datos, revisión y edición.",
    dataAvailability: "DEMO: los datos de ocurrencia se incluyen como Material suplementario S1. En una publicación real se depositarían en un repositorio público (p. ej., GBIF o Zenodo) con identificador persistente.",
    acknowledgements: "DEMO: agradecimientos ficticios a las comunidades locales y al personal de campo.",
    taxa: [
      { key: "d-exemplare", role: "NEW_TAXON" },
      { key: "deltochilum", role: "STUDIED" },
      { key: "scarabaeinae", role: "MENTIONED" },
    ],
    localities: [
      { key: "dx-type", name: "Bosque montano DEMO — localidad tipo", kind: "TYPE_LOCALITY", country: "Perú", region: "Pasco", lat: -10.5843, lon: -75.4127, elev: 2310, description: "Localidad tipo ficticia de Deltochilum exemplare sp. DEMO." },
      { key: "dx-t2", name: "Transecto DEMO 2 — bosque montano", kind: "SAMPLING_SITE", country: "Perú", region: "Pasco", lat: -10.5712, lon: -75.3988, elev: 2180 },
      { key: "dx-t3", name: "Transecto DEMO 3 — borde de bosque", kind: "SAMPLING_SITE", country: "Perú", region: "Pasco", lat: -10.6021, lon: -75.4305, elev: 2440 },
    ],
    records: [
      { taxon: "d-exemplare", locality: "dx-type", date: "2025-02-13", count: 7, catalog: "IBA-DEMO 0001", recordedBy: "M. Valdeoro (DEMO)" },
      { taxon: "d-exemplare", locality: "dx-t2", date: "2025-02-15", count: 5, catalog: "IBA-DEMO 0017", recordedBy: "M. Valdeoro (DEMO)" },
      { taxon: "d-exemplare", locality: "dx-t3", date: "2025-02-16", count: 4, catalog: "IBA-DEMO 0023", recordedBy: "N. Condemaita Huarcaya (DEMO)" },
    ],
  },
  {
    key: "polylepis",
    slug: "inventario-floristico-bosque-polylepis-cordillera-blanca-demo",
    title: "Inventario florístico de un bosque de *Polylepis* en la Cordillera Blanca: composición, estructura y estado de conservación [DEMO]",
    titleEn: "Floristic inventory of a Polylepis woodland in the Cordillera Blanca: composition, structure and conservation status [DEMO]",
    type: "BIODIVERSITY_INVENTORY",
    disciplines: ["BOTANY", "BIODIVERSITY", "CONSERVATION", "ECOLOGY"],
    regions: ["Andes", "Perú", "Puna"],
    abstract:
      "ARTÍCULO DE DEMOSTRACIÓN. Se presenta un inventario florístico ficticio de un bosque de *Polylepis* situado entre 3900 y 4300 m en la Cordillera Blanca. En diez parcelas de 20 × 50 m se registraron 128 especies de plantas vasculares (datos DEMO) pertenecientes a 41 familias. Las curvas de acumulación basadas en la cobertura de muestreo indican una completitud del 91 %. Se discuten las amenazas derivadas de la extracción de leña, las quemas y el pastoreo, y se propone un esquema de monitoreo a largo plazo.",
    abstractEn:
      "DEMONSTRATION ARTICLE. A fictitious floristic inventory of a *Polylepis* woodland located between 3900 and 4300 m in the Cordillera Blanca is presented. Ten 20 × 50 m plots yielded 128 vascular plant species (DEMO data) in 41 families. Coverage-based accumulation curves indicate 91% sample completeness. Threats from firewood extraction, fire and grazing are discussed and a long-term monitoring scheme is proposed.",
    keywords: ["Polylepis", "inventario florístico", "bosques altoandinos", "conservación", "Cordillera Blanca"],
    keywordsEn: ["Polylepis", "floristic inventory", "high-Andean forests", "conservation", "Cordillera Blanca"],
    authors: [
      { key: "achahui", corresponding: true, credit: ["Conceptualización", "Investigación", "Análisis formal"] },
      { key: "montehierba", credit: ["Metodología", "Redacción – revisión y edición"] },
    ],
    issue: 1,
    pages: [19, 41],
    dates: { received: "2026-05-10", revised: "2026-08-30", accepted: "2026-10-28", published: "2027-03-15" },
    sections: [
      { id: "introduccion", title: "Introducción", content:
        "Los bosques de *Polylepis* (Rosaceae) se encuentran entre los ecosistemas arbóreos de mayor altitud del planeta y albergan una biota especializada. Su distribución actual es fragmentaria y su conservación es una prioridad reconocida en los Andes tropicales, una de las regiones de mayor biodiversidad del mundo (Myers et al., 2000).\n\nEste inventario DEMO ejemplifica el formato de los inventarios de biodiversidad publicados en HUMBOLDTIANA, que combinan listas de especies, datos de esfuerzo de muestreo y material suplementario reutilizable." },
      { id: "metodos", title: "Materiales y métodos", content:
        "Se establecieron diez parcelas ficticias de 0,1 ha distribuidas a lo largo de un gradiente de 400 m de altitud. En cada parcela se registraron todas las plantas vasculares y se midió el diámetro a la altura del pecho de los individuos leñosos ≥ 2,5 cm.\n\nLa completitud del inventario se evaluó mediante rarefacción y extrapolación basadas en la cobertura de muestreo (Chao & Jost, 2012), empleando el paquete iNEXT (Hsieh et al., 2016). Los ejemplares de respaldo se depositarían en un herbario (acrónimo ficticio HA-DEMO)." },
      { id: "resultados", title: "Resultados", content:
        "Se registraron 128 especies DEMO de plantas vasculares en 41 familias. Asteraceae, Poaceae y Orchidaceae fueron las familias más ricas (Tabla 1). *Polylepis* representó el 78 % del área basal total. La curva de acumulación (Figura 1) alcanzó una cobertura estimada del 91 %.\n\nLa densidad de regeneración de *Polylepis* fue significativamente menor en las parcelas con evidencia de quemas recientes (datos ficticios)." },
      { id: "discusion", title: "Discusión", content:
        "Los resultados DEMO coinciden con la idea general de que los bosques de *Polylepis* concentran una fracción importante de la diversidad vegetal de la puna. La baja regeneración en parcelas quemadas sugiere que el manejo del fuego es una prioridad de conservación.\n\nSe recomienda reevaluar las parcelas cada cinco años y publicar los datos como conjunto de datos Darwin Core con identificador persistente." },
    ],
    figures: [
      { label: "Figura 1", caption: "Curva de acumulación de especies basada en la cobertura de muestreo para las diez parcelas DEMO. La línea discontinua indica la extrapolación.", image: "/demo/figures/accumulation.svg", alt: "Gráfico de curva de acumulación de especies" },
      { label: "Figura 2", caption: "*Polylepis* sp.: hábito y detalle de la corteza exfoliante. Ilustración DEMO.", image: "/illustrations/plate-polylepis.jpg", alt: "Ilustración de un árbol de Polylepis" },
    ],
    tables: [
      { label: "Tabla 1", caption: "Familias con mayor riqueza de especies en el inventario DEMO.",
        columns: ["Familia", "Géneros", "Especies", "% del total"],
        rows: [["Asteraceae", "14", "26", "20,3"], ["Poaceae", "9", "15", "11,7"], ["Orchidaceae", "6", "11", "8,6"], ["Rosaceae", "4", "6", "4,7"], ["Bromeliaceae", "2", "4", "3,1"]],
        notes: "Datos ficticios de demostración." },
    ],
    references: [REF.myers2000, REF.chao2012, REF.hsieh2016, REF.demo4],
    supplementary: [{ label: "Material suplementario S1", description: "Lista completa de especies DEMO por parcela.", format: "XLSX" }],
    funding: DEMO_FUNDING,
    conflicts: DEMO_CONFLICTS,
    contributions: "R. Achahuí Ledezma (DEMO): conceptualización, investigación, análisis. B. Montehierba Saldías (DEMO): metodología, revisión y edición.",
    dataAvailability: "DEMO: lista de especies incluida como material suplementario.",
    taxa: [
      { key: "polylepis", role: "STUDIED" },
      { key: "puya", role: "MENTIONED" },
      { key: "rosaceae", role: "MENTIONED" },
    ],
    localities: [
      { key: "pl-1", name: "Parcela DEMO P1 — bosque de Polylepis", kind: "SAMPLING_SITE", country: "Perú", region: "Áncash", lat: -9.3215, lon: -77.4718, elev: 3920 },
      { key: "pl-5", name: "Parcela DEMO P5 — ladera media", kind: "SAMPLING_SITE", country: "Perú", region: "Áncash", lat: -9.3122, lon: -77.4602, elev: 4105 },
      { key: "pl-10", name: "Parcela DEMO P10 — límite superior del bosque", kind: "SAMPLING_SITE", country: "Perú", region: "Áncash", lat: -9.3040, lon: -77.4489, elev: 4290 },
    ],
    records: [
      { taxon: "polylepis", locality: "pl-1", date: "2025-05-03", basis: "HumanObservation", count: 214 },
      { taxon: "polylepis", locality: "pl-5", date: "2025-05-05", basis: "HumanObservation", count: 167 },
      { taxon: "polylepis", locality: "pl-10", date: "2025-05-07", basis: "HumanObservation", count: 58 },
      { taxon: "puya", locality: "pl-10", date: "2025-05-07", basis: "PreservedSpecimen", count: 3, catalog: "HA-DEMO 1204" },
    ],
  },
  {
    key: "ophiocordyceps",
    slug: "primer-registro-ophiocordyceps-hormigas-amazonia-ecuador-demo",
    title: "Primer registro de *Ophiocordyceps exemplaris* (Hypocreales: Ophiocordycipitaceae) parasitando hormigas en la Amazonía baja del Ecuador [DEMO]",
    titleEn: "First record of Ophiocordyceps exemplaris (Hypocreales: Ophiocordycipitaceae) parasitizing ants in the lowland Amazon of Ecuador [DEMO]",
    type: "NEW_RECORD",
    disciplines: ["MYCOLOGY", "BIODIVERSITY", "TROPICAL_BIOLOGY"],
    regions: ["Amazonía", "Neotrópico", "Ecuador"],
    abstract:
      "ARTÍCULO DE DEMOSTRACIÓN. Se documenta el primer registro ficticio de *Ophiocordyceps exemplaris* (especie DEMO) en la Amazonía baja del Ecuador, sobre obreras de hormigas (Formicidae) adheridas al envés de hojas a 0,5–1,5 m del suelo. Se describen los caracteres macro- y micromorfológicos del estroma, se proporcionan fotografías e ilustraciones y se discute la importancia de las parcelas permanentes para documentar interacciones hongo-hospedador.",
    abstractEn:
      "DEMONSTRATION ARTICLE. The first fictitious record of *Ophiocordyceps exemplaris* (DEMO species) from the lowland Amazon of Ecuador is documented, on ant workers (Formicidae) attached to the underside of leaves 0.5–1.5 m above the ground. Macro- and micromorphological characters of the stroma are described and the value of permanent plots for documenting fungus–host interactions is discussed.",
    keywords: ["Ophiocordyceps", "hongos entomopatógenos", "Formicidae", "Amazonía", "nuevo registro"],
    keywordsEn: ["Ophiocordyceps", "entomopathogenic fungi", "Formicidae", "Amazon", "new record"],
    authors: [
      { key: "sotomarin", corresponding: true, credit: ["Conceptualización", "Investigación", "Redacción – borrador original"] },
      { key: "ilaquita", credit: ["Recursos", "Curación de datos"] },
    ],
    issue: 1,
    pages: [42, 50],
    dates: { received: "2026-07-21", revised: "2026-10-02", accepted: "2026-12-05", published: "2027-03-15" },
    sections: [
      { id: "introduccion", title: "Introducción", content:
        "El género *Ophiocordyceps* Petch reúne hongos entomopatógenos conocidos por manipular el comportamiento de sus hospedadores. Su clasificación moderna se basa en análisis filogenéticos multilocus (Sung et al., 2007).\n\nEn esta nota DEMO se documenta un nuevo registro geográfico ficticio que ilustra el tipo de comunicación «Registro nuevo» de HUMBOLDTIANA." },
      { id: "metodos", title: "Materiales y métodos", content:
        "Se revisaron cuatro parcelas permanentes ficticias de 1 ha en bosque de tierra firme. Los especímenes se fotografiaron in situ, se recolectaron con la hoja de soporte y se secaron a 40 °C. Los cortes del peritecio se montaron en lactofenol. Los vouchers se depositarían en una colección ficticia (MAHN-DEMO)." },
      { id: "resultados", title: "Resultados", content:
        "Se encontraron 23 hormigas parasitadas (datos DEMO), todas adheridas mediante las mandíbulas a la nervadura central del envés de hojas. El estroma, único y filiforme, emergió de la región dorsal del pronoto y midió 8–14 mm de largo (Figura 1).\n\nLas ascosporas fueron filiformes, multiseptadas, de 80–110 × 2–3 µm (valores ficticios)." },
      { id: "discusion", title: "Discusión", content:
        "Este registro DEMO amplía la distribución conocida de la especie ficticia hacia el oeste de la Amazonía. Se recomienda complementar los registros morfológicos con secuencias de ADN depositadas en bases públicas para confirmar la identidad de los especímenes." },
    ],
    figures: [
      { label: "Figura 1", caption: "*Ophiocordyceps exemplaris* (DEMO) sobre hormiga adherida al envés de una hoja. Ilustración DEMO.", image: "/illustrations/plate-fungus.jpg", alt: "Ilustración de un hongo filiforme emergiendo de una hormiga" },
    ],
    tables: [],
    references: [REF.sung2007, REF.demo3],
    supplementary: [],
    funding: DEMO_FUNDING,
    conflicts: DEMO_CONFLICTS,
    contributions: "E. Sotomarín (DEMO): conceptualización, investigación, redacción. J. Ilaquita Barreda (DEMO): recursos, curación de datos.",
    dataAvailability: "DEMO: los datos del registro están disponibles en la sección de registros de esta página.",
    taxa: [
      { key: "o-exemplaris", role: "NEW_RECORD" },
      { key: "formicidae", role: "MENTIONED" },
    ],
    localities: [
      { key: "oc-1", name: "Estación de campo DEMO — parcela de tierra firme", kind: "RECORD", country: "Ecuador", region: "Orellana", lat: -0.6745, lon: -76.3971, elev: 230 },
    ],
    records: [
      { taxon: "o-exemplaris", locality: "oc-1", date: "2025-08-19", count: 23, catalog: "MAHN-DEMO M-0451", recordedBy: "E. Sotomarín (DEMO)" },
    ],
  },
  {
    key: "biogeografia",
    slug: "patrones-biogeograficos-diversificacion-andina-revision-demo",
    title: "Patrones biogeográficos de la diversificación andina: una revisión de hipótesis y evidencias [DEMO]",
    titleEn: "Biogeographic patterns of Andean diversification: a review of hypotheses and evidence [DEMO]",
    type: "REVIEW",
    disciplines: ["BIOGEOGRAPHY", "EVOLUTION", "SYSTEMATICS"],
    regions: ["Andes", "Amazonía", "Neotrópico"],
    abstract:
      "ARTÍCULO DE DEMOSTRACIÓN. Se revisan las principales hipótesis propuestas para explicar la extraordinaria diversidad de los Andes tropicales: el levantamiento orogénico y la creación de nuevos hábitats, las fluctuaciones climáticas del Pleistoceno, el aislamiento en «islas de cielo» y el intercambio con la Amazonía. Se sintetizan ejemplos de plantas, anfibios y aves, y se proponen líneas de investigación que integren filogenias datadas, paleoambientes y datos de ocurrencia abiertos.",
    abstractEn:
      "DEMONSTRATION ARTICLE. We review the main hypotheses proposed to explain the extraordinary diversity of the tropical Andes: orogenic uplift and new habitats, Pleistocene climatic fluctuations, sky-island isolation and exchange with Amazonia. Examples from plants, amphibians and birds are summarized, and research avenues integrating dated phylogenies, palaeoenvironments and open occurrence data are proposed.",
    keywords: ["biogeografía", "Andes", "diversificación", "levantamiento andino", "Neotrópico"],
    keywordsEn: ["biogeography", "Andes", "diversification", "Andean uplift", "Neotropics"],
    authors: [
      { key: "calderoja", corresponding: true, credit: ["Conceptualización", "Redacción – borrador original"] },
      { key: "oyarce", credit: ["Redacción – revisión y edición", "Visualización"] },
    ],
    issue: 1,
    pages: [51, 74],
    dates: { received: "2026-04-15", revised: "2026-08-01", accepted: "2026-10-10", published: "2027-03-15" },
    sections: [
      { id: "introduccion", title: "Introducción", content:
        "Desde que Humboldt y Bonpland (1807) relacionaron la distribución de las plantas con la altitud y el clima en su célebre perfil del Chimborazo, los Andes han sido un laboratorio natural para comprender la distribución de la vida. El Neotrópico alberga una proporción desproporcionada de la biodiversidad mundial, y el origen de esa diversidad sigue siendo debatido (Antonelli & Sanmartín, 2011; Rull, 2011).\n\nEsta revisión DEMO resume las hipótesis principales con fines ilustrativos." },
      { id: "levantamiento", title: "El levantamiento andino como motor de diversificación", content:
        "El levantamiento de los Andes modificó la circulación atmosférica, el drenaje amazónico y la disponibilidad de hábitats (Hoorn et al., 2010). En plantas, se han documentado tasas de diversificación muy elevadas tras el surgimiento de hábitats altoandinos (Hughes & Eastwood, 2006)." },
      { id: "clima", title: "Fluctuaciones climáticas y aislamiento", content:
        "Los ciclos glaciares del Pleistoceno desplazaron los cinturones de vegetación altitudinalmente, conectando y aislando poblaciones de manera recurrente. Este proceso, análogo a un sistema de «islas de cielo», puede promover la especiación alopátrica en organismos de baja capacidad de dispersión, como las ranas de desarrollo directo (Hedges et al., 2008).\n\nEn aves, la diversificación de los colibríes muestra una fuerte asociación con la colonización de los Andes (McGuire et al., 2014)." },
      { id: "perspectivas", title: "Perspectivas", content:
        "Proponemos (DEMO) tres líneas prioritarias: (1) filogenias datadas con muestreo taxonómico denso; (2) integración de registros de ocurrencia abiertos y estandarizados; y (3) reconstrucciones paleoambientales de alta resolución. HUMBOLDTIANA promueve que los artículos publiquen sus datos geográficos en formatos reutilizables precisamente para facilitar este tipo de síntesis." },
    ],
    figures: [
      { label: "Figura 1", caption: "Esquema de un gradiente altitudinal andino con cinturones de vegetación, inspirado conceptualmente en el perfil de Humboldt y Bonpland (1807). Ilustración DEMO.", image: "/demo/figures/elevation.svg", alt: "Perfil de montaña con cinturones de vegetación por altitud" },
    ],
    tables: [
      { label: "Tabla 1", caption: "Síntesis de hipótesis de diversificación andina y tipo de evidencia asociada (esquema DEMO).",
        columns: ["Hipótesis", "Mecanismo", "Evidencia esperada"],
        rows: [
          ["Levantamiento orogénico", "Nuevos hábitats y barreras", "Aumento de tasas tras el levantamiento"],
          ["Ciclos pleistocénicos", "Aislamiento y reconexión", "Divergencias recientes, estructura genética"],
          ["Islas de cielo", "Alopatría en cumbres", "Endemismos de rango estrecho"],
          ["Intercambio amazónico", "Colonización entre biomas", "Linajes con transiciones repetidas"],
        ] },
    ],
    references: [REF.humboldt1807, REF.antonelli2011, REF.rull2011, REF.hoorn2010, REF.hughes2006, REF.hedges2008, REF.mcguire2014, REF.demo5],
    supplementary: [],
    funding: DEMO_FUNDING,
    conflicts: DEMO_CONFLICTS,
    contributions: "I. Calderoja Vint (DEMO): conceptualización y redacción. S. Oyarce Lindqvist (DEMO): revisión, edición y visualización.",
    dataAvailability: "No aplica: artículo de revisión sin datos nuevos.",
    taxa: [
      { key: "trochilidae", role: "MENTIONED" },
      { key: "pristimantis", role: "MENTIONED" },
      { key: "polylepis", role: "MENTIONED" },
    ],
    localities: [
      { key: "bg-1", name: "Área de estudio DEMO — Andes del norte", kind: "STUDY_AREA", country: "Ecuador", region: "Andes del norte", lat: -1.4693, lon: -78.8169, elev: 4000 },
      { key: "bg-2", name: "Área de estudio DEMO — Andes centrales", kind: "STUDY_AREA", country: "Perú", region: "Andes centrales", lat: -12.0, lon: -75.2, elev: 3500 },
      { key: "bg-exp", name: "Transecto histórico DEMO — ruta de exploración andina", kind: "EXPEDITION", country: "Ecuador", region: "Andes", lat: -0.95, lon: -78.6, description: "Ruta esquemática DEMO que ilustra cómo representar expediciones históricas en el mapa.",
        geometry: { type: "LineString", coordinates: [[-78.5, -0.2], [-78.62, -0.68], [-78.6, -1.05], [-78.82, -1.47], [-79.0, -2.2]] } },
    ],
    records: [],
  },
  {
    key: "perspectiva",
    slug: "observacion-humboldtiana-era-datos-biodiversidad-perspectiva-demo",
    title: "La observación humboldtiana en la era de los datos abiertos de biodiversidad [DEMO]",
    titleEn: "Humboldtian observation in the era of open biodiversity data [DEMO]",
    type: "PERSPECTIVE",
    disciplines: ["NATURAL_HISTORY", "BIODIVERSITY_INFORMATICS", "BIOLOGICAL_COLLECTIONS", "EXPLORATION"],
    regions: ["Neotrópico"],
    abstract:
      "ARTÍCULO DE DEMOSTRACIÓN. Esta perspectiva ficticia reflexiona sobre la vigencia del enfoque integrador de Alexander von Humboldt —medir, comparar y conectar organismos, clima y territorio— frente a la abundancia actual de datos digitales de biodiversidad. Se argumenta que las colecciones biológicas, los estándares abiertos y la publicación científica con datos reutilizables constituyen la continuación natural de la tradición naturalista.",
    abstractEn:
      "DEMONSTRATION ARTICLE. This fictitious perspective reflects on the relevance of Alexander von Humboldt's integrative approach — measuring, comparing and connecting organisms, climate and territory — in light of today's abundance of digital biodiversity data.",
    keywords: ["historia natural", "Humboldt", "datos abiertos", "colecciones biológicas", "Darwin Core"],
    keywordsEn: ["natural history", "Humboldt", "open data", "biological collections", "Darwin Core"],
    authors: [{ key: "calderoja", corresponding: true, credit: ["Conceptualización", "Redacción – borrador original"] }, { key: "ilaquita", credit: ["Redacción – revisión y edición"] }],
    issue: 1,
    pages: [75, 82],
    dates: { received: "2026-09-01", revised: "2026-10-15", accepted: "2026-11-02", published: "2027-03-15" },
    sections: [
      { id: "observar", title: "Observar, medir, conectar", content:
        "La obra de Humboldt se caracterizó por la medición sistemática y por la búsqueda de conexiones entre fenómenos: la distribución de las plantas con la altitud, la temperatura con la latitud, la geografía con la historia humana (Humboldt & Bonpland, 1807; Wulf, 2015). Esa visión integradora anticipó buena parte de la ecología y la biogeografía modernas, y fue una influencia reconocida para naturalistas posteriores como Darwin (1859) y Wallace (1876)." },
      { id: "datos", title: "De los cuadernos de campo a los datos abiertos", content:
        "Hoy, los cuadernos de campo se transforman en registros estructurados que pueden integrarse globalmente gracias a estándares como Darwin Core (Wieczorek et al., 2012). Sin embargo, los datos solo son útiles si conservan su contexto: quién observó, dónde, cuándo, con qué método y con qué respaldo de colección.\n\nLas revistas de historia natural tienen un papel central en ese proceso, porque vinculan los nombres y las observaciones con su interpretación científica revisada por pares." },
      { id: "propuesta", title: "Una propuesta editorial", content:
        "HUMBOLDTIANA (DEMO) propone que cada artículo publique sus taxones, localidades y registros como datos enlazados, navegables en un árbol taxonómico y en un mapa de exploración, y exportables en formatos abiertos. Así, cada publicación contribuye a una cartografía colectiva de la biodiversidad en el espíritu de la exploración humboldtiana." },
    ],
    figures: [],
    tables: [],
    references: [REF.humboldt1807, REF.wulf2015, REF.darwin1859, REF.wallace1876, REF.wieczorek2012],
    supplementary: [],
    funding: "No aplica (DEMO).",
    conflicts: DEMO_CONFLICTS,
    contributions: "I. Calderoja Vint (DEMO): conceptualización y redacción. J. Ilaquita Barreda (DEMO): revisión y edición.",
    dataAvailability: "No aplica.",
    taxa: [],
    localities: [],
    records: [],
  },
  // =========================================================================== Vol 1, Núm 2
  {
    key: "pristimantis",
    slug: "microhabitat-actividad-nocturna-pristimantis-gradiente-altitudinal-demo",
    title: "Uso de microhábitat y actividad nocturna de *Pristimantis exemplaris* en un gradiente altitudinal amazónico-andino [DEMO]",
    titleEn: "Microhabitat use and nocturnal activity of Pristimantis exemplaris along an Amazon–Andes elevational gradient [DEMO]",
    type: "ORIGINAL_ARTICLE",
    disciplines: ["ZOOLOGY", "ECOLOGY", "BIOGEOGRAPHY", "TROPICAL_BIOLOGY"],
    regions: ["Andes", "Amazonía", "Perú"],
    abstract:
      "ARTÍCULO DE DEMOSTRACIÓN. Se evaluó el uso de microhábitat y la actividad nocturna de *Pristimantis exemplaris* (especie DEMO) en cinco estaciones de muestreo entre 900 y 2300 m. Mediante 120 transectos nocturnos de encuentro visual se registraron 412 individuos (datos ficticios). La altura de percha aumentó con la altitud y la actividad se concentró entre las 20:00 y las 23:00 h. Los modelos lineales mixtos indicaron un efecto significativo de la humedad relativa sobre la detectabilidad. Se discuten las implicaciones para el monitoreo de anfibios frente al cambio climático.",
    abstractEn:
      "DEMONSTRATION ARTICLE. Microhabitat use and nocturnal activity of *Pristimantis exemplaris* (DEMO species) were assessed at five sampling stations between 900 and 2300 m. 120 nocturnal visual encounter transects yielded 412 individuals (fictitious data). Perch height increased with elevation and activity peaked between 20:00 and 23:00 h.",
    keywords: ["Pristimantis", "anfibios", "gradiente altitudinal", "microhábitat", "Amazonía", "Andes"],
    keywordsEn: ["Pristimantis", "amphibians", "elevational gradient", "microhabitat", "Amazon", "Andes"],
    authors: [
      { key: "condemayta", corresponding: true, credit: ["Conceptualización", "Investigación", "Análisis formal", "Redacción – borrador original"] },
      { key: "oyarce", credit: ["Metodología", "Software"] },
      { key: "ilaquita", credit: ["Curación de datos"] },
    ],
    issue: 2,
    pages: [83, 104],
    dates: { received: "2026-11-03", revised: "2027-02-11", accepted: "2027-04-22", published: "2027-09-15" },
    sections: [
      { id: "introduccion", title: "Introducción", content:
        "Las ranas de desarrollo directo del género *Pristimantis* constituyen uno de los géneros de vertebrados más diversos, con una alta concentración de especies en los Andes (Hedges et al., 2008). Su dependencia de microclimas húmedos las hace sensibles a cambios ambientales.\n\nEste estudio DEMO ilustra el formato de un artículo original con datos ecológicos cuantitativos, figuras, tablas y registros georreferenciados." },
      { id: "metodos", title: "Materiales y métodos", content:
        "Se establecieron cinco estaciones ficticias (900, 1250, 1600, 1950 y 2300 m). En cada una se realizaron 24 transectos nocturnos de 100 m entre las 19:00 y las 01:00 h. Para cada individuo se registró la altura de percha, el sustrato, la temperatura y la humedad relativa.\n\nLos efectos de la altitud y las variables microclimáticas se evaluaron con modelos lineales mixtos con el transecto como efecto aleatorio (análisis DEMO)." },
      { id: "resultados", title: "Resultados", content:
        "Se registraron 412 individuos DEMO. La abundancia relativa fue máxima a 1600 m (Tabla 1). La altura media de percha aumentó de 42 cm a 900 m a 118 cm a 2300 m. El 71 % de los individuos se observó sobre hojas de plantas herbáceas o arbustivas." },
      { id: "discusion", title: "Discusión", content:
        "El aumento de la altura de percha con la altitud podría relacionarse con la mayor humedad del sotobosque en los bosques nublados. Aunque los datos son ficticios, el diseño ilustra cómo HUMBOLDTIANA integra resultados ecológicos con registros de ocurrencia visibles en el mapa de exploración." },
    ],
    figures: [
      { label: "Figura 1", caption: "*Pristimantis exemplaris* (DEMO), vista dorsolateral. Ilustración DEMO.", image: "/illustrations/plate-frog.jpg", alt: "Ilustración científica de una rana pequeña" },
      { label: "Figura 2", caption: "Estaciones de muestreo DEMO a lo largo del gradiente altitudinal amazónico-andino.", image: "/demo/figures/elevation.svg", alt: "Perfil de gradiente altitudinal" },
    ],
    tables: [
      { label: "Tabla 1", caption: "Número de individuos registrados y altura media de percha por estación (datos DEMO).",
        columns: ["Estación (m)", "Individuos", "Altura de percha (cm)", "Humedad relativa (%)"],
        rows: [["900", "54", "42 ± 18", "88"], ["1250", "87", "61 ± 22", "91"], ["1600", "121", "79 ± 25", "94"], ["1950", "96", "102 ± 31", "96"], ["2300", "54", "118 ± 34", "97"]] },
    ],
    references: [REF.hedges2008, REF.demo2],
    supplementary: [{ label: "Material suplementario S1", description: "Tabla de observaciones nocturnas DEMO por transecto.", format: "CSV" }],
    funding: DEMO_FUNDING,
    conflicts: DEMO_CONFLICTS,
    contributions: "N. Condemaita Huarcaya (DEMO): conceptualización, investigación, análisis, redacción. S. Oyarce Lindqvist (DEMO): metodología, software. J. Ilaquita Barreda (DEMO): curación de datos.",
    dataAvailability: "DEMO: los datos se incluyen como material suplementario S1.",
    taxa: [{ key: "p-exemplaris", role: "STUDIED" }, { key: "pristimantis", role: "MENTIONED" }],
    localities: [
      { key: "pr-900", name: "Estación DEMO 900 m — bosque de piedemonte", kind: "SAMPLING_SITE", country: "Perú", region: "Cusco", lat: -12.9512, lon: -71.5523, elev: 900 },
      { key: "pr-1600", name: "Estación DEMO 1600 m — bosque premontano", kind: "SAMPLING_SITE", country: "Perú", region: "Cusco", lat: -13.0498, lon: -71.5401, elev: 1600 },
      { key: "pr-2300", name: "Estación DEMO 2300 m — bosque nublado", kind: "SAMPLING_SITE", country: "Perú", region: "Cusco", lat: -13.1302, lon: -71.5874, elev: 2300 },
      { key: "pr-transect", name: "Transecto altitudinal DEMO Amazonía–Andes", kind: "EXPEDITION", country: "Perú", region: "Cusco", lat: -13.04, lon: -71.56, description: "Expedición DEMO a lo largo del gradiente altitudinal.",
        geometry: { type: "LineString", coordinates: [[-71.5523, -12.9512], [-71.548, -13.0], [-71.5401, -13.0498], [-71.56, -13.09], [-71.5874, -13.1302]] } },
    ],
    records: [
      { taxon: "p-exemplaris", locality: "pr-900", date: "2026-03-10", basis: "HumanObservation", count: 54 },
      { taxon: "p-exemplaris", locality: "pr-1600", date: "2026-03-14", basis: "HumanObservation", count: 121 },
      { taxon: "p-exemplaris", locality: "pr-2300", date: "2026-03-19", basis: "HumanObservation", count: 54 },
    ],
  },
  {
    key: "colibri",
    slug: "forrajeo-colibri-oreotrochilus-flores-puya-puna-humeda-demo",
    title: "Observaciones de forrajeo de *Oreotrochilus* (Trochilidae) en inflorescencias de *Puya* en la puna húmeda [DEMO]",
    titleEn: "Foraging observations of Oreotrochilus (Trochilidae) on Puya inflorescences in the humid puna [DEMO]",
    type: "NATURAL_HISTORY",
    disciplines: ["ZOOLOGY", "NATURAL_HISTORY", "ECOLOGY"],
    regions: ["Andes", "Puna", "Perú"],
    abstract:
      "ARTÍCULO DE DEMOSTRACIÓN. Se describen observaciones ficticias del comportamiento de forrajeo de colibríes del género *Oreotrochilus* en inflorescencias de *Puya* a 4150 m. Durante 36 h de observación focal se registraron 284 visitas florales (datos DEMO). Los colibríes se posaron sobre las brácteas para libar en lugar de mantenerse en vuelo estacionario, un comportamiento potencialmente ventajoso en ambientes fríos.",
    abstractEn:
      "DEMONSTRATION ARTICLE. Fictitious observations of foraging behaviour of *Oreotrochilus* hummingbirds on *Puya* inflorescences at 4150 m are described. 284 floral visits were recorded in 36 h of focal observation (DEMO data).",
    keywords: ["colibríes", "Oreotrochilus", "Puya", "polinización", "puna", "historia natural"],
    keywordsEn: ["hummingbirds", "Oreotrochilus", "Puya", "pollination", "puna", "natural history"],
    authors: [{ key: "oyarce", corresponding: true, credit: ["Conceptualización", "Investigación", "Redacción – borrador original"] }],
    issue: 2,
    pages: [105, 112],
    dates: { received: "2027-01-20", revised: "2027-03-30", accepted: "2027-05-14", published: "2027-09-15" },
    sections: [
      { id: "introduccion", title: "Introducción", content:
        "Los colibríes alcanzan su máxima diversidad en los Andes (McGuire et al., 2014). En la puna, las bajas temperaturas imponen altos costos energéticos al vuelo estacionario. Esta nota DEMO describe observaciones de historia natural con fines ilustrativos." },
      { id: "observaciones", title: "Observaciones", content:
        "Entre marzo y abril de 2026 (DEMO) se realizaron 36 h de observación focal en 12 inflorescencias. Se registraron 284 visitas; en el 83 % de ellas el colibrí se posó en las brácteas o en los pedicelos antes de introducir el pico en la flor. La duración media de cada visita fue de 6,4 s.\n\nSe observaron interacciones agonísticas entre individuos en 19 ocasiones, siempre en inflorescencias con más de 40 flores abiertas." },
      { id: "comentarios", title: "Comentarios", content:
        "Posarse para libar podría reducir el gasto energético en un ambiente frío. Estas observaciones DEMO ilustran la sección «Historia natural» de HUMBOLDTIANA, que valora las observaciones de campo detalladas como base del conocimiento ecológico." },
    ],
    figures: [{ label: "Figura 1", caption: "*Oreotrochilus* sp. posado sobre una inflorescencia de *Puya* (ilustración DEMO).", image: "/illustrations/plate-hummingbird.jpg", alt: "Ilustración de un colibrí" }],
    tables: [],
    references: [REF.mcguire2014],
    supplementary: [],
    funding: DEMO_FUNDING,
    conflicts: DEMO_CONFLICTS,
    contributions: "S. Oyarce Lindqvist (DEMO): todas las tareas.",
    dataAvailability: "DEMO: datos disponibles a solicitud del autor de correspondencia.",
    taxa: [{ key: "oreotrochilus", role: "STUDIED" }, { key: "puya", role: "STUDIED" }, { key: "trochilidae", role: "MENTIONED" }],
    localities: [
      { key: "co-1", name: "Puna húmeda DEMO — rodal de Puya", kind: "SAMPLING_SITE", country: "Perú", region: "Junín", lat: -11.4213, lon: -75.9734, elev: 4150 },
    ],
    records: [
      { taxon: "oreotrochilus", locality: "co-1", date: "2026-03-22", basis: "HumanObservation", count: 7 },
      { taxon: "puya", locality: "co-1", date: "2026-03-22", basis: "HumanObservation", count: 12 },
    ],
  },
  {
    key: "morpho",
    slug: "mariposas-morpho-bosque-inundable-amazonia-peruana-inventario-demo",
    title: "Mariposas *Morpho* (Lepidoptera: Nymphalidae) de una parcela de bosque inundable en la Amazonía peruana: inventario preliminar [DEMO]",
    titleEn: "Morpho butterflies (Lepidoptera: Nymphalidae) from a floodplain forest plot in the Peruvian Amazon: a preliminary inventory [DEMO]",
    type: "SHORT_COMMUNICATION",
    disciplines: ["ENTOMOLOGY", "BIODIVERSITY", "TROPICAL_BIOLOGY", "CONSERVATION"],
    regions: ["Amazonía", "Neotrópico", "Perú"],
    abstract:
      "ARTÍCULO DE DEMOSTRACIÓN. Se presenta un inventario preliminar ficticio de mariposas del género *Morpho* en una parcela de 25 ha de bosque inundable (várzea) en la Amazonía peruana. Con trampas Van Someren-Rydon cebadas con fruta fermentada y recorridos estandarizados se registraron 96 individuos asignados a la morfoespecie DEMO-A. Se discute la estacionalidad de las capturas en relación con el pulso de inundación.",
    abstractEn:
      "DEMONSTRATION ARTICLE. A fictitious preliminary inventory of *Morpho* butterflies in a 25 ha floodplain forest plot in the Peruvian Amazon is presented.",
    keywords: ["Lepidoptera", "Morpho", "várzea", "Amazonía", "inventario"],
    keywordsEn: ["Lepidoptera", "Morpho", "várzea", "Amazon", "inventory"],
    authors: [{ key: "valdeoro", corresponding: true, credit: ["Investigación", "Redacción – borrador original"] }, { key: "montehierba", credit: ["Análisis formal", "Redacción – revisión y edición"] }],
    issue: 2,
    pages: [113, 120],
    dates: { received: "2027-02-02", revised: "2027-04-18", accepted: "2027-06-01", published: "2027-09-15" },
    sections: [
      { id: "introduccion", title: "Introducción", content:
        "Los bosques inundables amazónicos están sujetos a un pulso de inundación anual que estructura sus comunidades biológicas. Las mariposas frugívoras son un grupo indicador frecuente en inventarios rápidos. Esta comunicación DEMO ilustra el formato de una comunicación breve." },
      { id: "metodos", title: "Métodos", content:
        "Se instalaron 20 trampas ficticias Van Someren-Rydon a dos alturas (1 y 15 m) y se realizaron recorridos de 1 h en cuatro transectos. El muestreo se repitió en aguas altas y en aguas bajas (DEMO)." },
      { id: "resultados", title: "Resultados y comentarios", content:
        "Se registraron 96 individuos de *Morpho* sp. DEMO-A, el 74 % en aguas bajas. Las capturas en el dosel fueron escasas. Los resultados ficticios sugieren que el pulso de inundación modula la actividad de los adultos." },
    ],
    figures: [{ label: "Figura 1", caption: "*Morpho* sp. DEMO-A, vista dorsal (ilustración DEMO).", image: "/illustrations/plate-butterfly.jpg", alt: "Ilustración de una mariposa con alas abiertas" }],
    tables: [],
    references: [REF.myers2000, REF.demo1],
    supplementary: [],
    funding: DEMO_FUNDING,
    conflicts: DEMO_CONFLICTS,
    contributions: "M. Valdeoro (DEMO): investigación y redacción. B. Montehierba Saldías (DEMO): análisis y revisión.",
    dataAvailability: "DEMO: registros visibles en el mapa de exploración.",
    taxa: [{ key: "morpho-demo", role: "STUDIED" }, { key: "morpho", role: "MENTIONED" }],
    localities: [
      { key: "mo-1", name: "Parcela DEMO de várzea — sector norte", kind: "SAMPLING_SITE", country: "Perú", region: "Loreto", lat: -4.4932, lon: -73.5841, elev: 95 },
      { key: "mo-2", name: "Parcela DEMO de várzea — sector sur", kind: "SAMPLING_SITE", country: "Perú", region: "Loreto", lat: -4.5129, lon: -73.5712, elev: 93 },
    ],
    records: [
      { taxon: "morpho-demo", locality: "mo-1", date: "2026-08-12", basis: "PreservedSpecimen", count: 51, catalog: "IBA-DEMO L-221" },
      { taxon: "morpho-demo", locality: "mo-2", date: "2026-08-15", basis: "PreservedSpecimen", count: 45, catalog: "IBA-DEMO L-260" },
    ],
  },
  {
    key: "inga",
    slug: "nota-taxonomica-tipificacion-nombre-inga-fabaceae-demo",
    title: "Nota taxonómica sobre la tipificación de *Inga exemplaris* (Fabaceae) [DEMO]",
    titleEn: "Taxonomic note on the typification of Inga exemplaris (Fabaceae) [DEMO]",
    type: "TAXONOMIC_NOTE",
    disciplines: ["TAXONOMY", "BOTANY", "BIOLOGICAL_COLLECTIONS"],
    regions: ["Andes", "Neotrópico", "Bolivia"],
    abstract:
      "ARTÍCULO DE DEMOSTRACIÓN. Se designa un lectotipo ficticio para el nombre *Inga exemplaris* (DEMO), cuyo protólogo citaba dos sintipos depositados en herbarios distintos. Se discuten los criterios de elección conforme al Código Internacional de Nomenclatura para algas, hongos y plantas, y se ilustra el formato de una nota taxonómica en HUMBOLDTIANA.",
    abstractEn: "DEMONSTRATION ARTICLE. A fictitious lectotype is designated for the name *Inga exemplaris* (DEMO).",
    keywords: ["Inga", "Fabaceae", "lectotipificación", "nomenclatura", "herbarios"],
    keywordsEn: ["Inga", "Fabaceae", "lectotypification", "nomenclature", "herbaria"],
    authors: [{ key: "achahui", corresponding: true, credit: ["Conceptualización", "Investigación", "Redacción – borrador original"] }],
    issue: 2,
    pages: [121, 126],
    dates: { received: "2027-03-01", revised: "2027-05-10", accepted: "2027-06-20", published: "2027-09-15" },
    sections: [
      { id: "introduccion", title: "Introducción", content:
        "*Inga* Mill. es uno de los géneros de árboles más diversos del Neotrópico (Pennington, 1997). Muchos nombres del género carecen de una tipificación precisa. Esta nota DEMO ilustra la estructura de una lectotipificación." },
      { id: "tipificacion", title: "Tipificación", content:
        "*Inga exemplaris* Achahuí, 2027 (DEMO).\n\n**Tipo (DEMO):** BOLIVIA, bosque premontano ficticio, 1200 m, 1998, colector ficticio 123 (lectotipo designado aquí: HA-DEMO 00045; isolectotipo: HB-DEMO 2231).\n\n**Comentarios.** Se elige como lectotipo el ejemplar con flores y frutos en mejor estado, que coincide con la descripción del protólogo ficticio." },
    ],
    figures: [{ label: "Figura 1", caption: "Lectotipo DEMO de *Inga exemplaris*: rama con hojas pinnadas y raquis alado (ilustración DEMO).", image: "/illustrations/plate-leaf.jpg", alt: "Ilustración botánica de una rama con hojas compuestas" }],
    tables: [],
    references: [REF.pennington1997, REF.demo4],
    supplementary: [],
    funding: DEMO_FUNDING,
    conflicts: DEMO_CONFLICTS,
    contributions: "R. Achahuí Ledezma (DEMO): todas las tareas.",
    dataAvailability: "DEMO: imágenes del lectotipo disponibles a solicitud.",
    taxa: [{ key: "i-exemplaris", role: "STUDIED" }, { key: "inga", role: "MENTIONED" }],
    localities: [
      { key: "in-1", name: "Bosque premontano DEMO — localidad del lectotipo", kind: "TYPE_LOCALITY", country: "Bolivia", region: "La Paz", lat: -15.8402, lon: -67.5631, elev: 1200 },
    ],
    records: [{ taxon: "i-exemplaris", locality: "in-1", date: "1998-06-10", basis: "PreservedSpecimen", count: 1, catalog: "HA-DEMO 00045" }],
  },
];

/** Manuscritos DEMO en distintas etapas del flujo editorial (no publicados). */
export const workflowManuscripts = [
  { status: "SUBMITTED", title: "Diversidad de escarabajos coprófagos en un mosaico agroforestal del piedemonte andino [DEMO]", type: "ORIGINAL_ARTICLE", disciplines: ["ENTOMOLOGY", "ECOLOGY"], month: 6 },
  { status: "EDITORIAL_EVALUATION", title: "Primer registro de una orquídea epífita en un bosque nublado del norte del Perú [DEMO]", type: "NEW_RECORD", disciplines: ["BOTANY"], month: 5 },
  { status: "UNDER_REVIEW", title: "Estructura de comunidades de macroinvertebrados acuáticos en lagunas altoandinas [DEMO]", type: "ORIGINAL_ARTICLE", disciplines: ["LIMNOLOGY", "ECOLOGY"], month: 4 },
  { status: "MAJOR_REVISION", title: "Filogeografía de un roedor andino a lo largo de la depresión de Huancabamba [DEMO]", type: "ORIGINAL_ARTICLE", disciplines: ["BIOGEOGRAPHY", "EVOLUTION", "ZOOLOGY"], month: 3 },
  { status: "MINOR_REVISION", title: "Catálogo de la colección de hongos macroscópicos de un museo regional [DEMO]", type: "BIODIVERSITY_INVENTORY", disciplines: ["MYCOLOGY", "BIOLOGICAL_COLLECTIONS"], month: 2 },
  { status: "ACCEPTED", title: "Fósiles de vertebrados del Mioceno en la Amazonía occidental: una revisión [DEMO]", type: "REVIEW", disciplines: ["PALEONTOLOGY", "EVOLUTION"], month: 2 },
  { status: "PROOFREADING", title: "Descripción del canto de un ave endémica de los bosques de Polylepis [DEMO]", type: "SCIENTIFIC_NOTE", disciplines: ["ZOOLOGY", "NATURAL_HISTORY"], month: 1 },
  { status: "REJECTED", title: "Lista anotada de plantas medicinales de un mercado urbano [DEMO]", type: "SHORT_COMMUNICATION", disciplines: ["BOTANY"], month: 1 },
] as const;

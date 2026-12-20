/**
 * Árbol taxonómico de demostración.
 * Los taxones superiores son reales (autorías tal como se citan habitualmente; null cuando se omite).
 * Todas las ESPECIES son FICTICIAS (isDemo) y se identifican como DEMO.
 */
export type TaxonSeed = {
  key: string;
  name: string;
  rank: "KINGDOM" | "PHYLUM" | "CLASS" | "ORDER" | "FAMILY" | "SUBFAMILY" | "GENUS" | "SPECIES" | "CLADE";
  authorship?: string;
  parent?: string;
  common?: string;
  description?: string;
  distribution?: string;
  image?: string;
  demo?: boolean;
};

export const taxa: TaxonSeed[] = [
  // ---------------- Animalia
  { key: "animalia", name: "Animalia", rank: "KINGDOM", authorship: "Linnaeus, 1758", common: "Animales", image: "/illustrations/plate-beetle.jpg",
    description: "Organismos eucariotas multicelulares heterótrofos." },
  { key: "arthropoda", name: "Arthropoda", rank: "PHYLUM", parent: "animalia", common: "Artrópodos",
    description: "Animales con exoesqueleto quitinoso y apéndices articulados; el filo más diverso en número de especies descritas." },
  { key: "insecta", name: "Insecta", rank: "CLASS", authorship: "Linnaeus, 1758", parent: "arthropoda", common: "Insectos" },
  { key: "coleoptera", name: "Coleoptera", rank: "ORDER", authorship: "Linnaeus, 1758", parent: "insecta", common: "Escarabajos",
    description: "Insectos con el primer par de alas endurecido (élitros). Orden con la mayor riqueza de especies descritas." },
  { key: "scarabaeidae", name: "Scarabaeidae", rank: "FAMILY", authorship: "Latreille, 1802", parent: "coleoptera", common: "Escarabajos escarabeidos", image: "/illustrations/plate-beetle.jpg" },
  { key: "scarabaeinae", name: "Scarabaeinae", rank: "SUBFAMILY", authorship: "Latreille, 1802", parent: "scarabaeidae", common: "Escarabajos coprófagos",
    description: "Escarabajos que se alimentan de excremento y carroña; importantes en el reciclaje de nutrientes y la dispersión secundaria de semillas." },
  { key: "deltochilum", name: "Deltochilum", rank: "GENUS", authorship: "Eschscholtz, 1822", parent: "scarabaeinae",
    distribution: "Neotrópico.", image: "/illustrations/plate-beetle.jpg" },
  { key: "d-exemplare", name: "Deltochilum exemplare", rank: "SPECIES", authorship: "Valdeoro & Condemaita, 2027 (DEMO)", parent: "deltochilum", demo: true,
    common: "Especie DEMO", image: "/illustrations/plate-beetle.jpg",
    description: "ESPECIE FICTICIA DE DEMOSTRACIÓN. Escarabajo rodador de tamaño mediano, negro mate, con clípeo bidentado y élitros con estrías finamente punteadas.",
    distribution: "DEMO: conocida solo de la localidad tipo ficticia en bosque montano de la vertiente oriental de los Andes centrales (2100–2450 m)." },
  { key: "lepidoptera", name: "Lepidoptera", rank: "ORDER", authorship: "Linnaeus, 1758", parent: "insecta", common: "Mariposas y polillas" },
  { key: "nymphalidae", name: "Nymphalidae", rank: "FAMILY", authorship: "Rafinesque, 1815", parent: "lepidoptera", common: "Ninfálidos", image: "/illustrations/plate-butterfly.jpg" },
  { key: "morpho", name: "Morpho", rank: "GENUS", authorship: "Fabricius, 1807", parent: "nymphalidae", common: "Mariposas morfo", image: "/illustrations/plate-butterfly.jpg",
    distribution: "Neotrópico." },
  { key: "morpho-demo", name: "Morpho sp. DEMO-A", rank: "SPECIES", parent: "morpho", demo: true, image: "/illustrations/plate-butterfly.jpg",
    description: "MORFOESPECIE FICTICIA DE DEMOSTRACIÓN usada en el inventario de ejemplo.",
    distribution: "DEMO: registrada en parcelas ficticias de bosque inundable de la Amazonía occidental." },
  { key: "hymenoptera", name: "Hymenoptera", rank: "ORDER", authorship: "Linnaeus, 1758", parent: "insecta", common: "Himenópteros" },
  { key: "formicidae", name: "Formicidae", rank: "FAMILY", authorship: "Latreille, 1809", parent: "hymenoptera", common: "Hormigas" },
  { key: "chordata", name: "Chordata", rank: "PHYLUM", parent: "animalia", common: "Cordados" },
  { key: "amphibia", name: "Amphibia", rank: "CLASS", authorship: "Linnaeus, 1758", parent: "chordata", common: "Anfibios", image: "/illustrations/plate-frog.jpg" },
  { key: "anura", name: "Anura", rank: "ORDER", parent: "amphibia", common: "Ranas y sapos" },
  { key: "strabomantidae", name: "Strabomantidae", rank: "FAMILY", authorship: "Hedges, Duellman & Heinicke, 2008", parent: "anura", common: "Ranas de desarrollo directo" },
  { key: "pristimantis", name: "Pristimantis", rank: "GENUS", authorship: "Jiménez de la Espada, 1870", parent: "strabomantidae", common: "Ranas de lluvia", image: "/illustrations/plate-frog.jpg",
    distribution: "Neotrópico; especialmente diverso en los Andes." },
  { key: "p-exemplaris", name: "Pristimantis exemplaris", rank: "SPECIES", authorship: "DEMO, 2026", parent: "pristimantis", demo: true, image: "/illustrations/plate-frog.jpg",
    description: "ESPECIE FICTICIA DE DEMOSTRACIÓN. Rana de lluvia pequeña, dorso pardo con marcas en forma de W y discos digitales expandidos.",
    distribution: "DEMO: transecto altitudinal ficticio entre 900 y 2300 m en la vertiente amazónica de los Andes." },
  { key: "aves", name: "Aves", rank: "CLASS", authorship: "Linnaeus, 1758", parent: "chordata", common: "Aves", image: "/illustrations/plate-hummingbird.jpg" },
  { key: "apodiformes", name: "Apodiformes", rank: "ORDER", parent: "aves", common: "Vencejos y colibríes" },
  { key: "trochilidae", name: "Trochilidae", rank: "FAMILY", authorship: "Vigors, 1825", parent: "apodiformes", common: "Colibríes", image: "/illustrations/plate-hummingbird.jpg",
    description: "Familia americana de aves nectarívoras con vuelo sostenido; máxima diversidad en los Andes tropicales." },
  { key: "oreotrochilus", name: "Oreotrochilus", rank: "GENUS", authorship: "Gould, 1847", parent: "trochilidae", common: "Estrellas de montaña", image: "/illustrations/plate-hummingbird.jpg",
    distribution: "Altos Andes." },
  // ---------------- Plantae
  { key: "plantae", name: "Plantae", rank: "KINGDOM", common: "Plantas", image: "/illustrations/plate-leaf.jpg" },
  { key: "tracheophyta", name: "Tracheophyta", rank: "PHYLUM", parent: "plantae", common: "Plantas vasculares" },
  { key: "angiospermae", name: "Angiospermae", rank: "CLADE", parent: "tracheophyta", common: "Plantas con flores (angiospermas)" },
  { key: "fabales", name: "Fabales", rank: "ORDER", parent: "angiospermae" },
  { key: "fabaceae", name: "Fabaceae", rank: "FAMILY", authorship: "Lindl.", parent: "fabales", common: "Leguminosas", image: "/illustrations/plate-leaf.jpg" },
  { key: "inga", name: "Inga", rank: "GENUS", authorship: "Mill.", parent: "fabaceae", common: "Pacaes, guabas", image: "/illustrations/plate-leaf.jpg",
    distribution: "Neotrópico." },
  { key: "i-exemplaris", name: "Inga exemplaris", rank: "SPECIES", authorship: "Achahuí, 2027 (DEMO)", parent: "inga", demo: true, image: "/illustrations/plate-leaf.jpg",
    description: "NOMBRE FICTICIO DE DEMOSTRACIÓN usado en la nota taxonómica de ejemplo sobre tipificación.",
    distribution: "DEMO: bosques premontanos ficticios del piedemonte andino." },
  { key: "rosales", name: "Rosales", rank: "ORDER", parent: "angiospermae" },
  { key: "rosaceae", name: "Rosaceae", rank: "FAMILY", authorship: "Juss.", parent: "rosales", common: "Rosáceas" },
  { key: "polylepis", name: "Polylepis", rank: "GENUS", authorship: "Ruiz & Pav.", parent: "rosaceae", common: "Queñuas", image: "/illustrations/plate-polylepis.jpg",
    description: "Árboles y arbustos de corteza exfoliante que forman bosques a gran altitud en los Andes.", distribution: "Andes, de Venezuela al norte de Argentina y Chile." },
  { key: "poales", name: "Poales", rank: "ORDER", parent: "angiospermae" },
  { key: "bromeliaceae", name: "Bromeliaceae", rank: "FAMILY", authorship: "Juss.", parent: "poales", common: "Bromelias" },
  { key: "puya", name: "Puya", rank: "GENUS", authorship: "Molina", parent: "bromeliaceae", common: "Puyas", image: "/illustrations/plate-puya.jpg",
    distribution: "Andes y regiones adyacentes." },
  // ---------------- Fungi
  { key: "fungi", name: "Fungi", rank: "KINGDOM", common: "Hongos", image: "/illustrations/plate-fungus.jpg" },
  { key: "ascomycota", name: "Ascomycota", rank: "PHYLUM", parent: "fungi", common: "Ascomicetos" },
  { key: "sordariomycetes", name: "Sordariomycetes", rank: "CLASS", parent: "ascomycota" },
  { key: "hypocreales", name: "Hypocreales", rank: "ORDER", authorship: "Lindau, 1897", parent: "sordariomycetes" },
  { key: "ophiocordycipitaceae", name: "Ophiocordycipitaceae", rank: "FAMILY", authorship: "G.H. Sung, J.M. Sung, Hywel-Jones & Spatafora, 2007", parent: "hypocreales", image: "/illustrations/plate-fungus.jpg" },
  { key: "ophiocordyceps", name: "Ophiocordyceps", rank: "GENUS", authorship: "Petch, 1931", parent: "ophiocordycipitaceae", image: "/illustrations/plate-fungus.jpg",
    description: "Hongos entomopatógenos que parasitan artrópodos." },
  { key: "o-exemplaris", name: "Ophiocordyceps exemplaris", rank: "SPECIES", authorship: "DEMO, 2025", parent: "ophiocordyceps", demo: true, image: "/illustrations/plate-fungus.jpg",
    description: "ESPECIE FICTICIA DE DEMOSTRACIÓN. Estroma único, filiforme, emergiendo de la región dorsal del pronoto del hospedador (hormiga).",
    distribution: "DEMO: Amazonía baja; registro de ejemplo en Ecuador." },
  { key: "basidiomycota", name: "Basidiomycota", rank: "PHYLUM", parent: "fungi", common: "Basidiomicetos" },
  { key: "agaricomycetes", name: "Agaricomycetes", rank: "CLASS", parent: "basidiomycota" },
  { key: "agaricales", name: "Agaricales", rank: "ORDER", authorship: "Underw., 1899", parent: "agaricomycetes", common: "Hongos con láminas" },
];

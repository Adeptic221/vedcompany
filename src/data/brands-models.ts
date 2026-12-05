export interface Brand {
  slug: string;
  name: string;
}

export interface BrandModel {
  name: string;
  slug: string;
}

/** Non-China brands. Mid-segment first. */
const BRANDS: Brand[] = [
  { slug: "audi", name: "Audi" },
  { slug: "bmw", name: "BMW" },
  { slug: "chevrolet", name: "Chevrolet" },
  { slug: "citroen", name: "Citroen" },
  { slug: "cupra", name: "Cupra" },
  { slug: "dacia", name: "Dacia" },
  { slug: "fiat", name: "Fiat" },
  { slug: "ford", name: "Ford" },
  { slug: "genesis", name: "Genesis" },
  { slug: "honda", name: "Honda" },
  { slug: "hyundai", name: "Hyundai" },
  { slug: "infiniti", name: "Infiniti" },
  { slug: "jeep", name: "Jeep" },
  { slug: "kgm", name: "KGM" },
  { slug: "kia", name: "Kia" },
  { slug: "land-rover", name: "Land Rover" },
  { slug: "lexus", name: "Lexus" },
  { slug: "mazda", name: "Mazda" },
  { slug: "mercedes", name: "Mercedes-Benz" },
  { slug: "mini", name: "MINI" },
  { slug: "mitsubishi", name: "Mitsubishi" },
  { slug: "nissan", name: "Nissan" },
  { slug: "opel", name: "Opel" },
  { slug: "peugeot", name: "Peugeot" },
  { slug: "porsche", name: "Porsche" },
  { slug: "renault", name: "Renault" },
  { slug: "seat", name: "Seat" },
  { slug: "skoda", name: "Skoda" },
  { slug: "subaru", name: "Subaru" },
  { slug: "suzuki", name: "Suzuki" },
  { slug: "tesla", name: "Tesla" },
  { slug: "toyota", name: "Toyota" },
  { slug: "volkswagen", name: "Volkswagen" },
  { slug: "volvo", name: "Volvo" },
];

const MODELS: Record<string, BrandModel[]> = {
  toyota: [
    { name: "Corolla", slug: "corolla" },
    { name: "Camry", slug: "camry" },
    { name: "C-HR", slug: "c-hr" },
    { name: "RAV4", slug: "rav4" },
    { name: "Highlander", slug: "highlander" },
  ],
  honda: [
    { name: "Civic", slug: "civic" },
    { name: "Accord", slug: "accord" },
    { name: "HR-V", slug: "hr-v" },
    { name: "CR-V", slug: "cr-v" },
  ],
  nissan: [
    { name: "Sentra", slug: "sentra" },
    { name: "Qashqai", slug: "qashqai" },
    { name: "X-Trail", slug: "x-trail" },
    { name: "Murano", slug: "murano" },
  ],
  mazda: [
    { name: "3", slug: "3" },
    { name: "6", slug: "6" },
    { name: "CX-30", slug: "cx-30" },
    { name: "CX-5", slug: "cx-5" },
  ],
  subaru: [
    { name: "XV", slug: "xv" },
    { name: "Forester", slug: "forester" },
    { name: "Outback", slug: "outback" },
  ],
  mitsubishi: [
    { name: "ASX", slug: "asx" },
    { name: "Eclipse Cross", slug: "eclipse-cross" },
    { name: "Outlander", slug: "outlander" },
    { name: "Pajero Sport", slug: "pajero-sport" },
  ],
  suzuki: [
    { name: "Swift", slug: "swift" },
    { name: "Vitara", slug: "vitara" },
    { name: "S-Cross", slug: "s-cross" },
    { name: "Jimny", slug: "jimny" },
  ],
  hyundai: [
    { name: "Solaris", slug: "solaris" },
    { name: "Creta", slug: "creta" },
    { name: "Elantra", slug: "elantra" },
    { name: "Tucson", slug: "tucson" },
    { name: "Santa Fe", slug: "santa-fe" },
    { name: "Palisade", slug: "palisade" },
  ],
  kia: [
    { name: "Rio", slug: "rio" },
    { name: "Cerato", slug: "cerato" },
    { name: "Seltos", slug: "seltos" },
    { name: "Sportage", slug: "sportage" },
    { name: "Sorento", slug: "sorento" },
  ],
  volkswagen: [
    { name: "Polo", slug: "polo" },
    { name: "Golf", slug: "golf" },
    { name: "Passat", slug: "passat" },
    { name: "T-Roc", slug: "t-roc" },
    { name: "Tiguan", slug: "tiguan" },
  ],
  skoda: [
    { name: "Rapid", slug: "rapid" },
    { name: "Octavia", slug: "octavia" },
    { name: "Superb", slug: "superb" },
    { name: "Karoq", slug: "karoq" },
    { name: "Kodiaq", slug: "kodiaq" },
  ],
  chevrolet: [
    { name: "Malibu", slug: "malibu" },
    { name: "Equinox", slug: "equinox" },
    { name: "Traverse", slug: "traverse" },
  ],
  opel: [
    { name: "Astra", slug: "astra" },
    { name: "Mokka", slug: "mokka" },
    { name: "Grandland", slug: "grandland" },
  ],
  jeep: [
    { name: "Renegade", slug: "renegade" },
    { name: "Compass", slug: "compass" },
    { name: "Cherokee", slug: "cherokee" },
  ],
  seat: [
    { name: "Leon", slug: "leon" },
    { name: "Ateca", slug: "ateca" },
    { name: "Tarraco", slug: "tarraco" },
  ],
  cupra: [{ name: "Formentor", slug: "formentor" }],
  citroen: [
    { name: "C3", slug: "c3" },
    { name: "C4", slug: "c4" },
    { name: "C5 Aircross", slug: "c5-aircross" },
  ],
  peugeot: [
    { name: "208", slug: "208" },
    { name: "2008", slug: "2008" },
    { name: "3008", slug: "3008" },
    { name: "5008", slug: "5008" },
  ],
  renault: [
    { name: "Duster", slug: "duster" },
    { name: "Captur", slug: "captur" },
    { name: "Arkana", slug: "arkana" },
    { name: "Koleos", slug: "koleos" },
  ],
  dacia: [
    { name: "Sandero", slug: "sandero" },
    { name: "Duster", slug: "duster" },
    { name: "Jogger", slug: "jogger" },
  ],
  ford: [
    { name: "Focus", slug: "focus" },
    { name: "Kuga", slug: "kuga" },
    { name: "Escape", slug: "escape" },
    { name: "Explorer", slug: "explorer" },
  ],
  mini: [
    { name: "Cooper", slug: "cooper" },
    { name: "Countryman", slug: "countryman" },
  ],
  fiat: [
    { name: "Tipo", slug: "tipo" },
    { name: "500X", slug: "500x" },
  ],
  kgm: [
    { name: "Torres", slug: "torres" },
    { name: "Rexton", slug: "rexton" },
  ],
  infiniti: [
    { name: "QX50", slug: "qx50" },
    { name: "QX60", slug: "qx60" },
  ],
  lexus: [
    { name: "RX", slug: "rx" },
    { name: "ES", slug: "es" },
    { name: "NX", slug: "nx" },
  ],
  genesis: [
    { name: "G70", slug: "g70" },
    { name: "GV70", slug: "gv70" },
  ],
  bmw: [
    { name: "3 Series", slug: "3-series" },
    { name: "X3", slug: "x3" },
    { name: "X5", slug: "x5" },
  ],
  mercedes: [
    { name: "C-Class", slug: "c-class" },
    { name: "E-Class", slug: "e-class" },
    { name: "GLE", slug: "gle" },
  ],
  audi: [
    { name: "A4", slug: "a4" },
    { name: "Q5", slug: "q5" },
    { name: "A6", slug: "a6" },
    { name: "Q7", slug: "q7" },
  ],
  porsche: [{ name: "Macan", slug: "macan" }],
  tesla: [
    { name: "Model 3", slug: "model-3" },
    { name: "Model Y", slug: "model-y" },
  ],
  volvo: [
    { name: "XC40", slug: "xc40" },
    { name: "XC60", slug: "xc60" },
    { name: "XC90", slug: "xc90" },
  ],
  "land-rover": [
    { name: "Discovery Sport", slug: "discovery-sport" },
    { name: "Defender", slug: "defender" },
  ],
};

export function getAllBrands(): Brand[] {
  return BRANDS.slice().sort((a, b) => a.name.localeCompare(b.name, "ru"));
}

export function getModelsForBrand(brandSlug: string): BrandModel[] {
  return MODELS[brandSlug] ?? [];
}

export function searchBrands(query: string): Brand[] {
  const q = query.trim().toLowerCase();
  if (!q) return getAllBrands();
  return getAllBrands().filter(
    (brand) =>
      brand.name.toLowerCase().includes(q) || brand.slug.includes(q)
  );
}

export function getTotalModelCount(): number {
  return Object.values(MODELS).reduce((sum, models) => sum + models.length, 0);
}

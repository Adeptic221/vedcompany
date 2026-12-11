import type { CarType } from "@/types/car";
import type { AutohomeRawCar } from "@/lib/sync/autohome";
import { isChinaBrandSlug } from "@/lib/catalog/china";

const REEF_SEARCH_URL = "https://api.reefapi.com/che168/v1/search";

/**
 * Price bands in 万元 (10,000 CNY).
 * Target catalog mix: ~80% affordable/mid-range cars, ~20% premium cars.
 */
const AFFORDABLE_QUERIES: Array<Record<string, unknown>> = [
  { min_price: 3, max_price: 9, min_year: 2018, sort: "default", page: 1 },
  { min_price: 9, max_price: 15, min_year: 2019, sort: "default", page: 1 },
  { min_price: 15, max_price: 22, min_year: 2019, sort: "default", page: 1 },
];

const PREMIUM_QUERIES: Array<Record<string, unknown>> = [
  { min_price: 25, min_year: 2020, sort: "default", page: 1 },
];

const PREMIUM_SHARE = 0.2;

export interface ReefChe168Listing {
  listing_id?: number | string;
  url?: string;
  title?: string;
  price_cny?: number;
  price_wan_cny?: number;
  mileage_km?: number;
  first_registration?: string;
  year?: number;
  city?: string;
  brand_id?: number;
  series_id?: number;
  image?: string;
  is_new_car?: boolean;
}

interface ReefSearchResponse {
  ok?: boolean;
  data?: {
    results?: ReefChe168Listing[];
    pagination?: {
      page?: number;
      has_more?: boolean;
    };
  };
}

type BrandInfo = {
  brand: string;
  brandSlug: string;
  country: string;
};

/**
 * Autohome / Che168 numeric brand_id -> canonical brand metadata.
 * Chinese domestic brands are included so we can explicitly exclude them via isChinaBrandSlug.
 */
const CHE168_BRAND_BY_ID: Record<number, BrandInfo> = {
  1: { brand: "Volkswagen", brandSlug: "volkswagen", country: "Germany" },
  3: { brand: "Toyota", brandSlug: "toyota", country: "Japan" },
  8: { brand: "Ford", brandSlug: "ford", country: "USA" },
  9: { brand: "Citroen", brandSlug: "citroen", country: "France" },
  10: { brand: "Skoda", brandSlug: "skoda", country: "Czech Republic" },
  12: { brand: "Hyundai", brandSlug: "hyundai", country: "Korea" },
  13: { brand: "Peugeot", brandSlug: "peugeot", country: "France" },
  14: { brand: "Honda", brandSlug: "honda", country: "Japan" },
  15: { brand: "BMW", brandSlug: "bmw", country: "Germany" },
  19: { brand: "Renault", brandSlug: "renault", country: "France" },
  25: { brand: "Geely", brandSlug: "geely", country: "China" },
  26: { brand: "Chery", brandSlug: "chery", country: "China" },
  33: { brand: "Audi", brandSlug: "audi", country: "Germany" },
  34: { brand: "Alfa Romeo", brandSlug: "alfa-romeo", country: "Italy" },
  35: { brand: "Aston Martin", brandSlug: "aston-martin", country: "UK" },
  36: { brand: "Mercedes-Benz", brandSlug: "mercedes-benz", country: "Germany" },
  37: { brand: "Smart", brandSlug: "smart", country: "Germany" },
  38: { brand: "Buick", brandSlug: "buick", country: "USA" },
  39: { brand: "Bentley", brandSlug: "bentley", country: "UK" },
  40: { brand: "Porsche", brandSlug: "porsche", country: "Germany" },
  41: { brand: "Dodge", brandSlug: "dodge", country: "USA" },
  42: { brand: "Ferrari", brandSlug: "ferrari", country: "Italy" },
  43: { brand: "Fiat", brandSlug: "fiat", country: "Italy" },
  44: { brand: "Jaguar", brandSlug: "jaguar", country: "UK" },
  45: { brand: "Rolls-Royce", brandSlug: "rolls-royce", country: "UK" },
  46: { brand: "Jeep", brandSlug: "jeep", country: "USA" },
  47: { brand: "Cadillac", brandSlug: "cadillac", country: "USA" },
  48: { brand: "Lamborghini", brandSlug: "lamborghini", country: "Italy" },
  49: { brand: "Land Rover", brandSlug: "land-rover", country: "UK" },
  51: { brand: "Lincoln", brandSlug: "lincoln", country: "USA" },
  52: { brand: "Lexus", brandSlug: "lexus", country: "Japan" },
  53: { brand: "Suzuki", brandSlug: "suzuki", country: "Japan" },
  56: { brand: "MINI", brandSlug: "mini", country: "UK" },
  57: { brand: "Maserati", brandSlug: "maserati", country: "Italy" },
  58: { brand: "Mazda", brandSlug: "mazda", country: "Japan" },
  62: { brand: "Kia", brandSlug: "kia", country: "Korea" },
  63: { brand: "Nissan", brandSlug: "nissan", country: "Japan" },
  65: { brand: "Subaru", brandSlug: "subaru", country: "Japan" },
  68: { brand: "Mitsubishi", brandSlug: "mitsubishi", country: "Japan" },
  70: { brand: "Volvo", brandSlug: "volvo", country: "Sweden" },
  71: { brand: "Chevrolet", brandSlug: "chevrolet", country: "USA" },
  73: { brand: "Infiniti", brandSlug: "infiniti", country: "Japan" },
  75: { brand: "BYD", brandSlug: "byd", country: "China" },
  76: { brand: "Changan", brandSlug: "changan", country: "China" },
  77: { brand: "Great Wall", brandSlug: "great-wall", country: "China" },
  78: { brand: "Roewe", brandSlug: "roewe", country: "China" },
  79: { brand: "MG", brandSlug: "mg", country: "China" },
  81: { brand: "FAW", brandSlug: "faw", country: "China" },
  82: { brand: "Trumpchi", brandSlug: "trumpchi", country: "China" },
  91: { brand: "Hongqi", brandSlug: "hongqi", country: "China" },
  95: { brand: "Bestune", brandSlug: "bestune", country: "China" },
  113: { brand: "Dongfeng", brandSlug: "dongfeng", country: "China" },
  133: { brand: "Tesla", brandSlug: "tesla", country: "USA" },
  181: { brand: "Haval", brandSlug: "haval", country: "China" },
  275: { brand: "XPeng", brandSlug: "xpeng", country: "China" },
  284: { brand: "NIO", brandSlug: "nio", country: "China" },
  318: { brand: "Leapmotor", brandSlug: "leapmotor", country: "China" },
  345: { brand: "Li Auto", brandSlug: "li-auto", country: "China" },
  456: { brand: "Zeekr", brandSlug: "zeekr", country: "China" },
  458: { brand: "Tank", brandSlug: "tank", country: "China" },
};

/** Fallback Chinese brand prefixes in listing titles if brand_id is unknown. */
const TITLE_BRAND_PREFIXES: Array<[RegExp, BrandInfo]> = [
  [/^奔驰|梅赛德斯/, { brand: "Mercedes-Benz", brandSlug: "mercedes-benz", country: "Germany" }],
  [/^宝马/, { brand: "BMW", brandSlug: "bmw", country: "Germany" }],
  [/^奥迪/, { brand: "Audi", brandSlug: "audi", country: "Germany" }],
  [/^保时捷/, { brand: "Porsche", brandSlug: "porsche", country: "Germany" }],
  [/^大众|凯路威|迈腾|帕萨特|途观|途昂|高尔夫/, { brand: "Volkswagen", brandSlug: "volkswagen", country: "Germany" }],
  [/^丰田|埃尔法|普拉多|兰德酷路泽|凯美瑞|汉兰达|卡罗拉|荣放|SIENNA|赛那/i, { brand: "Toyota", brandSlug: "toyota", country: "Japan" }],
  [/^雷克萨斯/, { brand: "Lexus", brandSlug: "lexus", country: "Japan" }],
  [/^本田|雅阁|思域|CR-V|皓影|奥德赛|凌派|飞度/i, { brand: "Honda", brandSlug: "honda", country: "Japan" }],
  [/^日产|天籁|轩逸|奇骏|逍客/, { brand: "Nissan", brandSlug: "nissan", country: "Japan" }],
  [/^马自达/, { brand: "Mazda", brandSlug: "mazda", country: "Japan" }],
  [/^斯巴鲁/, { brand: "Subaru", brandSlug: "subaru", country: "Japan" }],
  [/^路虎|揽胜|发现|卫士/, { brand: "Land Rover", brandSlug: "land-rover", country: "UK" }],
  [/^捷豹/, { brand: "Jaguar", brandSlug: "jaguar", country: "UK" }],
  [/^宾利|飞驰|欧陆|添越/, { brand: "Bentley", brandSlug: "bentley", country: "UK" }],
  [/^劳斯莱斯/, { brand: "Rolls-Royce", brandSlug: "rolls-royce", country: "UK" }],
  [/^阿斯顿·马丁|V8 Vantage|DB11|DBX/i, { brand: "Aston Martin", brandSlug: "aston-martin", country: "UK" }],
  [/^MINI/i, { brand: "MINI", brandSlug: "mini", country: "UK" }],
  [/^沃尔沃/, { brand: "Volvo", brandSlug: "volvo", country: "Sweden" }],
  [/^凯迪拉克/, { brand: "Cadillac", brandSlug: "cadillac", country: "USA" }],
  [/^别克|君威|君越|昂科威|GL8/i, { brand: "Buick", brandSlug: "buick", country: "USA" }],
  [/^雪佛兰/, { brand: "Chevrolet", brandSlug: "chevrolet", country: "USA" }],
  [/^福特|野马|探险者|锐界/, { brand: "Ford", brandSlug: "ford", country: "USA" }],
  [/^林肯/, { brand: "Lincoln", brandSlug: "lincoln", country: "USA" }],
  [/^Jeep|牧马人|大切诺基/i, { brand: "Jeep", brandSlug: "jeep", country: "USA" }],
  [/^特斯拉/, { brand: "Tesla", brandSlug: "tesla", country: "USA" }],
  [/^玛莎拉蒂|Levante|Ghibli|Quattroporte/i, { brand: "Maserati", brandSlug: "maserati", country: "Italy" }],
  [/^法拉利/, { brand: "Ferrari", brandSlug: "ferrari", country: "Italy" }],
  [/^兰博基尼/, { brand: "Lamborghini", brandSlug: "lamborghini", country: "Italy" }],
  [/^起亚|KX3|智跑|K5|狮铂拓界/i, { brand: "Kia", brandSlug: "kia", country: "Korea" }],
  [/^现代|索纳塔|途胜|伊兰特/, { brand: "Hyundai", brandSlug: "hyundai", country: "Korea" }],
  [/^斯柯达/, { brand: "Skoda", brandSlug: "skoda", country: "Czech Republic" }],
  [/^标致/, { brand: "Peugeot", brandSlug: "peugeot", country: "France" }],
  [/^雪铁龙/, { brand: "Citroen", brandSlug: "citroen", country: "France" }],
  // Chinese domestic brands (matched so they are filtered out cleanly)
  [/^比亚迪/, { brand: "BYD", brandSlug: "byd", country: "China" }],
  [/^吉利/, { brand: "Geely", brandSlug: "geely", country: "China" }],
  [/^奇瑞|艾瑞泽|瑞虎/, { brand: "Chery", brandSlug: "chery", country: "China" }],
  [/^哈弗/, { brand: "Haval", brandSlug: "haval", country: "China" }],
  [/^长安/, { brand: "Changan", brandSlug: "changan", country: "China" }],
  [/^理想/, { brand: "Li Auto", brandSlug: "li-auto", country: "China" }],
  [/^极氪/, { brand: "Zeekr", brandSlug: "zeekr", country: "China" }],
  [/^零跑/, { brand: "Leapmotor", brandSlug: "leapmotor", country: "China" }],
  [/^坦克/, { brand: "Tank", brandSlug: "tank", country: "China" }],
  [/^奔腾/, { brand: "Bestune", brandSlug: "bestune", country: "China" }],
  [/^蔚来/, { brand: "NIO", brandSlug: "nio", country: "China" }],
  [/^小鹏/, { brand: "XPeng", brandSlug: "xpeng", country: "China" }],
  [/^红旗/, { brand: "Hongqi", brandSlug: "hongqi", country: "China" }],
  [/^问界/, { brand: "AITO", brandSlug: "aito", country: "China" }],
  [/^小米/, { brand: "Xiaomi", brandSlug: "xiaomi", country: "China" }],
];

/** Common Chinese model name translations to readable Latin names. */
const MODEL_TRANSLATIONS: Array<[RegExp, string]> = [
  [/奔驰GLS/g, "GLS"],
  [/奔驰GLE/g, "GLE"],
  [/奔驰GLC/g, "GLC"],
  [/奔驰GLB/g, "GLB"],
  [/奔驰GLA/g, "GLA"],
  [/奔驰CLS\s*AMG/g, "CLS AMG"],
  [/奔驰S级/g, "S-Class"],
  [/奔驰E级/g, "E-Class"],
  [/奔驰C级(进口)?/g, "C-Class"],
  [/奔驰G级/g, "G-Class"],
  [/奔驰A级/g, "A-Class"],
  [/宝马(\d)系/g, "$1 Series"],
  [/宝马(X\d|Z\d|M\d|i\d|iX\d?)/g, "$1"],
  [/奥迪(A\dL?|Q\dL?|S\d|RS\d|TT|e-tron)/gi, "$1"],
  [/保时捷(911|Cayenne|Macan|Panamera|Taycan|718)/gi, "$1"],
  [/卡宴/g, "Cayenne"],
  [/帕拉梅拉/g, "Panamera"],
  [/普拉多(\(进口\))?/g, "Land Cruiser Prado"],
  [/兰德酷路泽/g, "Land Cruiser"],
  [/埃尔法/g, "Alphard"],
  [/威尔法/g, "Vellfire"],
  [/赛那|SIENNA/gi, "Sienna"],
  [/凯美瑞/g, "Camry"],
  [/汉兰达/g, "Highlander"],
  [/卡罗拉/g, "Corolla"],
  [/荣放/g, "RAV4"],
  [/亚洲龙/g, "Avalon"],
  [/凌派/g, "Crider"],
  [/雅阁/g, "Accord"],
  [/思域/g, "Civic"],
  [/奥德赛/g, "Odyssey"],
  [/飞驰/g, "Flying Spur"],
  [/欧陆/g, "Continental GT"],
  [/添越/g, "Bentayga"],
  [/凯路威/g, "Caravelle"],
  [/迈腾/g, "Magotan"],
  [/帕萨特/g, "Passat"],
  [/途观/g, "Tiguan"],
  [/途昂/g, "Teramont"],
  [/高尔夫/g, "Golf"],
  [/牧马人/g, "Wrangler"],
  [/大切诺基/g, "Grand Cherokee"],
  [/揽胜运动/g, "Range Rover Sport"],
  [/揽胜极光/g, "Range Rover Evoque"],
  [/揽胜/g, "Range Rover"],
  [/发现运动/g, "Discovery Sport"],
  [/发现/g, "Discovery"],
  [/路虎卫士|卫士/g, "Defender"],
  [/凯迪拉克(CT\d|XT\d|ATS-L|XTS|Escalade)/gi, "$1"],
  [/君威/g, "Regal"],
  [/君越/g, "LaCrosse"],
  [/昂科威/g, "Envision"],
  [/沃尔沃(XC\d+|S\d+|V\d+|EM\d+)/gi, "$1"],
  [/KX3傲跑/gi, "KX3"],
  [/智跑/g, "Sportage"],
  [/索纳塔/g, "Sonata"],
  [/途胜/g, "Tucson"],
  [/伊兰特/g, "Elantra"],
  [/天籁/g, "Teana"],
  [/轩逸/g, "Sylphy"],
  [/奇骏/g, "X-Trail"],
  [/逍客/g, "Qashqai"],
  [/英仕派/g, "Inspire"],
  [/宝来/g, "Bora"],
  [/朗逸/g, "Lavida"],
  [/速腾/g, "Sagitar"],
  [/探岳/g, "Tayron"],
  [/皓影/g, "Breeze"],
  [/型格/g, "Integra"],
  [/威兰达/g, "Wildlander"],
  [/雷凌/g, "Levin"],
];

function resolveBrand(item: ReefChe168Listing): BrandInfo | null {
  if (typeof item.brand_id === "number" && CHE168_BRAND_BY_ID[item.brand_id]) {
    return CHE168_BRAND_BY_ID[item.brand_id];
  }
  const title = (item.title ?? "").trim();
  for (const [pattern, info] of TITLE_BRAND_PREFIXES) {
    if (pattern.test(title)) return info;
  }
  return null;
}

function extractModel(title: string, brand: BrandInfo): string {
  // Title format on Che168: "<Model> <YYYY>款 <Trim...>"
  const beforeYear = title.split(/\s+\d{4}款/)[0]?.trim() || title.trim();
  let model = beforeYear;

  for (const [pattern, replacement] of MODEL_TRANSLATIONS) {
    model = model.replace(pattern, replacement);
  }

  // Strip leading brand name if still present
  const brandEscaped = brand.brand.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  model = model.replace(new RegExp(`^${brandEscaped}\\s+`, "i"), "").trim();
  model = model.replace(/\(进口\)|进口/g, "").trim();

  // Strip any remaining Chinese characters so CJK never leaks into titles/descriptions
  model = model
    .replace(/[\u4e00-\u9fff\u3000-\u303f\uff00-\uffef]+/g, " ")
    .replace(/\(\s*\)/g, "")
    .replace(/\s+/g, " ")
    .trim();

  return model || "Model";
}

function inferCarType(model: string, title: string): CarType {
  const hint = `${model} ${title}`.toLowerCase();
  if (/coupe|轿跑|911|vantage|gt\b|cls/.test(hint)) return "coupe";
  if (/sportback|hatch|两厢|golf|高尔夫|a1\b|mini/.test(hint)) return "hatchback";
  if (
    /gls|g-class|prado|land cruiser|range rover|defender|discovery|wrangler|q7|q8|x5|x7|cayenne|levante|escalade|teramont|highlander/.test(
      hint
    )
  ) {
    return "suv";
  }
  if (/x1|x3|x4|q3|q5|gla|glb|glc|gle|xc40|xc60|xc90|kx3|rav4|cr-v|tiguan|macan|xt4|xt5|xt6|envision|sportage|tucson/.test(hint)) {
    return "crossover";
  }
  return "sedan";
}

function estimatePowerHp(engine: string, isElectric: boolean, isHybrid: boolean): string {
  if (isElectric) return "300 л.с.";
  const match = engine.match(/^(\d+(?:\.\d+)?)\s*([TL])?$/i);
  if (!match) return isHybrid ? "200 л.с." : "180 л.с.";
  const vol = parseFloat(match[1]);
  const isTurbo = (match[2] || "").toUpperCase() === "T";

  let hp: number;
  if (isTurbo) {
    if (vol <= 1.2) hp = 116;
    else if (vol <= 1.4) hp = 150;
    else if (vol <= 1.5) hp = 170;
    else if (vol <= 1.6) hp = 180;
    else if (vol <= 1.8) hp = 190;
    else if (vol <= 2.0) hp = 245;
    else if (vol <= 2.5) hp = 270;
    else if (vol <= 3.0) hp = 340;
    else if (vol <= 4.0) hp = 480;
    else hp = 560;
  } else {
    if (vol <= 1.4) hp = 100;
    else if (vol <= 1.5) hp = 115;
    else if (vol <= 1.6) hp = 122;
    else if (vol <= 1.8) hp = 140;
    else if (vol <= 2.0) hp = 155;
    else if (vol <= 2.5) hp = 200;
    else if (vol <= 3.0) hp = 249;
    else if (vol <= 3.5) hp = 280;
    else hp = 320;
  }
  if (isHybrid && hp < 200) hp += 30;
  return `${hp} л.с.`;
}

function extractSpecs(title: string): AutohomeRawCar["specs"] {
  const engineMatch = title.match(/(\d\.\d\s*[TL])/i);
  const hpMatch = title.match(/(\d{2,3})\s*(?:马力|匹|Ps|HP)/i);
  const isElectric = /纯电|EV\b|kWh|Taycan|e-tron|Model\s*[3SYX]/i.test(title);
  const isHybrid = /双擎|混动|插电|PHEV|Hybrid|48V/i.test(title);
  const isDiesel = /柴油|TDI|Diesel/i.test(title);

  const fuel = isElectric
    ? "Электро"
    : isHybrid
      ? "Гибрид"
      : isDiesel
        ? "Дизель"
        : "Бензин";

  const engine = isElectric
    ? "Электро"
    : engineMatch
      ? engineMatch[1].replace(/\s+/g, "").toUpperCase()
      : "2.0T";

  const power = hpMatch
    ? `${hpMatch[1]} л.с.`
    : estimatePowerHp(engine, isElectric, isHybrid);

  const transmission = /手动|MT\b/i.test(title)
    ? "Механика"
    : /CVT/i.test(title)
      ? "Вариатор"
      : /DCT|双离合|PDK|DSG/i.test(title)
        ? "Робот"
        : "Автомат";

  const drive = /四驱|quattro|xDrive|4MATIC|AWD|4WD/i.test(title)
    ? "Полный"
    : /后驱|RWD/i.test(title)
      ? "Задний"
      : "Передний";

  return {
    engine,
    power,
    transmission,
    drive,
    fuel,
    consumption: "—",
  };
}

function normalizeImageUrl(url?: string): string | null {
  if (!url) return null;
  let trimmed = url.trim();
  if (!trimmed) return null;
  // Skip Che168 default placeholder images
  if (/default-\d+x\d+|noimg|placeholder|x\.autoimg\.cn\/2scimg/i.test(trimmed)) {
    return null;
  }
  if (trimmed.startsWith("//")) trimmed = `https:${trimmed}`;
  else if (trimmed.startsWith("http://")) trimmed = trimmed.replace(/^http:\/\//, "https://");
  if (!trimmed.startsWith("https://")) return null;
  return trimmed;
}

export function mapReefChe168Listing(item: ReefChe168Listing): AutohomeRawCar | null {
  const brand = resolveBrand(item);
  if (!brand) return null;
  // Strictly exclude Chinese domestic brands
  if (isChinaBrandSlug(brand.brandSlug) || brand.country === "China") return null;

  const priceCny =
    typeof item.price_cny === "number" && item.price_cny > 0
      ? Math.round(item.price_cny)
      : typeof item.price_wan_cny === "number" && item.price_wan_cny > 0
        ? Math.round(item.price_wan_cny * 10000)
        : 0;
  if (priceCny < 10_000) return null;

  const photo = normalizeImageUrl(item.image);
  if (!photo) return null;

  const title = (item.title ?? "").trim();
  const model = extractModel(title, brand);
  const year =
    typeof item.year === "number" && item.year >= 2005 && item.year <= 2027
      ? item.year
      : new Date().getFullYear();

  const listingId = item.listing_id ? String(item.listing_id) : `${brand.brandSlug}-${year}-${priceCny}`;
  const mileagePart =
    typeof item.mileage_km === "number" && item.mileage_km > 0
      ? ` · пробег ${item.mileage_km.toLocaleString("ru-RU")} км`
      : "";

  return {
    sourceId: `che168-${listingId}`,
    sourceUrl: item.url ?? "",
    brand: brand.brand,
    brandSlug: brand.brandSlug,
    model,
    year,
    type: inferCarType(model, title),
    priceCny,
    photos: [photo],
    specs: extractSpecs(title),
    descriptionRu: `${brand.brand} ${model} ${year}${mileagePart}. Проверка, выкуп и доставка под ключ в РФ.`,
    deliveryDays: 38,
    country: brand.country,
    firstRegistration:
      typeof item.first_registration === "string" && /^\d{4}-\d{1,2}$/.test(item.first_registration)
        ? item.first_registration
        : undefined,
  };
}

async function fetchReefQuery(
  apiKey: string,
  body: Record<string, unknown>,
  seenIds: Set<string>
): Promise<AutohomeRawCar[]> {
  const cars: AutohomeRawCar[] = [];
  try {
    const res = await fetch(REEF_SEARCH_URL, {
      method: "POST",
      headers: {
        "x-api-key": apiKey,
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(body),
      next: { revalidate: 0 },
    });

    if (!res.ok) {
      console.error("[reefapi] query error:", res.status, await res.text().catch(() => ""));
      return cars;
    }

    const payload = (await res.json()) as ReefSearchResponse;
    const results = payload.data?.results ?? [];

    for (const item of results) {
      const mapped = mapReefChe168Listing(item);
      if (!mapped || seenIds.has(mapped.sourceId)) continue;
      seenIds.add(mapped.sourceId);
      cars.push(mapped);
    }
  } catch (e) {
    console.error("[reefapi] query fetch failed:", e);
  }
  return cars;
}

export async function fetchReefApiChe168Catalog(): Promise<AutohomeRawCar[]> {
  const apiKey = process.env.REEF_API_KEY?.trim();
  if (!apiKey) return [];

  const seenIds = new Set<string>();
  const affordable: AutohomeRawCar[] = [];
  const premium: AutohomeRawCar[] = [];

  for (const query of AFFORDABLE_QUERIES) {
    const batch = await fetchReefQuery(apiKey, query, seenIds);
    affordable.push(...batch);
  }

  for (const query of PREMIUM_QUERIES) {
    const batch = await fetchReefQuery(apiKey, query, seenIds);
    premium.push(...batch);
  }

  // Cap premium cars to 20% of the final catalog (affordable = 80%, premium = 20%)
  const maxPremium =
    affordable.length > 0
      ? Math.max(1, Math.round((affordable.length * PREMIUM_SHARE) / (1 - PREMIUM_SHARE)))
      : premium.length;
  const selectedPremium = premium.slice(0, maxPremium);
  const cars = [...affordable, ...selectedPremium];

  console.info(
    `[reefapi] Fetched ${cars.length} foreign-brand cars from Che168 (${affordable.length} affordable, ${selectedPremium.length} premium)`
  );
  return cars;
}

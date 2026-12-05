/**
 * Rebuild catalog prices from Autohome demo templates using live CBR CNY/EUR.
 * Usage: npx --yes tsx scripts/reprice-catalog.ts
 */
import fs from "fs";
import path from "path";
import { autohomeDemoCars } from "../src/data/cars.autohome-demo.ts";
import { withoutChinaCars } from "../src/lib/catalog/china.ts";
import {
  carAgeYears,
  estimateCustoms,
  parseEngineVolumeCc,
  parsePowerHp,
} from "../src/lib/customs/calculate.ts";
import type { Car } from "../src/types/car.ts";

const ROOT = path.join(__dirname, "..");
const OUT = path.join(ROOT, "data", "cars.catalog.json");
const CNY_BUFFER = 1.015; // same as fetchVtbCnyRate

async function fetchCbr() {
  const res = await fetch("https://www.cbr-xml-daily.ru/daily_json.js", {
    headers: { Accept: "application/json" },
  });
  if (!res.ok) throw new Error(`CBR ${res.status}`);
  const data = (await res.json()) as {
    Date?: string;
    Valute?: {
      CNY?: { Value?: number; Nominal?: number };
      EUR?: { Value?: number; Nominal?: number };
    };
  };
  const cnyRaw = (data.Valute?.CNY?.Value || 0) / (data.Valute?.CNY?.Nominal || 1);
  const eurRaw = (data.Valute?.EUR?.Value || 0) / (data.Valute?.EUR?.Nominal || 1);
  if (!(cnyRaw > 0 && eurRaw > 0)) throw new Error("CBR rates missing");
  return {
    asOf: data.Date || new Date().toISOString(),
    cnyCbr: Math.round(cnyRaw * 10000) / 10000,
    cnyWorking: Math.round(cnyRaw * CNY_BUFFER * 100) / 100,
    eur: Math.round(eurRaw * 100) / 100,
  };
}

function repriceCar(car: Car, cnyRate: number, euroRate: number, fetchedAt: string): Car {
  const priceCny =
    car.sync?.priceCny ??
    Math.round(car.price / (car.sync?.exchangeRate || cnyRate || 12.5));
  const price = Math.round(priceCny * cnyRate);
  const fuel = car.specs.fuel;
  const engineVolumeCc = fuel === "Electric" ? 0 : parseEngineVolumeCc(car.specs.engine);
  const customsCost = estimateCustoms({
    priceRub: price,
    engineVolumeCc,
    ageYears: carAgeYears(car.year),
    fuel,
    powerHp: parsePowerHp(car.specs.power),
    euroRate,
  }).totalRub;

  return {
    ...car,
    price,
    customsCost,
    sync: {
      source: car.sync?.source || "autohome",
      sourceId: car.sync?.sourceId || car.id,
      sourceUrl: car.sync?.sourceUrl || "https://www.autohome.com.cn/",
      photos: car.sync?.photos || [],
      priceCny,
      exchangeRate: cnyRate,
      exchangeBank: "VTB",
      exchangeRateAt: fetchedAt,
      customsSource: "tks.ru",
      syncedAt: fetchedAt,
    },
  };
}

async function main() {
  const rates = await fetchCbr();
  const fetchedAt = new Date().toISOString();
  const cars = withoutChinaCars(autohomeDemoCars)
    .map((car) => repriceCar(car, rates.cnyWorking, rates.eur, fetchedAt))
    .sort((a, b) => {
      if (a.brand !== b.brand) return a.brand.localeCompare(b.brand);
      if (a.model !== b.model) return a.model.localeCompare(b.model);
      return a.year - b.year;
    });

  fs.writeFileSync(OUT, JSON.stringify(cars, null, 2) + "\n", "utf8");

  const samples = ["ah-haval-h6-2024", "ah-byd-seal-2024", "ah-toyota-camry-2024", "ah-geely-coolray-2024"]
    .map((id) => cars.find((c) => c.id === id))
    .filter(Boolean)
    .map((c) => ({
      id: c!.id,
      cny: c!.sync?.priceCny,
      rate: c!.sync?.exchangeRate,
      price: c!.price,
      customs: c!.customsCost,
      withCustoms: c!.price + c!.customsCost,
    }));

  console.log(
    JSON.stringify(
      {
        count: cars.length,
        cbrAsOf: rates.asOf,
        cnyCbr: rates.cnyCbr,
        cnyWorking: rates.cnyWorking,
        eur: rates.eur,
        samples,
      },
      null,
      2
    )
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

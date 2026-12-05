/**
 * Rebuild data/cars.catalog.json from autohomeDemoCars (non-China only).
 * Usage: npx --yes tsx scripts/rebuild-catalog-from-demo.ts
 */
import fs from "fs";
import path from "path";
import { autohomeDemoCars } from "../src/data/cars.autohome-demo.ts";
import { isChinaCar, withoutChinaCars } from "../src/lib/catalog/china.ts";
import { isRussiaCar } from "../src/lib/catalog/russia.ts";

const ROOT = path.join(__dirname, "..");
const OUT = path.join(ROOT, "data", "cars.catalog.json");

const cars = withoutChinaCars(autohomeDemoCars).sort((a, b) => {
  if (a.brand !== b.brand) return a.brand.localeCompare(b.brand);
  if (a.model !== b.model) return a.model.localeCompare(b.model);
  return a.year - b.year;
});

const china = cars.filter((c) => isChinaCar(c));
const russia = cars.filter((c) => isRussiaCar(c));
if (china.length) {
  console.error("China cars leaked:", china.map((c) => c.id));
  process.exit(1);
}
if (russia.length) {
  console.error("Russia cars leaked:", russia.map((c) => c.id));
  process.exit(1);
}

fs.writeFileSync(OUT, JSON.stringify(cars, null, 2) + "\n", "utf8");

const years: Record<number, number> = {};
const brands = new Set<string>();
cars.forEach((c) => {
  years[c.year] = (years[c.year] || 0) + 1;
  brands.add(c.brand);
});

console.log(
  JSON.stringify(
    {
      count: cars.length,
      brands: brands.size,
      brandList: [...brands].sort(),
      yearMin: Math.min(...cars.map((c) => c.year)),
      yearMax: Math.max(...cars.map((c) => c.year)),
      years,
    },
    null,
    2
  )
);

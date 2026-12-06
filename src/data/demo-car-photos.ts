import type { CarType } from "@/types/car";

/** Stable model key (without year). */
export function modelPhotoKey(brandSlug: string, model: string): string {
  const slug = model
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  return `${brandSlug}:${slug}`;
}

function unsplash(id: string): string {
  return `https://images.unsplash.com/${id}?auto=format&fit=crop&w=1200&q=80`;
}

/** Large verified Unsplash car pool — enough so year variants don't collide. */
const ALL_CAR_PHOTOS = [
  unsplash("photo-1494976388531-d1058494cdd8"),
  unsplash("photo-1503376780353-7e6692767b70"),
  unsplash("photo-1492144534655-ae79c964c9d7"),
  unsplash("photo-1552519507-da3b142c6e3d"),
  unsplash("photo-1542362567-b07e54358753"),
  unsplash("photo-1583121274602-3e2820c69888"),
  unsplash("photo-1519641471654-76ce0107ad1b"),
  unsplash("photo-1618843479313-40f8afb4b4d8"),
  unsplash("photo-1549317661-bd32c8ce0db2"),
  unsplash("photo-1606664515524-ed2f786a0bd6"),
  unsplash("photo-1550355291-bbee04a92027"),
  unsplash("photo-1544636331-e26879cd4d9b"),
  unsplash("photo-1489824904134-891ab64532f1"),
  unsplash("photo-1541899481282-d53bffe3c35d"),
  unsplash("photo-1609521263047-f8f205293f24"),
  unsplash("photo-1614162692292-7ac56d7f7f1e"),
  unsplash("photo-1563720223185-11003d516935"),
  unsplash("photo-1617531653332-bd46c24f2068"),
  unsplash("photo-1605559424843-9e4c228bf1c2"),
  unsplash("photo-1555215695-3004980ad54e"),
  unsplash("photo-1549924231-f129b911e442"),
  unsplash("photo-1606220945770-b5b6c2c55bf1"),
  unsplash("photo-1621007947382-bb3c3994e3fb"),
  unsplash("photo-1619767886558-efdc259cde1a"),
  unsplash("photo-1631295868223-63265b40d9e4"),
  unsplash("photo-1614200179396-2bdb77ebf81b"),
  unsplash("photo-1553440569-bcc63803a83d"),
];

/** Prefer type-appropriate subset, fall back to full pool for year variety. */
const TYPE_PHOTO_POOLS: Record<CarType, string[]> = {
  sedan: ALL_CAR_PHOTOS,
  hatchback: ALL_CAR_PHOTOS,
  crossover: ALL_CAR_PHOTOS,
  suv: ALL_CAR_PHOTOS,
  coupe: ALL_CAR_PHOTOS,
};

function hashSeed(value: string): number {
  let h = 0;
  for (let i = 0; i < value.length; i++) {
    h = (h * 31 + value.charCodeAt(i)) >>> 0;
  }
  return h;
}

function pickFromPool(type: CarType, seed: string, year?: number): string {
  const pool = TYPE_PHOTO_POOLS[type] || ALL_CAR_PHOTOS;
  const base = hashSeed(seed);
  // Offset by year so adjacent years of the same model never share a photo.
  const index =
    year != null ? (base + year) % pool.length : base % pool.length;
  return pool[index];
}

/** Secondary image when the primary URL fails in the browser. */
export function fallbackPhotoForType(type: CarType, seed = "default"): string {
  return pickFromPool(type, `fallback:${seed}`);
}

/**
 * Pick a catalog photo. Year shifts the pool index so the same model
 * in different years does not reuse the same image.
 */
export function photoForDemoCar(
  type: CarType,
  brandSlug: string,
  model: string,
  year?: number
): string {
  const key = modelPhotoKey(brandSlug, model);
  return pickFromPool(type, key, year);
}

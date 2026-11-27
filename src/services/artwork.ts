export interface ArtworkInfo {
  color: string;
  top: number;
  bottom: number;
  left: number;
  right: number;
}

const SIZE = 128;
const cache = new Map<string, Promise<ArtworkInfo>>();

function LoadImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`could not load ${url}`));
    img.src = url;
  });
}

function ReadableColor(r: number, g: number, b: number): string {
  r /= 255;
  g /= 255;
  b /= 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const d = max - min;
  let h = 0;
  if (d) {
    if (max === r) h = ((g - b) / d) % 6;
    else if (max === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
    h = (h * 60 + 360) % 360;
  }
  const l = (max + min) / 2;
  const s = d ? d / (1 - Math.abs(2 * l - 1)) : 0;
  const light = Math.min(0.72, Math.max(0.52, l));
  const sat = d ? Math.max(0.35, s) : 0;
  return `hsl(${Math.round(h)} ${Math.round(sat * 100)}% ${Math.round(light * 100)}%)`;
}

async function Analyze(url: string): Promise<ArtworkInfo> {
  const img = await LoadImage(url);
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
  ctx.drawImage(img, 0, 0, SIZE, SIZE);
  const { data } = ctx.getImageData(0, 0, SIZE, SIZE);

  let minX = SIZE;
  let minY = SIZE;
  let maxX = -1;
  let maxY = -1;
  const all = { n: 0, r: 0, g: 0, b: 0 };
  const buckets = new Map<number, typeof all>();

  for (let y = 0; y < SIZE; y++) {
    for (let x = 0; x < SIZE; x++) {
      const i = (y * SIZE + x) * 4;
      if (data[i + 3] < 128) continue;
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];

      minX = Math.min(minX, x);
      maxX = Math.max(maxX, x);
      minY = Math.min(minY, y);
      maxY = Math.max(maxY, y);
      all.n++;
      all.r += r;
      all.g += g;
      all.b += b;

      const hi = Math.max(r, g, b);
      if (hi - Math.min(r, g, b) < 40 || hi < 50) continue;
      const key = ((r >> 5) << 6) | ((g >> 5) << 3) | (b >> 5);
      const bucket = buckets.get(key) ?? { n: 0, r: 0, g: 0, b: 0 };
      bucket.n++;
      bucket.r += r;
      bucket.g += g;
      bucket.b += b;
      buckets.set(key, bucket);
    }
  }

  if (maxX < 0) return { color: "", top: 0, bottom: 1, left: 0, right: 1 };

  const best = [...buckets.values()].sort((a, b) => b.n - a.n)[0] ?? all;
  return {
    color: ReadableColor(best.r / best.n, best.g / best.n, best.b / best.n),
    top: minY / SIZE,
    bottom: (maxY + 1) / SIZE,
    left: minX / SIZE,
    right: (maxX + 1) / SIZE,
  };
}

export function AnalyzeArtwork(url: string): Promise<ArtworkInfo> {
  let promise = cache.get(url);
  if (!promise) {
    promise = Analyze(url);
    promise.catch(() => cache.delete(url));
    cache.set(url, promise);
  }
  return promise;
}

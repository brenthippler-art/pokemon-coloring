export type LineArtOptions = {
  size?: number;
  edgeThreshold?: number;
  thickness?: number;
};

export function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Couldn't load the Pokémon picture."));
    img.src = src;
  });
}

function sobel(values: Float32Array, i: number, width: number): number {
  const tl = values[i - width - 1];
  const t = values[i - width];
  const tr = values[i - width + 1];
  const l = values[i - 1];
  const r = values[i + 1];
  const bl = values[i + width - 1];
  const b = values[i + width];
  const br = values[i + width + 1];

  const gx = tr + 2 * r + br - (tl + 2 * l + bl);
  const gy = bl + 2 * b + br - (tl + 2 * t + tr);

  return Math.sqrt(gx * gx + gy * gy);
}

function thicken(lines: Uint8Array, width: number, height: number, radius: number): Uint8Array {
  if (radius <= 0) return lines;

  const result = new Uint8Array(lines.length);

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (!lines[y * width + x]) continue;

      for (let dy = -radius; dy <= radius; dy++) {
        for (let dx = -radius; dx <= radius; dx++) {
          const nx = x + dx;
          const ny = y + dy;
          if (nx >= 0 && nx < width && ny >= 0 && ny < height) {
            result[ny * width + nx] = 1;
          }
        }
      }
    }
  }

  return result;
}

export function makeLineArt(
  img: HTMLImageElement,
  { size = 1000, edgeThreshold = 78, thickness = 1 }: LineArtOptions = {}
): string {
  const scale = size / Math.max(img.naturalWidth, img.naturalHeight);
  const width = Math.round(img.naturalWidth * scale);
  const height = Math.round(img.naturalHeight * scale);

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) throw new Error("This browser can't draw coloring pages.");

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(img, 0, 0, width, height);

  const { data } = ctx.getImageData(0, 0, width, height);
  const total = width * height;

  const brightness = new Float32Array(total);
  const opacity = new Float32Array(total);

  for (let i = 0; i < total; i++) {
    const r = data[i * 4];
    const g = data[i * 4 + 1];
    const b = data[i * 4 + 2];
    const a = data[i * 4 + 3] / 255;

    const gray = 0.299 * r + 0.587 * g + 0.114 * b;
    brightness[i] = gray * a + 255 * (1 - a);
    opacity[i] = a * 255;
  }

  const lines = new Uint8Array(total);

  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      const i = y * width + x;
      const strength = Math.max(
        sobel(brightness, i, width),
        sobel(opacity, i, width)
      );
      if (strength > edgeThreshold) lines[i] = 1;
    }
  }

  const finalLines = thicken(lines, width, height, thickness);

  const output = ctx.createImageData(width, height);
  for (let i = 0; i < total; i++) {
    const value = finalLines[i] ? 0 : 255;
    output.data[i * 4] = value;
    output.data[i * 4 + 1] = value;
    output.data[i * 4 + 2] = value;
    output.data[i * 4 + 3] = 255;
  }

  ctx.putImageData(output, 0, 0);
  return canvas.toDataURL("image/png");
}
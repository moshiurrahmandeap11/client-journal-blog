const SKIP_MIME_TYPES = new Set([
  "image/svg+xml",
  "image/gif",
  "image/x-icon",
  "image/vnd.microsoft.icon",
  "image/ico",
  "application/ico",
]);

export interface WebpConvertOptions {
  maxDimension?: number;
  maxBytes?: number;
  initialQuality?: number;
}

const DEFAULT_MAX_DIMENSION = 2400;
const DEFAULT_MAX_BYTES = 3.5 * 1024 * 1024;
const DEFAULT_INITIAL_QUALITY = 0.86;

const shouldConvertToWebp = (fieldKey: string, file: File): boolean => {
  if (fieldKey.toLowerCase().includes("favicon")) return false;
  if (!file.type.startsWith("image/")) return false;
  if (SKIP_MIME_TYPES.has(file.type.toLowerCase())) return false;
  if (file.name.toLowerCase().endsWith(".ico")) return false;
  return true;
};

const loadBitmap = async (
  file: File
): Promise<{ width: number; height: number; draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void; close: () => void }> => {
  if (typeof createImageBitmap === "function") {
    try {
      const bitmap = await createImageBitmap(file);
      return {
        width: bitmap.width,
        height: bitmap.height,
        draw: (ctx, w, h) => ctx.drawImage(bitmap, 0, 0, w, h),
        close: () => bitmap.close(),
      };
    } catch {
      // Fallback to HTMLImageElement below
    }
  }

  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error("Failed to decode image"));
      el.src = objectUrl;
    });

    return {
      width: img.naturalWidth || img.width,
      height: img.naturalHeight || img.height,
      draw: (ctx, w, h) => ctx.drawImage(img, 0, 0, w, h),
      close: () => URL.revokeObjectURL(objectUrl),
    };
  } catch (err) {
    URL.revokeObjectURL(objectUrl);
    throw err;
  }
};

const canvasToWebpBlob = (canvas: HTMLCanvasElement, quality: number): Promise<Blob | null> =>
  new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), "image/webp", quality);
  });

export async function convertImageToWebp(
  file: File,
  options: WebpConvertOptions = {}
): Promise<File> {
  if (typeof window === "undefined" || typeof document === "undefined") {
    return file;
  }

  const maxDimension = options.maxDimension ?? DEFAULT_MAX_DIMENSION;
  const maxBytes = options.maxBytes ?? DEFAULT_MAX_BYTES;
  const initialQuality = options.initialQuality ?? DEFAULT_INITIAL_QUALITY;

  if (file.type === "image/webp" && file.size <= maxBytes) {
    return file;
  }

  const source = await loadBitmap(file);
  try {
    const longestSide = Math.max(source.width, source.height);
    let scale = longestSide > maxDimension ? maxDimension / longestSide : 1;

    const qualities = [initialQuality, 0.76, 0.66, 0.56];
    let finalBlob: Blob | null = null;

    for (let attempt = 0; attempt < 3; attempt++) {
      const targetWidth = Math.max(1, Math.round(source.width * scale));
      const targetHeight = Math.max(1, Math.round(source.height * scale));

      const canvas = document.createElement("canvas");
      canvas.width = targetWidth;
      canvas.height = targetHeight;

      const ctx = canvas.getContext("2d");
      if (!ctx) {
        return file;
      }

      ctx.drawImage = ctx.drawImage.bind(ctx);
      source.draw(ctx, targetWidth, targetHeight);

      for (const q of qualities) {
        const blob = await canvasToWebpBlob(canvas, q);
        if (!blob) continue;
        finalBlob = blob;
        if (blob.size <= maxBytes) {
          const baseName = file.name.replace(/\.[^/.]+$/, "") || "image";
          return new File([blob], `${baseName}.webp`, {
            type: "image/webp",
            lastModified: Date.now(),
          });
        }
      }

      scale *= 0.75;
    }

    if (finalBlob) {
      const baseName = file.name.replace(/\.[^/.]+$/, "") || "image";
      return new File([finalBlob], `${baseName}.webp`, {
        type: "image/webp",
        lastModified: Date.now(),
      });
    }

    return file;
  } finally {
    source.close();
  }
}

export async function prepareUploadFormData(formData: FormData): Promise<FormData> {
  const prepared = new FormData();
  const entries = Array.from(formData.entries());

  for (const [key, value] of entries) {
    if (value instanceof File && shouldConvertToWebp(key, value)) {
      const converted = await convertImageToWebp(value);
      prepared.append(key, converted, converted.name);
    } else {
      prepared.append(key, value);
    }
  }

  return prepared;
}

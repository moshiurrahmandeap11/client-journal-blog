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

const DEFAULT_MAX_DIMENSION = 1920;
const DEFAULT_MAX_BYTES = 1024 * 1024;
const DEFAULT_INITIAL_QUALITY = 0.84;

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

const canvasToImageBlob = (
  canvas: HTMLCanvasElement,
  mimeType: "image/webp" | "image/jpeg",
  quality: number
): Promise<Blob | null> =>
  new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), mimeType, quality);
  });

const buildOutputFile = (blob: Blob, originalName: string): File => {
  const baseName = originalName.replace(/\.[^/.]+$/, "") || "image";
  const mime = blob.type === "image/jpeg"
    ? "image/jpeg"
    : blob.type === "image/webp"
      ? "image/webp"
      : blob.type || "image/png";
  const ext = mime === "image/jpeg" ? "jpg" : mime === "image/webp" ? "webp" : "png";
  return new File([blob], `${baseName}.${ext}`, {
    type: mime,
    lastModified: Date.now(),
  });
};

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
    let preferredMime: "image/webp" | "image/jpeg" = "image/webp";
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

      source.draw(ctx, targetWidth, targetHeight);

      for (const q of qualities) {
        let blob = await canvasToImageBlob(canvas, preferredMime, q);
        if (!blob) continue;

        // Safari cannot encode image/webp on canvas and silently falls back to huge image/png;
        // re-encode as JPEG so multi-image uploads stay fast and compact.
        if (preferredMime === "image/webp" && blob.type !== "image/webp") {
          preferredMime = "image/jpeg";
          const jpegBlob = await canvasToImageBlob(canvas, "image/jpeg", q);
          if (jpegBlob) {
            blob = jpegBlob;
          }
        }

        finalBlob = blob;
        if (blob.size <= maxBytes) {
          return buildOutputFile(blob, file.name);
        }
      }

      scale *= 0.75;
    }

    if (finalBlob) {
      return buildOutputFile(finalBlob, file.name);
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

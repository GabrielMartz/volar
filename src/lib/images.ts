/**
 * Dominios cuyas imágenes optimiza next/image (ver next.config.ts).
 * Imágenes de otros dominios https se muestran sin optimizar en lugar de fallar.
 */
export const OPTIMIZED_IMAGE_HOSTS = ["images.unsplash.com", "images.pexels.com", "res.cloudinary.com"] as const;

export function isOptimizedImageHost(src: string): boolean {
  try {
    const url = new URL(src);
    return url.protocol === "https:" && (OPTIMIZED_IMAGE_HOSTS as readonly string[]).includes(url.hostname);
  } catch {
    // Rutas locales (/images/...) también se optimizan.
    return src.startsWith("/");
  }
}

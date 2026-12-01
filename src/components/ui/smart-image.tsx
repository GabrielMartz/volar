import Image, { type ImageProps } from "next/image";
import { isOptimizedImageHost } from "@/lib/images";

/**
 * next/image que no falla con dominios no configurados: las imágenes que
 * carga el administrador pueden venir de cualquier URL https.
 */
export function SmartImage({ src, alt, unoptimized, ...props }: ImageProps & { src: string }) {
  return <Image src={src} alt={alt} unoptimized={unoptimized ?? !isOptimizedImageHost(src)} {...props} />;
}

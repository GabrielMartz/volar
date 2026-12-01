"use client";

import { useState } from "react";
import { ImageOff } from "lucide-react";
import { InputField } from "@/components/ui/form-field";
import { SmartImage } from "@/components/ui/smart-image";

function isHttpsUrl(value: string) {
  try {
    return new URL(value).protocol === "https:";
  } catch {
    return false;
  }
}

/** Campo de URL de imagen con vista previa. */
export function ImageUrlField({ defaultValue, error }: { defaultValue?: string; error?: string }) {
  const [url, setUrl] = useState(defaultValue ?? "");
  const [fallo, setFallo] = useState<string | null>(null);
  const valida = isHttpsUrl(url);

  return (
    <div className="grid gap-4 sm:grid-cols-[1fr_10rem]">
      <InputField
        label="URL de la imagen"
        name="imagen"
        type="url"
        required
        maxLength={500}
        value={url}
        onChange={(e) => setUrl(e.target.value.trim())}
        placeholder="https://images.unsplash.com/..."
        hint="Usa una URL https. Se recomiendan Unsplash, Pexels o Cloudinary."
        error={error}
      />
      <div className="relative aspect-[4/3] overflow-hidden rounded-xl border border-volar-line bg-volar-bg">
        {valida && fallo !== url ? (
          <SmartImage key={url} src={url} alt="Vista previa" fill sizes="160px" className="object-cover" onError={() => setFallo(url)} />
        ) : (
          <div className="flex h-full flex-col items-center justify-center gap-1 text-xs text-volar-muted">
            <ImageOff className="size-5" aria-hidden />
            {valida ? "No se pudo cargar" : "Sin vista previa"}
          </div>
        )}
      </div>
    </div>
  );
}

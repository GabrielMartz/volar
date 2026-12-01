"use client";

import { useActionState, useState } from "react";
import { Send } from "lucide-react";
import { enviarMensaje } from "@/app/(public)/contacto/actions";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { InputField, TextareaField } from "@/components/ui/form-field";
import { SubmitButton } from "@/components/ui/submit-button";
import { initialFormState } from "@/lib/validations";

export function ContactForm({ asuntoInicial = "" }: { asuntoInicial?: string }) {
  // Cambiar la key remonta el formulario y reinicia el estado de la acción.
  const [formKey, setFormKey] = useState(0);
  return (
    <ContactFormInner
      key={formKey}
      asuntoInicial={asuntoInicial}
      onReset={() => setFormKey((k) => k + 1)}
    />
  );
}

function ContactFormInner({ asuntoInicial, onReset }: { asuntoInicial: string; onReset: () => void }) {
  const [state, formAction] = useActionState(enviarMensaje, initialFormState);

  if (state.status === "success") {
    return (
      <div className="flex flex-col gap-5">
        <Alert tone="success" title="Mensaje enviado">
          {state.message}
        </Alert>
        <Button variant="secondary" onClick={onReset} className="w-fit">
          Enviar otro mensaje
        </Button>
      </div>
    );
  }

  const errors = state.fieldErrors ?? {};
  const values = state.values ?? {};

  return (
    <form action={formAction} noValidate className="flex flex-col gap-5">
      {state.status === "error" && state.message && <Alert tone="error">{state.message}</Alert>}

      <div className="grid gap-5 sm:grid-cols-2">
        <InputField
          label="Nombre completo"
          name="nombre"
          autoComplete="name"
          required
          maxLength={120}
          defaultValue={values.nombre}
          error={errors.nombre}
        />
        <InputField
          label="Correo electrónico"
          name="email"
          type="email"
          autoComplete="email"
          required
          maxLength={191}
          defaultValue={values.email}
          error={errors.email}
        />
      </div>
      <InputField
        label="Asunto"
        name="asunto"
        required
        maxLength={150}
        defaultValue={values.asunto ?? asuntoInicial}
        error={errors.asunto}
      />
      <TextareaField
        label="Mensaje"
        name="contenido"
        required
        maxLength={3000}
        rows={6}
        placeholder="Cuéntanos a dónde quieres viajar, fechas aproximadas y número de personas."
        defaultValue={values.contenido}
        error={errors.contenido}
      />

      {/* Campo trampa antispam, oculto para personas y lectores de pantalla. */}
      <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label>
          Sitio web
          <input type="text" name="sitio_web" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <SubmitButton size="lg" className="w-full sm:w-fit" pendingText="Enviando mensaje…">
        <Send className="size-4" aria-hidden />
        Enviar mensaje
      </SubmitButton>
    </form>
  );
}

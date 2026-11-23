import { Lock } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";
import { requireStaff } from "@/lib/auth/context";
import { MODULE_LABELS } from "@/lib/modules/registry";
import type { ModuleKey } from "@/types/database";

export const metadata = { title: "Módulo no disponible" };

function isModuleKey(value: string | undefined): value is ModuleKey {
  return Boolean(value) && value! in MODULE_LABELS;
}

export default async function NoDisponiblePage({
  searchParams,
}: {
  searchParams: Promise<{ m?: string }>;
}) {
  const staff = await requireStaff();
  const { m } = await searchParams;
  const label = isModuleKey(m) ? MODULE_LABELS[m] : "Este módulo";

  const message = encodeURIComponent(
    `Hola, soy de ${staff.business.name}. Quiero activar el módulo "${label}" en mi plan.`,
  );

  return (
    <div className="dot-grid flex flex-1 flex-col items-center justify-center gap-5 px-6 py-16 text-center">
      <span className="relative flex size-16 items-center justify-center rounded-2xl border-2 border-dashed border-ink-300 text-ink-500">
        <Lock className="size-6" aria-hidden />
      </span>
      <div className="relative space-y-2">
        <p className="eyebrow">Módulo</p>
        <p className="display text-4xl text-ink-900">{label} no está en tu plan</p>
        <p className="mx-auto max-w-sm text-sm text-ink-500">
          Se activa en el momento, sin instalar nada. Escribinos y lo prendemos para tu local.
        </p>
      </div>
      <a
        href={`https://wa.me/543815976357?text=${message}`}
        target="_blank"
        rel="noopener noreferrer"
        className={`relative ${buttonVariants({ variant: "primary", size: "lg" })}`}
      >
        Escribinos por WhatsApp
      </a>
    </div>
  );
}
